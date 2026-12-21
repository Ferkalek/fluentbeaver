import { describe, expect, it } from 'vitest';
import { parseCsv } from '../csv';

describe('parseCsv', () => {
  it('splits a simple two-column CSV', () => {
    expect(parseCsv('word,translation\ncat,кіт')).toEqual([
      ['word', 'translation'],
      ['cat', 'кіт'],
    ]);
  });

  it('keeps commas inside quotes in one cell', () => {
    expect(parseCsv('a,"b,c"')).toEqual([['a', 'b,c']]);
    expect(parseCsv('"one, two",three,four')).toEqual([['one, two', 'three', 'four']]);
  });

  it('unescapes doubled quotes inside quoted cells', () => {
    expect(parseCsv('"say ""hi""",x')).toEqual([['say "hi"', 'x']]);
    expect(parseCsv('"""quoted"""')).toEqual([['"quoted"']]);
  });

  it('keeps newlines inside quotes', () => {
    expect(parseCsv('"line1\nline2",x')).toEqual([['line1\nline2', 'x']]);
    expect(parseCsv('"line1\r\nline2",x')).toEqual([['line1\r\nline2', 'x']]);
  });

  it('handles CRLF, LF and lone CR line endings', () => {
    const expected = [
      ['a', 'b'],
      ['c', 'd'],
    ];
    expect(parseCsv('a,b\r\nc,d\r\n')).toEqual(expected);
    expect(parseCsv('a,b\nc,d\n')).toEqual(expected);
    expect(parseCsv('a,b\rc,d')).toEqual(expected);
  });

  it('skips rows where every cell is empty', () => {
    expect(parseCsv('a,b\n\n,c\nc,d')).toEqual([
      ['a', 'b'],
      ['', 'c'],
      ['c', 'd'],
    ]);
    expect(parseCsv('a,b\n   \nc,d')).toEqual([
      ['a', 'b'],
      ['c', 'd'],
    ]);
  });

  it('trims cells', () => {
    expect(parseCsv(' a , b ')).toEqual([['a', 'b']]);
    expect(parseCsv('" a "," b "')).toEqual([['a', 'b']]);
  });

  it('pushes the trailing row without a final newline', () => {
    expect(parseCsv('a,b\nc,d')).toEqual([
      ['a', 'b'],
      ['c', 'd'],
    ]);
  });

  it('returns no rows for empty or separator-only input', () => {
    expect(parseCsv('')).toEqual([]);
    expect(parseCsv('\n\n')).toEqual([]);
    expect(parseCsv(',')).toEqual([]);
    expect(parseCsv('   ')).toEqual([]);
  });

  it('toggles quote mode on stray quotes and tolerates an unterminated quote', () => {
    expect(parseCsv('a"b,c"')).toEqual([['ab,c']]);
    expect(parseCsv('a,"b,c')).toEqual([['a', 'b,c']]);
  });

  it('drops a leading UTF-8 BOM through cell trimming', () => {
    expect(parseCsv('\uFEFFword,translation')).toEqual([['word', 'translation']]);
  });
});
