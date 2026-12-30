import React from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  Bell,
  Bookmark,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Compass,
  FileArchive,
  Flame,
  Gamepad2,
  Grid3X3,
  Heart,
  Home,
  Image as ImageIcon,
  Layers,
  List,
  MapPin,
  MessageCircle,
  MoreHorizontal,
  Play,
  Plus,
  RotateCcw,
  Search,
  Send,
  Settings,
  Share2,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  SquarePen,
  Star,
  Target,
  Trophy,
  Upload,
  User,
  UserPlus,
  Users,
  X,
  Zap,
} from 'lucide-react';
import { colors } from '@/src/theme/tokens';

/**
 * Unified Icon component.
 * Uses lucide-react on the react-native-web preview; swap import source to
 * lucide-react-native on native iOS/Android Expo builds with zero callsite changes.
 */

const ICON_MAP = {
  arrowLeft: ArrowLeft,
  badgeCheck: BadgeCheck,
  bell: Bell,
  bookmark: Bookmark,
  check: Check,
  checkCircle: CheckCircle2,
  chevronDown: ChevronDown,
  chevronLeft: ChevronLeft,
  chevronRight: ChevronRight,
  compass: Compass,
  fileArchive: FileArchive,
  flame: Flame,
  gamepad: Gamepad2,
  grid: Grid3X3,
  heart: Heart,
  home: Home,
  image: ImageIcon,
  layers: Layers,
  list: List,
  mapPin: MapPin,
  message: MessageCircle,
  more: MoreHorizontal,
  play: Play,
  plus: Plus,
  restart: RotateCcw,
  search: Search,
  send: Send,
  settings: Settings,
  share: Share2,
  shieldCheck: ShieldCheck,
  sliders: SlidersHorizontal,
  sparkles: Sparkles,
  squarePen: SquarePen,
  star: Star,
  target: Target,
  trophy: Trophy,
  upload: Upload,
  user: User,
  userPlus: UserPlus,
  users: Users,
  x: X,
  zap: Zap,
} as const;

export type IconName = keyof typeof ICON_MAP;

interface IconProps {
  name: IconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
  filled?: boolean;
}

export function Icon({
  name,
  size = 20,
  color = colors.textPrimary,
  strokeWidth = 1.9,
  filled = false,
}: IconProps) {
  const Component = ICON_MAP[name];
  return (
    <Component
      size={size}
      color={color}
      strokeWidth={strokeWidth}
      fill={filled ? color : 'none'}
      aria-hidden="true"
    />
  );
}
