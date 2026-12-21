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
    cardLight: "from-[#b5125c] via-[#8c0d47] to-[#56072b]",
    iconBgLight: "from-rose-400 to-pink-600",
    iconBgDark: "from-sky-400 to-blue-600 text-[#050f29]",
    badgeLight: "border-pink-200/50 bg-[#4a0624]/85 text-pink-100",
  },
  {
    id: "lagoon-frame",
    name: "Lagoon Frame",
    rarity: "RARE",
    cost: 0,
    ownedByDefault: true,
    description: "Crystal-clear Puka Beach border around your avatar.",
    icon: Waves,
    cardLight: "from-[#c41463] via-[#96104d] to-[#5a072e]",
    iconBgLight: "from-pink-400 via-rose-500 to-amber-400",
    iconBgDark: "from-cyan-300 via-sky-500 to-teal-400 text-[#050f29]",
    badgeLight: "border-amber-200/55 bg-[#4a0624]/85 text-amber-100",
  },
  {
    id: "lokal-legend",
    name: "Lokal Legend",
    rarity: "EPIC",
    cost: 200,
    ownedByDefault: false,
    description: "Show off your Aklanon & Tagalog fluency.",
    icon: Flame,
    cardLight: "from-[#d41664] via-[#b81347] to-[#7c1d28]",
    iconBgLight: "from-amber-300 via-orange-400 to-rose-500",
    iconBgDark: "from-teal-300 via-cyan-500 to-sky-600 text-[#050f29]",
    badgeLight: "border-amber-200/75 bg-[#5a1414]/90 text-amber-200",
  },
  {
    id: "eight-ray-sun",
    name: "Eight-Ray Sun",
    rarity: "LEGENDARY",
    cost: 350,
    ownedByDefault: false,
    description: "Golden sunset emblem from White Beach.",
    icon: Sun,
    cardLight: "from-[#b81054] via-[#9e1b32] to-[#6e2c0b]",
    iconBgLight: "from-yellow-200 via-amber-400 to-orange-500",
    iconBgDark: "from-amber-200 via-amber-400 to-sky-500 text-[#050f29]",
    badgeLight: "border-amber-200 bg-[#5c2206]/90 text-amber-200",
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
  const [equippedId, setEquippedId] = useState(() =>
    readShopStorage("sb-shop-equipped", "paraw-sailor"),
  );
  const [spentXp, setSpentXp] = useState(() => readShopStorage("sb-shop-spent-xp", 0));

  useEffect(() => {
    setPlayerState(loadPlayerState());
    if (typeof subscribePlayerState === "function") {
      return subscribePlayerState(setPlayerState);
    }
    return undefined;
  }, []);

  const rawXp =
    typeof playerState?.profile?.xp === "number"
      ? playerState.profile.xp
      : typeof playerState?.xp === "number"
        ? playerState.xp
        : typeof playerState?.totalXp === "number"
          ? playerState.totalXp
          : 0;
  const availableXp = Math.max(0, rawXp - spentXp);

  const handleItemAction = (item) => {
    if (ownedIds.includes(item.id)) {
      setEquippedId(item.id);
      writeShopStorage("sb-shop-equipped", item.id);
      toast.success(`Equipped ${item.name}!`);
      return;
    }
    if (availableXp < item.cost) {
      toast.error(`Need ${item.cost - availableXp} more XP for ${item.name}.`);
      return;
    }

    const nextOwned = [...ownedIds, item.id];
    const nextSpent = spentXp + item.cost;
    setOwnedIds(nextOwned);
    setSpentXp(nextSpent);
    setEquippedId(item.id);
    writeShopStorage("sb-shop-owned", nextOwned);
    writeShopStorage("sb-shop-spent-xp", nextSpent);
    writeShopStorage("sb-shop-equipped", item.id);
    toast.success(`Unlocked ${item.name}!`);
  };

  const xpBadge = (
    <span className="sb-icon inline-flex items-center gap-1.5 rounded-full border border-pink-300 bg-[#ffd4e5] px-3 py-1 text-[12px] font-bold tabular-nums text-[#c2185b] dark:border-amber-300/40 dark:bg-[#0c2661] dark:text-amber-300">
      <Sparkles className="h-3.5 w-3.5" />
      {availableXp} XP
    </span>
  );

  return (
    <div data-page="shop" className="sb-shop sb-rise min-h-full bg-[#fff0f6] pb-10 dark:bg-[#050f29]">
      <MinimalStarDots />
      <PageBubbles />
      <AppBubblesOverlay />
      <PageHeader
        title="Shop"
        subtitle="Spend XP you earned studying"
        back="/"
        action={xpBadge}
        rightSlot={xpBadge}
      />

      <div className="px-4 pt-4">
        <div className="sb-stagger grid grid-cols-2 gap-3.5">
          {SHOP_ITEMS.map((item) => {
            const Icon = item.icon;
            const isOwned = ownedIds.includes(item.id);
            const isEquipped = isOwned && equippedId === item.id;
            const isLegendary = item.rarity === "LEGENDARY";
            const isEpic = item.rarity === "EPIC";
            const canAfford = availableXp >= item.cost;

            return (
              <div
                key={item.id}
                className={[
                  "sb-card relative flex flex-col justify-between overflow-hidden rounded-[22px] border p-3.5 text-white transition-all bg-gradient-to-br",
                  item.cardLight,
                  isLegendary
                    ? "border-amber-300/80 shadow-[0_14px_28px_-12px_rgba(245,158,11,0.45),inset_0_1px_0_rgba(255,255,255,0.42)] dark:border-amber-300/45 dark:bg-[#081a45] dark:bg-none dark:text-sky-50 dark:shadow-[0_12px_26px_-14px_rgba(2,12,32,0.92)]"
                    : isEpic
                      ? "border-amber-200/65 shadow-[0_12px_24px_-12px_rgba(236,72,153,0.45),inset_0_1px_0_rgba(255,255,255,0.35)] dark:border-sky-400/30 dark:bg-[#081a45] dark:bg-none dark:text-sky-50 dark:shadow-[0_12px_26px_-14px_rgba(2,12,32,0.92)]"
                      : "border-pink-200/50 shadow-[0_10px_22px_-14px_rgba(158,18,84,0.6),inset_0_1px_0_rgba(255,255,255,0.28)] dark:border-sky-400/25 dark:bg-[#081a45] dark:bg-none dark:text-sky-50 dark:shadow-[0_12px_26px_-14px_rgba(2,12,32,0.92)]",
                ].join(" ")}
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-white/15 to-transparent dark:hidden"
                />

                <div className="relative z-10">
                  <div className="flex items-start justify-between gap-2">
                    <span
                      className={[
                        "sb-icon grid h-12 w-12 shrink-0 place-items-center rounded-2xl border border-white/30 bg-gradient-to-br text-white shadow-sm dark:border-sky-300/35",
                        item.iconBgLight,
                        item.iconBgDark.replace(/^/, "dark:"),
                      ].join(" ")}
                    >
                      <Icon className="h-6 w-6" strokeWidth={2.2} />
                    </span>

                    <span
                      className={[
                        "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wider",
                        item.badgeLight,
                        "dark:border-sky-400/30 dark:bg-[#0c2661] dark:text-sky-200",
                      ].join(" ")}
                    >
                      {isLegendary && <Crown className="h-2.5 w-2.5 text-amber-300" />}
                      {item.rarity}
                    </span>
                  </div>

                  <h2 className="mt-3 text-[13.5px] font-extrabold leading-snug text-white dark:text-sky-50">
                    {item.name}
                  </h2>
                  <p className="mt-1 text-[11px] leading-relaxed text-pink-100/90 dark:text-sky-200/75">
                    {item.description}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleItemAction(item)}
                  className={[
                    "sb-press relative z-10 mt-4 flex w-full items-center justify-center gap-1.5 rounded-2xl border py-2.5 text-[11.5px] font-extrabold transition-all",
                    isEquipped
                      ? "border-amber-200 bg-amber-300 text-[#450620] dark:border-amber-300 dark:bg-amber-300 dark:text-[#050f29]"
                      : isOwned
                        ? "border-white/25 bg-[#460522]/85 text-amber-100 hover:bg-[#59072c] dark:border-sky-400/35 dark:bg-[#0c2661] dark:text-sky-200 dark:hover:bg-[#12357d]"
                        : canAfford
                          ? "border-amber-200 bg-gradient-to-r from-amber-300 to-yellow-200 text-[#450620] dark:from-amber-400 dark:to-yellow-300 dark:text-[#050f29]"
                          : "border-white/20 bg-[#460522]/80 text-pink-100/85 dark:border-sky-400/20 dark:bg-[#07163a] dark:text-sky-200/80",
                  ].join(" ")}
                >
                  {isEquipped ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      Equipped
                    </>
                  ) : isOwned ? (
                    "Owned"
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
