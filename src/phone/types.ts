export type PhoneScreen = 'lock' | 'home';

export type AppId =
  | 'messenger'
  | 'safe'
  | 'notes'
  | 'gallery'
  | 'settings'
  | 'clock'
  | 'weather'
  | 'minesweeper'
  | 'hermes'
  | null;

export interface PhoneExperienceProps {
  /** Initial screen inside the phone OS. Default: 'lock'. */
  initialScreen?: PhoneScreen;
  /** Optional callback to return to Stage 1 (IntroExperience in gift-site2). */
  onReplayIntro?: () => void;
  /** Whether to auto-start background phone music on mount. Default: false. */
  autoStartMusic?: boolean;
}

export interface NotificationItem {
  id: string;
  sender: string;
  avatar: string;
  title: string;
  message: string;
  time: string;
  unread?: boolean;
}

export interface ChatMessage {
  id: string;
  senderId?: string;
  sender: string;
  senderRole?: string;
  avatar?: string;
  text?: string;
  time: string;
  isMe?: boolean;
  isSpoilerPhoto?: boolean;
  photoUrl?: string;
  isSticker?: boolean;
  stickerUrl?: string;
  isVoiceNote?: boolean;
  voiceDuration?: string;
  voiceTranscript?: string;
  voiceBars?: number[];
  isLocationMap?: boolean;
  locationTitle?: string;
  locationSubtitle?: string;
}

export interface NoteItem {
  id: string;
  title: string;
  date: string;
  excerpt: string;
  fullText: string[];
  pinned?: boolean;
  clueDigit?: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  date: string;
  tag: string;
  isEasterEgg?: boolean;
  isPlaceholder?: boolean;
  placeholderHint?: string;
}
