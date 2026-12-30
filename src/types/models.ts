export type TabRoute = 'Home' | 'Reels' | 'Search' | 'Messages' | 'Profile';

export type GameCategory =
  | 'All'
  | 'Adventure'
  | 'Puzzle'
  | 'Racing'
  | 'Strategy'
  | 'Educational'
  | 'Simulation'
  | 'Action'
  | 'Creativity';

export type PlayableGameId = 'memory-match' | 'reaction-challenge' | 'number-puzzle';

export interface CreatorProfile {
  id: string;
  username: string;
  displayName: string;
  bio: string;
  initials: string;
  avatarBg: string;
  avatarAccent: string;
  role: string;
  location: string;
  followersCount: number;
  followingCount: number;
  gamesCount: number;
  isCurrentUser?: boolean;
  isVerified?: boolean;
  isOnline?: boolean;
}

export interface GameComment {
  id: string;
  gameId: string;
  authorId: string;
  authorUsername: string;
  authorInitials: string;
  authorBg: string;
  text: string;
  timestamp: string;
}

export interface GameItem {
  id: string;
  title: string;
  creatorId: string;
  description: string;
  longDescription: string;
  category: Exclude<GameCategory, 'All'>;
  thumbnail: string;
  aspectColor: string;
  accentColor: string;
  likesCount: number;
  commentsCount: number;
  playsCount: number;
  timestamp: string;
  playableDemoId: PlayableGameId;
  playableDemoLabel: string;
  estimatedPlayTime: string;
  controlsHint: string;
  releaseNote: string;
  isUserPublished?: boolean;
  archiveFileName?: string;
}

export interface StorySlide {
  id: string;
  caption: string;
  headline: string;
  categoryLabel: string;
  thumbnail: string;
  bgColor: string;
  timestamp: string;
  linkedGameId?: string;
}

export interface StoryItem {
  id: string;
  creatorId: string;
  slides: StorySlide[];
  isViewed: boolean;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  text: string;
  timestamp: string;
  isRead: boolean;
}

export interface Conversation {
  id: string;
  participantId: string;
  messages: ChatMessage[];
  unreadCount: number;
}

export interface NotificationItem {
  id: string;
  type: 'like' | 'follow' | 'comment' | 'publish';
  actorUsername: string;
  actorInitials: string;
  actorBg: string;
  message: string;
  timestamp: string;
  targetGameId?: string;
  isRead: boolean;
}

export interface PublishDraft {
  title: string;
  description: string;
  category: Exclude<GameCategory, 'All'>;
  thumbnail: string;
  archiveFileName: string;
  archiveSizeBytes: number;
  playableDemoId: PlayableGameId;
}

export type UploadStage =
  | 'idle'
  | 'validating_archive'
  | 'preparing_metadata'
  | 'saving_local_preview'
  | 'published_local'
  | 'error';

export interface UploadProgressState {
  stage: UploadStage;
  progress: number;
  message: string;
  error?: string;
}
