export function normalizeAnswer(text) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[’'.,?!…]/g, '')      
    .replace(/\s+/g, '')       
}
