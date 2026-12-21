import { describe, expect, it } from 'vitest';
import { parseCsv } from '../csv';
import { parseVocabularyText, toWords } from '../vocabulary-import';

const notFound = (line: number) =>
  `Рядок ${line}: не знайдено роздільник між словом і перекладом.`;
const incomplete = (line: number) => `Рядок ${line}: слово й переклад мають бути заповнені.`;
const emptyInput = 'Додай хоча б один непорожній рядок зі словом і перекладом.';

describe('parseVocabularyText', () => {
  it.each([
    ['space hyphen space', 'to figure out - з’ясувати', 'to figure out', 'з’ясувати'],
    ['en dash with spaces', 'to figure out – з’ясувати', 'to figure out', 'з’ясувати'],
    ['en dash without spaces', 'serendipity–щаслива випадковість', 'serendipity', 'щаслива випадковість'],
    ['em dash without spaces', 'serendipity—щаслива випадковість', 'serendipity', 'щаслива випадковість'],
    ['colon', 'serendipity:щаслива випадковість', 'serendipity', 'щаслива випадковість'],
    ['colon with spaces', 'serendipity : щаслива випадковість', 'serendipity', 'щаслива випадковість'],
    ['semicolon', 'keep going;продовжувати', 'keep going', 'продовжувати'],
    ['two spaces', 'keep going  продовжувати', 'keep going', 'продовжувати'],
    ['tab', 'keep going\tпродовжувати', 'keep going', 'продовжувати'],
  ])('splits on %s', (_name, line, front, back) => {
    const { words, errors } = parseVocabularyText(line);
    expect(errors).toEqual([]);
    expect(words.map(word => [word.front, word.back])).toEqual([[front, back]]);
  });

  it('uses the first separator match only', () => {
    const [word] = parseVocabularyText('a: b - c').words;
    expect([word?.front, word?.back]).toEqual(['a', 'b - c']);

    const [spaced] = parseVocabularyText('a  b: c').words;
    expect([spaced?.front, spaced?.back]).toEqual(['a', 'b: c']);
  });

  it('returns a fully populated word for each valid line', () => {
    const { words, errors } = parseVocabularyText('to figure out — з’ясувати');
    expect(errors).toEqual([]);
    expect(words).toHaveLength(1);
    expect(words[0]).toMatchObject({ front: 'to figure out', back: 'з’ясувати', level: null, lastSeen: null });
    expect(typeof words[0]?.id).toBe('string');
    expect(words[0]?.id.length).toBeGreaterThan(0);
  });

  it('gives each word a distinct id', () => {
    const { words } = parseVocabularyText('a: b\nc: d\ne: f');
    expect(new Set(words.map(word => word.id)).size).toBe(3);
  });

  it('trims the line and both sides of the separator', () => {
    const [word] = parseVocabularyText('   a : b   ').words;
    expect([word?.front, word?.back]).toEqual(['a', 'b']);
  });

  it.each([
    ['no separator', 'word'],
    ['hyphen without spaces', 'a-b'],
    ['single dash', '-'],
  ])('reports a missing separator: %s', (_name, line) => {
    expect(parseVocabularyText(line)).toEqual({ words: [], errors: [notFound(1)] });
  });

  it.each([
    ['empty translation', 'a: '],
    ['empty word', ': b'],
    ['separator only', '—'],
  ])('reports empty sides: %s', (_name, line) => {
    expect(parseVocabularyText(line)).toEqual({ words: [], errors: [incomplete(1)] });
  });

  it.each([
    ['empty input', ''],
    ['whitespace only', '  \n\t\n'],
  ])('asks for at least one line: %s', (_name, input) => {
    expect(parseVocabularyText(input)).toEqual({ words: [], errors: [emptyInput] });
  });

  it('keeps valid lines and reports only the invalid ones', () => {
    const { words, errors } = parseVocabularyText('a: b\nbad\nc: d');
    expect(words.map(word => [word.front, word.back])).toEqual([
      ['a', 'b'],
      ['c', 'd'],
    ]);
    expect(errors).toEqual([notFound(2)]);
  });

  it('counts line numbers including blank lines', () => {
    expect(parseVocabularyText('a: b\n\nbad').errors).toEqual([notFound(3)]);
  });

  it('returns every error instead of capping them', () => {
    const input = Array.from({ length: 6 }, () => 'bad').join('\n');
    expect(parseVocabularyText(input).errors).toEqual([1, 2, 3, 4, 5, 6].map(notFound));
  });

  it('parses the textarea placeholder example', () => {
    const { words, errors } = parseVocabularyText(
      'to figure out — з’ясувати\nserendipity: щаслива випадковість\nkeep going; продовжувати',
    );
    expect(errors).toEqual([]);
    expect(words.map(word => [word.front, word.back])).toEqual([
      ['to figure out', 'з’ясувати'],
      ['serendipity', 'щаслива випадковість'],
      ['keep going', 'продовжувати'],
    ]);
  });

  it('handles CRLF input', () => {
    const { words, errors } = parseVocabularyText('a: b\r\nc: d\r\n');
    expect(words.map(word => [word.front, word.back])).toEqual([
      ['a', 'b'],
      ['c', 'd'],
    ]);
    expect(errors).toEqual([]);
  });
});

describe('toWords', () => {
  it('returns no words for empty rows', () => {
    expect(toWords([])).toEqual([]);
  });

  it.each([
    ['English header', [['Word', 'Translation']]],
    ['case-insensitive header', [['WORD', 'TRANSLATION']]],
    ['Ukrainian header', [['Слово', 'Переклад']]],
    ['phrase/meaning header', [['phrase', 'meaning']]],
    ['term/definition-ish header', [['Term', 'translation']]],
  ])('detects and skips the header: %s', (_name, rows) => {
    expect(toWords([...rows, ['cat', 'кіт']]).map(word => word.front)).toEqual(['cat']);
  });

  it('does not treat a partially matching first row as a header', () => {
    expect(toWords([['Word', 'Cat'], ['dog', 'пес']]).map(word => word.front)).toEqual(['Word', 'dog']);
  });

  it('keeps rows without a header', () => {
    const words = toWords([['cat', 'кіт']]);
    expect(words.map(word => [word.front, word.back])).toEqual([['cat', 'кіт']]);
  });

  it('requires both of the first two columns to be non-empty', () => {
    const rows = [['cat'], ['', 'b'], ['a', ''], ['   ', 'b'], ['dog', 'пес']];
    expect(toWords(rows).map(word => [word.front, word.back])).toEqual([['dog', 'пес']]);
  });

  it('keeps the original cell text without trimming it', () => {
    const [word] = toWords([[' a ', ' b ']]);
    expect([word?.front, word?.back]).toEqual([' a ', ' b ']);
  });

  it.each([
    ['1', 1],
    ['2', 2],
    ['3', 3],
    [' 2 ', 2],
    ['1.0', 1],
    ['0', null],
    ['4', null],
    ['abc', null],
    ['', null],
  ])('maps level %j to %j', (raw, expected) => {
    const [word] = toWords([['cat', 'кіт', raw]]);
    expect(word?.level).toBe(expected);
  });

  it('leaves the level null when the third column is missing', () => {
    const [word] = toWords([['cat', 'кіт']]);
    expect(word?.level).toBeNull();
  });

  it.each([
    ['1', '1899-12-31T00:00:00.000Z'],
    ['2', '1900-01-01T00:00:00.000Z'],
    ['43831', '2020-01-01T00:00:00.000Z'],
    ['43831.5', '2020-01-01T12:00:00.000Z'],
  ])('parses Excel serial date %s', (raw, expected) => {
    const [word] = toWords([['cat', 'кіт', '', raw]]);
    expect(word?.lastSeen).toBe(expected);
  });

  it.each([
    ['2024-05-06', '2024-05-06T00:00:00.000Z'],
    ['2024-05-06T10:00:00Z', '2024-05-06T10:00:00.000Z'],
  ])('parses an ISO date %s', (raw, expected) => {
    const [word] = toWords([['cat', 'кіт', '', raw]]);
    expect(word?.lastSeen).toBe(expected);
  });

  it.each([
    ['not a date'],
    [''],
    ['-'],
    ['2024-13-45'],
  ])('returns null for an invalid date %j', raw => {
    const [word] = toWords([['cat', 'кіт', '', raw]]);
    expect(word?.lastSeen).toBeNull();
  });

  it('leaves lastSeen null when the fourth column is missing', () => {
    const [word] = toWords([['cat', 'кіт', '2']]);
    expect(word?.lastSeen).toBeNull();
  });

  it('imports a CSV sheet with a header, levels and dates', () => {
    const csv = [
      'Word,Translation,Level,Last seen',
      'to figure out,з’ясувати,3,43831',
      '"serendipity, luck",щаслива випадковість,2,2024-05-06',
      'keep going,продовжувати,9,bad date',
      'no translation,',
    ].join('\r\n');
    const words = toWords(parseCsv(csv));
    expect(words.map(word => [word.front, word.back, word.level, word.lastSeen])).toEqual([
      ['to figure out', 'з’ясувати', 3, '2020-01-01T00:00:00.000Z'],
      ['serendipity, luck', 'щаслива випадковість', 2, '2024-05-06T00:00:00.000Z'],
      ['keep going', 'продовжувати', null, null],
    ]);
  });

  it('builds full words with distinct ids', () => {
    const words = toWords([
      ['word', 'translation', 'level', 'date'],
      ['cat', 'кіт', '2', '43831'],
      ['dog', 'пес', '3', '2024-05-06'],
    ]);
    expect(words).toHaveLength(2);
    expect(words[0]).toMatchObject({
      front: 'cat',
      back: 'кіт',
      level: 2,
      lastSeen: '2020-01-01T00:00:00.000Z',
    });
    expect(words[1]).toMatchObject({
      front: 'dog',
      back: 'пес',
      level: 3,
      lastSeen: '2024-05-06T00:00:00.000Z',
    });
    expect(new Set(words.map(word => word.id)).size).toBe(2);
  });
});
