import {
  AlignLeft,
  ArrowRight,
  BookText,
  Calendar,
  Check,
  ChevronDown,
  ChevronLeft,
  CirclePlus,
  Copy,
  Download,
  Eye,
  EyeOff,
  GraduationCap,
  House,
  Info,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
  Upload,
  Wifi,
  X,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

type IconProps = {
  name: string;
  size?: number;
};

const icons: Record<string, LucideIcon> = {
  plus: Plus,
  book: BookText,
  arrow: ArrowRight,
  back: ChevronLeft,
  close: X,
  search: Search,
  upload: Upload,
  cards: Copy,
  trash: Trash2,
  pencil: Pencil,
  check: Check,
  spark: Sparkles,
  wifi: Wifi,
  install: Download,
  refresh: RefreshCw,
  eye: Eye,
  eyeOff: EyeOff,
  calendar: Calendar,
  text: AlignLeft,
  home: House,
  trainer: GraduationCap,
  add: CirclePlus,
  chevronDown: ChevronDown,
  info: Info,
};

export type IconName = keyof typeof icons;

export function Icon({ name, size = 20 }: IconProps) {
  const Glyph = icons[name] ?? icons.book;
  return <Glyph aria-hidden='true' size={size} strokeWidth={1.7} />;
}
