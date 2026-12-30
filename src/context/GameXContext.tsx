import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  CURRENT_USER_ID,
  DEMO_COMMENTS,
  DEMO_CONVERSATIONS,
  DEMO_CREATORS,
  DEMO_GAMES,
  DEMO_NOTIFICATIONS,
  DEMO_STORIES,
  PLAYABLE_DEMOS_META,
} from '@/src/constants/demoData';
import { localStore } from '@/src/services/storage/localStore';
import type {
  Conversation,
  CreatorProfile,
  GameComment,
  GameItem,
  NotificationItem,
  PlayableGameId,
  PublishDraft,
  StoryItem,
  TabRoute,
} from '@/src/types/models';

interface PersistedState {
  likedGameIds: string[];
  savedGameIds: string[];
  followedCreatorIds: string[];
  viewedStoryIds: string[];
  comments: GameComment[];
  conversations: Conversation[];
  publishedGames: GameItem[];
  userStorySlides: StoryItem['slides'];
  currentUserEdits: Partial<Pick<CreatorProfile, 'displayName' | 'username' | 'bio' | 'location'>>;
  readNotificationIds: string[];
}

const DEFAULT_PERSISTED: PersistedState = {
  likedGameIds: ['game_3'],
  savedGameIds: ['game_2', 'game_5'],
  followedCreatorIds: ['creator_maya', 'creator_elena'],
  viewedStoryIds: ['story_nina'],
  comments: DEMO_COMMENTS,
  conversations: DEMO_CONVERSATIONS,
  publishedGames: [],
  userStorySlides: [],
  currentUserEdits: {},
  readNotificationIds: ['n3', 'n4'],
};

interface GameXContextValue {
  // Navigation
  activeTab: TabRoute;
  setActiveTab: (tab: TabRoute) => void;
  selectedCreatorId: string | null;
  openCreatorProfile: (creatorId: string) => void;
  closeCreatorProfile: () => void;
  activeGameDetailsId: string | null;
  openGameDetails: (gameId: string) => void;
  closeGameDetails: () => void;
  activePlayableDemo: { id: PlayableGameId; sourceTitle?: string } | null;
  launchPlayableDemo: (id: PlayableGameId, sourceTitle?: string) => void;
  closePlayableDemo: () => void;
  activeStoryCreatorId: string | null;
  openStoryViewer: (creatorId: string) => void;
  closeStoryViewer: () => void;
  isAddStoryOpen: boolean;
  setAddStoryOpen: (open: boolean) => void;
  isCreateOpen: boolean;
  setCreateOpen: (open: boolean) => void;
  isNotificationsOpen: boolean;
  setNotificationsOpen: (open: boolean) => void;
  isEditProfileOpen: boolean;
  setEditProfileOpen: (open: boolean) => void;
  activeConversationId: string | null;
  openConversation: (conversationId: string) => void;
  openChatWithCreator: (creatorId: string) => void;
  closeConversation: () => void;

  // Data
  currentUser: CreatorProfile;
  creators: CreatorProfile[];
  games: GameItem[];
  stories: StoryItem[];
  comments: GameComment[];
  conversations: Conversation[];
  notifications: NotificationItem[];
  unreadMessagesCount: number;
  unreadNotificationsCount: number;

  // Social sets
  likedGameIds: Set<string>;
  savedGameIds: Set<string>;
  followedCreatorIds: Set<string>;
  viewedStoryIds: Set<string>;

  // Helpers
  getCreatorById: (id: string) => CreatorProfile | undefined;
  getGameById: (id: string) => GameItem | undefined;
  getCommentsForGame: (gameId: string) => GameComment[];

  // Actions
  toggleLike: (gameId: string) => void;
  toggleSave: (gameId: string) => void;
  toggleFollow: (creatorId: string) => void;
  addComment: (gameId: string, text: string) => void;
  sendMessage: (conversationId: string, text: string) => void;
  markStoryViewed: (storyId: string) => void;
  addUserStorySlide: (headline: string, caption: string, thumbnail: string, categoryLabel: string) => void;
  publishLocalGame: (draft: PublishDraft, localGameId: string) => void;
  updateCurrentUserProfile: (patch: Pick<CreatorProfile, 'displayName' | 'username' | 'bio' | 'location'>) => void;
  markAllNotificationsRead: () => void;
  shareItem: (label: string) => void;

  // Toast
  toastMessage: string | null;
  showToast: (message: string) => void;
}

const GameXContext = createContext<GameXContextValue | null>(null);

export function GameXProvider({ children }: { children: React.ReactNode }) {
  const [persisted, setPersisted] = useState<PersistedState>(() =>
    localStore.get<PersistedState>('state', DEFAULT_PERSISTED),
  );

  // Navigation & overlays
  const [activeTab, setActiveTabState] = useState<TabRoute>('Home');
  const [selectedCreatorId, setSelectedCreatorId] = useState<string | null>(null);
  const [activeGameDetailsId, setActiveGameDetailsId] = useState<string | null>(null);
  const [activePlayableDemo, setActivePlayableDemo] = useState<{
    id: PlayableGameId;
    sourceTitle?: string;
  } | null>(null);
  const [activeStoryCreatorId, setActiveStoryCreatorId] = useState<string | null>(null);
  const [isAddStoryOpen, setAddStoryOpen] = useState(false);
  const [isCreateOpen, setCreateOpen] = useState(false);
  const [isNotificationsOpen, setNotificationsOpen] = useState(false);
  const [isEditProfileOpen, setEditProfileOpen] = useState(false);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    localStore.set('state', persisted);
  }, [persisted]);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 2600);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const setActiveTab = useCallback((tab: TabRoute) => {
    setActiveTabState(tab);
    if (tab !== 'Profile') {
      setSelectedCreatorId(null);
    }
  }, []);

  const creators = useMemo<CreatorProfile[]>(() => {
    return DEMO_CREATORS.map((creator) => {
      if (creator.id === CURRENT_USER_ID) {
        return {
          ...creator,
          ...persisted.currentUserEdits,
          gamesCount: creator.gamesCount + persisted.publishedGames.length,
        };
      }
      const isFollowing = persisted.followedCreatorIds.includes(creator.id);
      const baseFollowed = DEFAULT_PERSISTED.followedCreatorIds.includes(creator.id);
      const delta = isFollowing === baseFollowed ? 0 : isFollowing ? 1 : -1;
      return {
        ...creator,
        followersCount: creator.followersCount + delta,
      };
    });
  }, [persisted.currentUserEdits, persisted.followedCreatorIds, persisted.publishedGames.length]);

  const currentUser = useMemo(
    () => creators.find((c) => c.id === CURRENT_USER_ID) || DEMO_CREATORS[0],
    [creators],
  );

  const games = useMemo<GameItem[]>(() => {
    return [...persisted.publishedGames, ...DEMO_GAMES].map((game) => {
      const liked = persisted.likedGameIds.includes(game.id);
      const baseLiked = DEFAULT_PERSISTED.likedGameIds.includes(game.id);
      const likeDelta = liked === baseLiked ? 0 : liked ? 1 : -1;
      const commentCount = persisted.comments.filter((c) => c.gameId === game.id).length;
      return {
        ...game,
        likesCount: Math.max(0, game.likesCount + likeDelta),
        commentsCount: commentCount,
      };
    });
  }, [persisted.publishedGames, persisted.likedGameIds, persisted.comments]);

  const stories = useMemo<StoryItem[]>(() => {
    const userStory: StoryItem[] =
      persisted.userStorySlides.length > 0
        ? [
            {
              id: 'story_current_user',
              creatorId: CURRENT_USER_ID,
              isViewed: persisted.viewedStoryIds.includes('story_current_user'),
              slides: persisted.userStorySlides,
            },
          ]
        : [];
    return [
      ...userStory,
      ...DEMO_STORIES.map((s) => ({
        ...s,
        isViewed: persisted.viewedStoryIds.includes(s.id),
      })),
    ];
  }, [persisted.userStorySlides, persisted.viewedStoryIds]);

  const notifications = useMemo<NotificationItem[]>(() => {
    return DEMO_NOTIFICATIONS.map((item) => ({
      ...item,
      isRead: persisted.readNotificationIds.includes(item.id),
    }));
  }, [persisted.readNotificationIds]);

  const likedGameIds = useMemo(() => new Set(persisted.likedGameIds), [persisted.likedGameIds]);
  const savedGameIds = useMemo(() => new Set(persisted.savedGameIds), [persisted.savedGameIds]);
  const followedCreatorIds = useMemo(
    () => new Set(persisted.followedCreatorIds),
    [persisted.followedCreatorIds],
  );
  const viewedStoryIds = useMemo(() => new Set(persisted.viewedStoryIds), [persisted.viewedStoryIds]);

  const unreadMessagesCount = useMemo(
    () => persisted.conversations.reduce((sum, c) => sum + c.unreadCount, 0),
    [persisted.conversations],
  );

  const unreadNotificationsCount = useMemo(
    () => notifications.filter((n) => !n.isRead).length,
    [notifications],
  );

  const getCreatorById = useCallback(
    (id: string) => creators.find((c) => c.id === id),
    [creators],
  );

  const getGameById = useCallback((id: string) => games.find((g) => g.id === id), [games]);

  const getCommentsForGame = useCallback(
    (gameId: string) => persisted.comments.filter((c) => c.gameId === gameId),
    [persisted.comments],
  );

  const toggleLike = useCallback((gameId: string) => {
    setPersisted((prev) => {
      const exists = prev.likedGameIds.includes(gameId);
      return {
        ...prev,
        likedGameIds: exists
          ? prev.likedGameIds.filter((id) => id !== gameId)
          : [...prev.likedGameIds, gameId],
      };
    });
  }, []);

  const toggleSave = useCallback(
    (gameId: string) => {
      setPersisted((prev) => {
        const exists = prev.savedGameIds.includes(gameId);
        showToast(exists ? 'Removed from saved games' : 'Saved to your library');
        return {
          ...prev,
          savedGameIds: exists
            ? prev.savedGameIds.filter((id) => id !== gameId)
            : [...prev.savedGameIds, gameId],
        };
      });
    },
    [showToast],
  );

  const toggleFollow = useCallback(
    (creatorId: string) => {
      if (creatorId === CURRENT_USER_ID) return;
      const target = DEMO_CREATORS.find((c) => c.id === creatorId);
      setPersisted((prev) => {
        const exists = prev.followedCreatorIds.includes(creatorId);
        if (target) {
          showToast(exists ? `Unfollowed @${target.username}` : `Following @${target.username}`);
        }
        return {
          ...prev,
          followedCreatorIds: exists
            ? prev.followedCreatorIds.filter((id) => id !== creatorId)
            : [...prev.followedCreatorIds, creatorId],
        };
      });
    },
    [showToast],
  );

  const addComment = useCallback(
    (gameId: string, text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      const newComment: GameComment = {
        id: `comment_${Date.now()}`,
        gameId,
        authorId: CURRENT_USER_ID,
        authorUsername: currentUser.username,
        authorInitials: currentUser.initials,
        authorBg: currentUser.avatarBg,
        text: trimmed,
        timestamp: 'Just now',
      };
      setPersisted((prev) => ({
        ...prev,
        comments: [...prev.comments, newComment],
      }));
      showToast('Comment posted');
    },
    [currentUser, showToast],
  );

  const sendMessage = useCallback((conversationId: string, text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const timeLabel = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    setPersisted((prev) => ({
      ...prev,
      conversations: prev.conversations.map((conv) =>
        conv.id === conversationId
          ? {
              ...conv,
              unreadCount: 0,
              messages: [
                ...conv.messages,
                {
                  id: `msg_${Date.now()}`,
                  senderId: CURRENT_USER_ID,
                  text: trimmed,
                  timestamp: timeLabel,
                  isRead: true,
                },
              ],
            }
          : conv,
      ),
    }));
  }, []);

  const openConversation = useCallback((conversationId: string) => {
    setActiveConversationId(conversationId);
    setPersisted((prev) => ({
      ...prev,
      conversations: prev.conversations.map((conv) =>
        conv.id === conversationId
          ? {
              ...conv,
              unreadCount: 0,
              messages: conv.messages.map((m) => ({ ...m, isRead: true })),
            }
          : conv,
      ),
    }));
  }, []);

  const openChatWithCreator = useCallback(
    (creatorId: string) => {
      const existing = persisted.conversations.find((c) => c.participantId === creatorId);
      setActiveTabState('Messages');
      setSelectedCreatorId(null);
      setActiveGameDetailsId(null);
      if (existing) {
        openConversation(existing.id);
      } else {
        const newConvId = `conv_${creatorId}`;
        setPersisted((prev) => ({
          ...prev,
          conversations: [
            { id: newConvId, participantId: creatorId, unreadCount: 0, messages: [] },
            ...prev.conversations,
          ],
        }));
        setActiveConversationId(newConvId);
      }
    },
    [persisted.conversations, openConversation],
  );

  const closeConversation = useCallback(() => {
    setActiveConversationId(null);
  }, []);

  const markStoryViewed = useCallback((storyId: string) => {
    setPersisted((prev) => {
      if (prev.viewedStoryIds.includes(storyId)) return prev;
      return {
        ...prev,
        viewedStoryIds: [...prev.viewedStoryIds, storyId],
      };
    });
  }, []);

  const addUserStorySlide = useCallback(
    (headline: string, caption: string, thumbnail: string, categoryLabel: string) => {
      const slide = {
        id: `user_slide_${Date.now()}`,
        headline: headline.trim() || 'Fresh build in progress',
        caption: caption.trim() || 'Sharing a quick preview from my local GameX studio.',
        categoryLabel,
        thumbnail,
        bgColor: '#1B2028',
        timestamp: 'Just now',
      };
      setPersisted((prev) => ({
        ...prev,
        userStorySlides: [slide, ...prev.userStorySlides],
        viewedStoryIds: prev.viewedStoryIds.filter((id) => id !== 'story_current_user'),
      }));
      setAddStoryOpen(false);
      showToast('Story added to your ring (local demo)');
    },
    [showToast],
  );

  const publishLocalGame = useCallback(
    (draft: PublishDraft, localGameId: string) => {
      const demoMeta = PLAYABLE_DEMOS_META[draft.playableDemoId];
      const newGame: GameItem = {
        id: localGameId,
        title: draft.title.trim(),
        creatorId: CURRENT_USER_ID,
        description: draft.description.trim(),
        longDescription: `${draft.description.trim()} Added locally via the GameX publisher prototype (${draft.archiveFileName}). Cloud storage in Cloudflare R2 is not connected in this preview.`,
        category: draft.category,
        thumbnail: draft.thumbnail,
        aspectColor: '#1D222B',
        accentColor: demoMeta.accentColor,
        likesCount: 0,
        commentsCount: 0,
        playsCount: 1,
        timestamp: 'Just now',
        playableDemoId: draft.playableDemoId,
        playableDemoLabel: demoMeta.title,
        estimatedPlayTime: 'Local preview',
        controlsHint: 'Interactive demo attached',
        releaseNote: `Packaged locally from ${draft.archiveFileName}.`,
        isUserPublished: true,
        archiveFileName: draft.archiveFileName,
      };
      setPersisted((prev) => ({
        ...prev,
        publishedGames: [newGame, ...prev.publishedGames],
      }));
      showToast(`Published "${newGame.title}" to your local feed`);
    },
    [showToast],
  );

  const updateCurrentUserProfile = useCallback(
    (patch: Pick<CreatorProfile, 'displayName' | 'username' | 'bio' | 'location'>) => {
      setPersisted((prev) => ({
        ...prev,
        currentUserEdits: {
          displayName: patch.displayName.trim() || 'Alex Rivera',
          username: patch.username.trim().replace(/^@/, '') || 'alexrivera',
          bio: patch.bio.trim(),
          location: patch.location.trim(),
        },
      }));
      setEditProfileOpen(false);
      showToast('Profile updated');
    },
    [showToast],
  );

  const markAllNotificationsRead = useCallback(() => {
    setPersisted((prev) => ({
      ...prev,
      readNotificationIds: DEMO_NOTIFICATIONS.map((n) => n.id),
    }));
  }, []);

  const shareItem = useCallback(
    (label: string) => {
      try {
        if (typeof navigator !== 'undefined' && navigator.clipboard) {
          navigator.clipboard.writeText(`https://gamex.demo/${label.toLowerCase().replace(/\s+/g, '-')}`).catch(() => {});
        }
      } catch {
        // Clipboard optional in sandbox iframe
      }
      showToast(`Share link copied for ${label}`);
    },
    [showToast],
  );

  const openCreatorProfile = useCallback((creatorId: string) => {
    setActiveGameDetailsId(null);
    setSelectedCreatorId(creatorId);
  }, []);

  const closeCreatorProfile = useCallback(() => {
    setSelectedCreatorId(null);
  }, []);

  const openGameDetails = useCallback((gameId: string) => {
    setActiveGameDetailsId(gameId);
  }, []);

  const closeGameDetails = useCallback(() => {
    setActiveGameDetailsId(null);
  }, []);

  const launchPlayableDemo = useCallback((id: PlayableGameId, sourceTitle?: string) => {
    setActivePlayableDemo({ id, sourceTitle });
  }, []);

  const closePlayableDemo = useCallback(() => {
    setActivePlayableDemo(null);
  }, []);

  const openStoryViewer = useCallback((creatorId: string) => {
    setActiveStoryCreatorId(creatorId);
  }, []);

  const closeStoryViewer = useCallback(() => {
    setActiveStoryCreatorId(null);
  }, []);

  const value = useMemo<GameXContextValue>(
    () => ({
      activeTab,
      setActiveTab,
      selectedCreatorId,
      openCreatorProfile,
      closeCreatorProfile,
      activeGameDetailsId,
      openGameDetails,
      closeGameDetails,
      activePlayableDemo,
      launchPlayableDemo,
      closePlayableDemo,
      activeStoryCreatorId,
      openStoryViewer,
      closeStoryViewer,
      isAddStoryOpen,
      setAddStoryOpen,
      isCreateOpen,
      setCreateOpen,
      isNotificationsOpen,
      setNotificationsOpen,
      isEditProfileOpen,
      setEditProfileOpen,
      activeConversationId,
      openConversation,
      openChatWithCreator,
      closeConversation,
      currentUser,
      creators,
      games,
      stories,
      comments: persisted.comments,
      conversations: persisted.conversations,
      notifications,
      unreadMessagesCount,
      unreadNotificationsCount,
      likedGameIds,
      savedGameIds,
      followedCreatorIds,
      viewedStoryIds,
      getCreatorById,
      getGameById,
      getCommentsForGame,
      toggleLike,
      toggleSave,
      toggleFollow,
      addComment,
      sendMessage,
      markStoryViewed,
      addUserStorySlide,
      publishLocalGame,
      updateCurrentUserProfile,
      markAllNotificationsRead,
      shareItem,
      toastMessage,
      showToast,
    }),
    [
      activeTab,
      setActiveTab,
      selectedCreatorId,
      openCreatorProfile,
      closeCreatorProfile,
      activeGameDetailsId,
      openGameDetails,
      closeGameDetails,
      activePlayableDemo,
      launchPlayableDemo,
      closePlayableDemo,
      activeStoryCreatorId,
      openStoryViewer,
      closeStoryViewer,
      isAddStoryOpen,
      isCreateOpen,
      isNotificationsOpen,
      isEditProfileOpen,
      activeConversationId,
      openConversation,
      openChatWithCreator,
      closeConversation,
      currentUser,
      creators,
      games,
      stories,
      persisted.comments,
      persisted.conversations,
      notifications,
      unreadMessagesCount,
      unreadNotificationsCount,
      likedGameIds,
      savedGameIds,
      followedCreatorIds,
      viewedStoryIds,
      getCreatorById,
      getGameById,
      getCommentsForGame,
      toggleLike,
      toggleSave,
      toggleFollow,
      addComment,
      sendMessage,
      markStoryViewed,
      addUserStorySlide,
      publishLocalGame,
      updateCurrentUserProfile,
      markAllNotificationsRead,
      shareItem,
      toastMessage,
      showToast,
    ],
  );

  return <GameXContext.Provider value={value}>{children}</GameXContext.Provider>;
}

export function useGameX(): GameXContextValue {
  const ctx = useContext(GameXContext);
  if (!ctx) throw new Error('useGameX must be used inside GameXProvider');
  return ctx;
}
