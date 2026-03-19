import { useMemo, useState } from "react";
import { DEFAULT_COLLECTION } from "../services/storage";
import { DeckContext } from "./deck-context";

export function DeckProvider({ children }) {
  const [activeDeck, setActiveDeck] = useState(DEFAULT_COLLECTION);

  const value = useMemo(
    () => ({
      activeDeck,
      setActiveDeck,
    }),
    [activeDeck]
  );

  return <DeckContext.Provider value={value}>{children}</DeckContext.Provider>;
}
