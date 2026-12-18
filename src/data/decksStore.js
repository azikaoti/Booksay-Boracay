const STORAGE_KEY = "booksay_boracay_decks_v1";
const UPDATE_EVENT = "booksay-decks-updated";

export const DEFAULT_FOLDERS = [
  "Lesson 1 · White Beach Greetings",
  "Lesson 2 · Paraw & Directions",
  "Everyday Phrases",
];

export const INITIAL_DECKS = [
  {
    id: "deck-1",
    title: "Boracay Phrases",
    subject: "Aklanon & Tagalog",
    folder: "Lesson 1 · White Beach Greetings",
    emoji: "🌴",
    cards: [
      { id: "c-1", front: "Maayong aga", back: "Good morning", mastered: true },
      { id: "c-2", front: "Salamat gid", back: "Thank you very much", mastered: false },
      { id: "c-3", front: "Diin ro beach?", back: "Where is the beach?", mastered: false },
    ],
    card_count: 3,
    mastered_count: 1,
    last_reviewed: "2026-12-18T08:00:00Z",
  },
];

function normalizeDeck(deck) {
  const cards = Array.isArray(deck.cards) ? deck.cards : [];
  const computedCount = cards.length;
  const computedMastered = cards.filter((c) => Boolean(c.mastered)).length;
  const cardCount = cards.length > 0 ? computedCount : Number(deck.card_count) || 0;
  const masteredCount =
    cards.length > 0
      ? computedMastered
      : Math.min(cardCount, Number(deck.mastered_count) || 0);

  return {
    ...deck,
    folder: typeof deck.folder === "string" && deck.folder.trim() ? deck.folder.trim() : "Everyday Phrases",
    cards,
    card_count: cardCount,
    mastered_count: masteredCount,
  };
}

export function loadDecks() {
  if (typeof window === "undefined") return INITIAL_DECKS.map(normalizeDeck);
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seeded = INITIAL_DECKS.map(normalizeDeck);
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return INITIAL_DECKS.map(normalizeDeck);
    return parsed.map(normalizeDeck);
  } catch {
    return INITIAL_DECKS.map(normalizeDeck);
  }
}

export function saveDecks(decks) {
  const normalized = (Array.isArray(decks) ? decks : []).map(normalizeDeck);
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
      window.dispatchEvent(new Event(UPDATE_EVENT));
    } catch {}
  }
  return normalized;
}

export function addCardToDeck(deckId, front, back) {
  const cleanFront = String(front || "").trim();
  const cleanBack = String(back || "").trim();
  if (!cleanFront || !cleanBack) return null;

  const current = loadDecks();
  let addedCard = null;
  const next = current.map((deck) => {
    if (deck.id !== deckId) return deck;
    addedCard = {
      id: `card-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      front: cleanFront,
      back: cleanBack,
      mastered: false,
    };
    return normalizeDeck({
      ...deck,
      cards: [...(deck.cards || []), addedCard],
      last_reviewed: new Date().toISOString(),
    });
  });

  saveDecks(next);
  return addedCard;
}

export function toggleCardMastered(deckId, cardId) {
  const current = loadDecks();
  const next = current.map((deck) => {
    if (deck.id !== deckId) return deck;
    const cards = (deck.cards || []).map((c) =>
      c.id === cardId ? { ...c, mastered: !c.mastered } : c
    );
    return normalizeDeck({
      ...deck,
      cards,
      last_reviewed: new Date().toISOString(),
    });
  });
  return saveDecks(next);
}

export function moveDeckToFolder(deckId, folderName) {
  const cleanFolder = String(folderName || "").trim() || "Everyday Phrases";
  const current = loadDecks();
  const next = current.map((deck) =>
    deck.id === deckId ? normalizeDeck({ ...deck, folder: cleanFolder }) : deck
  );
  return saveDecks(next);
}


export function saveFlashcardsToLessonFolder({ title, subject = "Lesson Cards", folder = "Everyday Phrases", emoji = "📚", cards = [] }) {
  const cleanTitle = String(title || "Lesson Deck").trim() || "Lesson Deck";
  const cleanFolder = String(folder || "Everyday Phrases").trim() || "Everyday Phrases";
  const normalizedCards = (Array.isArray(cards) ? cards : [])
    .map((c, idx) => {
      const front = String(c?.front ?? c?.term ?? c?.word ?? "").trim();
      const back = String(c?.back ?? c?.meaning ?? c?.definition ?? "").trim();
      if (!front || !back) return null;
      return {
        id: c?.id || `lcard-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
        front,
        back,
        mastered: Boolean(c?.mastered),
      };
    })
    .filter(Boolean);

  const current = loadDecks();
  const existingIdx = current.findIndex(
    (d) => d.title.toLowerCase() === cleanTitle.toLowerCase() && (d.folder || "Everyday Phrases") === cleanFolder
  );

  let next;
  if (existingIdx >= 0) {
    next = current.map((d, i) =>
      i === existingIdx
        ? normalizeDeck({
            ...d,
            cards: [...(d.cards || []), ...normalizedCards],
            last_reviewed: new Date().toISOString(),
          })
        : d
    );
  } else {
    const newDeck = normalizeDeck({
      id: `deck-${Date.now()}`,
      title: cleanTitle,
      subject,
      folder: cleanFolder,
      emoji,
      cards: normalizedCards,
      card_count: normalizedCards.length,
      mastered_count: normalizedCards.filter((c) => c.mastered).length,
      last_reviewed: new Date().toISOString(),
    });
    next = [newDeck, ...current];
  }

  return saveDecks(next);
}

export function subscribeDecks(listener) {
  if (typeof window === "undefined") return () => {};
  const onChange = () => listener(loadDecks());
  window.addEventListener(UPDATE_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(UPDATE_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}
