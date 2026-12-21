import { AlignLeft, ArrowRight, BookText, Calendar, Check, ChevronLeft, Copy, Download, Pencil, Plus, Search, Sparkles, Trash2, Upload, Wifi, X } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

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
  calendar: Calendar,
  text: AlignLeft,
};

export function Icon({ name, size = 20 }: { name: string; size?: number }) {
  const Glyph = icons[name] ?? icons.book;
  return <Glyph aria-hidden="true" size={size} strokeWidth={1.7} />;
}
