import { apiFetch } from "./api.ts";
export type Card = {
  word: string;
  meaning: string;
  example: string;
  due: number;
  level: number;
  ready: boolean;
  retry: boolean;
  revision: number;
};
export async function requestDeck(
  card?: Card,
  correct?: boolean,
): Promise<Card[]> {
  const response = await apiFetch(
    "/api/cards" + (card ? "/" + encodeURIComponent(card.word) : ""),
    card
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ correct, revision: card.revision }),
        }
      : {},
  );
  if (response.status === 409 && card) return loadDeck();
  if (!response.ok) throw new Error("Không thể đồng bộ thẻ");
  return response.json();
}
let pending: Promise<Card[]> | undefined;
export function loadDeck() {
  return (pending ??= requestDeck().finally(() => {
    pending = undefined;
  }));
}
