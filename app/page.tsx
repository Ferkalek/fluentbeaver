'use client';

import { FormEvent, useEffect, useMemo, useState } from 'react';

type Word = { id: string; front: string; back: string; level: 1 | 2 | 3 | null; lastSeen: string | null };
type Deck = { id: string; name: string; createdAt: string; words: Word[]; source?: string };
type Modal = 'create' | 'word' | 'edit-word' | null;

const STORAGE_KEY = 'fluentbeaver-data-v1';
const newId = () => typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`;

function Icon({ name, size = 20 }: { name: string; size?: number }) {
  const paths: Record<string, React.ReactNode> = {
    plus: <><path d="M12 5v14M5 12h14" /></>,
    book: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5z"/><path d="M4 5.5v16M8 7h8M8 11h7"/></>,
    arrow: <><path d="M5 12h14M13 6l6 6-6 6"/></>,
    back: <><path d="m15 18-6-6 6-6"/></>,
    close: <><path d="m18 6-12 12M6 6l12 12"/></>,
    search: <><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></>,
    upload: <><path d="M12 16V4m-5 5 5-5 5 5"/><path d="M5 14v5h14v-5"/></>,
    cards: <><rect x="4" y="5" width="13" height="15" rx="2"/><path d="M8 3h10a2 2 0 0 1 2 2v12"/></>,
    trash: <><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></>,
    pencil: <><path d="m15 5 4 4M4 20l4-.8L19.2 8a2.1 2.1 0 0 0-3-3L5 16.2 4 20z"/></>,
    check: <path d="m5 12 4 4L19 6"/>,
    spark: <><path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="m19 16 .8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/></>,
    wifi: <><path d="M5 9.5a11 11 0 0 1 14 0M8 12.5a6.5 6.5 0 0 1 8 0M11 15.5a2 2 0 0 1 2 0"/><path d="M12 19h.01"/></>,
    install: <><path d="M12 3v12m-5-5 5 5 5-5"/><path d="M5 18v3h14v-3"/></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></>,
    text: <><path d="M5 6h14M5 10h14M5 14h10M5 18h8"/></>,
  };
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{paths[name] ?? paths.book}</svg>;
}

function parseCsv(input: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [], cell = '', quoted = false;
  for (let i = 0; i < input.length; i++) {
    const char = input[i];
    if (char === '"' && quoted && input[i + 1] === '"') { cell += '"'; i++; }
    else if (char === '"') quoted = !quoted;
    else if (char === ',' && !quoted) { row.push(cell.trim()); cell = ''; }
    else if ((char === '\n' || char === '\r') && !quoted) {
      if (char === '\r' && input[i + 1] === '\n') i++;
      row.push(cell.trim());
      if (row.some(Boolean)) rows.push(row);
      row = []; cell = '';
    } else cell += char;
  }
  row.push(cell.trim());
  if (row.some(Boolean)) rows.push(row);
  return rows;
}

function parseVocabularyText(input: string): { words: Word[]; errors: string[] } {
  const words: Word[] = [];
  const errors: string[] = [];
  const separator = /\s+[-–]\s+|[—–]|:|;| {2,}|\t+/;

  input.split(/\r?\n/).forEach((rawLine, index) => {
    const line = rawLine.trim();
    if (!line) return;

    const match = separator.exec(line);
    if (!match) {
      errors.push(`Рядок ${index + 1}: не знайдено роздільник між словом і перекладом.`);
      return;
    }

    const front = line.slice(0, match.index).trim();
    const back = line.slice(match.index + match[0].length).trim();
    if (!front || !back) {
      errors.push(`Рядок ${index + 1}: слово й переклад мають бути заповнені.`);
      return;
    }

    words.push({ id: newId(), front, back, level: null, lastSeen: null });
  });

  if (!words.length && !errors.length) errors.push('Додай хоча б один непорожній рядок зі словом і перекладом.');
  return { words, errors };
}

function toWords(rows: string[][]): Word[] {
  const data = rows.filter(row => row[0]?.trim() && row[1]?.trim());
  const first = data[0]?.join(' ').toLowerCase() ?? '';
  const hasHeader = /word|term|original|інозем|слово|phrase|фраза/.test(first) && /translat|переклад|meaning|значен/.test(first);
  return data.slice(hasHeader ? 1 : 0).map(row => {
    const rawLevel = Number(row[2]);
    const level = rawLevel === 1 || rawLevel === 2 || rawLevel === 3 ? rawLevel : null;
    const serialDate = row[3] && /^\d+(?:\.\d+)?$/.test(row[3]) ? new Date(Date.UTC(1899, 11, 30) + Number(row[3]) * 86400000) : null;
    const parsedDate = serialDate && !Number.isNaN(serialDate.getTime()) ? serialDate.toISOString() : row[3] && !Number.isNaN(Date.parse(row[3])) ? new Date(row[3]).toISOString() : null;
    return { id: newId(), front: row[0], back: row[1], level, lastSeen: parsedDate };
  });
}

function levelLabel(level: Word['level']) { return level ? `Рівень ${level}` : 'Ще не вивчалось'; }
function formatDate(date: string | null) { return date ? new Date(date).toLocaleDateString('uk-UA', { day: 'numeric', month: 'short' }) : 'Ще не вивчалось'; }

export default function Home() {
  const [decks, setDecks] = useState<Deck[]>([]);
  const [ready, setReady] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [screen, setScreen] = useState<'home' | 'deck' | 'study'>('home');
  const [modal, setModal] = useState<Modal>(null);
  const [query, setQuery] = useState('');
  const [deckName, setDeckName] = useState('');
  const [sheetUrl, setSheetUrl] = useState('');
  const [importMethod, setImportMethod] = useState<'google' | 'text'>('google');
  const [vocabularyText, setVocabularyText] = useState('');
  const [textImportError, setTextImportError] = useState('');
  const [previewWords, setPreviewWords] = useState<Word[]>([]);
  const [importError, setImportError] = useState('');
  const [loadingImport, setLoadingImport] = useState(false);
  const [wordFront, setWordFront] = useState('');
  const [wordBack, setWordBack] = useState('');
  const [editingWordId, setEditingWordId] = useState<string | null>(null);
  const [wordErrors, setWordErrors] = useState<{ front?: string; back?: string }>({});
  const [revealed, setRevealed] = useState(false);
  const [studyQueue, setStudyQueue] = useState<string[]>([]);
  const [studyIndex, setStudyIndex] = useState(0);
  const [installPrompt, setInstallPrompt] = useState<Event | null>(null);
  const [installed, setInstalled] = useState(false);
  const [online, setOnline] = useState(true);

  useEffect(() => {
    try { const saved = localStorage.getItem(STORAGE_KEY); if (saved) setDecks(JSON.parse(saved) as Deck[]); } catch { /* Start with an empty library if storage is unavailable. */ }
    setReady(true);
    setOnline(navigator.onLine);
    setInstalled(window.matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true);
    const onlineChange = () => setOnline(navigator.onLine);
    window.addEventListener('online', onlineChange); window.addEventListener('offline', onlineChange);
    const installChange = (event: Event) => { event.preventDefault?.(); setInstallPrompt(event); };
    const installedChange = () => { setInstalled(true); setInstallPrompt(null); };
    window.addEventListener('beforeinstallprompt', installChange);
    window.addEventListener('appinstalled', installedChange);
    if ('serviceWorker' in navigator) {
      if (process.env.NODE_ENV === 'production') {
        navigator.serviceWorker.register('/sw.js').catch(() => undefined);
      } else {
        navigator.serviceWorker.getRegistrations().then(registrations => {
          const appRegistrations = registrations.filter(registration => [registration.active, registration.waiting, registration.installing].some(worker => worker && new URL(worker.scriptURL).pathname === '/sw.js'));
          appRegistrations.forEach(registration => registration.unregister());
          if (appRegistrations.length && 'caches' in window) window.caches.delete('fluentbeaver-shell-v1');
        }).catch(() => undefined);
      }
    }
    return () => { window.removeEventListener('online', onlineChange); window.removeEventListener('offline', onlineChange); window.removeEventListener('beforeinstallprompt', installChange); window.removeEventListener('appinstalled', installedChange); };
  }, []);

  useEffect(() => { if (ready) localStorage.setItem(STORAGE_KEY, JSON.stringify(decks)); }, [decks, ready]);

  useEffect(() => {
    if (!modal) return;
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === 'Escape') closeModal(); };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modal]);

  const selectedDeck = decks.find(deck => deck.id === selectedId) ?? null;
  const filteredDecks = useMemo(() => decks.filter(deck => deck.name.toLowerCase().includes(query.toLowerCase())), [decks, query]);
  const totalWords = decks.reduce((sum, deck) => sum + deck.words.length, 0);
  const allWords = decks.flatMap(deck => deck.words);
  const learnedCount = allWords.filter(word => word.level === 3).length;
  const currentWord = selectedDeck?.words.find(word => word.id === studyQueue[studyIndex]) ?? null;

  function openDeck(deckId: string) { setSelectedId(deckId); setScreen('deck'); }
  function closeModal() { setModal(null); setImportError(''); setEditingWordId(null); setWordErrors({}); }

  async function importSheet() {
    setImportError(''); setPreviewWords([]);
    if (!sheetUrl.trim()) { setImportError('Додайте посилання на Google Таблицю.'); return; }
    setLoadingImport(true);
    try {
      const response = await fetch(`/api/sheets?url=${encodeURIComponent(sheetUrl.trim())}`);
      const payload = await response.json() as { csv?: string; error?: string };
      if (!response.ok || !payload.csv) throw new Error(payload.error || 'Не вдалося завантажити таблицю.');
      const words = toWords(parseCsv(payload.csv));
      if (!words.length) throw new Error('У таблиці не знайдено рядків із двома заповненими стовпчиками.');
      setPreviewWords(words);
    } catch (error) { setImportError(error instanceof Error ? error.message : 'Не вдалося завантажити таблицю.'); }
    finally { setLoadingImport(false); }
  }

  function createDeck(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!deckName.trim()) return;
    if (importMethod === 'text' && vocabularyText.trim() && !previewWords.length) {
      setTextImportError('Спочатку розбери список і перевір рядки.');
      return;
    }
    const deck: Deck = { id: newId(), name: deckName.trim(), createdAt: new Date().toISOString(), words: previewWords, source: importMethod === 'google' && previewWords.length ? sheetUrl.trim() : undefined };
    setDecks(current => [deck, ...current]); setSelectedId(deck.id); setScreen('deck'); closeModal(); setDeckName(''); setSheetUrl(''); setVocabularyText(''); setImportMethod('google'); setTextImportError(''); setPreviewWords([]);
  }

  function importTextList() {
    const result = parseVocabularyText(vocabularyText);
    setPreviewWords([]);
    if (result.errors.length) {
      setTextImportError(result.errors.slice(0, 4).join('\n'));
      return;
    }
    setPreviewWords(result.words);
    setTextImportError('');
  }

  function openAddWord() {
    setEditingWordId(null); setWordErrors({}); setWordFront(''); setWordBack(''); setModal('word');
  }

  function openEditWord(word: Word) {
    setEditingWordId(word.id); setWordErrors({}); setWordFront(word.front); setWordBack(word.back); setModal('edit-word');
  }

  function saveWord(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const front = wordFront.trim();
    const back = wordBack.trim();
    const errors = {
      front: front ? undefined : 'Введіть іноземне слово або фразу.',
      back: back ? undefined : 'Введіть переклад.',
    };
    setWordErrors(errors);
    if (!selectedDeck || !front || !back) return;

    if (modal === 'edit-word' && editingWordId) {
      setDecks(current => current.map(deck => deck.id === selectedDeck.id ? {
        ...deck,
        words: deck.words.map(word => word.id === editingWordId ? { ...word, front, back } : word),
      } : deck));
    } else {
      setDecks(current => current.map(deck => deck.id === selectedDeck.id ? {
        ...deck,
        words: [...deck.words, { id: newId(), front, back, level: null, lastSeen: null }],
      } : deck));
    }
    setWordFront(''); setWordBack(''); closeModal();
  }

  function beginStudy() {
    if (!selectedDeck?.words.length) return;
    const now = Date.now();
    const due = selectedDeck.words.filter(word => {
      if (!word.lastSeen) return true;
      const wait = word.level === 3 ? 3 : word.level === 2 ? 1 : 0;
      return now - new Date(word.lastSeen).getTime() >= wait * 86400000;
    });
    const queue = (due.length ? due : selectedDeck.words).slice(0, 20).map(word => word.id);
    setStudyQueue(queue); setStudyIndex(0); setRevealed(false); setScreen('study');
    const first = queue[0];
    setDecks(current => current.map(deck => deck.id === selectedDeck.id ? { ...deck, words: deck.words.map(word => word.id === first ? { ...word, lastSeen: new Date().toISOString() } : word) } : deck));
  }

  function rateWord(level: 1 | 2 | 3) {
    if (!selectedDeck || !currentWord) return;
    const nextIndex = studyIndex + 1;
    setDecks(current => current.map(deck => deck.id === selectedDeck.id ? { ...deck, words: deck.words.map(word => word.id === currentWord.id ? { ...word, level, lastSeen: new Date().toISOString() } : word.id === studyQueue[nextIndex] ? { ...word, lastSeen: new Date().toISOString() } : word) } : deck));
    setStudyIndex(nextIndex); setRevealed(false);
  }

  function removeDeck(deckId: string) {
    setDecks(current => current.filter(deck => deck.id !== deckId));
    if (selectedId === deckId) { setSelectedId(null); setScreen('home'); }
  }

  function removeWord(wordId: string) {
    if (!selectedDeck) return;
    setDecks(current => current.map(deck => deck.id === selectedDeck.id ? { ...deck, words: deck.words.filter(word => word.id !== wordId) } : deck));
  }

  async function installApp() {
    if (installPrompt && 'prompt' in installPrompt) {
      const promptEvent = installPrompt as Event & { prompt: () => Promise<void> };
      await promptEvent.prompt(); setInstallPrompt(null);
    }
  }

  if (!ready) {
    return <div className="app-shell"><div className="loading-cover" aria-label="Завантаження бібліотеки"><span className="loading-mark">B</span></div></div>;
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <button className="brand" onClick={() => setScreen('home')} aria-label="FluentBeaver — на головну">
            <span className="brand-mark">B</span><span className="brand-name">FluentBeaver<span className="brand-period">.</span></span>
          </button>
          <div className="topbar-actions">
            {installed || !online ? <span className={`connection ${online ? 'is-online' : 'is-offline'}`}><span className="connection-dot" />{online ? 'Збережено на пристрої' : 'Офлайн режим'}</span> : null}
            {installPrompt && <button className="button button-soft install-button" onClick={installApp}><Icon name="install" size={17} />Встановити</button>}
          </div>
        </div>
      </header>

      <main className="main-content">
        {screen === 'home' && <>
          <section className="hero-row">
            <div className="hero-copy">
              <p className="eyebrow"><span className="eyebrow-dot" />ТВОЯ ЛЕКСИКА. ТВОЇ ПРАВИЛА.</p>
              <h1>Слова, що залишаються <span>з тобою.</span></h1>
              <p className="hero-text">Збирай власні колоди, вчися у своєму темпі та повертайся до слів навіть без інтернету.</p>
              <button className="button button-primary hero-cta" onClick={() => setModal('create')}><Icon name="plus" size={18} />Створити колоду</button>
            </div>
            <div className="hero-art" aria-hidden="true">
              <div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" />
              <div className="art-card back-card"><span className="art-card-label">FRANÇAIS · NOM</span><strong>la lumière</strong><span className="art-divider"/><span className="art-translation">світло</span></div>
              <div className="art-card front-card"><span className="art-card-label">ENGLISH · VERB</span><strong>to wander</strong><span className="art-phonetic">/ˈwɒn.dər/</span><span className="art-hint">побачити переклад <span>↗</span></span></div>
              <div className="art-spark">✳</div>
            </div>
          </section>

          <section className="stats-strip" aria-label="Статистика навчання">
            <div className="stat-item"><span className="stat-icon"><Icon name="cards" size={18}/></span><span className="stat-number">{totalWords}</span><span className="stat-label">слів у бібліотеці</span></div>
            <span className="stat-separator" />
            <div className="stat-item"><span className="stat-icon stat-icon-green"><Icon name="spark" size={18}/></span><span className="stat-number">{learnedCount}</span><span className="stat-label">впевнено знаю</span></div>
            <span className="stat-note"><Icon name="wifi" size={16}/> Прогрес зберігається на цьому пристрої</span>
          </section>

          <section className="library-section">
            <div className="section-heading">
              <div><p className="eyebrow section-eyebrow">ТВОЯ БІБЛІОТЕКА</p><h2>Мої колоди <span className="count-badge">{decks.length}</span></h2></div>
              <div className="library-tools">
                {decks.length > 0 && <label className="search-box"><Icon name="search" size={17}/><input aria-label="Пошук колод" placeholder="Знайти колоду" value={query} onChange={event => setQuery(event.target.value)} /></label>}
                <button className="button button-outline" onClick={() => setModal('create')}><Icon name="plus" size={17}/>Нова колода</button>
              </div>
            </div>
            {filteredDecks.length ? <div className="deck-grid">{filteredDecks.map((deck, index) => {
              const known = deck.words.filter(word => word.level === 3).length;
              const progress = deck.words.length ? Math.round(known / deck.words.length * 100) : 0;
              return <article className="deck-card" key={deck.id}>
                <button className={`deck-cover cover-${index % 4}`} onClick={() => openDeck(deck.id)} aria-label={`Відкрити колоду ${deck.name}`}>
                  <span className="cover-icon"><Icon name="book" size={23}/></span><span className="cover-open"><Icon name="arrow" size={17}/></span>
                  <span className="cover-decoration">{['Aa','語','01','✳'][index % 4]}</span>
                </button>
                <div className="deck-card-body"><div className="deck-card-top"><button className="deck-title" onClick={() => openDeck(deck.id)}>{deck.name}</button><button className="icon-button delete-button" aria-label={`Видалити колоду ${deck.name}`} title="Видалити колоду" onClick={() => removeDeck(deck.id)}><Icon name="trash" size={17}/></button></div>
                  <div className="deck-meta"><span><Icon name="cards" size={15}/>{deck.words.length} {deck.words.length === 1 ? 'слово' : 'слів'}</span><span className="meta-divider"/><span>{known} вивчено</span></div>
                  <div className="progress-line"><span style={{ width: `${progress}%` }}/></div><div className="progress-caption"><span>Прогрес</span><span>{progress}%</span></div>
                </div>
              </article>;
            })}</div> : <div className="empty-library"><div className="empty-mark"><Icon name={query ? 'search' : 'book'} size={25}/></div><h3>{query ? 'Нічого не знайдено' : 'Твоя перша колода чекає'}</h3><p>{query ? 'Спробуй інший пошуковий запит.' : 'Створи колоду вручну або імпортуй слова з Google Таблиці.'}</p>{!query && <button className="button button-primary" onClick={() => setModal('create')}><Icon name="plus" size={18}/>Створити колоду</button>}</div>}
          </section>
        </>}

        {screen === 'deck' && selectedDeck && <section className="deck-detail">
          <button className="back-link" onClick={() => setScreen('home')}><Icon name="back" size={18}/>Усі колоди</button>
          <div className="detail-heading"><div><p className="eyebrow section-eyebrow">КОЛОДА</p><h1>{selectedDeck.name}</h1><p className="detail-subtitle">{selectedDeck.words.length} слів і фраз у цій колоді</p></div><div className="detail-actions"><button className="button button-outline" onClick={openAddWord}><Icon name="plus" size={18}/>Додати слово</button><button className="button button-primary" disabled={!selectedDeck.words.length} onClick={beginStudy}><Icon name="book" size={18}/>Почати навчання</button></div></div>
          <div className="word-list-card"><div className="word-list-head"><span>СЛОВО / ФРАЗА</span><span>ПЕРЕКЛАД</span><span>ЗНАННЯ</span><span>ОСТАННІЙ ПОВТОР</span><span>ДІЇ</span></div>{selectedDeck.words.length ? selectedDeck.words.map(word => <div className="word-row" key={word.id}><strong>{word.front}</strong><span className="word-back">{word.back}</span><span className={`level-pill ${word.level ? `level-${word.level}` : ''}`}><i/>{levelLabel(word.level)}</span><span className="word-date"><Icon name="calendar" size={15}/>{formatDate(word.lastSeen)}</span><div className="word-actions"><button className="icon-button word-edit" onClick={() => openEditWord(word)} aria-label={`Редагувати слово ${word.front}`} title="Редагувати слово"><Icon name="pencil" size={17}/></button><button className="icon-button word-delete" onClick={() => removeWord(word.id)} aria-label={`Видалити слово ${word.front}`} title="Видалити слово"><Icon name="trash" size={17}/></button></div></div>) : <div className="empty-words"><span className="empty-mark"><Icon name="cards" size={22}/></span><h3>Тут поки немає слів</h3><p>Додай перше слово вручну або імпортуй список із Google Таблиці.</p><button className="button button-primary" onClick={openAddWord}><Icon name="plus" size={17}/>Додати слово</button></div>}</div>
        </section>}

        {screen === 'study' && selectedDeck && <section className="study-screen">
          <button className="back-link" onClick={() => setScreen('deck')}><Icon name="back" size={18}/>{selectedDeck.name}</button>
          <div className="study-progress"><span>ПОВТОРЕННЯ</span><span>{Math.min(studyIndex + 1, studyQueue.length)} <i>/</i> {studyQueue.length}</span><div className="study-progress-track"><span style={{ width: `${Math.min(studyIndex, studyQueue.length) / studyQueue.length * 100}%` }}/></div></div>
          {currentWord ? <><button className={`flashcard ${revealed ? 'is-revealed' : ''}`} onClick={() => setRevealed(value => !value)} aria-label={revealed ? 'Сховати переклад' : 'Показати переклад'}>
            <span className="flashcard-label">{revealed ? 'ПЕРЕКЛАД' : 'ЗГАДАЙ ПЕРЕКЛАД'}</span><strong>{revealed ? currentWord.back : currentWord.front}</strong>{!revealed && <span className="flashcard-tip">Торкнись картки, щоб побачити відповідь <span>↗</span></span>}{revealed && <span className="flashcard-original">{currentWord.front}</span>}
          </button>{revealed ? <div className="rating-area"><p>Наскільки добре згадав?</p><div className="rating-buttons"><button className="rating-button rating-again" onClick={() => rateWord(1)}><span>Ще раз</span><small>1 · не згадав</small></button><button className="rating-button rating-hard" onClick={() => rateWord(2)}><span>Складно</span><small>2 · з підказкою</small></button><button className="rating-button rating-good" onClick={() => rateWord(3)}><span>Знаю</span><small>3 · впевнено</small></button></div></div> : <button className="button button-primary reveal-button" onClick={() => setRevealed(true)}>Показати переклад<Icon name="arrow" size={18}/></button>}</> : <div className="study-finished"><span className="finished-mark"><Icon name="check" size={27}/></span><p className="eyebrow section-eyebrow">ЧУДОВА РОБОТА</p><h1>На сьогодні досить.</h1><p>Ти повторив {studyQueue.length} {studyQueue.length === 1 ? 'слово' : 'слів'}. Прогрес уже збережено на цьому пристрої.</p><div className="finished-actions"><button className="button button-outline" onClick={() => setScreen('deck')}>До колоди</button><button className="button button-primary" onClick={beginStudy}>Повторити ще</button></div></div>}
        </section>}
      </main>
      <footer className="page-footer main-footer"><span>FLUENTBEAVER <span className="footer-dot">·</span> ТВОЯ МОВА, ТВОЄ ВІДЧУТТЯ</span><span>Працює офлайн <span className="footer-heart">✳</span></span></footer>

      {modal && <div className="modal-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) closeModal(); }}><section className="modal-card" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div className="modal-heading"><div><p className="eyebrow section-eyebrow">{modal === 'create' ? 'НОВИЙ РОЗДІЛ' : modal === 'edit-word' ? 'РЕДАГУВАТИ У КОЛОДІ' : 'ДОДАТИ ДО КОЛОДИ'}</p><h2 id="modal-title">{modal === 'create' ? 'Створити колоду' : modal === 'edit-word' ? 'Редагувати слово' : 'Нове слово'}</h2></div><button className="icon-button modal-close" onClick={closeModal} aria-label="Закрити"><Icon name="close" size={20}/></button></div>
        {modal === 'create' ? <form onSubmit={createDeck} className="modal-form"><label className="field-label" htmlFor="deck-name">Назва колоди</label><input id="deck-name" className="text-input" autoFocus placeholder="Наприклад, English for travel" value={deckName} onChange={event => setDeckName(event.target.value)} required maxLength={70}/>
          <div className="form-divider"><span>ДОДАТИ СЛОВА</span></div><div className="import-tabs" role="group" aria-label="Спосіб додавання слів"><button type="button" className="import-tab" aria-pressed={importMethod === 'google'} onClick={() => { setImportMethod('google'); setPreviewWords([]); setImportError(''); setTextImportError(''); }}><Icon name="upload" size={16}/>Google Таблиця</button><button type="button" className="import-tab" aria-pressed={importMethod === 'text'} onClick={() => { setImportMethod('text'); setPreviewWords([]); setImportError(''); setTextImportError(''); }}><Icon name="text" size={16}/>Вставити текст</button></div>
          {importMethod === 'google' ? <><label className="field-label" htmlFor="sheet-url">Посилання на таблицю <span className="optional">необов’язково</span></label><div className="import-field"><input id="sheet-url" className="text-input" type="url" placeholder="https://docs.google.com/spreadsheets/d/…" value={sheetUrl} onChange={event => { setSheetUrl(event.target.value); setPreviewWords([]); }} /><button type="button" className="button button-soft import-button" onClick={importSheet} disabled={loadingImport || !sheetUrl.trim()}><Icon name="upload" size={17}/>{loadingImport ? 'Завантаження…' : 'Завантажити'}</button></div><p className="field-help">Потрібен доступ «Усі, хто має посилання — читач». Перші два стовпці: слово та переклад. Третій і четвертий: рівень та дата.</p>{importError && <p className="inline-error" role="alert">{importError}</p>}</> : <><label className="field-label" htmlFor="vocabulary-text">Слова й переклади <span className="optional">по одному запису на рядок</span></label><textarea id="vocabulary-text" className="text-input vocabulary-textarea" placeholder={'to figure out — з’ясувати\nserendipity: щаслива випадковість\nkeep going; продовжувати'} value={vocabularyText} onChange={event => { setVocabularyText(event.target.value); setPreviewWords([]); setTextImportError(''); }} aria-describedby="vocabulary-help"/><p id="vocabulary-help" className="field-help">Розділяй слово й переклад тире, довгим тире, двокрапкою, крапкою з комою або кількома пробілами.</p><div className="text-import-actions"><button type="button" className="button button-soft" onClick={importTextList} disabled={!vocabularyText.trim()}><Icon name="check" size={16}/>Розібрати список</button></div>{textImportError && <p className="inline-error text-import-error" role="alert">{textImportError}</p>}</>}
          {previewWords.length > 0 && <div className="import-preview"><span className="preview-check"><Icon name="check" size={15}/></span><span><strong>{previewWords.length} {previewWords.length === 1 ? 'слово' : 'слів'} готово до імпорту</strong><small>{previewWords.slice(0, 2).map(word => `${word.front} — ${word.back}`).join(' · ')}{previewWords.length > 2 ? ' …' : ''}</small></span></div>}
          <div className="modal-actions"><button type="button" className="button button-outline" onClick={closeModal}>Скасувати</button><button type="submit" className="button button-primary" disabled={!deckName.trim()}>Створити колоду<Icon name="arrow" size={17}/></button></div></form> : <form noValidate onSubmit={saveWord} className="modal-form"><label className="field-label" htmlFor="word-front">Іноземне слово або фраза</label><input id="word-front" className="text-input" autoFocus placeholder="Наприклад, to figure out" value={wordFront} onChange={event => { setWordFront(event.target.value); if (event.target.value.trim()) setWordErrors(current => ({ ...current, front: undefined })); }} aria-invalid={Boolean(wordErrors.front)} aria-describedby={wordErrors.front ? 'word-front-error' : undefined} required maxLength={160}/>{wordErrors.front && <p className="field-error" id="word-front-error" role="alert">{wordErrors.front}</p>}<label className="field-label field-label-gap" htmlFor="word-back">Переклад українською</label><input id="word-back" className="text-input" placeholder="Наприклад, з’ясувати" value={wordBack} onChange={event => { setWordBack(event.target.value); if (event.target.value.trim()) setWordErrors(current => ({ ...current, back: undefined })); }} aria-invalid={Boolean(wordErrors.back)} aria-describedby={wordErrors.back ? 'word-back-error' : undefined} required maxLength={240}/>{wordErrors.back && <p className="field-error" id="word-back-error" role="alert">{wordErrors.back}</p>}<p className="field-help">Статус знання та дата повторення оновлюватимуться під час навчання.</p><div className="modal-actions"><button type="button" className="button button-outline" onClick={closeModal}>Скасувати</button><button type="submit" className="button button-primary">{modal === 'edit-word' ? 'Зберегти зміни' : 'Додати слово'}<Icon name={modal === 'edit-word' ? 'check' : 'plus'} size={17}/></button></div></form>}
      </section></div>}
    </div>
  );
}
