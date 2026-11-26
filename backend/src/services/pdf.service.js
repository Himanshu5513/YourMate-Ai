const pdfParse = require("pdf-parse");

// PDF -> text -> chhote chunks
async function extractChunks(buffer, chunkSize = 1000) {
  const data = await pdfParse(buffer);
  const text = data.text.replace(/\s+/g, " ").trim();

  const chunks = [];
  for (let i = 0; i < text.length; i += chunkSize) {
    chunks.push(text.slice(i, i + chunkSize));
  }
  return { chunks, pages: data.numpages };
}

// Simple search: question ke words jis chunk me zyada milein, wo chunk relevant.
function findRelevantChunks(chunks, question, topK = 4) {
  const words = question
    .toLowerCase()
    .split(/\W+/)
    .filter((w) => w.length > 2);
 
  return chunks
    .map((chunk) => {
      const lower = chunk.toLowerCase();
      const score = words.reduce((s, w) => s + (lower.includes(w) ? 1 : 0), 0);
      return { chunk, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, topK)
    .map((x) => x.chunk);
}

module.exports = { extractChunks, findRelevantChunks };
