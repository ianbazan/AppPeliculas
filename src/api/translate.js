// Traducción de textos (reseñas).
// 1) Traductor integrado del navegador (Chrome 138+): gratis, sin clave y en el propio dispositivo.
// 2) MyMemory (api.mymemory.translated.net): gratis y sin clave, con límite diario por IP
//    y máximo ~500 bytes por petición, por eso el texto se envía en trozos.

const cache = new Map();
const MAX_BYTES = 450;
const encoder = new TextEncoder();
const bytes = (s) => encoder.encode(s).length;

/** Divide el texto en trozos de menos de MAX_BYTES respetando oraciones y palabras. */
function chunkText(text) {
  const sentences = text.match(/[^.!?\n]+[.!?]*\s*|\n+/g) || [text];
  const chunks = [];
  let current = '';
  const push = (piece) => {
    if (bytes(current + piece) <= MAX_BYTES) {
      current += piece;
      return;
    }
    if (current) chunks.push(current);
    current = '';
    if (bytes(piece) <= MAX_BYTES) {
      current = piece;
      return;
    }
    // Oración demasiado larga: se corta por palabras.
    piece.split(/(\s+)/).forEach((word) => {
      if (bytes(current + word) > MAX_BYTES) {
        chunks.push(current);
        current = '';
      }
      current += word;
    });
  };
  sentences.forEach(push);
  if (current) chunks.push(current);
  return chunks;
}

function decodeEntities(html) {
  return new DOMParser().parseFromString(html, 'text/html').documentElement.textContent || '';
}

async function withBrowserTranslator(text, from, to) {
  const Translator = window.Translator;
  if (!Translator) return null;
  try {
    const availability = await Translator.availability({ sourceLanguage: from, targetLanguage: to });
    if (availability === 'unavailable') return null;
    const translator = await Translator.create({ sourceLanguage: from, targetLanguage: to });
    return await translator.translate(text);
  } catch {
    return null;
  }
}

async function withMyMemory(text, from, to) {
  const parts = [];
  for (const chunk of chunkText(text)) {
    if (!chunk.trim()) {
      parts.push(chunk);
      continue;
    }
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(chunk)}&langpair=${from}|${to}`;
    const res = await fetch(url);
    const data = await res.json();
    if (Number(data.responseStatus) !== 200) throw new Error(data.responseDetails || 'Translation failed');
    // Conserva los espacios y saltos de línea del original.
    const lead = chunk.match(/^\s*/)[0];
    const trail = chunk.match(/\s*$/)[0];
    parts.push(lead + decodeEntities(data.responseData.translatedText).trim() + trail);
  }
  return parts.join('');
}

export async function translateText(text, from, to) {
  const key = `${from}|${to}|${text}`;
  if (cache.has(key)) return cache.get(key);
  const result = (await withBrowserTranslator(text, from, to)) ?? (await withMyMemory(text, from, to));
  cache.set(key, result);
  return result;
}

const MARKERS = {
  es: ['que', 'de', 'la', 'el', 'y', 'es', 'una', 'los', 'las', 'por', 'con', 'para', 'muy', 'pero', 'película', 'del', 'se', 'lo', 'como', 'más'],
  en: ['the', 'and', 'is', 'of', 'to', 'it', 'this', 'that', 'with', 'movie', 'film', 'was', 'but', 'for', 'you', 'are', 'his', 'her', 'not', 'very'],
};

/** Detecta si un texto está en español o en inglés contando palabras frecuentes. */
export function detectLanguage(text, fallback = 'en') {
  const words = text.toLowerCase().match(/[a-záéíóúñü]+/g) || [];
  const counts = { es: 0, en: 0 };
  const sets = { es: new Set(MARKERS.es), en: new Set(MARKERS.en) };
  words.slice(0, 400).forEach((w) => {
    if (sets.es.has(w)) counts.es += 1;
    if (sets.en.has(w)) counts.en += 1;
  });
  if (counts.es === counts.en) return fallback;
  return counts.es > counts.en ? 'es' : 'en';
}
