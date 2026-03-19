import { getWordsByDeck } from "../services/storage";

const FILENAME = "words.txt"

export async function exportWords(collection) {
    const all = await getWordsByDeck(collection)
    
    const string = all.map(word => [word.polish, word.english].join(';')).join("\n")

    createExportLink(string)
}

function createExportLink(data) {
  const blob = new Blob([data], { type: "text/plain" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.download = FILENAME;
  link.href = url;
  link.click();
}
