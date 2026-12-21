'use client';

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from 'react';
import { SHELL_CACHE_NAME } from '@/lib/constants';
import { startStudy } from '@/lib/study';
import { loadDecks, saveDecks } from '@/lib/storage';
import type { Deck } from '@/lib/types';

export type StudySession = { deckId: string; queue: string[]; index: number };

type AppContextValue = {
  decks: Deck[];
  setDecks: Dispatch<SetStateAction<Deck[]>>;
  ready: boolean;
  online: boolean;
  installed: boolean;
  installPrompt: Event | null;
  installApp: () => Promise<void>;
  studySession: StudySession | null;
  setStudySession: Dispatch<SetStateAction<StudySession | null>>;
  beginStudy: (deckId: string) => boolean;
};

const AppContext = createContext<AppContextValue | null>(null);

function subscribeOnline(onChange: () => void) {
  window.addEventListener('online', onChange);
  window.addEventListener('offline', onChange);
  return () => {
    window.removeEventListener('online', onChange);
    window.removeEventListener('offline', onChange);
  };
}
function getOnlineSnapshot() {
  return navigator.onLine;
}
function getOnlineServerSnapshot() {
  return true;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [decks, setDecks] = useState<Deck[]>([]);
  const [ready, setReady] = useState(false);
  const [studySession, setStudySession] = useState<StudySession | null>(null);
  const [installPrompt, setInstallPrompt] = useState<Event | null>(null);
  const [installed, setInstalled] = useState(false);
  const online = useSyncExternalStore(subscribeOnline, getOnlineSnapshot, getOnlineServerSnapshot);
  const loadedDecks = useRef<Deck[] | null>(null);

  useEffect(() => {
    // Load once and keep the loaded snapshot: the save effect must not overwrite rejected storage until the user changes something.
    if (!loadedDecks.current) {
      loadedDecks.current = loadDecks(localStorage);
      setDecks(loadedDecks.current);
    }
    setReady(true);
    setInstalled(
      window.matchMedia('(display-mode: standalone)').matches ||
        (navigator as Navigator & { standalone?: boolean }).standalone === true,
    );
    const installChange = (event: Event) => {
      event.preventDefault?.();
      setInstallPrompt(event);
    };
    const installedChange = () => {
      setInstalled(true);
      setInstallPrompt(null);
    };
    window.addEventListener('beforeinstallprompt', installChange);
    window.addEventListener('appinstalled', installedChange);
    if ('serviceWorker' in navigator) {
      if (process.env.NODE_ENV === 'production') {
        navigator.serviceWorker.register('/sw.js').catch(() => undefined);
      } else {
        navigator.serviceWorker
          .getRegistrations()
          .then((registrations) => {
            const appRegistrations = registrations.filter((registration) =>
              [registration.active, registration.waiting, registration.installing].some(
                (worker) => worker && new URL(worker.scriptURL).pathname === '/sw.js',
              ),
            );
            appRegistrations.forEach((registration) => registration.unregister());
            if (appRegistrations.length && 'caches' in window)
              window.caches.delete(SHELL_CACHE_NAME);
          })
          .catch(() => undefined);
      }
    }
    return () => {
      window.removeEventListener('beforeinstallprompt', installChange);
      window.removeEventListener('appinstalled', installedChange);
    };
  }, []);

  useEffect(() => {
    if (ready && decks !== loadedDecks.current) saveDecks(localStorage, decks);
  }, [decks, ready]);

  function beginStudy(deckId: string) {
    const deck = decks.find((item) => item.id === deckId);
    if (!deck?.words.length) return false;
    const { queue, words } = startStudy(deck.words, Date.now());
    setStudySession({ deckId: deck.id, queue, index: 0 });
    setDecks((current) => current.map((item) => (item.id === deck.id ? { ...item, words } : item)));
    return true;
  }

  async function installApp() {
    if (installPrompt && 'prompt' in installPrompt) {
      const promptEvent = installPrompt as Event & { prompt: () => Promise<void> };
      await promptEvent.prompt();
      setInstallPrompt(null);
    }
  }

  return (
    <AppContext.Provider
      value={{
        decks,
        setDecks,
        ready,
        online,
        installed,
        installPrompt,
        installApp,
        studySession,
        setStudySession,
        beginStudy,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}
