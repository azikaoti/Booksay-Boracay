import { useState } from "react";
import { toast } from "sonner";
import { Check, Loader2, Sparkles } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import Glyph from "@/components/Glyph";
import { cn } from "@/lib/utils";

const RARITY = {
  common: "border-border",
  rare: "border-sea/50",
  epic: "border-accent/50",
  legendary: "border-sun/70",
};

const RARITY_LABEL = {
  common: "bg-muted text-muted-foreground",
  rare: "bg-sea/20 text-foreground",
  epic: "bg-accent/15 text-accent",
  legendary: "bg-sun/30 text-foreground",
};

const SAMPLE_SHOP_ITEMS = [
  {
    id: "avatar-paraw",
    name: "Paraw Sailor",
    description: "Classic Boracay sailboat badge for your profile.",
    emoji: "⛵",
    price: 50,
    rarity: "common",
  },
  {
    id: "frame-lagoon",
    name: "Lagoon Frame",
    description: "Crystal-clear Puka Beach border around your avatar.",
    emoji: "🌊",
    price: 100,
    rarity: "rare",
  },
  {
    id: "title-lokal",
    name: "Lokal Legend",
    description: "Show off your Aklanon & Tagalog fluency.",
    emoji: "🌴",
    price: 200,
    rarity: "epic",
  },
  {
    id: "badge-sun",
    name: "Eight-Ray Sun",
    description: "Golden sunset emblem from White Beach.",
    emoji: "☀️",
    price: 350,
    rarity: "legendary",
  },
];


const SHOP_STORAGE_KEY = "booksay_boracay_shop_state_v1";
function loadShopState() {
  try {
    const raw = window.localStorage.getItem(SHOP_STORAGE_KEY);
    if (!raw) return { xp: 180, owned: ["paraw-sailor"] };
    const parsed = JSON.parse(raw);
    return {
      xp: typeof parsed.xp === "number" ? parsed.xp : 180,
      owned: Array.isArray(parsed.owned) ? parsed.owned : ["paraw-sailor"],
    };
  } catch {
    return { xp: 180, owned: ["paraw-sailor"] };
  }
}
function saveShopState(state) {
  try {
    window.localStorage.setItem(SHOP_STORAGE_KEY, JSON.stringify(state));
    window.dispatchEvent(new Event("booksay-shop-updated"));
  } catch {}
}

export default function Shop() {
  const [busy, setBusy] = useState(null);
  const [shopState, setShopState] = useState(loadShopState);
  const xp = shopState.xp;
  const owned = shopState.owned;
  useEffect(() => { saveShopState(shopState); }, [shopState]);
  const setXp = (valOrFn) => setShopState((prev) => ({ ...prev, xp: typeof valOrFn === "function" ? valOrFn(prev.xp) : valOrFn }));
  const [owned, setOwned] = useState(["avatar-paraw"]);
  const list = SAMPLE_SHOP_ITEMS;

  const buy = async (item) => {
    setBusy(item.id);
    try {
      await new Promise((r) => setTimeout(r, 250));
      if (owned.includes(item.id)) {
        toast.error("You already own that.");
      } else if (xp < item.price) {
        toast.error("Not enough XP yet — go earn some.");
      } else {
        setXp((prev) => prev - item.price);
        setOwned((prev) => [...prev, item.id]);
        toast.success(`Unlocked ${item.name}`);
      }
    } catch {
      toast.error("Could not complete that purchase.");
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="pb-8">
      <PageHeader
        title="Shop"
        subtitle="Spend XP you earned studying"
        back="/"
        action={
          <span className="flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1.5 text-[11px] font-bold text-primary">
            <Sparkles className="h-3.5 w-3.5" /> {xp}
          </span>
        }
      />

      <div className="px-5 pt-5">
        {list.length === 0 ? (
          <EmptyState kubo title="The shop is being stocked" body="Avatars, frames and titles will appear here soon." />
        ) : (
          <div className="grid grid-cols-2 gap-3 sb-stagger">
            {list.map((item) => {
              const isOwned = owned.includes(item.id);
              const affordable = xp >= item.price;
              return (
                <div key={item.id} className={cn("rounded-[24px] border bg-card p-3.5", RARITY[item.rarity] || RARITY.common)}>
                  <div className="flex items-start justify-between">
                    <span className="grid h-11 w-11 place-items-center rounded-2xl bg-secondary text-primary">
                      <Glyph value={item.emoji} className="h-5 w-5" />
                    </span>
                    <span className={cn("rounded-full px-1.5 py-0.5 text-[8.5px] font-bold uppercase", RARITY_LABEL[item.rarity] || RARITY_LABEL.common)}>
                      {item.rarity || "common"}
                    </span>
                  </div>
                  <p className="mt-2 text-[12.5px] font-bold leading-tight">{item.name}</p>
                  <p className="mt-0.5 line-clamp-2 text-[10.5px] leading-snug text-muted-foreground">{item.description}</p>
                  <button
                    type="button"
                    onClick={() => buy(item)}
                    disabled={isOwned || !affordable || busy === item.id}
                    className={cn(
                      "sb-press mt-2.5 flex w-full items-center justify-center gap-1 rounded-xl py-2 text-[11px] font-bold",
                      isOwned
                        ? "bg-primary/10 text-primary"
                        : affordable
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted text-muted-foreground",
                    )}
                  >
                    {busy === item.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
                    {isOwned ? (
                      <>
                        <Check className="h-3.5 w-3.5" /> Owned
                      </>
                    ) : (
                      `${item.price} XP`
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        <p className="mt-4 text-center text-[10.5px] leading-relaxed text-muted-foreground">
          No real money, ever. Everything here is bought with XP you earned by studying.
        </p>
      </div>
    </div>
  );
}
