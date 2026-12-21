import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchSheetCsv, parseSheetUrl } from '../sheets';

const errors = {
  malformed: 'Введіть коректне посилання на Google Таблицю.',
  host: 'Підтримуються лише посилання Google Таблиць.',
  id: 'Не вдалося знайти ідентифікатор таблиці в посиланні.',
  access: 'Google не надав доступ до таблиці. Перевірте, чи відкрито перегляд за посиланням.',
  private:
    'Таблиця приватна або посилання не працює. Відкрийте доступ «Усі, хто має посилання — читач».',
};

function expectError(fn: () => unknown, message: string) {
  expect(fn).toThrow(new Error(message));
}

describe('parseSheetUrl', () => {
  it.each([
    [
      'docs URL without gid',
      'https://docs.google.com/spreadsheets/d/abc123/edit#gid=0',
      'https://docs.google.com/spreadsheets/d/abc123/export?format=csv&gid=0',
    ],
    [
      'docs URL with query gid',
      'https://docs.google.com/spreadsheets/d/abc123/edit?gid=42',
      'https://docs.google.com/spreadsheets/d/abc123/export?format=csv&gid=42',
    ],
    [
      'drive URL without gid',
      'https://drive.google.com/spreadsheets/d/ABC_def-123/view',
      'https://docs.google.com/spreadsheets/d/ABC_def-123/export?format=csv&gid=0',
    ],
    [
      'hash gid when query is absent',
      'https://docs.google.com/spreadsheets/d/abc123/edit#gid=7',
      'https://docs.google.com/spreadsheets/d/abc123/export?format=csv&gid=7',
    ],
    [
      'query gid takes precedence over hash gid',
      'https://docs.google.com/spreadsheets/d/abc123/edit?gid=5#gid=7',
      'https://docs.google.com/spreadsheets/d/abc123/export?format=csv&gid=5',
    ],
    [
      'non-numeric hash gid falls back to 0',
      'https://docs.google.com/spreadsheets/d/abc123/edit#gid=abc',
      'https://docs.google.com/spreadsheets/d/abc123/export?format=csv&gid=0',
    ],
    [
      'query gid is URL-encoded',
      'https://docs.google.com/spreadsheets/d/abc123/edit?gid=1%262',
      'https://docs.google.com/spreadsheets/d/abc123/export?format=csv&gid=1%262',
    ],
  ])('parses %s', (_name, input, expected) => {
    expect(parseSheetUrl(input)).toBe(expected);
  });

  it.each([
    ['empty input', ''],
    ['not a URL', 'not a url'],
  ])('rejects malformed input: %s', (_name, input) => {
    expectError(() => parseSheetUrl(input), errors.malformed);
  });

  it.each([
    ['example.com', 'https://example.com/spreadsheets/d/abc123/edit'],
    ['lookalike host', 'https://docs.google.com.evil.example/spreadsheets/d/abc123/edit'],
    ['subdomain', 'https://sub.docs.google.com/spreadsheets/d/abc123/edit'],
    ['lookalike subdomain', 'https://evil-docs.google.com/spreadsheets/d/abc123/edit'],
  ])('rejects disallowed host: %s', (_name, input) => {
    expectError(() => parseSheetUrl(input), errors.host);
  });

  it.each([
    ['no spreadsheets path', 'https://docs.google.com/document/d/abc123/edit'],
    ['missing id', 'https://docs.google.com/spreadsheets/d/'],
    ['id missing from drive URL', 'https://drive.google.com/file/d/abc123/view'],
  ])('rejects missing sheet id: %s', (_name, input) => {
    expectError(() => parseSheetUrl(input), errors.id);
  });
});

describe('fetchSheetCsv', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('fetches the export URL with no-store and a 12s timeout', async () => {
    const timeoutSpy = vi.spyOn(AbortSignal, 'timeout');
    const fetchMock = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(new Response('word,translation\n', { status: 200 }));

    await expect(
      fetchSheetCsv('https://docs.google.com/spreadsheets/d/abc123/edit?gid=9'),
    ).resolves.toBe('word,translation\n');
    expect(timeoutSpy).toHaveBeenCalledWith(12000);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] ?? [];
    expect(url).toBe('https://docs.google.com/spreadsheets/d/abc123/export?format=csv&gid=9');
    expect(init).toMatchObject({ cache: 'no-store' });
    expect(init?.signal).toBeInstanceOf(AbortSignal);
  });

  it.each([400, 403, 404, 500])('throws access error for HTTP %i', async (status) => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('denied', { status }));

    await expect(
      fetchSheetCsv('https://docs.google.com/spreadsheets/d/abc123/edit'),
    ).rejects.toThrow(new Error(errors.access));
  });

  it.each([
    ['doctype', '<!DOCTYPE html><html><body>Sign in</body></html>'],
    ['html tag', '<html><body>Sign in</body></html>'],
    ['doctype without html tag', '<!DOCTYPE html>Sign in'],
  ])('rejects HTML response: %s', async (_name, body) => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(body, { status: 200 }));

    await expect(
      fetchSheetCsv('https://docs.google.com/spreadsheets/d/abc123/edit'),
    ).rejects.toThrow(new Error(errors.private));
  });

  it('propagates network errors', async () => {
    const error = new TypeError('fetch failed');
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(error);

    await expect(fetchSheetCsv('https://docs.google.com/spreadsheets/d/abc123/edit')).rejects.toBe(
      error,
    );
  });

  it('passes the timeout signal to fetch and propagates abort errors', async () => {
    const controller = new AbortController();
    vi.spyOn(AbortSignal, 'timeout').mockReturnValue(controller.signal);
    let receivedSignal: AbortSignal | undefined;
    vi.spyOn(globalThis, 'fetch').mockImplementation((_input, init) => {
      receivedSignal = init?.signal ?? undefined;
      return new Promise((_resolve, reject) => {
        receivedSignal?.addEventListener('abort', () => reject(receivedSignal?.reason));
      });
    });

    const promise = fetchSheetCsv('https://docs.google.com/spreadsheets/d/abc123/edit');
    const reason = new DOMException('The operation was aborted due to timeout', 'TimeoutError');
    controller.abort(reason);

    await expect(promise).rejects.toBe(reason);
    expect(receivedSignal).toBe(controller.signal);
    expect(receivedSignal?.aborted).toBe(true);
  });

  it('validates the share URL before fetching', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch');

    await expect(fetchSheetCsv('https://example.com/spreadsheets/d/abc123/edit')).rejects.toThrow(
      new Error(errors.host),
    );
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
