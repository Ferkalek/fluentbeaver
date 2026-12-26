import { franc, francAll } from 'franc';
import { isLanguageCode, normalizeLanguageCode } from './languages';

// franc returns ISO 639-3 codes. Map the ones supported by the language catalogue
// to our short codes.
const FRANC_TO_LANGUAGE: Record<string, string> = {
  eng: 'en',
  ukr: 'uk',
  rus: 'ru',
  spa: 'es',
  fra: 'fr',
  deu: 'de',
  ita: 'it',
  por: 'pt',
  pol: 'pl',
  nld: 'nl',
  ces: 'cs',
  slk: 'sk',
  ron: 'ro',
  hun: 'hu',
  bul: 'bg',
  ell: 'el',
  tur: 'tr',
  swe: 'sv',
  nob: 'no',
  nno: 'no',
  dan: 'da',
  fin: 'fi',
  heb: 'he',
  arb: 'ar',
  pes: 'fa',
  prs: 'fa',
  hin: 'hi',
  jpn: 'ja',
  kor: 'ko',
  cmn: 'zh',
  vie: 'vi',
  tha: 'th',
  ind: 'id',
  kat: 'ka',
  hye: 'hy',
  ben: 'bn',
};

const FRANC_ONLY = Object.keys(FRANC_TO_LANGUAGE);

const NON_LATIN_LETTER =
  /[\u0370-\u10ff\u0590-\u1cff\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/u;

const NON_LATIN_CODES = new Set([
  'uk',
  'ru',
  'bg',
  'el',
  'he',
  'ar',
  'fa',
  'hi',
  'ja',
  'ko',
  'zh',
  'ka',
  'hy',
  'bn',
  'th',
]);

const LATIN_TOKEN_PATTERN =
  /[a-zà-öø-ÿßœąćęłńóśźżčďěňřšťůýžğışöüäçãõâêîôûùéèìòåæø]+/g;

const LATIN_CHAR_HINTS: Record<string, RegExp> = {
  pl: /[ąćęłńśźż]/g,
  cs: /[řěů]/g,
  sk: /[ľĺŕ]/g,
  ro: /[ășțşţ]/g,
  hu: /[őű]/g,
  tr: /[ğış]/g,
  es: /[ñ¿¡]/g,
  pt: /[ãõ]/g,
  fr: /[œÿ]/g,
  de: /[ß]/g,
};

// Very short word lists are too ambiguous for trigram detection alone.
// These common words and function words provide strong short-text signals.
const LATIN_WORD_HINTS: Record<string, readonly string[]> = {
  en: [
    'the', 'and', 'of', 'to', 'in', 'is', 'that', 'it', 'for', 'with', 'as', 'was',
    'on', 'are', 'this', 'be', 'or', 'by', 'not', 'you', 'from', 'at', 'an', 'have',
    'has', 'had', 'but', 'they', 'we', 'he', 'she', 'his', 'her', 'their', 'what',
    'when', 'where', 'which', 'who', 'how', 'why', 'can', 'will', 'would', 'could',
    'should', 'do', 'does', 'did', 'my', 'your', 'our', 'me', 'him', 'them', 'there',
    'here', 'all', 'any', 'some', 'more', 'most', 'other', 'into', 'over', 'after',
    'before', 'about', 'up', 'down', 'out', 'off', 'again', 'then', 'than', 'so',
    'if', 'no', 'yes', 'hello', 'hi', 'goodbye', 'please', 'thank', 'thanks', 'sorry',
    'good', 'bad', 'big', 'small', 'new', 'old', 'long', 'short', 'high', 'low',
    'hot', 'cold', 'warm', 'happy', 'sad', 'love', 'like', 'want', 'need', 'know',
    'think', 'see', 'look', 'watch', 'hear', 'listen', 'speak', 'say', 'tell', 'ask',
    'answer', 'read', 'write', 'learn', 'teach', 'study', 'work', 'play', 'run',
    'walk', 'go', 'come', 'get', 'give', 'take', 'make', 'use', 'find', 'keep',
    'figure', 'flower', 'car', 'dog', 'cat', 'house', 'home', 'apple', 'water',
    'book', 'table', 'friend', 'morning', 'day', 'night', 'week', 'month', 'year',
    'time', 'world', 'green', 'red', 'blue', 'black', 'white', 'yellow', 'tree',
    'school', 'teacher', 'student', 'food', 'bread', 'milk', 'city', 'street',
    'road', 'open', 'close', 'door', 'window', 'room', 'man', 'woman', 'boy',
    'girl', 'child', 'people', 'family', 'mother', 'father', 'brother', 'sister',
    'hand', 'head', 'eye', 'face', 'money', 'name', 'word', 'language', 'english',
  ],
  es: [
    'el', 'la', 'los', 'las', 'de', 'del', 'que', 'y', 'en', 'un', 'una', 'por',
    'para', 'con', 'no', 'se', 'al', 'es', 'son', 'como', 'lo', 'su', 'sus', 'más',
    'pero', 'hola', 'gracias', 'gato', 'perro', 'casa', 'bueno', 'malo', 'día',
    'noche', 'amigo', 'amor', 'libro', 'agua', 'comida', 'ciudad', 'calle', 'abrir',
    'cerrar', 'puerta', 'ventana', 'coche', 'flor', 'árbol', 'escuela', 'maestro',
    'niño', 'niña', 'hombre', 'mujer', 'familia', 'madre', 'padre', 'tiempo', 'mundo',
    'verde', 'rojo', 'azul', 'blanco', 'negro', 'grande', 'pequeño', 'nuevo', 'viejo',
    'feliz', 'triste', 'buenos', 'tardes',
  ],
  fr: [
    'le', 'la', 'les', 'de', 'des', 'du', 'un', 'une', 'et', 'est', 'en', 'que',
    'qui', 'pour', 'pas', 'avec', 'sur', 'dans', 'ce', 'cette', 'sont', 'il', 'elle',
    'nous', 'vous', 'ils', 'elles', 'je', 'tu', 'mon', 'ma', 'mes', 'ton', 'ta',
    'son', 'sa', 'ses', 'au', 'aux', 'mais', 'ou', 'où', 'bonjour', 'merci', 'salut',
    'chat', 'chien', 'maison', 'fleur', 'voiture', 'livre', 'eau', 'pain', 'ville',
    'rue', 'porte', 'fenêtre', 'arbre', 'école', 'professeur', 'enfant', 'homme',
    'femme', 'famille', 'mère', 'père', 'temps', 'monde', 'vert', 'rouge', 'bleu',
    'blanc', 'noir', 'grand', 'petit', 'nouveau', 'vieux', 'heureux', 'triste',
    'ami', 'amour', 'bon', 'mauvais', 'jour', 'nuit',
  ],
  de: [
    'der', 'die', 'das', 'den', 'dem', 'des', 'ein', 'eine', 'einen', 'und', 'ist',
    'sind', 'nicht', 'hier', 'mit', 'von', 'zu', 'im', 'in', 'auf', 'für', 'als',
    'auch', 'es', 'er', 'sie', 'wir', 'ihr', 'ich', 'du', 'mein', 'dein', 'sein',
    'aber', 'oder', 'wo', 'wie', 'was', 'wer', 'warum', 'danke', 'guten', 'tag',
    'morgen', 'hund', 'katze', 'haus', 'blume', 'auto', 'buch', 'wasser', 'brot',
    'stadt', 'straße', 'tür', 'fenster', 'baum', 'schule', 'lehrer', 'kind', 'mann',
    'frau', 'familie', 'mutter', 'vater', 'zeit', 'welt', 'grün', 'rot', 'blau',
    'weiß', 'schwarz', 'groß', 'klein', 'neu', 'alt', 'glücklich', 'traurig',
    'freund', 'liebe', 'gut', 'schlecht', 'nacht', 'bitte', 'hallo', 'tschüss',
  ],
  it: [
    'il', 'lo', 'la', 'i', 'gli', 'le', 'di', 'del', 'della', 'dei', 'delle', 'che',
    'e', 'è', 'in', 'un', 'una', 'per', 'con', 'non', 'si', 'al', 'alla', 'come',
    'più', 'ma', 'ciao', 'grazie', 'gatto', 'cane', 'casa', 'fiore', 'macchina',
    'libro', 'acqua', 'pane', 'città', 'strada', 'porta', 'finestra', 'albero',
    'scuola', 'insegnante', 'bambino', 'uomo', 'donna', 'famiglia', 'madre', 'padre',
    'tempo', 'mondo', 'verde', 'rosso', 'blu', 'bianco', 'nero', 'grande', 'piccolo',
    'nuovo', 'vecchio', 'felice', 'triste', 'amico', 'amore', 'buono', 'cattivo',
    'giorno', 'notte', 'buongiorno', 'buonasera', 'nella',
  ],
  pt: [
    'o', 'a', 'os', 'as', 'na', 'de', 'do', 'da', 'dos', 'das', 'que', 'e', 'em',
    'um', 'uma', 'por', 'para', 'com', 'não', 'se', 'ao', 'é', 'são', 'como', 'mais',
    'mas', 'olá', 'obrigado', 'obrigada', 'gato', 'cão', 'casa', 'flor', 'carro',
    'livro', 'água', 'pão', 'cidade', 'rua', 'porta', 'janela', 'árvore', 'escola',
    'professor', 'criança', 'homem', 'mulher', 'família', 'mãe', 'pai', 'tempo',
    'mundo', 'verde', 'vermelho', 'azul', 'branco', 'preto', 'grande', 'pequeno',
    'novo', 'velho', 'feliz', 'triste', 'amigo', 'amor', 'bom', 'mau', 'dia', 'noite',
  ],
  pl: [
    'i', 'w', 'z', 'na', 'do', 'nie', 'się', 'że', 'to', 'jest', 'są', 'jak', 'ale',
    'czy', 'za', 'dla', 'od', 'po', 'pod', 'nad', 'przez', 'przy', 'o', 'a', 'kot',
    'pies', 'dom', 'domu', 'kwiat', 'samochód', 'książka', 'woda', 'chleb', 'miasto',
    'ulica', 'drzwi', 'okno', 'drzewo', 'szkoła', 'nauczyciel', 'dziecko',
    'mężczyzna', 'kobieta', 'rodzina', 'matka', 'ojciec', 'czas', 'świat', 'zielony',
    'czerwony', 'niebieski', 'biały', 'czarny', 'duży', 'mały', 'nowy', 'stary',
    'szczęśliwy', 'smutny', 'przyjaciel', 'miłość', 'dobry', 'zły', 'dzień', 'noc',
    'dziękuję', 'cześć', 'tak',
  ],
  nl: [
    'de', 'het', 'een', 'en', 'is', 'zijn', 'niet', 'hier', 'met', 'van', 'voor',
    'op', 'in', 'ik', 'jij', 'hij', 'zij', 'wij', 'jullie', 'mijn', 'jouw', 'haar',
    'ons', 'maar', 'of', 'waar', 'hoe', 'wat', 'wie', 'waarom', 'hallo', 'dank',
    'bedankt', 'kat', 'hond', 'huis', 'bloem', 'auto', 'boek', 'water', 'brood',
    'stad', 'straat', 'deur', 'raam', 'boom', 'school', 'leraar', 'kind', 'man',
    'vrouw', 'familie', 'moeder', 'vader', 'tijd', 'wereld', 'groen', 'rood', 'blauw',
    'wit', 'zwart', 'groot', 'klein', 'nieuw', 'oud', 'blij', 'verdrietig', 'vriend',
    'liefde', 'goed', 'slecht', 'dag', 'nacht', 'alsjeblieft',
  ],
  tr: [
    've', 'bir', 'bu', 'şu', 'için', 'ile', 'de', 'da', 'ne', 'nasıl', 'neden',
    'evet', 'hayır', 'merhaba', 'teşekkürler', 'teşekkür', 'günaydın', 'iyi', 'gün',
    'gece', 'ev', 'çiçek', 'araba', 'kitap', 'su', 'ekmek', 'şehir', 'sokak', 'kapı',
    'pencere', 'ağaç', 'okul', 'öğretmen', 'çocuk', 'adam', 'kadın', 'aile', 'anne',
    'baba', 'zaman', 'dünya', 'yeşil', 'kırmızı', 'mavi', 'beyaz', 'siyah', 'büyük',
    'küçük', 'yeni', 'eski', 'mutlu', 'üzgün', 'arkadaş', 'sevgi', 'güzel', 'kötü',
  ],
  sv: [
    'och', 'att', 'det', 'som', 'en', 'ett', 'på', 'är', 'av', 'för', 'med', 'till',
    'den', 'inte', 'om', 'jag', 'du', 'han', 'hon', 'vi', 'de', 'hej', 'tack', 'katt',
    'hund', 'hus', 'blomma', 'bil', 'bok', 'vatten', 'bröd', 'stad', 'gata', 'dörr',
    'fönster', 'träd', 'skola', 'lärare', 'barn', 'man', 'kvinna', 'familj', 'mamma',
    'pappa', 'tid', 'värld', 'grön', 'röd', 'blå', 'vit', 'svart', 'stor', 'liten',
    'ny', 'gammal', 'glad', 'ledsen', 'vän', 'kärlek', 'bra', 'dålig', 'dag', 'natt',
  ],
  no: [
    'og', 'å', 'det', 'som', 'en', 'et', 'på', 'er', 'av', 'for', 'med', 'til', 'den',
    'ikke', 'om', 'jeg', 'du', 'han', 'hun', 'vi', 'de', 'hei', 'takk', 'katt', 'hund',
    'hus', 'blomst', 'bil', 'bok', 'vann', 'brød', 'by', 'gate', 'dør', 'vindu', 'tre',
    'skole', 'lærer', 'barn', 'mann', 'kvinne', 'familie', 'mor', 'far', 'tid',
    'verden', 'grønn', 'rød', 'blå', 'hvit', 'svart', 'stor', 'liten', 'ny', 'gammel',
    'glad', 'trist', 'venn', 'kjærlighet', 'god', 'dårlig', 'dag', 'natt',
  ],
  da: [
    'og', 'at', 'det', 'som', 'en', 'et', 'på', 'er', 'af', 'for', 'med', 'til', 'den',
    'ikke', 'om', 'jeg', 'du', 'han', 'hun', 'vi', 'de', 'hej', 'tak', 'kat', 'hund',
    'hus', 'blomst', 'bil', 'bog', 'vand', 'brød', 'by', 'gade', 'dør', 'vindue', 'træ',
    'skole', 'lærer', 'barn', 'mand', 'kvinde', 'familie', 'mor', 'far', 'tid',
    'verden', 'grøn', 'rød', 'blå', 'hvid', 'sort', 'stor', 'lille', 'ny', 'gammel',
    'glad', 'trist', 'ven', 'kærlighed', 'god', 'dårlig', 'dag', 'nat',
  ],
  fi: [
    'ja', 'on', 'ei', 'se', 'että', 'kuin', 'joka', 'tämä', 'tuo', 'minä', 'sinä',
    'hän', 'me', 'te', 'he', 'minun', 'sinun', 'hänen', 'mutta', 'tai', 'missä',
    'miten', 'mitä', 'kuka', 'miksi', 'hei', 'kiitos', 'kissa', 'koira', 'talo',
    'kukka', 'auto', 'kirja', 'vesi', 'leipä', 'kaupunki', 'katu', 'ovi', 'ikkuna',
    'puu', 'koulu', 'opettaja', 'lapsi', 'mies', 'nainen', 'perhe', 'äiti', 'isä',
    'aika', 'maailma', 'vihreä', 'punainen', 'sininen', 'valkoinen', 'musta', 'suuri',
    'pieni', 'uusi', 'vanha', 'iloinen', 'surullinen', 'ystävä', 'rakkaus', 'hyvä',
    'huono', 'päivä', 'yö',
  ],
};

const LATIN_WORD_SETS: Record<string, ReadonlySet<string>> = Object.fromEntries(
  Object.entries(LATIN_WORD_HINTS).map(([code, words]) => [code, new Set(words)]),
);

const CYRILLIC_LANGUAGES = new Set(['uk', 'ru', 'bg']);

function detectByFranc(sample: string, preferred: readonly string[] = []): string | null {
  const detected = franc(sample, { only: FRANC_ONLY, minLength: 1 });
  let mapped = FRANC_TO_LANGUAGE[detected];
  if (!mapped || !isLanguageCode(mapped)) return null;

  // Resolve Cyrillic languages that share many trigrams using letters unique
  // to Ukrainian or Russian. When a word has no distinguishing letters (e.g.
  // “проблема”), prefer the language already expected in this context.
  if (mapped === 'uk' || mapped === 'ru' || mapped === 'bg') {
    if (/[іїєґ]/.test(sample)) mapped = 'uk';
    else if (/[ыэё]/.test(sample)) mapped = 'ru';
    else {
      const preferredCyrillic = preferred.find((code) => CYRILLIC_LANGUAGES.has(code));
      if (preferredCyrillic) mapped = preferredCyrillic;
    }
  }

  // franc often picks Persian for short Arabic text; use Persian-specific
  // letters to tell the two apart.
  if (mapped === 'fa' && !/[پچژگ]/.test(sample)) return 'ar';

  return mapped;
}

function detectLatinLanguage(
  sample: string,
  preferred: readonly string[],
): string | null {
  if (!/[a-zà-öø-ÿßœąćęłńóśźżčďěňřšťůýžğışöüäçãõâêîôûùéèìòåæø]/i.test(sample)) {
    return null;
  }

  const tokens = new Set(sample.match(LATIN_TOKEN_PATTERN) ?? []);
  const scores: Array<[string, number]> = [];

  for (const [code, words] of Object.entries(LATIN_WORD_SETS)) {
    let score = 0;
    for (const token of tokens) {
      if (words.has(token)) score += 1;
    }
    const charHints = LATIN_CHAR_HINTS[code];
    if (charHints) {
      const matches = sample.match(charHints)?.length ?? 0;
      score += Math.min(3, matches * 2);
    }
    if (score > 0) scores.push([code, score]);
  }

  scores.sort((a, b) => b[1] - a[1]);
  if (scores.length > 0) {
    const topScore = scores[0][1];
    const tied = scores.filter(([, score]) => score === topScore).map(([code]) => code);
    if (tied.length === 1) return tied[0];
    const preferredTie = tied.find((code) => preferred.includes(code));
    if (preferredTie) return preferredTie;
    const francTie = detectByFranc(sample, preferred);
    if (francTie && tied.includes(francTie)) return francTie;
    return tied[0];
  }

  if (sample.replace(/\s+/g, '').length >= 24) {
    return detectByFranc(sample, preferred);
  }

  const preferredLatin = preferred.filter((code) => !NON_LATIN_CODES.has(code));
  if (preferredLatin.length === 1) return preferredLatin[0];

  const ranked = francAll(sample, { only: FRANC_ONLY, minLength: 1 });
  if (ranked.length > 1 && ranked[0][1] - ranked[1][1] >= 0.25) {
    return detectByFranc(sample, preferred);
  }

  return null;
}

export function detectLanguage(
  texts: readonly string[],
  preferred: readonly string[] = [],
): string | null {
  const sample = texts
    .filter(Boolean)
    .slice(0, 120)
    .join(' ')
    .toLowerCase();

  if (!sample.trim()) return null;

  if (!NON_LATIN_LETTER.test(sample)) {
    return detectLatinLanguage(sample, preferred);
  }

  return detectByFranc(sample, preferred);
}

export function detectLanguagePair(
  fronts: readonly string[],
  backs: readonly string[],
  preferred: readonly string[] = [],
): { front: string | null; back: string | null } {
  return {
    front: detectLanguage(fronts, preferred),
    back: detectLanguage(backs, preferred),
  };
}

export function normalizeDetectedLanguage(value: string | null): string | null {
  const normalized = normalizeLanguageCode(value);
  return isLanguageCode(normalized) ? normalized : null;
}
