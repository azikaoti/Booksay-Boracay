import {
  exportProgressBundle,
  importProgressBundle,
  isBrowserOnline,
  loadStudentSession,
} from "@/data/progressStore";

const GMAIL_META_KEY = "booksay_boracay_gmail_sync_meta_v1";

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
    const { initializeApp, getApps } = await import("firebase/app");
    const { getAuth, GoogleAuthProvider, signInWithPopup } = await import("firebase/auth");
    const { getFirestore, doc, setDoc, getDoc } = await import("firebase/firestore");

    const { config } = getFirebaseConfig();
    const app = getApps().length ? getApps()[0] : initializeApp(config);
    const auth = getAuth(app);
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });

    const cred = await signInWithPopup(auth, provider);
    const user = cred.user;
    const db = getFirestore(app);
    const userRef = doc(db, "booksay_student_backups", user.uid);

    const localBundle = exportProgressBundle();
    const student = loadStudentSession();
    const now = new Date().toISOString();

    const snap = await getDoc(userRef);
    let restoredFromCloud = false;

    if (snap.exists()) {
      const cloudData = snap.data();
      if (cloudData?.bundle && (!localBundle?.player || cloudData.updatedAt > (localBundle.exportedAt || ""))) {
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
        ? `Synced and restored backup for ${user.email || "Gmail account"}.`
        : `Backed up progress to ${user.email || "Gmail account"}.`,
    };
  } catch (err) {
    return {
      ok: false,
      reason: "error",
      message: err?.message || "Could not complete Gmail sign-in right now. Offline progress is safe.",
    };
  }
}
