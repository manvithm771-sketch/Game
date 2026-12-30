import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Avatar } from '@/src/components/common/Avatar';
import { GameThumb } from '@/src/components/common/GameThumb';
import { Icon } from '@/src/components/common/Icon';
import { CURRENT_USER_ID, formatCompactCount } from '@/src/constants/demoData';
import { useGameX } from '@/src/context/GameXContext';
import { colors, fonts, radii } from '@/src/theme/tokens';
import type { GameItem } from '@/src/types/models';

interface GamePostCardProps {
  game: GameItem;
  index: number;
}

export const GamePostCard = React.memo(function GamePostCard({ game, index }: GamePostCardProps) {
  const {
    getCreatorById,
    likedGameIds,
    savedGameIds,
    followedCreatorIds,
    toggleLike,
    toggleSave,
    toggleFollow,
    openGameDetails,
    openCreatorProfile,
    launchPlayableDemo,
    shareItem,
  } = useGameX();

  const creator = getCreatorById(game.creatorId);
  const isLiked = likedGameIds.has(game.id);
  const isSaved = savedGameIds.has(game.id);
  const isFollowing = followedCreatorIds.has(game.creatorId);
  const isOwnPost = game.creatorId === CURRENT_USER_ID;

  // Give alternate posts distinct editorial framing rather than identical clones
  const isEditorialFeature = index % 3 === 0;
  const isCompactCard = index % 3 === 2;

  return (
    <View style={styles.card}>
      {/* Creator Header */}
      <View style={styles.header}>
        <Pressable
          onPress={() => openCreatorProfile(game.creatorId)}
          style={styles.creatorPress}
          accessibilityRole="button"
          accessibilityLabel={`View ${creator?.displayName || 'creator'} profile`}
        >
          <Avatar
            initials={creator?.initials || 'GX'}
            backgroundColor={creator?.avatarBg || colors.surfaceHover}
            size={38}
            ring="none"
          />
          <View style={styles.creatorText}>
            <View style={styles.creatorLine}>
              <Text style={styles.creatorUsername} numberOfLines={1}>
                {creator?.username || 'creator'}
              </Text>
              {creator?.isVerified ? (
                <Icon name="checkCircle" size={13} color={colors.accent} />
              ) : null}
            </View>
            <Text style={styles.metaLine} numberOfLines={1}>
              {game.category} · {game.timestamp}
              {game.isUserPublished ? ' · Local demo' : ''}
            </Text>
          </View>
        </Pressable>

        {!isOwnPost ? (
          <Pressable
            onPress={() => toggleFollow(game.creatorId)}
            style={({ pressed }) => [
              styles.followBtn,
              isFollowing && styles.followingBtn,
              pressed && styles.pressed,
            ]}
          >
            <Text
              style={[
                styles.followBtnText,
                isFollowing && styles.followingBtnText,
              ]}
            >
              {isFollowing ? 'Following' : 'Follow'}
            </Text>
          </Pressable>
        ) : null}
      </View>

      {/* Visual Thumbnail / Preview */}
      <Pressable
        onPress={() => openGameDetails(game.id)}
        style={[
          styles.mediaWrap,
          isEditorialFeature ? styles.mediaFeature : isCompactCard ? styles.mediaCompact : styles.mediaStandard,
        ]}
        accessibilityLabel={`Open details for ${game.title}`}
      >
        <GameThumb
          uri={game.thumbnail}
          title={game.title}
          fallbackColor={game.aspectColor}
        />
        <View style={styles.mediaScrim} pointerEvents="none" />
        <View style={styles.mediaFooter}>
          <View style={styles.mediaTitleBlock}>
            <Text style={styles.mediaTitle} numberOfLines={1}>
              {game.title}
            </Text>
            <Text style={styles.mediaSub} numberOfLines={1}>
              {formatCompactCount(game.playsCount)} plays · {game.estimatedPlayTime}
            </Text>
          </View>
          <Pressable
            onPress={(e) => {
              e.stopPropagation();
              launchPlayableDemo(game.playableDemoId, game.title);
            }}
            style={({ pressed }) => [styles.playButton, pressed && styles.playButtonPressed]}
            accessibilityLabel={`Play ${game.title}`}
          >
            <Icon name="play" size={14} color={colors.white} filled />
            <Text style={styles.playButtonText}>Play</Text>
          </Pressable>
        </View>
      </Pressable>

      {/* Post Actions Row */}
      <View style={styles.actionsRow}>
        <View style={styles.leftActions}>
          <Pressable
            onPress={() => toggleLike(game.id)}
            style={({ pressed }) => [styles.iconAction, pressed && styles.iconPressed]}
            accessibilityLabel={isLiked ? 'Unlike game' : 'Like game'}
          >
            <Icon
              name="heart"
              size={22}
              color={isLiked ? colors.accent : colors.textPrimary}
              filled={isLiked}
              strokeWidth={1.85}
            />
            <Text style={[styles.countText, isLiked && { color: colors.accent }]}>
              {formatCompactCount(game.likesCount)}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => openGameDetails(game.id)}
            style={({ pressed }) => [styles.iconAction, pressed && styles.iconPressed]}
            accessibilityLabel="View comments"
          >
            <Icon name="message" size={21} color={colors.textPrimary} strokeWidth={1.85} />
            <Text style={styles.countText}>{game.commentsCount}</Text>
          </Pressable>

          <Pressable
            onPress={() => shareItem(game.title)}
            style={({ pressed }) => [styles.iconActionOnly, pressed && styles.iconPressed]}
            accessibilityLabel={`Share ${game.title}`}
          >
            <Icon name="share" size={20} color={colors.textPrimary} strokeWidth={1.85} />
          </Pressable>
        </View>

        <Pressable
          onPress={() => toggleSave(game.id)}
          style={({ pressed }) => [styles.iconActionOnly, pressed && styles.iconPressed]}
          accessibilityLabel={isSaved ? 'Unsave game' : 'Save game'}
        >
          <Icon
            name="bookmark"
            size={21}
            color={isSaved ? colors.warning : colors.textPrimary}
            filled={isSaved}
            strokeWidth={1.85}
          />
        </Pressable>
      </View>

      {/* Copy & Demo Trigger */}
      <Pressable onPress={() => openGameDetails(game.id)} style={styles.copyBlock}>
        <Text style={styles.description} numberOfLines={2}>
          <Text style={styles.descAuthor}>{creator?.username || 'creator'} </Text>
          {game.description}
        </Text>
        <Text style={styles.commentLink}>
          {game.commentsCount > 0
            ? `View all ${game.commentsCount} comments · Includes ${game.playableDemoLabel} demo`
            : `Be the first to comment · Includes ${game.playableDemoLabel} demo`}
        </Text>
      </Pressable>
    </View>
  );
});

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.canvas,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSubtle,
    paddingBottom: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
  },
  creatorPress: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
    minWidth: 0,
  },
  creatorText: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  creatorLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  creatorUsername: {
    color: colors.textPrimary,
    fontFamily: fonts.display,
    fontSize: 14,
    fontWeight: '700',
  },
  metaLine: {
    color: colors.textMuted,
    fontFamily: fonts.body,
    fontSize: 12,
  },
  followBtn: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: radii.sm,
    backgroundColor: colors.surfaceRaised,
    minHeight: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  followingBtn: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: colors.borderDefault,
  },
  followBtnText: {
    color: colors.textPrimary,
    fontFamily: fonts.body,
    fontSize: 12,
    fontWeight: '600',
  },
  followingBtnText: {
    color: colors.textSecondary,
  },
  pressed: {
    opacity: 0.78,
  },
  mediaWrap: {
    position: 'relative',
    marginHorizontal: 16,
    borderRadius: radii.lg,
    overflow: 'hidden',
    backgroundColor: colors.surfaceRaised,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
  },
  mediaFeature: {
    aspectRatio: 4 / 3,
  },
  mediaStandard: {
    aspectRatio: 16 / 11,
  },
  mediaCompact: {
    aspectRatio: 16 / 10,
  },
  mediaScrim: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: '52%',
    backgroundColor: 'transparent',
    // CSS gradient handled cleanly for web scrim legibility
    boxShadow: 'inset 0 -130px 90px -24px rgba(9, 10, 13, 0.88)',
  } as object,
  mediaFooter: {
    position: 'absolute',
    left: 14,
    right: 14,
    bottom: 14,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 12,
  },
  mediaTitleBlock: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  mediaTitle: {
    color: colors.white,
    fontFamily: fonts.display,
    fontSize: 19,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  mediaSub: {
    color: 'rgba(245, 246, 248, 0.82)',
    fontFamily: fonts.body,
    fontSize: 12,
    fontWeight: '500',
  },
  playButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: colors.accent,
    paddingHorizontal: 16,
    height: 40,
    borderRadius: radii.sm,
    minWidth: 86,
  },
  playButtonPressed: {
    backgroundColor: colors.accentHover,
    transform: [{ scale: 0.96 }],
  },
  playButtonText: {
    color: colors.white,
    fontFamily: fonts.display,
    fontSize: 13,
    fontWeight: '700',
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingTop: 8,
    paddingBottom: 2,
  },
  leftActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  iconAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 40,
    paddingHorizontal: 8,
    borderRadius: radii.sm,
  },
  iconActionOnly: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.sm,
  },
  iconPressed: {
    opacity: 0.65,
    transform: [{ scale: 0.94 }],
  },
  countText: {
    color: colors.textPrimary,
    fontFamily: fonts.mono,
    fontSize: 13,
    fontWeight: '600',
  },
  copyBlock: {
    paddingHorizontal: 16,
    paddingTop: 2,
    gap: 6,
  },
  description: {
    color: colors.textSecondary,
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 20,
  },
  descAuthor: {
    color: colors.textPrimary,
    fontWeight: '700',
  },
  commentLink: {
    color: colors.textMuted,
    fontFamily: fonts.body,
    fontSize: 12,
  },
});
