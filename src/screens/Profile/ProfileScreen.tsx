import React, { useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { Avatar } from '@/src/components/common/Avatar';
import { GameThumb } from '@/src/components/common/GameThumb';
import { Icon } from '@/src/components/common/Icon';
import { CURRENT_USER_ID, formatCompactCount } from '@/src/constants/demoData';
import { useGameX } from '@/src/context/GameXContext';
import { colors, fonts, layout, radii } from '@/src/theme/tokens';

type ProfileTab = 'post' | 'games' | 'saved';

interface ProfileScreenProps {
  creatorId?: string;
  onBack?: () => void;
}

export function ProfileScreen({ creatorId, onBack }: ProfileScreenProps) {
  const {
    currentUser,
    getCreatorById,
    games,
    savedGameIds,
    followedCreatorIds,
    toggleFollow,
    openGameDetails,
    launchPlayableDemo,
    openChatWithCreator,
    setEditProfileOpen,
    setCreateOpen,
    setNotificationsOpen,
    shareItem,
    showToast,
  } = useGameX();

  const targetCreator = (creatorId ? getCreatorById(creatorId) : currentUser) || currentUser;
  const isOwnProfile = targetCreator.id === CURRENT_USER_ID;
  const isFollowing = followedCreatorIds.has(targetCreator.id);

  const [tab, setTab] = useState<ProfileTab>('post');
  const [isSettingsOpen, setSettingsOpen] = useState(false);
  const { width } = useWindowDimensions();
  const isDesktop = width >= layout.desktopBreakpoint;
  const contentWidth = isDesktop
    ? Math.min(layout.profileMaxWidth, width - layout.sidebarWidth - 40)
    : Math.min(layout.profileMaxWidth, width - 32);
  const columns = contentWidth >= 680 ? 3 : 2;
  const gap = 12;
  const cardWidth = Math.floor((contentWidth - gap * (columns - 1)) / columns);

  const userGames = useMemo(
    () => games.filter((g) => g.creatorId === targetCreator.id),
    [games, targetCreator.id],
  );
  const savedGames = useMemo(
    () => games.filter((g) => savedGameIds.has(g.id)),
    [games, savedGameIds],
  );

  const activeList = tab === 'saved' ? savedGames : userGames;

  return (
    <View style={styles.screen}>
      {/* Centered Header: Settings (left) · Username (center) · Plus + (right) */}
      <View style={styles.header}>
        <View style={styles.headerInner}>
          {onBack ? (
            <Pressable
              onPress={onBack}
              style={({ pressed }) => [styles.headerIconBtn, pressed && styles.pressed]}
              accessibilityLabel="Back"
            >
              <Icon name="arrowLeft" size={22} color={colors.textPrimary} />
            </Pressable>
          ) : (
            <Pressable
              onPress={() => setSettingsOpen(true)}
              style={({ pressed }) => [styles.headerIconBtn, pressed && styles.pressed]}
              accessibilityLabel="Settings"
            >
              <Icon name="settings" size={22} color={colors.textPrimary} />
            </Pressable>
          )}

          <View style={styles.headerCenter}>
            <Text style={styles.headerUsername} numberOfLines={1}>
              {targetCreator.username}
            </Text>
            {targetCreator.isVerified ? (
              <Icon name="checkCircle" size={14} color={colors.accent} />
            ) : null}
          </View>

          <Pressable
            onPress={() => setCreateOpen(true)}
            style={({ pressed }) => [styles.headerIconBtn, pressed && styles.pressed]}
            accessibilityLabel="Create new post or game"
          >
            <Icon name="plus" size={24} color={colors.textPrimary} strokeWidth={2.2} />
          </Pressable>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Profile Identity */}
        <View style={styles.identitySection}>
          <View style={styles.topRow}>
            <Avatar
              initials={targetCreator.initials}
              backgroundColor={targetCreator.avatarBg}
              accentColor={targetCreator.avatarAccent}
              size={76}
              ring="accent"
            />
            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{userGames.length}</Text>
                <Text style={styles.statLabel}>Posts</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>
                  {formatCompactCount(targetCreator.followersCount)}
                </Text>
                <Text style={styles.statLabel}>Followers</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>
                  {formatCompactCount(targetCreator.followingCount)}
                </Text>
                <Text style={styles.statLabel}>Following</Text>
              </View>
            </View>
          </View>

          <View style={styles.bioBlock}>
            <Text style={styles.displayName}>{targetCreator.displayName}</Text>
            <Text style={styles.roleLine}>
              {targetCreator.role} · {targetCreator.location}
            </Text>
            <Text style={styles.bio}>{targetCreator.bio}</Text>
          </View>

          <View style={styles.actionRow}>
            {isOwnProfile ? (
              <>
                <Pressable
                  onPress={() => setEditProfileOpen(true)}
                  style={({ pressed }) => [styles.primaryOutlineBtn, pressed && styles.pressed]}
                >
                  <Text style={styles.primaryOutlineText}>Edit Profile</Text>
                </Pressable>
                <Pressable
                  onPress={() => shareItem(`@${targetCreator.username}`)}
                  style={({ pressed }) => [styles.secondaryBtn, pressed && styles.pressed]}
                >
                  <Text style={styles.secondaryBtnText}>Share Profile</Text>
                </Pressable>
              </>
            ) : (
              <>
                <Pressable
                  onPress={() => toggleFollow(targetCreator.id)}
                  style={({ pressed }) => [
                    isFollowing ? styles.primaryOutlineBtn : styles.accentBtn,
                    pressed && styles.pressed,
                  ]}
                >
                  <Text
                    style={
                      isFollowing ? styles.primaryOutlineText : styles.accentBtnText
                    }
                  >
                    {isFollowing ? 'Following' : 'Follow'}
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => openChatWithCreator(targetCreator.id)}
                  style={({ pressed }) => [styles.secondaryBtn, pressed && styles.pressed]}
                >
                  <Text style={styles.secondaryBtnText}>Message</Text>
                </Pressable>
              </>
            )}
          </View>
        </View>

        {/* Segmented Content Tabs: Post · Games · Saved */}
        <View style={styles.tabsBar}>
          <Pressable
            onPress={() => setTab('post')}
            style={[styles.tabItem, tab === 'post' && styles.tabItemActive]}
          >
            <Icon
              name="grid"
              size={16}
              color={tab === 'post' ? colors.textPrimary : colors.textMuted}
            />
            <Text style={[styles.tabText, tab === 'post' && styles.tabTextActive]}>
              Post
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setTab('games')}
            style={[styles.tabItem, tab === 'games' && styles.tabItemActive]}
          >
            <Icon
              name="gamepad"
              size={17}
              color={tab === 'games' ? colors.textPrimary : colors.textMuted}
            />
            <Text style={[styles.tabText, tab === 'games' && styles.tabTextActive]}>
              Games
            </Text>
          </Pressable>

          {isOwnProfile ? (
            <Pressable
              onPress={() => setTab('saved')}
              style={[styles.tabItem, tab === 'saved' && styles.tabItemActive]}
            >
              <Icon
                name="bookmark"
                size={16}
                color={tab === 'saved' ? colors.textPrimary : colors.textMuted}
              />
              <Text style={[styles.tabText, tab === 'saved' && styles.tabTextActive]}>
                Saved
              </Text>
            </Pressable>
          ) : null}
        </View>

        {/* Content Grid */}
        <View style={styles.gridWrap}>
          {activeList.length === 0 ? (
            <View style={styles.emptyBox}>
              <Icon
                name={tab === 'saved' ? 'bookmark' : tab === 'games' ? 'gamepad' : 'grid'}
                size={26}
                color={colors.textMuted}
              />
              <Text style={styles.emptyTitle}>
                {tab === 'post'
                  ? 'No posts yet'
                  : tab === 'games'
                    ? 'No games yet'
                    : 'No saved items yet'}
              </Text>
              <Text style={styles.emptySub}>
                {tab === 'saved'
                  ? 'Tap the bookmark icon on any feed post to keep it in this collection.'
                  : 'Tap the + button at the top right to share a new game or post.'}
              </Text>
            </View>
          ) : tab === 'post' ? (
            <View style={[styles.grid, { gap: 4 }]}>
              {activeList.map((post) => {
                const postCardWidth = Math.floor((contentWidth - 8) / 3);
                return (
                  <Pressable
                    key={`post_${post.id}`}
                    onPress={() => openGameDetails(post.id)}
                    style={({ pressed }) => [
                      styles.postSquare,
                      { width: postCardWidth },
                      pressed && styles.pressed,
                    ]}
                  >
                    <GameThumb
                      uri={post.thumbnail}
                      title={post.title}
                      fallbackColor={post.aspectColor}
                    />
                  </Pressable>
                );
              })}
            </View>
          ) : (
            <View style={[styles.grid, { gap }]}>
              {activeList.map((game) => (
                <Pressable
                  key={game.id}
                  onPress={() => openGameDetails(game.id)}
                  style={({ pressed }) => [
                    styles.gameCard,
                    { width: cardWidth },
                    pressed && styles.pressed,
                  ]}
                >
                  <View style={styles.thumbBox}>
                    <GameThumb
                      uri={game.thumbnail}
                      title={game.title}
                      fallbackColor={game.aspectColor}
                    />
                    <Pressable
                      onPress={(e) => {
                        e.stopPropagation();
                        launchPlayableDemo(game.playableDemoId, game.title);
                      }}
                      style={styles.playOverlayBtn}
                      accessibilityLabel={`Play ${game.title}`}
                    >
                      <Icon name="play" size={13} color={colors.white} filled />
                    </Pressable>
                  </View>
                  <View style={styles.cardInfo}>
                    <Text style={styles.cardTitle} numberOfLines={1}>
                      {game.title}
                    </Text>
                    <Text style={styles.cardSub} numberOfLines={1}>
                      {game.category} · {formatCompactCount(game.playsCount)} plays
                    </Text>
                  </View>
                </Pressable>
              ))}
            </View>
          )}
        </View>
      </ScrollView>

      {/* Settings Sheet */}
      <Modal
        visible={isSettingsOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setSettingsOpen(false)}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setSettingsOpen(false)}
        >
          <View style={styles.sheetCard}>
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>Settings</Text>
              <Pressable
                onPress={() => setSettingsOpen(false)}
                style={styles.sheetCloseBtn}
                accessibilityLabel="Close settings"
              >
                <Icon name="x" size={18} color={colors.textPrimary} />
              </Pressable>
            </View>

            <Pressable
              onPress={() => {
                setSettingsOpen(false);
                setEditProfileOpen(true);
              }}
              style={({ pressed }) => [styles.sheetRow, pressed && styles.sheetRowPressed]}
            >
              <Icon name="user" size={19} color={colors.textPrimary} />
              <Text style={styles.sheetRowText}>Edit Profile</Text>
            </Pressable>

            <Pressable
              onPress={() => {
                setSettingsOpen(false);
                setNotificationsOpen(true);
              }}
              style={({ pressed }) => [styles.sheetRow, pressed && styles.sheetRowPressed]}
            >
              <Icon name="bell" size={19} color={colors.textPrimary} />
              <Text style={styles.sheetRowText}>Activity & Notifications</Text>
            </Pressable>

            <Pressable
              onPress={() => {
                setSettingsOpen(false);
                shareItem(`@${targetCreator.username}`);
              }}
              style={({ pressed }) => [styles.sheetRow, pressed && styles.sheetRowPressed]}
            >
              <Icon name="share" size={19} color={colors.textPrimary} />
              <Text style={styles.sheetRowText}>Share Profile Link</Text>
            </Pressable>

            <Pressable
              onPress={() => {
                setSettingsOpen(false);
                showToast('All data is stored locally in this demo');
              }}
              style={({ pressed }) => [styles.sheetRow, pressed && styles.sheetRowPressed]}
            >
              <Icon name="shieldCheck" size={19} color={colors.textPrimary} />
              <Text style={styles.sheetRowText}>Privacy & Local Storage</Text>
            </Pressable>
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#000000',
  },
  header: {
    height: layout.headerHeight,
    backgroundColor: '#000000',
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSubtle,
    justifyContent: 'center',
  },
  headerInner: {
    width: '100%',
    maxWidth: layout.profileMaxWidth,
    alignSelf: 'center',
    paddingHorizontal: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerIconBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCenter: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 8,
  },
  headerUsername: {
    color: colors.textPrimary,
    fontFamily: fonts.display,
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
  },
  scrollContent: {
    width: '100%',
    maxWidth: layout.profileMaxWidth,
    alignSelf: 'center',
    paddingBottom: 32,
  },
  identitySection: {
    padding: 16,
    gap: 16,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 24,
  },
  statsRow: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
    gap: 2,
  },
  statValue: {
    color: colors.textPrimary,
    fontFamily: fonts.mono,
    fontSize: 19,
    fontWeight: '700',
  },
  statLabel: {
    color: colors.textMuted,
    fontFamily: fonts.body,
    fontSize: 12,
  },
  bioBlock: {
    gap: 4,
  },
  displayName: {
    color: colors.textPrimary,
    fontFamily: fonts.display,
    fontSize: 17,
    fontWeight: '700',
  },
  roleLine: {
    color: colors.textMuted,
    fontFamily: fonts.body,
    fontSize: 13,
  },
  bio: {
    color: colors.textSecondary,
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 20,
    marginTop: 2,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  accentBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: colors.accent,
    height: 40,
    paddingHorizontal: 18,
    borderRadius: radii.sm,
  },
  accentBtnText: {
    color: colors.white,
    fontFamily: fonts.display,
    fontSize: 13,
    fontWeight: '700',
  },
  primaryOutlineBtn: {
    flex: 1,
    backgroundColor: colors.surfaceRaised,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    height: 40,
    paddingHorizontal: 18,
    borderRadius: radii.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryOutlineText: {
    color: colors.textPrimary,
    fontFamily: fonts.display,
    fontSize: 13,
    fontWeight: '600',
  },
  secondaryBtn: {
    flex: 1,
    backgroundColor: colors.surfaceRaised,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    height: 40,
    paddingHorizontal: 16,
    borderRadius: radii.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBtnText: {
    color: colors.textSecondary,
    fontFamily: fonts.display,
    fontSize: 13,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.78,
    transform: [{ scale: 0.97 }],
  },
  tabsBar: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.borderSubtle,
    marginTop: 4,
  },
  tabItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    height: 48,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabItemActive: {
    borderBottomColor: colors.accent,
  },
  tabText: {
    color: colors.textMuted,
    fontFamily: fonts.display,
    fontSize: 13,
    fontWeight: '600',
  },
  tabTextActive: {
    color: colors.textPrimary,
  },
  gridWrap: {
    padding: 16,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  postSquare: {
    aspectRatio: 1,
    borderRadius: 6,
    overflow: 'hidden',
    backgroundColor: colors.surfaceRaised,
  },
  gameCard: {
    borderRadius: radii.md,
    overflow: 'hidden',
    backgroundColor: colors.surfaceRaised,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
  },
  thumbBox: {
    aspectRatio: 4 / 3,
    position: 'relative',
  },
  playOverlayBtn: {
    position: 'absolute',
    right: 8,
    bottom: 8,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(0, 0, 0, 0.82)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardInfo: {
    padding: 10,
    gap: 2,
  },
  cardTitle: {
    color: colors.textPrimary,
    fontFamily: fonts.display,
    fontSize: 13,
    fontWeight: '700',
  },
  cardSub: {
    color: colors.textMuted,
    fontFamily: fonts.body,
    fontSize: 11,
  },
  emptyBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 48,
    paddingHorizontal: 24,
    gap: 8,
  },
  emptyTitle: {
    color: colors.textPrimary,
    fontFamily: fonts.display,
    fontSize: 16,
    fontWeight: '700',
  },
  emptySub: {
    color: colors.textMuted,
    fontFamily: fonts.body,
    fontSize: 13,
    textAlign: 'center',
    maxWidth: 320,
    lineHeight: 19,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.78)',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  sheetCard: {
    width: '100%',
    maxWidth: 480,
    backgroundColor: '#121215',
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 28,
    gap: 6,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  sheetTitle: {
    color: colors.textPrimary,
    fontFamily: fonts.display,
    fontSize: 17,
    fontWeight: '700',
  },
  sheetCloseBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#1E1E24',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    height: 50,
    paddingHorizontal: 10,
    borderRadius: radii.sm,
  },
  sheetRowPressed: {
    backgroundColor: '#1C1C22',
  },
  sheetRowText: {
    color: colors.textPrimary,
    fontFamily: fonts.body,
    fontSize: 15,
    fontWeight: '500',
  },
});
