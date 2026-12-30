import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Avatar } from '@/src/components/common/Avatar';
import { GameThumb } from '@/src/components/common/GameThumb';
import { Icon } from '@/src/components/common/Icon';
import { CURRENT_USER_ID, formatCompactCount } from '@/src/constants/demoData';
import { useGameX } from '@/src/context/GameXContext';
import { colors, fonts, layout, radii } from '@/src/theme/tokens';

export function GameDetailsModal() {
  const {
    activeGameDetailsId,
    closeGameDetails,
    getGameById,
    getCreatorById,
    getCommentsForGame,
    likedGameIds,
    savedGameIds,
    followedCreatorIds,
    toggleLike,
    toggleSave,
    toggleFollow,
    addComment,
    launchPlayableDemo,
    openCreatorProfile,
    shareItem,
  } = useGameX();

  const [commentText, setCommentText] = useState('');

  if (!activeGameDetailsId) return null;

  const game = getGameById(activeGameDetailsId);
  if (!game) return null;

  const creator = getCreatorById(game.creatorId);
  const gameComments = getCommentsForGame(game.id);
  const isLiked = likedGameIds.has(game.id);
  const isSaved = savedGameIds.has(game.id);
  const isFollowing = followedCreatorIds.has(game.creatorId);
  const isOwnPost = game.creatorId === CURRENT_USER_ID;

  const handleSubmitComment = () => {
    if (!commentText.trim()) return;
    addComment(game.id, commentText);
    setCommentText('');
  };

  return (
    <Modal
      visible
      animationType="slide"
      transparent={false}
      onRequestClose={closeGameDetails}
    >
      <KeyboardAvoidingView
        style={styles.screen}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* Top Bar */}
        <View style={styles.header}>
          <View style={styles.headerInner}>
            <Pressable
              onPress={closeGameDetails}
              style={styles.iconBtn}
              accessibilityLabel="Close game details"
            >
              <Icon name="arrowLeft" size={21} color={colors.textPrimary} />
            </Pressable>
            <Text style={styles.headerTitle} numberOfLines={1}>
              {game.title}
            </Text>
            <Pressable
              onPress={() => shareItem(game.title)}
              style={styles.iconBtn}
              accessibilityLabel="Share game"
            >
              <Icon name="share" size={20} color={colors.textPrimary} />
            </Pressable>
          </View>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.content}
        >
          {/* Hero Preview */}
          <View style={styles.heroWrap}>
            <GameThumb
              uri={game.thumbnail}
              title={game.title}
              fallbackColor={game.aspectColor}
            />
          </View>

          {/* Title & Play CTA */}
          <View style={styles.mainInfo}>
            <View style={styles.titleRow}>
              <View style={styles.titleCol}>
                <Text style={styles.title}>{game.title}</Text>
                <Text style={styles.meta}>
                  {game.category} · {formatCompactCount(game.playsCount)} plays · {game.estimatedPlayTime} · {game.timestamp}
                </Text>
              </View>
            </View>

            <Pressable
              onPress={() => launchPlayableDemo(game.playableDemoId, game.title)}
              style={({ pressed }) => [styles.playCta, pressed && styles.pressed]}
            >
              <Icon name="play" size={18} color={colors.white} filled />
              <Text style={styles.playCtaText}>Play {game.playableDemoLabel} Demo</Text>
            </Pressable>

            {/* Action Bar */}
            <View style={styles.actionBar}>
              <Pressable
                onPress={() => toggleLike(game.id)}
                style={styles.actionItem}
              >
                <Icon
                  name="heart"
                  size={20}
                  color={isLiked ? colors.accent : colors.textPrimary}
                  filled={isLiked}
                />
                <Text style={[styles.actionLabel, isLiked && { color: colors.accent }]}>
                  {formatCompactCount(game.likesCount)} Likes
                </Text>
              </Pressable>

              <Pressable
                onPress={() => toggleSave(game.id)}
                style={styles.actionItem}
              >
                <Icon
                  name="bookmark"
                  size={20}
                  color={isSaved ? colors.warning : colors.textPrimary}
                  filled={isSaved}
                />
                <Text style={[styles.actionLabel, isSaved && { color: colors.warning }]}>
                  {isSaved ? 'Saved' : 'Save'}
                </Text>
              </Pressable>

              <Pressable
                onPress={() => shareItem(game.title)}
                style={styles.actionItem}
              >
                <Icon name="share" size={19} color={colors.textPrimary} />
                <Text style={styles.actionLabel}>Share</Text>
              </Pressable>
            </View>

            <Text style={styles.description}>{game.longDescription}</Text>

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Controls</Text>
              <Text style={styles.detailValue}>{game.controlsHint}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Latest update</Text>
              <Text style={styles.detailValue}>{game.releaseNote}</Text>
            </View>
            {game.archiveFileName ? (
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Local package</Text>
                <Text style={styles.detailValue}>{game.archiveFileName}</Text>
              </View>
            ) : null}

            {/* Creator Card */}
            {creator ? (
              <View style={styles.creatorCard}>
                <Pressable
                  onPress={() => openCreatorProfile(creator.id)}
                  style={styles.creatorLeft}
                >
                  <Avatar
                    initials={creator.initials}
                    backgroundColor={creator.avatarBg}
                    size={44}
                  />
                  <View style={styles.creatorText}>
                    <Text style={styles.creatorName}>{creator.displayName}</Text>
                    <Text style={styles.creatorSub}>
                      @{creator.username} · {formatCompactCount(creator.followersCount)} followers
                    </Text>
                  </View>
                </Pressable>
                {!isOwnPost ? (
                  <Pressable
                    onPress={() => toggleFollow(creator.id)}
                    style={[styles.followBtn, isFollowing && styles.followingBtn]}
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
            ) : null}

            {/* Comments */}
            <View style={styles.commentsSection}>
              <Text style={styles.commentsHeading}>
                Comments ({gameComments.length})
              </Text>

              {gameComments.length === 0 ? (
                <Text style={styles.noComments}>
                  No comments yet. Share your score or feedback below.
                </Text>
              ) : (
                <View style={styles.commentsList}>
                  {gameComments.map((comment) => (
                    <View key={comment.id} style={styles.commentRow}>
                      <Avatar
                        initials={comment.authorInitials}
                        backgroundColor={comment.authorBg}
                        size={32}
                      />
                      <View style={styles.commentBody}>
                        <View style={styles.commentHeader}>
                          <Text style={styles.commentAuthor}>@{comment.authorUsername}</Text>
                          <Text style={styles.commentTime}>{comment.timestamp}</Text>
                        </View>
                        <Text style={styles.commentText}>{comment.text}</Text>
                      </View>
                    </View>
                  ))}
                </View>
              )}
            </View>
          </View>
        </ScrollView>

        {/* Comment Composer */}
        <View style={styles.composerBar}>
          <View style={styles.composerInner}>
            <TextInput
              value={commentText}
              onChangeText={setCommentText}
              placeholder="Add a comment..."
              placeholderTextColor={colors.textMuted}
              style={styles.composerInput}
              onSubmitEditing={handleSubmitComment}
              returnKeyType="send"
            />
            <Pressable
              onPress={handleSubmitComment}
              disabled={!commentText.trim()}
              style={[styles.postBtn, !commentText.trim() && styles.postBtnDisabled]}
            >
              <Text style={styles.postBtnText}>Post</Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.canvas,
  },
  header: {
    height: layout.headerHeight,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSubtle,
    backgroundColor: colors.surface,
    justifyContent: 'center',
  },
  headerInner: {
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
    paddingHorizontal: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconBtn: {
    width: 42,
    height: 42,
    borderRadius: radii.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    flex: 1,
    color: colors.textPrimary,
    fontFamily: fonts.display,
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
  },
  content: {
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
    paddingBottom: 28,
  },
  heroWrap: {
    aspectRatio: 16 / 10,
    backgroundColor: colors.surfaceRaised,
  },
  mainInfo: {
    padding: 16,
    gap: 16,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  titleCol: {
    flex: 1,
    gap: 4,
  },
  title: {
    color: colors.textPrimary,
    fontFamily: fonts.display,
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  meta: {
    color: colors.textMuted,
    fontFamily: fonts.body,
    fontSize: 13,
  },
  playCta: {
    height: 48,
    borderRadius: radii.md,
    backgroundColor: colors.accent,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  playCtaText: {
    color: colors.white,
    fontFamily: fonts.display,
    fontSize: 15,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
  actionBar: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.borderSubtle,
    paddingVertical: 10,
    justifyContent: 'space-around',
  },
  actionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 12,
    height: 36,
  },
  actionLabel: {
    color: colors.textPrimary,
    fontFamily: fonts.body,
    fontSize: 13,
    fontWeight: '600',
  },
  description: {
    color: colors.textSecondary,
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 22,
  },
  detailRow: {
    gap: 2,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSubtle,
  },
  detailLabel: {
    color: colors.textMuted,
    fontFamily: fonts.body,
    fontSize: 12,
  },
  detailValue: {
    color: colors.textPrimary,
    fontFamily: fonts.body,
    fontSize: 14,
  },
  creatorCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    backgroundColor: colors.surfaceRaised,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: radii.md,
    padding: 12,
  },
  creatorLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
    minWidth: 0,
  },
  creatorText: {
    flex: 1,
    minWidth: 0,
  },
  creatorName: {
    color: colors.textPrimary,
    fontFamily: fonts.display,
    fontSize: 14,
    fontWeight: '700',
  },
  creatorSub: {
    color: colors.textMuted,
    fontFamily: fonts.body,
    fontSize: 12,
  },
  followBtn: {
    backgroundColor: colors.accent,
    paddingHorizontal: 14,
    height: 36,
    borderRadius: radii.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  followingBtn: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: colors.borderDefault,
  },
  followBtnText: {
    color: colors.white,
    fontFamily: fonts.body,
    fontSize: 12,
    fontWeight: '600',
  },
  followingBtnText: {
    color: colors.textSecondary,
  },
  commentsSection: {
    gap: 12,
    paddingTop: 4,
  },
  commentsHeading: {
    color: colors.textPrimary,
    fontFamily: fonts.display,
    fontSize: 16,
    fontWeight: '700',
  },
  noComments: {
    color: colors.textMuted,
    fontFamily: fonts.body,
    fontSize: 13,
  },
  commentsList: {
    gap: 14,
  },
  commentRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  commentBody: {
    flex: 1,
    gap: 2,
  },
  commentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  commentAuthor: {
    color: colors.textPrimary,
    fontFamily: fonts.display,
    fontSize: 13,
    fontWeight: '700',
  },
  commentTime: {
    color: colors.textMuted,
    fontFamily: fonts.body,
    fontSize: 11,
  },
  commentText: {
    color: colors.textSecondary,
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 20,
  },
  composerBar: {
    borderTopWidth: 1,
    borderTopColor: colors.borderSubtle,
    backgroundColor: colors.surface,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  composerInner: {
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  composerInput: {
    flex: 1,
    height: 44,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceRaised,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    paddingHorizontal: 14,
    color: colors.textPrimary,
    fontFamily: fonts.body,
    fontSize: 14,
  },
  postBtn: {
    height: 44,
    paddingHorizontal: 18,
    borderRadius: radii.md,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  postBtnDisabled: {
    opacity: 0.4,
  },
  postBtnText: {
    color: colors.white,
    fontFamily: fonts.display,
    fontSize: 13,
    fontWeight: '700',
  },
});
