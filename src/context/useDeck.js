import { useContext } from "react";
import { DeckContext } from "./deck-context";

export function useDeck() {
  const context = useContext(DeckContext);

  if (!context) {
    throw new Error("useDeck must be used inside DeckProvider");
  }

  return context;
}
