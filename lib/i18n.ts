import { getLanguage } from './languages';

export const UI_LOCALES = ['uk', 'en', 'pl'] as const;
export type UiLocale = (typeof UI_LOCALES)[number];
export const DEFAULT_UI_LOCALE: UiLocale = 'uk';
export const FALLBACK_DEVICE_UI_LOCALE: UiLocale = 'en';
export const UI_LOCALE_COOKIE = 'fluentbeaver-locale';

export const UI_LOCALE_LABELS: Record<UiLocale, { short: string; native: string }> = {
  uk: { short: 'UK', native: 'Українська' },
  en: { short: 'EN', native: 'English' },
  pl: { short: 'PL', native: 'Polski' },
};

export const INTL_LOCALES: Record<UiLocale, string> = {
  uk: 'uk-UA',
  en: 'en-GB',
  pl: 'pl-PL',
};

const uk = {
  'app.loading': 'Завантаження бібліотеки',
  'meta.title': 'FluentBeaver — ваша мовна колекція',
  'meta.description': 'Вивчайте іноземні слова та фрази зі своїх списків, навіть без інтернету.',

  'common.close': 'Закрити',
  'common.cancel': 'Скасувати',
  'common.save': 'Зберегти',
  'common.back': 'Назад',

  'header.homeAria': 'FluentBeaver — на головну',
  'header.savedOnDevice': 'Збережено на пристрої',
  'header.offline': 'Офлайн режим',
  'header.settingsAria': 'Налаштування мов',
  'header.update': 'Оновити',
  'header.install': 'Встановити',
  'header.languageAria': 'Мова застосунку',
  'header.installHint': '	Встанови застосунок для швидкого доступу й офлайн-навчання.',
  'header.updateHint': '	Доступна нова версія застосунку.',
  'header.noticeCloseAria': 'Закрити сповіщення',

  'footer.navAria': 'Основна навігація',
  'footer.home': 'Головна',
  'footer.trainer': 'Тренажер',
  'footer.add': 'Додати',
  'footer.settings': 'Налаштування',

  'home.hero.eyebrow': 'ТВОЯ ЛЕКСИКА. ТВОЇ ПРАВИЛА.',
  'home.hero.titlePrefix': 'Слова, що залишаються ',
  'home.hero.titleAccent': 'з тобою.',
  'home.hero.text':
    'Збирай власні колоди, вчися у своєму темпі та повертайся до слів навіть без інтернету.',
  'home.hero.cta': 'Створити колоду',
  'home.hero.artHint': 'побачити переклад',

  'home.stats.aria': 'Статистика навчання',
  'home.stats.wordsInLibrary': 'слів у бібліотеці',
  'home.stats.confident': 'впевнено знаю',
  'home.stats.saved': 'Прогрес зберігається на цьому пристрої',

  'home.library.eyebrow': 'ТВОЯ БІБЛІОТЕКА',
  'home.library.title': 'Мої колоди',
  'home.library.searchAria': 'Пошук колод',
  'home.library.searchPlaceholder': 'Знайти колоду',
  'home.library.newDeck': 'Нова колода',

  'home.empty.notFoundTitle': 'Нічого не знайдено',
  'home.empty.firstTitle': 'Твоя перша колода чекає',
  'home.empty.notFoundText': 'Спробуй інший пошуковий запит.',
  'home.empty.firstText': 'Створи колоду вручну або імпортуй слова з Google Таблиці.',
  'home.empty.cta': 'Створити колоду',

  'deckCard.openAria': 'Відкрити колоду {name}',
  'deckCard.nameAria': 'Назва колоди',
  'deckCard.saveAria': 'Зберегти назву',
  'deckCard.cancelAria': 'Скасувати редагування',
  'deckCard.editAria': 'Редагувати назву колоди {name}',
  'deckCard.editTitle': 'Редагувати назву',
  'deckCard.deleteAria': 'Видалити колоду {name}',
  'deckCard.deleteTitle': 'Видалити колоду',
  'deckCard.menuAria': 'Дії з колодою {name}',
  'deckCard.rename': 'Перейменувати',
  'deckCard.addWords': 'Додати слова',
  'deckCard.delete': 'Видалити',
  'deckCard.learned': '{count} вивчено',
  'deckCard.progress': 'Прогрес',

  'back.allDecks': 'Усі колоди',
  'deck.eyebrow': 'КОЛОДА',
  'deck.subtitle': '{count} слів і фраз у цій колоді',
  'deck.addWord': 'Додати словa',
  'deck.begin': 'Вчити',
  'deck.lang.front': 'Мова слова',
  'deck.lang.back': 'Мова перекладу',
  'deck.lang.notSpecified': 'Не вказано',
  'deck.lang.missing': 'Мови колоди не вказані',
  'deck.lang.auto': 'Автовизначення',
  'deck.lang.manual': 'Вказати вручну',
  'deck.lang.editAria': 'Змінити мови колоди',
  'deck.lang.editTitle': 'Змінити мови',
  'deck.lang.clear': 'Очистити мови колоди',
  'deck.lang.actionsAria': 'Дії з мовами колоди',
  'deck.deleteConfirmEyebrow': 'ВИДАЛЕННЯ КОЛОДИ',
  'deck.deleteConfirmTitle': 'Видалити колоду?',
  'deck.deleteConfirmText':
    'Колоду «{name}» буде видалено разом з усіма словами та прогресом. Цю дію не можна скасувати.',
  'deck.deleteConfirmAction': 'Видалити',

  'wordList.col.word': 'СЛОВО / ФРАЗА',
  'wordList.col.translation': 'ПЕРЕКЛАД',
  'wordList.col.knowledge': 'CТАТУС',
  'wordList.col.lastReview': 'ОСТАННІЙ ПОВТОР',
  'wordList.col.actions': 'ДІЇ',
  'wordList.tableAria': 'Список слів',
  'wordList.searchAria': 'Пошук слів',
  'wordList.searchPlaceholder': 'Знайти слово або переклад',
  'wordList.noResultsTitle': 'Нічого не знайдено',
  'wordList.noResultsText': 'Спробуй інший пошуковий запит.',
  'wordList.clearSearch': 'Очистити пошук',
  'wordList.resizeAria': 'Змінити ширину стовпця',
  'word.level.again': 'Не знаю',
  'word.level.inProgress': 'Не впевнений',
  'word.level.learned': 'Знаю',
  'word.level.seen': 'Нове',
  'word.level.new': 'Нове',
  'word.editAria': 'Редагувати слово {word}',
  'word.editTitle': 'Редагувати слово',
  'word.statusAria': 'Змінити статус слова {word}',
  'word.showAria': 'Показати слово {word}',
  'word.hideAria': 'Приховати слово {word}',
  'word.showTitle': 'Показати',
  'word.hideTitle': 'Приховати',
  'word.deleteAria': 'Видалити слово {word}',
  'word.deleteTitle': 'Видалити слово',
  'word.deleteConfirmEyebrow': 'ВИДАЛЕННЯ СЛОВА',
  'word.deleteConfirmTitle': 'Видалити слово?',
  'word.deleteConfirmText': 'Слово «{word}» буде видалено з колоди. Цю дію не можна скасувати.',
  'word.deleteConfirmAction': 'Видалити',

  'emptyWords.title': 'Тут поки немає слів',
  'emptyWords.text': 'Додай перше слово вручну або імпортуй список із Google Таблиці.',
  'emptyWords.add': 'Додати словa',

  'study.deck': 'Колода',
  'study.hideHidden': 'Сховати приховані',
  'study.showHidden': 'Показати приховані ({count})',
  'study.hideLearned': 'Сховати засвоєні',
  'study.showLearned': 'Показати засвоєні ({count})',
  'study.showAll': 'Показати всі ({count})',
  'study.showScheduled': 'Лише заплановані',
  'study.ratingTip': 'Наскільки добре згадав?',
  'study.closeTrainer': 'Закрити тренажер',
  'study.prevAria': 'Попереднє слово',
  'study.nextAria': 'Наступне слово',
  'study.reveal': 'Показати переклад',
  'flashcard.hideTranslationAria': 'Сховати переклад',
  'flashcard.showTranslationAria': 'Показати переклад',
  'flashcard.labelTranslation': 'ПЕРЕКЛАД',
  'flashcard.labelGuess': 'ЗГАДАЙ ПЕРЕКЛАД',
  'flashcard.tapTip': 'Торкнись картки, щоб побачити відповідь',
  'flashcard.showWord': 'Показати {word}',
  'flashcard.hideWord': 'Приховати {word}',
  'rating.again': 'Не пам’ятаю',
  'rating.hard': 'Не впевнений',
  'rating.good': 'Знаю',
  'studyProgress.label': 'ПОВТОРЕННЯ',
  'studyFinished.eyebrow': 'ЧУДОВА РОБОТА',
  'studyFinished.title': 'На сьогодні досить.',
  'studyFinished.text': 'Ти повторив {words}. Прогрес уже збережено на цьому пристрої.',
  'studyFinished.back': 'До колоди',
  'studyFinished.repeat': 'Повторити ще',

  'wordModal.eyebrowEdit': 'РЕДАГУВАТИ У КОЛОДІ',
  'wordModal.eyebrowAdd': 'ДОДАТИ ДО КОЛОДИ',
  'wordModal.titleEdit': 'Редагувати слово',
  'wordModal.titleAdd': 'Нове слово',
  'wordModal.frontLabel': 'Іноземне слово або фраза',
  'wordModal.frontPlaceholder': 'Наприклад, to figure out',
  'wordModal.backLabel': 'Переклад',
  'wordModal.backPlaceholder': 'Наприклад, з’ясувати',
  'wordModal.deckLabel': 'Колода',
  'wordModal.newDeck': 'Нова колода',
  'wordModal.newDeckPlaceholder': 'Назва нової колоди',
  'wordModal.hint': 'Статус знання та дата повторення оновлюватимуться під час навчання.',
  'wordModal.save': 'Зберегти зміни',
  'wordModal.add': 'Додати словa',
  'wordModal.errorFront': 'Введіть іноземне слово або фразу.',
  'wordModal.errorBack': 'Введіть переклад.',
  'wordModal.errorNewDeck': 'Введіть назву нової колоди.',
  'wordModal.langMismatch':
    'Мова слова відрізняється від мови колоди. Озвучення для нього буде недоступне.',

  'create.eyebrowAdd': 'ДОДАТИ СЛОВА',
  'create.eyebrowNew': 'НОВИЙ РОЗДІЛ',
  'create.titleAdd': 'Додати слова',
  'create.titleNew': 'Створити колоду',
  'create.destinationLabel': 'Куди додати слова?',
  'create.newButton': 'Нова',
  'create.newDeckLabel': 'Нова колода',
  'create.deckNameLabel': 'Назва колоди',
  'create.deckNamePlaceholderNew': 'Назва колоди',
  'create.deckNamePlaceholderFirst': 'Введіть назву колоди',
  'create.dividerNewWords': 'НОВІ СЛОВА',
  'create.methodAria': 'Спосіб додавання слів',
  'create.tabGoogle': 'Google Таблиця',
  'create.tabText': 'Вставити текст',
  'create.sheetLabel': 'Посилання на таблицю',
  'create.optional': 'необов’язково',
  'create.import': 'Завантажити',
  'create.loading': 'Завантаження…',
  'create.sheetHint':
    'Потрібен доступ «Усі, хто має посилання — читач». Перші два стовпці: слово та переклад. Третій і четвертий: рівень та дата.',
  'create.pairsLabel': 'Слова й переклади',
  'create.perLine': 'по одному запису на рядок',
  'create.clear': 'Очистити',
  'create.clearAria': 'Очистити текст',
  'create.textPlaceholder':
    'to figure out — з’ясувати\nserendipity: щаслива випадковість\nkeep going; продовжувати',
  'create.textHint':
    'Розділяй слово й переклад тире, довгим тире, двокрапкою, крапкою з комою або кількома пробілами.',
  'create.parse': 'Розібрати список',
  'create.transcriptionLoading': 'Додаємо транскрипції…',
  'create.previewReady': '{words} готово до імпорту',
  'create.dividerDeckLanguages': 'МОВИ КОЛОДИ',
  'create.frontLang': 'Мова слова',
  'create.backLang': 'Мова перекладу',
  'create.notSpecified': 'Не вказано',
  'create.notDetected': 'Не визначено',
  'create.missingLangsHint':
    'Мови колоди не вибрано. Без мови слова або перекладу озвучення буде недоступне — слова не можна буде прослухати.',
  'create.detectedLanguages': 'ВИЗНАЧЕНІ МОВИ',
  'create.langMismatch':
    'Мова нових слів відрізняється від мови колоди. Озвучення для них буде недоступне.',
  'create.noDecksFound': 'Колод не знайдено',

  'import.errorUrlMissing': 'Додайте посилання на Google Таблицю.',
  'import.errorLoad': 'Не вдалося завантажити таблицю.',
  'import.errorEmpty': 'У таблиці не знайдено рядків із двома заповненими стовпчиками.',
  'import.errorParseFirst': 'Спочатку розбери список і перевір рядки.',

  'trainer.eyebrow': 'НАВЧАННЯ',
  'trainer.title': 'Тренажер',
  'trainer.selectLabel': 'Оберіть колоду',
  'trainer.hint': 'У списку лише колоди, у яких уже є слова.',
  'trainer.start': 'Почати навчання',

  'install.eyebrow': 'ВСТАНОВЛЕННЯ',
  'install.title': 'Встановити застосунок',
  'install.iphone': 'Відкрийте меню «Поділитися» у браузері та виберіть «На екран «Домівка»».',
  'install.android':
    'Відкрийте меню браузера та виберіть «Встановити застосунок» або «Додати на головний екран».',
  'install.desktop':
    'Відкрийте меню браузера та виберіть пункт встановлення застосунку, якщо він доступний (у Chrome це значок встановлення в адресному рядку).',
  'install.apple': 'Інструкції Apple',
  'install.ok': 'Зрозуміло',

  'settings.eyebrow': 'FLUENTBEAVER',
  'settings.title': 'НАЛАШТУВАННЯ',
  'settings.lead':
    'Мови з цього списку використовуються для визначення мов нових колод і озвучування слів.',
  'settings.translation': 'Мова перекладу',
  'settings.myLanguages': 'Мої мови',
  'settings.searchPlaceholder': 'Пошук мови…',
  'settings.hint': 'Нові мови одразу стають доступними для майбутніх колод.',
  'settings.backupTitle': 'Резервна копія',
  'settings.backupDescription':
    'Збережіть усі колоди та налаштування в один JSON-файл або відновіть їх із копії.',
  'settings.backupExport': 'Завантажити копію',
  'settings.backupImport': 'Відновити з файлу',
  'settings.backupInvalid':
    'Не вдалося прочитати файл. Переконайтеся, що це резервна копія FluentBeaver.',
  'settings.backupConfirmEyebrow': 'ІМПОРТ КОПІЇ',
  'settings.backupConfirmTitle': 'Замінити всі дані?',
  'settings.backupConfirmText':
    'Поточні колоди та налаштування буде замінено вмістом копії. У копії: колод — {decks}, слів — {words}.',
  'settings.backupConfirmAction': 'Імпортувати',
  'settings.supportTitle': 'Система підтримки автора',
  'settings.supportDescription': 'Якщо застосунок корисний, ви можете підтримати автора.',
  'settings.supportKoFi': 'Підтримати на Ko-fi',
  'settings.supportMonobank': 'Підтримати Monobank',

  'languageSetup.eyebrow': 'ПЕРШИЙ ЗАПУСК',
  'languageSetup.title': 'Мови навчання',
  'languageSetup.lead':
    'Ми визначили мови вашого пристрою. Виберіть мову перекладу та мови, які хочете вивчати.',
  'languageSetup.deviceLanguages': 'Мови пристрою:',
  'languageSetup.learning': 'Мови для навчання',
  'languageSetup.searchPlaceholder': 'Пошук мови для навчання…',
  'languageSetup.hint':
    'Ці мови будуть доступні для нових колод. Змінити вибір можна в налаштуваннях.',
  'languageSetup.continue': 'Продовжити',

  'languageControls.deviceLabel': 'Мова пристрою',
  'languageControls.search': 'Пошук мови…',
  'languageControls.selectedCount': '{count} вибрано',
  'languageControls.showLanguages': 'Показати мови',
  'languageControls.empty': 'Нічого не знайдено',
  'languageControls.selectedAria': '{label}: вибрані',
  'languageControls.remove': 'Прибрати {language}',
  'languageControls.selected': 'Вибрано: ',

  'pronunciation.noVoice': 'Для мови «{language}» немає голосу в браузері. Озвучення недоступне.',
  'pronunciation.noLanguage':
    'Спочатку вкажіть мову для цієї сторони колоди, щоб увімкнути озвучення.',
  'pronunciation.apiUnavailable': 'Озвучення недоступне: браузер не підтримує синтез мовлення.',
  'pronunciation.langMismatch':
    'Мова тексту ({word}) не збігається з мовою колоди ({deck}). Озвучення вимкнено.',
  'pronunciation.listenAria': 'Прослухати {text}',
  'pronunciation.listenTitle': 'Прослухати',

  'languages.unspecified': 'Мова не вказана',

  'vocab.errorLineSeparator': 'Рядок {line}: не знайдено роздільник між словом і перекладом.',
  'vocab.errorLineSides': 'Рядок {line}: слово й переклад мають бути заповнені.',
  'vocab.errorEmpty': 'Додай хоча б один непорожній рядок зі словом і перекладом.',
  'sheets.errorMalformed': 'Введіть коректне посилання на Google Таблицю.',
  'sheets.errorHost': 'Підтримуються лише посилання Google Таблиць.',
  'sheets.errorId': 'Не вдалося знайти ідентифікатор таблиці в посиланні.',
  'sheets.errorAccess':
    'Google не надав доступ до таблиці. Перевірте, чи відкрито перегляд за посиланням.',
  'sheets.errorPrivate':
    'Таблиця приватна або посилання не працює. Відкрийте доступ «Усі, хто має посилання — читач».',

  'words.one': 'слово',
  'words.few': 'слова',
  'words.many': 'слів',
} as const;

export type MessageKey = keyof typeof uk;

const en: Record<MessageKey, string> = {
  'app.loading': 'Loading library',
  'meta.title': 'FluentBeaver — your language collection',
  'meta.description': 'Learn foreign words and phrases from your own lists, even offline.',

  'common.close': 'Close',
  'common.cancel': 'Cancel',
  'common.save': 'Save',
  'common.back': 'Back',

  'header.homeAria': 'FluentBeaver — go home',
  'header.savedOnDevice': 'Saved on this device',
  'header.offline': 'Offline mode',
  'header.settingsAria': 'Language settings',
  'header.update': 'Update',
  'header.install': 'Install',
  'header.languageAria': 'App language',
  'header.installHint': 'Install the app for quick access and offline learning.',
  'header.updateHint': 'An update is available for the app.',
  'header.noticeCloseAria': 'Dismiss notification',

  'footer.navAria': 'Main navigation',
  'footer.home': 'Home',
  'footer.trainer': 'Trainer',
  'footer.add': 'Add',
  'footer.settings': 'Settings',

  'home.hero.eyebrow': 'YOUR VOCABULARY. YOUR RULES.',
  'home.hero.titlePrefix': 'Words that stay ',
  'home.hero.titleAccent': 'with you.',
  'home.hero.text':
    'Build your own decks, learn at your own pace and come back to your words even offline.',
  'home.hero.cta': 'Create a deck',
  'home.hero.artHint': 'see translation',

  'home.stats.aria': 'Learning statistics',
  'home.stats.wordsInLibrary': 'words in your library',
  'home.stats.confident': 'confidently know',
  'home.stats.saved': 'Progress is saved on this device',

  'home.library.eyebrow': 'YOUR LIBRARY',
  'home.library.title': 'My decks',
  'home.library.searchAria': 'Search decks',
  'home.library.searchPlaceholder': 'Find a deck',
  'home.library.newDeck': 'New deck',

  'home.empty.notFoundTitle': 'Nothing found',
  'home.empty.firstTitle': 'Your first deck is waiting',
  'home.empty.notFoundText': 'Try a different search query.',
  'home.empty.firstText': 'Create a deck manually or import words from a Google Sheet.',
  'home.empty.cta': 'Create a deck',

  'deckCard.openAria': 'Open deck {name}',
  'deckCard.nameAria': 'Deck name',
  'deckCard.saveAria': 'Save name',
  'deckCard.cancelAria': 'Cancel editing',
  'deckCard.editAria': 'Edit deck name {name}',
  'deckCard.editTitle': 'Edit name',
  'deckCard.deleteAria': 'Delete deck {name}',
  'deckCard.deleteTitle': 'Delete deck',
  'deckCard.menuAria': 'Deck actions for {name}',
  'deckCard.rename': 'Rename',
  'deckCard.addWords': 'Add words',
  'deckCard.delete': 'Delete',
  'deckCard.learned': '{count} learned',
  'deckCard.progress': 'Progress',

  'back.allDecks': 'All decks',
  'deck.eyebrow': 'DECK',
  'deck.subtitle': '{count} words and phrases in this deck',
  'deck.addWord': 'Add words',
  'deck.begin': 'Study',
  'deck.lang.front': 'Word language',
  'deck.lang.back': 'Main translation language',
  'deck.lang.notSpecified': 'Not specified',
  'deck.lang.missing': 'Deck languages are not set',
  'deck.lang.auto': 'Autodetect',
  'deck.lang.manual': 'Set manually',
  'deck.lang.editAria': 'Change deck languages',
  'deck.lang.editTitle': 'Change languages',
  'deck.lang.clear': 'Clear deck languages',
  'deck.lang.actionsAria': 'Deck language actions',
  'deck.deleteConfirmEyebrow': 'DELETE DECK',
  'deck.deleteConfirmTitle': 'Delete deck?',
  'deck.deleteConfirmText':
    'The deck “{name}” and all its words and progress will be deleted. This action cannot be undone.',
  'deck.deleteConfirmAction': 'Delete',

  'wordList.col.word': 'WORD / PHRASE',
  'wordList.col.translation': 'TRANSLATION',
  'wordList.col.knowledge': 'KNOWLEDGE',
  'wordList.col.lastReview': 'LAST REVIEW',
  'wordList.col.actions': 'ACTIONS',
  'wordList.tableAria': 'Words list',
  'wordList.searchAria': 'Search words',
  'wordList.searchPlaceholder': 'Find a word or translation',
  'wordList.noResultsTitle': 'Nothing found',
  'wordList.noResultsText': 'Try a different search query.',
  'wordList.clearSearch': 'Clear search',
  'wordList.resizeAria': 'Resize column',
  'word.level.again': 'No idea',
  'word.level.inProgress': 'Not sure',
  'word.level.learned': 'Know it',
  'word.level.seen': 'New',
  'word.level.new': 'New',
  'word.editAria': 'Edit word {word}',
  'word.editTitle': 'Edit word',
  'word.statusAria': 'Change status of {word}',
  'word.showAria': 'Show word {word}',
  'word.hideAria': 'Hide word {word}',
  'word.showTitle': 'Show',
  'word.hideTitle': 'Hide',
  'word.deleteAria': 'Delete word {word}',
  'word.deleteTitle': 'Delete word',
  'word.deleteConfirmEyebrow': 'DELETE WORD',
  'word.deleteConfirmTitle': 'Delete word?',
  'word.deleteConfirmText':
    'The word “{word}” will be removed from the deck. This action cannot be undone.',
  'word.deleteConfirmAction': 'Delete',

  'emptyWords.title': 'No words here yet',
  'emptyWords.text': 'Add your first word manually or import a list from a Google Sheet.',
  'emptyWords.add': 'Add words',

  'study.deck': 'Deck',
  'study.hideHidden': 'Hide hidden',
  'study.showHidden': 'Show hidden ({count})',
  'study.hideLearned': 'Hide learned',
  'study.showLearned': 'Show learned ({count})',
  'study.showAll': 'Show all ({count})',
  'study.showScheduled': 'Scheduled only',
  'study.ratingTip': 'How well did you remember?',
  'study.closeTrainer': 'Close trainer',
  'study.prevAria': 'Previous word',
  'study.nextAria': 'Next word',
  'study.reveal': 'Show translation',
  'flashcard.hideTranslationAria': 'Hide translation',
  'flashcard.showTranslationAria': 'Show translation',
  'flashcard.labelTranslation': 'TRANSLATION',
  'flashcard.labelGuess': 'GUESS THE TRANSLATION',
  'flashcard.tapTip': 'Tap the card to see the answer',
  'flashcard.showWord': 'Show {word}',
  'flashcard.hideWord': 'Hide {word}',
  'rating.again': 'No idea',
  'rating.hard': 'Not sure',
  'rating.good': 'Know it',
  'studyProgress.label': 'REVIEW',
  'studyFinished.eyebrow': 'GREAT WORK',
  'studyFinished.title': 'That is enough for today.',
  'studyFinished.text': 'You reviewed {words}. Progress is already saved on this device.',
  'studyFinished.back': 'Back to deck',
  'studyFinished.repeat': 'Study again',

  'wordModal.eyebrowEdit': 'EDIT IN DECK',
  'wordModal.eyebrowAdd': 'ADD TO DECK',
  'wordModal.titleEdit': 'Edit word',
  'wordModal.titleAdd': 'New word',
  'wordModal.frontLabel': 'Foreign word or phrase',
  'wordModal.frontPlaceholder': 'For example, to figure out',
  'wordModal.backLabel': 'Translation',
  'wordModal.backPlaceholder': 'For example, to understand',
  'wordModal.deckLabel': 'Deck',
  'wordModal.newDeck': 'New deck',
  'wordModal.newDeckPlaceholder': 'New deck name',
  'wordModal.hint': 'Knowledge status and review date will update during study.',
  'wordModal.save': 'Save changes',
  'wordModal.add': 'Add word',
  'wordModal.errorFront': 'Enter a foreign word or phrase.',
  'wordModal.errorBack': 'Enter a translation.',
  'wordModal.errorNewDeck': 'Enter a name for the new deck.',
  'wordModal.langMismatch':
    'The word uses a different language than the deck. Pronunciation will be unavailable for it.',

  'create.eyebrowAdd': 'ADD WORDS',
  'create.eyebrowNew': 'NEW SECTION',
  'create.titleAdd': 'Add words',
  'create.titleNew': 'Create a deck',
  'create.destinationLabel': 'Where should the words go?',
  'create.newButton': 'New',
  'create.newDeckLabel': 'New deck',
  'create.deckNameLabel': 'Deck name',
  'create.deckNamePlaceholderNew': 'Deck name',
  'create.deckNamePlaceholderFirst': 'Enter a deck name',
  'create.dividerNewWords': 'NEW WORDS',
  'create.methodAria': 'Word import method',
  'create.tabGoogle': 'Google Sheet',
  'create.tabText': 'Paste text',
  'create.sheetLabel': 'Sheet link',
  'create.optional': 'optional',
  'create.import': 'Import',
  'create.loading': 'Loading…',
  'create.sheetHint':
    'Sharing must be set to “Anyone with the link — Viewer”. First two columns: word and translation. Third and fourth: level and date.',
  'create.pairsLabel': 'Words and translations',
  'create.perLine': 'one entry per line',
  'create.clear': 'Clear',
  'create.clearAria': 'Clear text',
  'create.textPlaceholder':
    'to figure out — understand\nserendipity: happy coincidence\nkeep going; continue',
  'create.textHint':
    'Separate the word and translation with a dash, em dash, colon, semicolon or several spaces.',
  'create.parse': 'Parse list',
  'create.transcriptionLoading': 'Adding transcriptions…',
  'create.previewReady': '{words} ready to import',
  'create.dividerDeckLanguages': 'DECK LANGUAGES',
  'create.frontLang': 'Word language',
  'create.backLang': 'Translation language',
  'create.notSpecified': 'Not specified',
  'create.notDetected': 'Not detected',
  'create.missingLangsHint':
    'Deck languages are not selected. Without a word or translation language, audio will be unavailable — words cannot be listened to.',
  'create.detectedLanguages': 'DETECTED LANGUAGES',
  'create.langMismatch':
    'The new words use a different language than the deck. Pronunciation will be unavailable for them.',
  'create.noDecksFound': 'No decks found',

  'import.errorUrlMissing': 'Add a Google Sheets link.',
  'import.errorLoad': 'Could not load the sheet.',
  'import.errorEmpty': 'No rows with two filled columns were found in the sheet.',
  'import.errorParseFirst': 'Parse the list and check the rows first.',

  'trainer.eyebrow': 'STUDY',
  'trainer.title': 'Trainer',
  'trainer.selectLabel': 'Choose a deck',
  'trainer.hint': 'Only decks that already contain words are listed.',
  'trainer.start': 'Start studying',

  'install.eyebrow': 'INSTALL',
  'install.title': 'Install the app',
  'install.iphone': 'Open the Share menu in your browser and choose “Add to Home Screen”.',
  'install.android': 'Open the browser menu and choose “Install app” or “Add to Home screen”.',
  'install.desktop':
    'Open the browser menu and choose the install app option if available (in Chrome it is the install icon in the address bar).',
  'install.apple': 'Apple instructions',
  'install.ok': 'Got it',

  'settings.eyebrow': 'FLUENTBEAVER',
  'settings.title': 'SETTINGS',
  'settings.lead':
    'Languages in this list are used to detect languages of new decks and to pronounce words.',
  'settings.translation': 'Translation language',
  'settings.myLanguages': 'My languages',
  'settings.searchPlaceholder': 'Search language…',
  'settings.hint': 'New languages become available for future decks immediately.',
  'settings.backupTitle': 'Backup',
  'settings.backupDescription':
    'Save all decks and settings to a single JSON file or restore them from a backup.',
  'settings.backupExport': 'Save backup',
  'settings.backupImport': 'Restore from file',
  'settings.backupInvalid': 'Could not read the file. Make sure it is a FluentBeaver backup.',
  'settings.backupConfirmEyebrow': 'IMPORT BACKUP',
  'settings.backupConfirmTitle': 'Replace all data?',
  'settings.backupConfirmText':
    'Your current decks and settings will be replaced with the backup contents. Backup contains: {decks} decks, {words} words.',
  'settings.backupConfirmAction': 'Import',
  'settings.supportTitle': 'Support the author',
  'settings.supportDescription': 'If the app is useful to you, you can support its author.',
  'settings.supportKoFi': 'Support on Ko-fi',
  'settings.supportMonobank': 'Support on Monobank',

  'languageSetup.eyebrow': 'FIRST LAUNCH',
  'languageSetup.title': 'Learning languages',
  'languageSetup.lead':
    'We detected your device languages. Choose the translation language and the languages you want to learn.',
  'languageSetup.deviceLanguages': 'Device languages:',
  'languageSetup.learning': 'Languages to learn',
  'languageSetup.searchPlaceholder': 'Search language to learn…',
  'languageSetup.hint':
    'These languages will be available for new decks. You can change them in settings.',
  'languageSetup.continue': 'Continue',

  'languageControls.deviceLabel': 'Device language',
  'languageControls.search': 'Search language…',
  'languageControls.selectedCount': '{count} selected',
  'languageControls.showLanguages': 'Show languages',
  'languageControls.empty': 'Nothing found',
  'languageControls.selectedAria': '{label}: selected',
  'languageControls.remove': 'Remove {language}',
  'languageControls.selected': 'Selected: ',

  'pronunciation.noVoice':
    'There is no browser voice for “{language}”. Pronunciation is unavailable.',
  'pronunciation.noLanguage':
    'First set the language for this side of the deck to enable pronunciation.',
  'pronunciation.apiUnavailable':
    'Pronunciation is unavailable: this browser does not support speech synthesis.',
  'pronunciation.langMismatch':
    'The text language ({word}) does not match the deck language ({deck}). Pronunciation is disabled.',
  'pronunciation.listenAria': 'Listen to {text}',
  'pronunciation.listenTitle': 'Listen',

  'languages.unspecified': 'Language not specified',

  'vocab.errorLineSeparator': 'Line {line}: no separator found between the word and translation.',
  'vocab.errorLineSides': 'Line {line}: both the word and translation must be filled in.',
  'vocab.errorEmpty': 'Add at least one non-empty line with a word and translation.',
  'sheets.errorMalformed': 'Enter a valid Google Sheets link.',
  'sheets.errorHost': 'Only Google Sheets links are supported.',
  'sheets.errorId': 'Could not find the sheet ID in the link.',
  'sheets.errorAccess':
    'Google did not grant access to the sheet. Check that link viewing is enabled.',
  'sheets.errorPrivate':
    'The sheet is private or the link does not work. Set access to “Anyone with the link — Viewer”.',

  'words.one': 'word',
  'words.few': 'words',
  'words.many': 'words',
};

const pl: Record<MessageKey, string> = {
  'app.loading': 'Ładowanie biblioteki',
  'meta.title': 'FluentBeaver — Twoja kolekcja językowa',
  'meta.description': 'Ucz się obcych słów i zwrotów z własnych list, nawet offline.',

  'common.close': 'Zamknij',
  'common.cancel': 'Anuluj',
  'common.save': 'Zapisz',
  'common.back': 'Wstecz',

  'header.homeAria': 'FluentBeaver — strona główna',
  'header.savedOnDevice': 'Zapisano na urządzeniu',
  'header.offline': 'Tryb offline',
  'header.settingsAria': 'Ustawienia języków',
  'header.update': 'Zaktualizuj',
  'header.install': 'Zainstaluj',
  'header.languageAria': 'Język aplikacji',
  'header.installHint': 'Zainstaluj aplikację dla szybkiego dostępu i nauki offline.',
  'header.updateHint': 'Dostępna jest nowa wersja aplikacji.',
  'header.noticeCloseAria': 'Zamknij powiadomienie',

  'footer.navAria': 'Główna nawigacja',
  'footer.home': 'Główna',
  'footer.trainer': 'Trener',
  'footer.add': 'Dodaj',
  'footer.settings': 'Ustawienia',

  'home.hero.eyebrow': 'TWOJE SŁOWNICTWO. TWOJE ZASADY.',
  'home.hero.titlePrefix': 'Słowa, które zostają ',
  'home.hero.titleAccent': 'z Tobą.',
  'home.hero.text': 'Twórz własne talie, ucz się we własnym tempie i wracaj do słów nawet offline.',
  'home.hero.cta': 'Utwórz talię',
  'home.hero.artHint': 'zobacz tłumaczenie',

  'home.stats.aria': 'Statystyki nauki',
  'home.stats.wordsInLibrary': 'słów w bibliotece',
  'home.stats.confident': 'znam na pewno',
  'home.stats.saved': 'Postęp jest zapisywany na tym urządzeniu',

  'home.library.eyebrow': 'TWOJA BIBLIOTEKA',
  'home.library.title': 'Moje talie',
  'home.library.searchAria': 'Szukaj talii',
  'home.library.searchPlaceholder': 'Znajdź talię',
  'home.library.newDeck': 'Nowa talia',

  'home.empty.notFoundTitle': 'Nic nie znaleziono',
  'home.empty.firstTitle': 'Twoja pierwsza talia czeka',
  'home.empty.notFoundText': 'Spróbuj innego zapytania.',
  'home.empty.firstText': 'Utwórz talię ręcznie lub zaimportuj słowa z Arkusza Google.',
  'home.empty.cta': 'Utwórz talię',

  'deckCard.openAria': 'Otwórz talię {name}',
  'deckCard.nameAria': 'Nazwa talii',
  'deckCard.saveAria': 'Zapisz nazwę',
  'deckCard.cancelAria': 'Anuluj edycję',
  'deckCard.editAria': 'Edytuj nazwę talii {name}',
  'deckCard.editTitle': 'Edytuj nazwę',
  'deckCard.deleteAria': 'Usuń talię {name}',
  'deckCard.deleteTitle': 'Usuń talię',
  'deckCard.menuAria': 'Działania dla talii {name}',
  'deckCard.rename': 'Zmień nazwę',
  'deckCard.addWords': 'Dodaj słowa',
  'deckCard.delete': 'Usuń',
  'deckCard.learned': '{count} nauczone',
  'deckCard.progress': 'Postęp',

  'back.allDecks': 'Wszystkie talie',
  'deck.eyebrow': 'TALIA',
  'deck.subtitle': '{count} słów i zwrotów w tej talii',
  'deck.addWord': 'Dodaj słowa',
  'deck.begin': 'Nauka',
  'deck.lang.front': 'Język słowa',
  'deck.lang.back': 'Główny język tłumaczenia',
  'deck.lang.notSpecified': 'Nie wskazano',
  'deck.lang.missing': 'Języki talii nie są wskazane',
  'deck.lang.auto': 'Autowykrywanie',
  'deck.lang.manual': 'Wskaż ręcznie',
  'deck.lang.editAria': 'Zmień języki talii',
  'deck.lang.editTitle': 'Zmień języki',
  'deck.lang.clear': 'Wyczyść języki talii',
  'deck.lang.actionsAria': 'Działania na językach talii',
  'deck.deleteConfirmEyebrow': 'USUWANIE TALII',
  'deck.deleteConfirmTitle': 'Usunąć talię?',
  'deck.deleteConfirmText':
    'Talia „{name}” zostanie usunięta wraz ze wszystkimi słowami i postępem. Tej operacji nie można cofnąć.',
  'deck.deleteConfirmAction': 'Usuń',

  'wordList.col.word': 'SŁOWO / FRAZA',
  'wordList.col.translation': 'TŁUMACZENIE',
  'wordList.col.knowledge': 'WIEDZA',
  'wordList.col.lastReview': 'OSTATNIA POWTÓRKA',
  'wordList.col.actions': 'AKCJE',
  'wordList.tableAria': 'Lista słów',
  'wordList.searchAria': 'Szukaj słów',
  'wordList.searchPlaceholder': 'Znajdź słowo lub tłumaczenie',
  'wordList.noResultsTitle': 'Nic nie znaleziono',
  'wordList.noResultsText': 'Spróbuj innego zapytania.',
  'wordList.clearSearch': 'Wyczyść wyszukiwanie',
  'wordList.resizeAria': 'Zmień szerokość kolumny',
  'word.level.again': 'Nie wiem',
  'word.level.inProgress': 'Niepewnie',
  'word.level.learned': 'Znam',
  'word.level.seen': 'Nowe',
  'word.level.new': 'Nowe',
  'word.editAria': 'Edytuj słowo {word}',
  'word.editTitle': 'Edytuj słowo',
  'word.statusAria': 'Zmień status słowa {word}',
  'word.showAria': 'Pokaż słowo {word}',
  'word.hideAria': 'Ukryj słowo {word}',
  'word.showTitle': 'Pokaż',
  'word.hideTitle': 'Ukryj',
  'word.deleteAria': 'Usuń słowo {word}',
  'word.deleteTitle': 'Usuń słowo',
  'word.deleteConfirmEyebrow': 'USUWANIE SŁOWA',
  'word.deleteConfirmTitle': 'Usunąć słowo?',
  'word.deleteConfirmText':
    'Słowo „{word}” zostanie usunięte z talii. Tej operacji nie można cofnąć.',
  'word.deleteConfirmAction': 'Usuń',

  'emptyWords.title': 'Nie ma tu jeszcze słów',
  'emptyWords.text': 'Dodaj pierwsze słowo ręcznie lub zaimportuj listę z Arkusza Google.',
  'emptyWords.add': 'Dodaj słowa',

  'study.deck': 'Talia',
  'study.hideHidden': 'Ukryj ukryte',
  'study.showHidden': 'Pokaż ukryte ({count})',
  'study.hideLearned': 'Ukryj opanowane',
  'study.showLearned': 'Pokaż opanowane ({count})',
  'study.showAll': 'Pokaż wszystkie ({count})',
  'study.showScheduled': 'Tylko zaplanowane',
  'study.ratingTip': 'Jak dobrze pamiętałeś?',
  'study.closeTrainer': 'Zamknij trener',
  'study.prevAria': 'Poprzednie słowo',
  'study.nextAria': 'Następne słowo',
  'study.reveal': 'Pokaż tłumaczenie',
  'flashcard.hideTranslationAria': 'Ukryj tłumaczenie',
  'flashcard.showTranslationAria': 'Pokaż tłumaczenie',
  'flashcard.labelTranslation': 'TŁUMACZENIE',
  'flashcard.labelGuess': 'ODGADNIJ TŁUMACZENIE',
  'flashcard.tapTip': 'Dotknij karty, aby zobaczyć odpowiedź',
  'flashcard.showWord': 'Pokaż {word}',
  'flashcard.hideWord': 'Ukryj {word}',
  'rating.again': 'Nie wiem',
  'rating.hard': 'Niepewnie',
  'rating.good': 'Znam',
  'studyProgress.label': 'POWTÓRKA',
  'studyFinished.eyebrow': 'ŚWIETNA PRACA',
  'studyFinished.title': 'Na dziś wystarczy.',
  'studyFinished.text': 'Powtórzyłeś {words}. Postęp jest już zapisany na tym urządzeniu.',
  'studyFinished.back': 'Do talii',
  'studyFinished.repeat': 'Powtórz jeszcze',

  'wordModal.eyebrowEdit': 'EDYTUJ W TALII',
  'wordModal.eyebrowAdd': 'DODAJ DO TALII',
  'wordModal.titleEdit': 'Edytuj słowo',
  'wordModal.titleAdd': 'Nowe słowo',
  'wordModal.frontLabel': 'Obce słowo lub fraza',
  'wordModal.frontPlaceholder': 'Na przykład, to figure out',
  'wordModal.backLabel': 'Tłumaczenie',
  'wordModal.backPlaceholder': 'Na przykład, zrozumieć',
  'wordModal.deckLabel': 'Talia',
  'wordModal.newDeck': 'Nowa talia',
  'wordModal.newDeckPlaceholder': 'Nazwa nowej talii',
  'wordModal.hint': 'Status wiedzy i data powtórki zaktualizują się podczas nauki.',
  'wordModal.save': 'Zapisz zmiany',
  'wordModal.add': 'Dodaj słowo',
  'wordModal.errorFront': 'Wpisz obce słowo lub frazę.',
  'wordModal.errorBack': 'Wpisz tłumaczenie.',
  'wordModal.errorNewDeck': 'Wpisz nazwę nowej talii.',
  'wordModal.langMismatch': 'Słowo ma inny język niż talia. Wymowa będzie dla niego niedostępna.',

  'create.eyebrowAdd': 'DODAJ SŁOWA',
  'create.eyebrowNew': 'NOWY DZIAŁ',
  'create.titleAdd': 'Dodaj słowa',
  'create.titleNew': 'Utwórz talię',
  'create.destinationLabel': 'Gdzie dodać słowa?',
  'create.newButton': 'Nowa',
  'create.newDeckLabel': 'Nowa talia',
  'create.deckNameLabel': 'Nazwa talii',
  'create.deckNamePlaceholderNew': 'Nazwa talii',
  'create.deckNamePlaceholderFirst': 'Wpisz nazwę talii',
  'create.dividerNewWords': 'NOWE SŁOWA',
  'create.methodAria': 'Sposób dodawania słów',
  'create.tabGoogle': 'Arkusz Google',
  'create.tabText': 'Wklej tekst',
  'create.sheetLabel': 'Link do arkusza',
  'create.optional': 'opcjonalnie',
  'create.import': 'Pobierz',
  'create.loading': 'Ładowanie…',
  'create.sheetHint':
    'Wymagany dostęp „Wszyscy z linkiem — czytelnik”. Pierwsze dwie kolumny: słowo i tłumaczenie. Trzecia i czwarta: poziom i data.',
  'create.pairsLabel': 'Słowa i tłumaczenia',
  'create.perLine': 'jeden wpis w wierszu',
  'create.clear': 'Wyczyść',
  'create.clearAria': 'Wyczyść tekst',
  'create.textPlaceholder':
    'to figure out — zrozumieć\nserendipity: szczęśliwy zbieg okoliczności\nkeep going; kontynuować',
  'create.textHint':
    'Oddziel słowo od tłumaczenia myślnikiem, pauzą, dwukropkiem, średnikiem lub kilkoma spacjami.',
  'create.parse': 'Sparsuj listę',
  'create.transcriptionLoading': 'Dodawanie transkrypcji…',
  'create.previewReady': '{words} gotowe do importu',
  'create.dividerDeckLanguages': 'JĘZYKI TALII',
  'create.frontLang': 'Język słowa',
  'create.backLang': 'Język tłumaczenia',
  'create.notSpecified': 'Nie wskazano',
  'create.notDetected': 'Nie wykryto',
  'create.missingLangsHint':
    'Języki talii nie zostały wybrane. Bez języka słowa lub tłumaczenia wymowa będzie niedostępna — nie będzie można odsłuchać słów.',
  'create.detectedLanguages': 'WYKRYTE JĘZYKI',
  'create.langMismatch':
    'Nowe słowa mają inny język niż talia. Wymowa będzie dla nich niedostępna.',
  'create.noDecksFound': 'Nie znaleziono talii',

  'import.errorUrlMissing': 'Dodaj link do Arkusza Google.',
  'import.errorLoad': 'Nie udało się pobrać arkusza.',
  'import.errorEmpty': 'W arkuszu nie znaleziono wierszy z dwiema wypełnionymi kolumnami.',
  'import.errorParseFirst': 'Najpierw sparsuj listę i sprawdź wiersze.',

  'trainer.eyebrow': 'NAUKA',
  'trainer.title': 'Trener',
  'trainer.selectLabel': 'Wybierz talię',
  'trainer.hint': 'Na liście są tylko talie, które mają już słowa.',
  'trainer.start': 'Rozpocznij naukę',

  'install.eyebrow': 'INSTALACJA',
  'install.title': 'Zainstaluj aplikację',
  'install.iphone':
    'Otwórz menu „Udostępnij” w przeglądarce i wybierz „Dodaj do ekranu początkowego”.',
  'install.android':
    'Otwórz menu przeglądarki i wybierz „Zainstaluj aplikację” lub „Dodaj do ekranu głównego”.',
  'install.desktop':
    'Otwórz menu przeglądarki i wybierz opcję instalacji aplikacji, jeśli jest dostępna (w Chrome to ikona instalacji na pasku adresu).',
  'install.apple': 'Instrukcje Apple',
  'install.ok': 'Rozumiem',

  'settings.eyebrow': 'FLUENTBEAVER',
  'settings.title': 'USTAWIENIA',
  'settings.lead': 'Języki z tej listy służą do wykrywania języków nowych talii i wymowy słów.',
  'settings.translation': 'Język tłumaczenia',
  'settings.myLanguages': 'Moje języki',
  'settings.searchPlaceholder': 'Szukaj języka…',
  'settings.hint': 'Nowe języki od razu stają się dostępne dla przyszłych talii.',
  'settings.backupTitle': 'Kopia zapasowa',
  'settings.backupDescription':
    'Zapisz wszystkie talie i ustawienia w jednym pliku JSON lub przywróć je z kopii.',
  'settings.backupExport': 'Zapisz kopię',
  'settings.backupImport': 'Przywróć z pliku',
  'settings.backupInvalid':
    'Nie udało się odczytać pliku. Upewnij się, że to kopia zapasowa FluentBeaver.',
  'settings.backupConfirmEyebrow': 'IMPORT KOPII',
  'settings.backupConfirmTitle': 'Zastąpić wszystkie dane?',
  'settings.backupConfirmText':
    'Bieżące talie i ustawienia zostaną zastąpione zawartością kopii. Kopia zawiera: talii — {decks}, słów — {words}.',
  'settings.backupConfirmAction': 'Importuj',
  'settings.supportTitle': 'Wsparcie autora',
  'settings.supportDescription': 'Jeśli aplikacja jest przydatna, możesz wesprzeć autora.',
  'settings.supportKoFi': 'Wesprzyj przez Ko-fi',
  'settings.supportMonobank': 'Wesprzyj przez Monobank',

  'languageSetup.eyebrow': 'PIERWSZE URUCHOMIENIE',
  'languageSetup.title': 'Języki nauki',
  'languageSetup.lead':
    'Wykryliśmy języki Twojego urządzenia. Wybierz język tłumaczenia i języki, których chcesz się uczyć.',
  'languageSetup.deviceLanguages': 'Języki urządzenia:',
  'languageSetup.learning': 'Języki do nauki',
  'languageSetup.searchPlaceholder': 'Szukaj języka do nauki…',
  'languageSetup.hint':
    'Te języki będą dostępne dla nowych talii. Wybór można zmienić w ustawieniach.',
  'languageSetup.continue': 'Kontynuuj',

  'languageControls.deviceLabel': 'Język urządzenia',
  'languageControls.search': 'Szukaj języka…',
  'languageControls.selectedCount': 'wybrano: {count}',
  'languageControls.showLanguages': 'Pokaż języki',
  'languageControls.empty': 'Nic nie znaleziono',
  'languageControls.selectedAria': '{label}: wybrane',
  'languageControls.remove': 'Usuń {language}',
  'languageControls.selected': 'Wybrano: ',

  'pronunciation.noVoice':
    'Brak głosu w przeglądarce dla języka „{language}”. Wymowa jest niedostępna.',
  'pronunciation.noLanguage': 'Najpierw wskaż język dla tej strony talii, aby włączyć wymowę.',
  'pronunciation.apiUnavailable':
    'Wymowa jest niedostępna: ta przeglądarka nie obsługuje syntezy mowy.',
  'pronunciation.langMismatch':
    'Język tekstu ({word}) nie zgadza się z językiem talii ({deck}). Wymowa jest wyłączona.',
  'pronunciation.listenAria': 'Posłuchaj {text}',
  'pronunciation.listenTitle': 'Posłuchaj',

  'languages.unspecified': 'Nie wskazano języka',

  'vocab.errorLineSeparator':
    'Wiersz {line}: nie znaleziono separatora między słowem a tłumaczeniem.',
  'vocab.errorLineSides': 'Wiersz {line}: słowo i tłumaczenie muszą być wypełnione.',
  'vocab.errorEmpty': 'Dodaj co najmniej jeden niepusty wiersz ze słowem i tłumaczeniem.',
  'sheets.errorMalformed': 'Wpisz poprawny link do Arkusza Google.',
  'sheets.errorHost': 'Obsługiwane są tylko linki do Arkuszy Google.',
  'sheets.errorId': 'Nie udało się znaleźć identyfikatora arkusza w linku.',
  'sheets.errorAccess': 'Google nie udostępnił arkusza. Sprawdź, czy podgląd linku jest włączony.',
  'sheets.errorPrivate':
    'Arkusz jest prywatny lub link nie działa. Ustaw dostęp „Wszyscy z linkiem — czytelnik”.',

  'words.one': 'słowo',
  'words.few': 'słowa',
  'words.many': 'słów',
};

export const MESSAGES: Record<UiLocale, Record<MessageKey, string>> = { uk, en, pl };

const LANGUAGE_NAMES: Record<Exclude<UiLocale, 'uk'>, Record<string, string>> = {
  en: {
    en: 'English',
    uk: 'Ukrainian',
    ru: 'Russian',
    es: 'Spanish',
    fr: 'French',
    de: 'German',
    it: 'Italian',
    pt: 'Portuguese',
    pl: 'Polish',
    nl: 'Dutch',
    cs: 'Czech',
    sk: 'Slovak',
    ro: 'Romanian',
    hu: 'Hungarian',
    bg: 'Bulgarian',
    el: 'Greek',
    tr: 'Turkish',
    sv: 'Swedish',
    no: 'Norwegian',
    da: 'Danish',
    fi: 'Finnish',
    he: 'Hebrew',
    ar: 'Arabic',
    fa: 'Persian',
    hi: 'Hindi',
    ja: 'Japanese',
    ko: 'Korean',
    zh: 'Chinese',
    vi: 'Vietnamese',
    th: 'Thai',
    id: 'Indonesian',
    ka: 'Georgian',
    hy: 'Armenian',
    bn: 'Bengali',
  },
  pl: {
    en: 'Angielski',
    uk: 'Ukraiński',
    ru: 'Rosyjski',
    es: 'Hiszpański',
    fr: 'Francuski',
    de: 'Niemiecki',
    it: 'Włoski',
    pt: 'Portugalski',
    pl: 'Polski',
    nl: 'Niderlandzki',
    cs: 'Czeski',
    sk: 'Słowacki',
    ro: 'Rumuński',
    hu: 'Węgierski',
    bg: 'Bułgarski',
    el: 'Grecki',
    tr: 'Turecki',
    sv: 'Szwedzki',
    no: 'Norweski',
    da: 'Duński',
    fi: 'Fiński',
    he: 'Hebrajski',
    ar: 'Arabski',
    fa: 'Perski',
    hi: 'Hindi',
    ja: 'Japoński',
    ko: 'Koreański',
    zh: 'Chiński',
    vi: 'Wietnamski',
    th: 'Tajski',
    id: 'Indonezyjski',
    ka: 'Gruziński',
    hy: 'Ormiański',
    bn: 'Bengalski',
  },
};

export function isUiLocale(value: unknown): value is UiLocale {
  return typeof value === 'string' && (UI_LOCALES as readonly string[]).includes(value);
}

export function normalizeUiLocale(value: string | null | undefined): UiLocale | null {
  if (!value) return null;
  const primary = value.trim().toLowerCase().replace(/_/g, '-').split('-')[0];
  return isUiLocale(primary) ? primary : null;
}

export function detectUiLocale(languages: readonly string[]): UiLocale {
  for (const language of languages) {
    const locale = normalizeUiLocale(language);
    if (locale) return locale;
  }
  return FALLBACK_DEVICE_UI_LOCALE;
}

export function parseAcceptLanguage(header: string | null | undefined): string[] {
  if (!header) return [];
  return header
    .split(',')
    .map((part) => {
      const [tag, ...params] = part.trim().split(';');
      const quality = params
        .map((param) => param.trim())
        .find((param) => param.startsWith('q='))
        ?.slice(2);
      return { tag: tag.trim(), quality: quality ? Number(quality) : 1 };
    })
    .filter((entry) => entry.tag && Number.isFinite(entry.quality) && entry.quality > 0)
    .sort((a, b) => b.quality - a.quality)
    .map((entry) => entry.tag);
}

export function formatMessage(template: string, params?: Record<string, string | number>): string {
  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in params ? String(params[key]) : match,
  );
}

export function translate(
  locale: UiLocale,
  key: MessageKey,
  params?: Record<string, string | number>,
): string {
  return formatMessage(MESSAGES[locale][key], params);
}

export function languageNameIn(locale: UiLocale, code: string | null | undefined): string {
  if (locale === 'uk') {
    return getLanguage(code)?.name ?? translate(locale, 'languages.unspecified');
  }
  const language = getLanguage(code);
  if (!language) return translate(locale, 'languages.unspecified');
  return LANGUAGE_NAMES[locale][language.code] ?? language.name;
}

export function localePath(locale: UiLocale, path: string): string {
  const pathname = path.startsWith('/') ? path : `/${path}`;
  if (pathname === '/') return `/${locale}`;
  return `/${locale}${pathname}`;
}

export function stripLocaleFromPath(pathname: string): string {
  const parts = pathname.split('/');
  if (parts.length > 1 && isUiLocale(parts[1])) {
    const rest = `/${parts.slice(2).join('/')}`;
    return rest === '/' ? '/' : rest.replace(/\/+$/, '') || '/';
  }
  return pathname || '/';
}

export function localeFromPath(pathname: string): UiLocale | null {
  const parts = pathname.split('/');
  return isUiLocale(parts[1]) ? parts[1] : null;
}

export function formatWordCount(locale: UiLocale, count: number): string {
  const rules = new Intl.PluralRules(INTL_LOCALES[locale]);
  const category = rules.select(count);
  const form = category === 'one' ? 'one' : category === 'few' ? 'few' : 'many';
  return `${count} ${translate(locale, `words.${form}` as MessageKey)}`;
}
