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
import {
  DEFAULT_STUDY_MODE,
  DEFAULT_STUDY_SELECTION,
  EMPTY_STUDY_SESSION_STATS,
  startStudy,
  type StudyFilter,
  type StudyMode,
  type StudySelection,
  type StudySessionStats,
} from '@/lib/study';
import { loadDecks, saveDecks } from '@/lib/storage';
import {
  DEFAULT_LANGUAGE_SETTINGS,
  addEnabledLanguage as addLanguageToSettings,
  createDefaultLanguageSettings,
  loadLanguageSettings,
  saveLanguageSettings,
  type LanguageSettings,
} from '@/lib/language-settings';
import type { Deck } from '@/lib/types';
import type { UiLocale } from '@/lib/i18n';

export type StudySession = {
  deckId: string;
  queue: string[];
  index: number;
  reviewedIds: string[];
  filters: StudyFilter[];
  mode: StudyMode;
  stats: StudySessionStats;
};

export type CreateDeckOptions = {
  deckId?: string;
  mode?: 'new';
};

type AppContextValue = {
  locale: UiLocale;
  decks: Deck[];
  setDecks: Dispatch<SetStateAction<Deck[]>>;
  ready: boolean;
  online: boolean;
  installed: boolean;
  installPrompt: Event | null;
  installApp: () => Promise<void>;
  updateAvailable: boolean;
  updateApp: () => void;
  installInstructionsOpen: boolean;
  openInstallInstructions: () => void;
  closeInstallInstructions: () => void;
  createDeckOpen: boolean;
  createDeckTargetId: string | null;
  createDeckMode: 'new' | null;
  openCreateDeck: (options?: CreateDeckOptions) => void;
  closeCreateDeck: () => void;
  studySession: StudySession | null;
  setStudySession: Dispatch<SetStateAction<StudySession | null>>;
  beginStudy: (deckId: string, selection?: StudySelection, mode?: StudyMode) => boolean;
  languageSettings: LanguageSettings;
  setLanguageSettings: Dispatch<SetStateAction<LanguageSettings>>;
  enableLanguage: (code: string) => void;
  settingsOpen: boolean;
  openSettings: () => void;
  closeSettings: () => void;
};

const AppContext = createContext<AppContextValue | null>(null);

// Locale switches remount the locale layout and AppProvider. Keep the active
// trainer session in module state so the study screen is not lost on remount.
let rememberedStudySession: StudySession | null = null;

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

export function AppProvider({ children, locale }: { children: ReactNode; locale: UiLocale }) {
  const [decks, setDecks] = useState<Deck[]>([]);
  const [ready, setReady] = useState(false);
  const [installInstructionsOpen, setInstallInstructionsOpen] = useState(false);
  const [createDeckOpen, setCreateDeckOpen] = useState(false);
  const [createDeckTargetId, setCreateDeckTargetId] = useState<string | null>(null);
  const [createDeckMode, setCreateDeckMode] = useState<'new' | null>(null);
  const [studySession, setStudySession] = useState<StudySession | null>(
    rememberedStudySession,
  );
  const [languageSettings, setLanguageSettings] =
    useState<LanguageSettings>(DEFAULT_LANGUAGE_SETTINGS);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [installPrompt, setInstallPrompt] = useState<Event | null>(null);
  const [installed, setInstalled] = useState(false);
  const [waitingRegistration, setWaitingRegistration] = useState<ServiceWorkerRegistration | null>(
    null,
  );
  const online = useSyncExternalStore(subscribeOnline, getOnlineSnapshot, getOnlineServerSnapshot);
  const loadedDecks = useRef<Deck[] | null>(null);
  const loadedLanguageSettings = useRef<LanguageSettings | null>(null);
  const reloading = useRef(false);

  useEffect(() => {
    // Load once and keep the loaded snapshot: the save effect must not overwrite rejected storage until the user changes something.
    if (!loadedDecks.current) {
      loadedDecks.current = loadDecks(localStorage);
      setDecks(loadedDecks.current);
    }
    if (!loadedLanguageSettings.current) {
      const stored = loadLanguageSettings(localStorage);
      const initial = stored.setupComplete
        ? stored
        : createDefaultLanguageSettings(
            navigator.languages?.length ? navigator.languages : [navigator.language],
          );
      if (!stored.setupComplete) saveLanguageSettings(localStorage, initial);
      loadedLanguageSettings.current = initial;
      setLanguageSettings(initial);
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
    let active = true;
    let registration: ServiceWorkerRegistration | null = null;
    let updateInterval: number | undefined;
    const onControllerChange = () => {
      if (!active) return;
      if (reloading.current) {
        reloading.current = false;
        window.location.reload();
        return;
      }

      setWaitingRegistration(null);
    };
    const checkForUpdate = () => {
      if (!registration) return;
      registration
        .update()
        .then(() => {
          if (active && registration?.waiting) {
            setWaitingRegistration(registration);
          }
        })
        .catch(() => undefined);
    };
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') checkForUpdate();
    };
    if ('serviceWorker' in navigator) {
      if (process.env.NODE_ENV === 'production') {
        navigator.serviceWorker.addEventListener('controllerchange', onControllerChange);
        navigator.serviceWorker
          .register('/sw.js')
          .then((registered) => {
            if (!active) return;
            registration = registered;
            const markWaiting = () => {
              if (registration?.waiting) {
                setWaitingRegistration(registration);
              }
            };
            const watchInstalling = (worker: ServiceWorker | null) => {
              if (!worker) return;
              const onStateChange = () => {
                if (active && worker.state === 'installed' && registration?.waiting === worker) {
                  setWaitingRegistration(registration);
                }
              };
              onStateChange();
              worker.addEventListener('statechange', onStateChange);
            };
            markWaiting();
            watchInstalling(registration.installing);
            registered.addEventListener('updatefound', () => {
              watchInstalling(registered.installing);
            });
            checkForUpdate();
            window.addEventListener('focus', checkForUpdate);
            window.addEventListener('online', checkForUpdate);
            document.addEventListener('visibilitychange', onVisibilityChange);
            updateInterval = window.setInterval(checkForUpdate, 60_000);
          })
          .catch(() => undefined);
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
      active = false;
      window.removeEventListener('beforeinstallprompt', installChange);
      window.removeEventListener('appinstalled', installedChange);
      window.removeEventListener('focus', checkForUpdate);
      window.removeEventListener('online', checkForUpdate);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      if (updateInterval !== undefined) window.clearInterval(updateInterval);
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.removeEventListener('controllerchange', onControllerChange);
      }
    };
  }, []);

  useEffect(() => {
    if (ready && decks !== loadedDecks.current) saveDecks(localStorage, decks);
  }, [decks, ready]);

  useEffect(() => {
    rememberedStudySession = studySession;
  }, [studySession]);

  useEffect(() => {
    if (
      ready &&
      loadedLanguageSettings.current &&
      languageSettings !== loadedLanguageSettings.current
    ) {
      saveLanguageSettings(localStorage, languageSettings);
    }
  }, [languageSettings, ready]);

  function beginStudy(
    deckId: string,
    selection: StudySelection = DEFAULT_STUDY_SELECTION,
    mode: StudyMode = DEFAULT_STUDY_MODE,
  ) {
    const deck = decks.find((item) => item.id === deckId);
    if (!deck?.words.length) return false;
    const { queue, words } = startStudy(deck.words, Date.now(), selection);
    setStudySession({
      deckId: deck.id,
      queue,
      index: 0,
      reviewedIds: [],
      filters: selection.filters,
      mode,
      stats: EMPTY_STUDY_SESSION_STATS,
    });
    setDecks((current) => current.map((item) => (item.id === deck.id ? { ...item, words } : item)));
    return true;
  }

  function openCreateDeck(options?: CreateDeckOptions) {
    setCreateDeckTargetId(options?.deckId ?? null);
    setCreateDeckMode(options?.mode ?? null);
    setCreateDeckOpen(true);
  }

  function closeCreateDeck() {
    setCreateDeckOpen(false);
    setCreateDeckTargetId(null);
    setCreateDeckMode(null);
  }

  async function installApp() {
    if (installPrompt && 'prompt' in installPrompt) {
      const promptEvent = installPrompt as Event & { prompt: () => Promise<void> };
      await promptEvent.prompt();
      setInstallPrompt(null);
    }
  }

  function updateApp() {
    const waitingWorker = waitingRegistration?.waiting;
    if (!waitingWorker) return;
    reloading.current = true;
    waitingWorker.postMessage({ type: 'SKIP_WAITING' });
  }

  function openInstallInstructions() {
    setInstallInstructionsOpen(true);
  }

  function closeInstallInstructions() {
    setInstallInstructionsOpen(false);
  }

  function enableLanguage(code: string) {
    setLanguageSettings((current) => addLanguageToSettings(current, code));
  }

  function openSettings() {
    setSettingsOpen(true);
  }

  function closeSettings() {
    setSettingsOpen(false);
  }

  return (
    <AppContext.Provider
      value={{
        locale,
        decks,
        setDecks,
        ready,
        online,
        installed,
        installPrompt,
        installApp,
        updateAvailable: waitingRegistration !== null,
        updateApp,
        installInstructionsOpen,
        openInstallInstructions,
        closeInstallInstructions,
        createDeckOpen,
        createDeckTargetId,
        createDeckMode,
        openCreateDeck,
        closeCreateDeck,
        studySession,
        setStudySession,
        beginStudy,
        languageSettings,
        setLanguageSettings,
        enableLanguage,
        settingsOpen,
        openSettings,
        closeSettings,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}
