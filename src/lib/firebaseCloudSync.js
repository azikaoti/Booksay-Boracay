import {
  exportProgressBundle,
  importProgressBundle,
  isBrowserOnline,
  loadStudentSession,
} from "@/data/progressStore";

const GMAIL_META_KEY = "booksay_boracay_gmail_sync_meta_v1";
const dynamicImport = new Function("specifier", "return import(specifier);");

function getFirebaseConfig() {
  const env = typeof import.meta !== "undefined" && import.meta.env ? import.meta.env : {};
  const config = {
    apiKey: env.VITE_FIREBASE_API_KEY,
    authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: env.VITE_FIREBASE_APP_ID,
  };
  const ready = Boolean(config.apiKey && config.projectId);
  return { ready, config };
}

function extractXpFromBundle(bundle) {
  if (!bundle?.player) return 0;
  try {
    const parsed = typeof bundle.player === "string" ? JSON.parse(bundle.player) : bundle.player;
    return Number(parsed?.profile?.xp) || 0;
  } catch {
    return 0;
  }
}

export function loadGmailSyncMeta() {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(GMAIL_META_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function saveGmailSyncMeta(meta) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(GMAIL_META_KEY, JSON.stringify(meta));
  } catch {}
}

export function clearGmailSyncMeta() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(GMAIL_META_KEY);
  } catch {}
}

export function getCloudSyncStatus() {
  const online = isBrowserOnline();
  const { ready } = getFirebaseConfig();
  const meta = loadGmailSyncMeta();

  if (!online) {
    return {
      mode: "offline",
      online: false,
      configured: ready,
      email: meta?.email || null,
      lastSyncedAt: meta?.lastSyncedAt || null,
      message: "Offline mode — progress is saved locally on this device.",
    };
  }

  if (!ready) {
    return {
      mode: "local-only",
      online: true,
      configured: false,
      email: meta?.email || null,
      lastSyncedAt: meta?.lastSyncedAt || null,
      message: "Online — add VITE_FIREBASE_* keys to enable Gmail cloud backup.",
    };
  }

  return {
    mode: "ready",
    online: true,
    configured: true,
    email: meta?.email || null,
    lastSyncedAt: meta?.lastSyncedAt || null,
    message: meta?.email ? `Connected to ${meta.email}` : "Online — ready for Gmail backup.",
  };
}

export async function signInWithGmailAndSync() {
  const status = getCloudSyncStatus();
  if (!status.online) {
    return { ok: false, reason: "offline", message: status.message };
  }
  if (!status.configured) {
    return { ok: false, reason: "unconfigured", message: status.message };
  }

  try {
    const [{ initializeApp, getApps }, { getAuth, GoogleAuthProvider, signInWithPopup, signInWithRedirect, getRedirectResult }, { getFirestore, doc, setDoc, getDoc }] =
      await Promise.all([
        dynamicImport("firebase/app"),
        dynamicImport("firebase/auth"),
        dynamicImport("firebase/firestore"),
      ]);

    const { config } = getFirebaseConfig();
    const app = getApps().length ? getApps()[0] : initializeApp(config);
    const auth = getAuth(app);
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });

    let user = auth.currentUser;
    if (!user) {
      const redirectRes = await getRedirectResult(auth).catch(() => null);
      user = redirectRes?.user || null;
    }

    if (!user) {
      try {
        const cred = await signInWithPopup(auth, provider);
        user = cred.user;
      } catch (popupErr) {
        if (
          popupErr?.code === "auth/popup-blocked" ||
          popupErr?.code === "auth/operation-not-supported-in-this-environment"
        ) {
          await signInWithRedirect(auth, provider);
          return {
            ok: true,
            redirecting: true,
            message: "Redirecting to Google sign-in...",
          };
        }
        throw popupErr;
      }
    }

    const db = getFirestore(app);
    const userRef = doc(db, "booksay_student_backups", user.uid);

    const localBundle = exportProgressBundle();
    const localXp = extractXpFromBundle(localBundle);
    const student = loadStudentSession();
    const now = new Date().toISOString();

    const snap = await getDoc(userRef);
    let restoredFromCloud = false;

    if (snap.exists()) {
      const cloudData = snap.data();
      const cloudXp = extractXpFromBundle(cloudData?.bundle);
      if (cloudData?.bundle && ((localXp === 0 && cloudXp > 0) || cloudXp > localXp)) {
        importProgressBundle(cloudData.bundle);
        restoredFromCloud = true;
      }
    }

    await setDoc(
      userRef,
      {
        email: user.email || null,
        studentName: student?.name || user.displayName || "Student",
        updatedAt: now,
        bundle: exportProgressBundle(),
      },
      { merge: true },
    );

    const meta = {
      uid: user.uid,
      email: user.email || null,
      lastSyncedAt: now,
    };
    saveGmailSyncMeta(meta);

    return {
      ok: true,
      restoredFromCloud,
      meta,
      message: restoredFromCloud
        ? `Synced and restored higher-XP backup for ${user.email || "Gmail account"}.`
        : `Backed up progress to ${user.email || "Gmail account"}.`,
    };
  } catch (err) {
    const missingPkg = String(err?.message || "").includes("Cannot find package") || String(err?.message || "").includes("Failed to fetch dynamically imported module");
    return {
      ok: false,
      reason: missingPkg ? "missing-firebase" : "error",
      message: missingPkg
        ? "Firebase SDK is not installed yet. Offline local save still works."
        : err?.message || "Could not complete Gmail sign-in right now. Offline progress is safe.",
    };
  }
}
