import {
  AlignLeft,
  ArrowRight,
  BookText,
  Calendar,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronUp,
  CirclePlus,
  Copy,
  Download,
  Eraser,
  Eye,
  EyeOff,
  GraduationCap,
  GripVertical,
  House,
  Info,
  Languages,
  MoreVertical,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Settings,
  Sparkles,
  Trash2,
  Upload,
  Volume2,
  VolumeOff,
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
  erase: Eraser,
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
  chevronUp: ChevronUp,
  info: Info,
  sound: Volume2,
  soundOff: VolumeOff,
  settings: Settings,
  language: Languages,
  grip: GripVertical,
  more: MoreVertical,
};

export type IconName = keyof typeof icons;

export function Icon({ name, size = 20 }: IconProps) {
  const Glyph = icons[name] ?? icons.book;
  return <Glyph aria-hidden='true' size={size} strokeWidth={1.7} />;
}
