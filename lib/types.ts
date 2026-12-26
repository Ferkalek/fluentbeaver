export type ReviewLevel = 1 | 2 | 3;

export type Word = {
  id: string;
  front: string;
  back: string;
  transcription?: string;
  frontLanguage?: string | null;
  backLanguage?: string | null;
  level: ReviewLevel | null;
  lastSeen: string | null;
  hidden?: boolean;
};

export type Deck = {
  id: string;
  name: string;
  createdAt: string;
  words: Word[];
  source?: string;
  frontLanguage?: string;
  backLanguage?: string;
};
