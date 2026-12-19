import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Check, Compass, Crown, Flame, Sparkles, Sun, Waves } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import { loadPlayerState, subscribePlayerState } from "@/data/progressStore";
import PageBubbles from "@/components/PageBubbles";
import MinimalStarDots from "@/components/MinimalStarDots";
import AppBubblesOverlay from "@/components/AppBubblesOverlay";

const SHOP_ITEMS = [
  {
    id: "paraw-sailor",
    name: "Paraw Sailor",
    rarity: "COMMON",
    cost: 0,
    ownedByDefault: true,
    description: "Classic Boracay sailboat badge for your profile.",
    icon: Compass,
    accentLight: "from-rose-400 to-pink-500",
    accentDark: "from-sky-400 to-blue-600",
    badgeLight: "sb-rarity-common",
    badgeDark: "bg-sky-950/80 text-sky-200 border-sky-400/40",
  },
  {
    id: "lagoon-frame",
    name: "Lagoon Frame",
    rarity: "RARE",
    cost: 0,
    ownedByDefault: true,
    description: "Crystal-clear Puka Beach border around your avatar.",
    icon: Waves,
    accentLight: "from-pink-500 to-rose-500",
    accentDark: "from-cyan-400 to-sky-600",
    badgeLight: "sb-rarity-rare",
    badgeDark: "bg-cyan-950/80 text-cyan-200 border-cyan-400/40",
  },
  {
    id: "lokal-legend",
    name: "Lokal Legend",
    rarity: "EPIC",
    cost: 200,
    ownedByDefault: false,
    description: "Show off your Aklanon & Tagalog fluency.",
    icon: Flame,
    accentLight: "from-[#e11d63] via-[#ff6b35] to-[#ffb703]",
    accentDark: "from-amber-300 via-orange-400 to-amber-500",
    badgeLight: "sb-rarity-epic",
    badgeDark: "bg-amber-950/80 text-amber-200 border-amber-400/50",
  },
  {
    id: "eight-ray-sun",
    name: "Eight-Ray Sun",
    rarity: "LEGENDARY",
    cost: 350,
    ownedByDefault: false,
    description: "Golden sunset emblem from White Beach.",
    icon: Sun,
    accentLight: "from-[#c2185b] via-[#ff5400] to-[#ffd166]",
    accentDark: "from-yellow-200 via-amber-400 to-orange-500",
    badgeLight: "sb-rarity-legendary",
    badgeDark: "bg-yellow-950/80 text-yellow-200 border-amber-300/60",
  },
];

function readShopStorage(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeShopStorage(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

export default function Shop() {
  const [playerState, setPlayerState] = useState(() => loadPlayerState());
  const [ownedIds, setOwnedIds] = useState(() => {
    const defaults = SHOP_ITEMS.filter((item) => item.ownedByDefault).map((item) => item.id);
    const saved = readShopStorage("sb-shop-owned", []);
    return Array.from(new Set([...defaults, ...saved]));
  });
  const [spentXp, setSpentXp] = useState(() => readShopStorage("sb-shop-spent-xp", 0));

  useEffect(() => {
    setPlayerState(loadPlayerState());
    if (typeof subscribePlayerState === "function") {
      return subscribePlayerState(setPlayerState);
    }
    return undefined;
  }, []);

  const rawXp =
    typeof playerState?.xp === "number"
      ? playerState.xp
      : typeof playerState?.totalXp === "number"
        ? playerState.totalXp
        : 80;
  const availableXp = Math.max(0, rawXp - spentXp);

  const handleUnlock = (item) => {
    if (ownedIds.includes(item.id)) {
      toast.info(`${item.name} is already in your collection.`);
      return;
    }
    if (availableXp < item.cost) {
      toast.error(`Need ${item.cost - availableXp} more XP to unlock ${item.name}.`);
      return;
    }

    const nextOwned = [...ownedIds, item.id];
    const nextSpent = spentXp + item.cost;
    setOwnedIds(nextOwned);
    setSpentXp(nextSpent);
    writeShopStorage("sb-shop-owned", nextOwned);
    writeShopStorage("sb-shop-spent-xp", nextSpent);
    toast.success(`Unlocked ${item.name}!`);
  };

  return (
    <div data-page="shop" className="sb-shop sb-rise min-h-full bg-[#fff0f6] pb-10 dark:bg-[#050f29]">
      <MinimalStarDots />
      <PageBubbles />
      <AppBubblesOverlay />
      <PageHeader
        title="Shop"
        subtitle="Spend XP you earned studying"
        back="/"
        rightSlot={
          <span className="sb-icon inline-flex items-center gap-1.5 rounded-full border border-pink-300 bg-[#ffd4e5] px-3 py-1 text-[12px] font-bold text-[#c2185b] dark:border-amber-300/40 dark:bg-[#0c2661] dark:text-amber-300">
            <Sparkles className="h-3.5 w-3.5" />
            {availableXp}
          </span>
        }
      />

      <div className="px-4 pt-4">
        <div className="sb-stagger grid grid-cols-2 gap-3.5">
          {SHOP_ITEMS.map((item) => {
            const Icon = item.icon;
            const isOwned = ownedIds.includes(item.id);
            const isHighTier = item.rarity === "EPIC" || item.rarity === "LEGENDARY";
            const canAfford = availableXp >= item.cost;

            return (
              <div
                key={item.id}
                className={[
                  "sb-card relative flex flex-col justify-between overflow-hidden rounded-[22px] border p-3.5 transition-all",
                  isHighTier
                    ? "sb-shine border-amber-200/85 bg-gradient-to-br from-[#e0146c] via-[#a81154] to-[#680939] text-white shadow-[0_0_24px_-4px_rgba(251,191,36,0.45),inset_0_1px_0_rgba(255,255,255,0.42)] dark:border-amber-300/45 dark:bg-[#081a45] dark:bg-none dark:text-sky-50"
                    : "border-amber-300/70 bg-gradient-to-br from-[#c91463] via-[#961152] to-[#5d0c44] text-white shadow-[0_12px_26px_-14px_rgba(201,20,99,0.78),inset_0_1px_0_rgba(255,255,255,0.34)] dark:border-sky-400/25 dark:bg-[#081a45] dark:bg-none dark:text-sky-50 dark:shadow-none",
                ].join(" ")}
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_22%_16%,rgba(253,224,71,0.22),rgba(255,255,255,0.1)_45%,transparent_72%)] dark:bg-none"
                />
                <div className="relative z-10">
                  <div className="flex items-start justify-between gap-2">
                    <span
                      className={[
                        "sb-icon grid h-12 w-12 shrink-0 place-items-center rounded-2xl border border-amber-200/75 bg-gradient-to-br text-amber-200 shadow-[0_0_14px_rgba(251,191,36,0.32)]",
                        item.accentLight,
                        `dark:${item.accentDark}`,
                      ].join(" ")}
                    >
                      <Icon className="h-6 w-6 text-white dark:text-white" />
                    </span>

                    <span
                      className={[
                        "inline-flex items-center gap-1 rounded-full border border-amber-200/70 bg-[#470521]/80 px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-amber-200",
                        `dark:${item.badgeDark}`,
                      ].join(" ")}
                    >
                      {item.rarity === "LEGENDARY" && <Crown className="h-2.5 w-2.5 text-amber-300" />}
                      {item.rarity}
                    </span>
                  </div>

                  <h2 className="mt-3 text-[13.5px] font-extrabold leading-snug text-white dark:text-white">
                    {item.name}
                  </h2>
                  <p className="mt-1 text-[11px] leading-relaxed text-pink-100/90 dark:text-sky-200/75">
                    {item.description}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleUnlock(item)}
                  className={[
                    "sb-press relative z-10 mt-4 flex w-full items-center justify-center gap-1.5 rounded-2xl border py-2.5 text-[11.5px] font-extrabold",
                    isOwned
                      ? "border-amber-200/60 bg-[#470521]/80 text-amber-200 dark:border-sky-400/30 dark:bg-[#0c2661] dark:text-sky-200"
                      : canAfford
                        ? "border-amber-100/85 bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-300 text-[#470623] shadow-[0_0_14px_rgba(253,224,71,0.55)] dark:from-amber-400 dark:to-yellow-300 dark:text-[#050f29]"
                        : "border-amber-200/40 bg-[#520829]/75 text-pink-100/80 dark:border-sky-400/20 dark:bg-[#07163a] dark:text-sky-200/80",
                  ].join(" ")}
                >
                  {isOwned ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      Owned
                    </>
                  ) : (
                    `${item.cost} XP`
                  )}
                </button>
              </div>
            );
          })}
        </div>

        <p className="mt-5 text-center text-[11px] text-[#8e2458] dark:text-sky-200/70">
          No real money, ever. Everything here is bought with XP you earned by studying.
        </p>
      </div>
    </div>
  );
}
