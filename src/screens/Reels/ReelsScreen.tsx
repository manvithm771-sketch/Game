import React, { useMemo, useRef, useState } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import { Avatar } from '@/src/components/common/Avatar';
import { GameThumb } from '@/src/components/common/GameThumb';
import { Icon } from '@/src/components/common/Icon';
import { PLAYABLE_DEMOS_META, formatCompactCount } from '@/src/constants/demoData';
import { useGameX } from '@/src/context/GameXContext';
import { colors, fonts, layout, radii } from '@/src/theme/tokens';
import type { GameItem } from '@/src/types/models';

export function ReelsScreen() {
  const {
    games,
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

  const { width, height } = useWindowDimensions();
  const isDesktop = width >= layout.desktopBreakpoint;
  const stageHeight = Math.max(460, height - layout.tabBarHeight);
  const stageWidth = isDesktop ? Math.min(460, width - layout.sidebarWidth - 110) : width;

  // Put one card per playable demo up top so users discover all 3 real games immediately
  const reelGames = useMemo<GameItem[]>(() => {
    const featured = games.filter((g) => !g.isUserPublished).slice(0, 6);
    return featured.length > 0 ? featured : games;
  }, [games]);

  const listRef = useRef<FlatList<GameItem>>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const handleScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offsetY = e.nativeEvent.contentOffset.y;
    const nextIdx = Math.round(offsetY / stageHeight);
    if (nextIdx >= 0 && nextIdx < reelGames.length) {
      setActiveIndex(nextIdx);
    }
  };

  const scrollToIndex = (index: number) => {
    const clamped = Math.max(0, Math.min(reelGames.length - 1, index));
    setActiveIndex(clamped);
    listRef.current?.scrollToOffset({ offset: clamped * stageHeight, animated: true });
  };

  return (
    <View style={styles.screen}>
      <View style={styles.centerStage}>
        <View style={[styles.viewportFrame, { height: stageHeight, width: stageWidth }]}>
          <FlatList
            ref={listRef}
            data={reelGames}
            keyExtractor={(item) => `reel_${item.id}`}
            pagingEnabled
            showsVerticalScrollIndicator={false}
            snapToInterval={stageHeight}
            decelerationRate="fast"
            onMomentumScrollEnd={handleScrollEnd}
            onScrollEndDrag={handleScrollEnd}
            getItemLayout={(_, index) => ({
              length: stageHeight,
              offset: stageHeight * index,
              index,
            })}
            renderItem={({ item }) => {
              const creator = getCreatorById(item.creatorId);
              const isLiked = likedGameIds.has(item.id);
              const isSaved = savedGameIds.has(item.id);
              const isFollowing = followedCreatorIds.has(item.creatorId);
              const demoMeta = PLAYABLE_DEMOS_META[item.playableDemoId];

              return (
                <View style={[styles.slide, { height: stageHeight, width: stageWidth }]}>
                  <GameThumb
                    uri={item.thumbnail}
                    title={item.title}
                    fallbackColor={item.aspectColor}
                    style={styles.bgImage}
                  />
                  <View style={styles.topScrim} pointerEvents="none" />
                  <View style={styles.bottomScrim} pointerEvents="none" />

                  {/* Top Minimal Counter */}
                  <View style={styles.topOverlay}>
                    <Text style={styles.topCounter}>
                      {activeIndex + 1} / {reelGames.length}
                    </Text>
                  </View>

                  {/* Bottom Content & Action Rail */}
                  <View style={styles.bottomOverlay}>
                    <View style={styles.infoCol}>
                      <View style={styles.creatorRow}>
                        <Pressable
                          onPress={() => openCreatorProfile(item.creatorId)}
                          style={styles.creatorPress}
                        >
                          <Avatar
                            initials={creator?.initials || 'GX'}
                            backgroundColor={creator?.avatarBg || colors.surfaceHover}
                            size={36}
                            ring="accent"
                            accentColor={demoMeta.accentColor}
                          />
                          <Text style={styles.creatorHandle} numberOfLines={1}>
                            @{creator?.username || 'creator'}
                          </Text>
                        </Pressable>
                        {!creator?.isCurrentUser ? (
                          <Pressable
                            onPress={() => toggleFollow(item.creatorId)}
                            style={[styles.followBtn, isFollowing && styles.followingBtn]}
                          >
                            <Text style={styles.followBtnText}>
                              {isFollowing ? 'Following' : 'Follow'}
                            </Text>
                          </Pressable>
                        ) : null}
                      </View>

                      <Text style={styles.gameTitle} numberOfLines={2}>
                        {item.title}
                      </Text>
                      <Text style={styles.metaText}>
                        {item.category} · {demoMeta.title} · {formatCompactCount(item.playsCount)} plays
                      </Text>
                      <Text style={styles.gameDesc} numberOfLines={2}>
                        {item.description}
                      </Text>

                      <View style={styles.ctaRow}>
                        <Pressable
                          onPress={() => launchPlayableDemo(item.playableDemoId, item.title)}
                          style={({ pressed }) => [styles.playNowBtn, pressed && styles.pressed]}
                        >
                          <Icon name="play" size={16} color={colors.white} filled />
                          <Text style={styles.playNowText}>Play {demoMeta.title}</Text>
                        </Pressable>
                        <Pressable
                          onPress={() => openGameDetails(item.id)}
                          style={({ pressed }) => [styles.detailsBtn, pressed && styles.pressed]}
                        >
                          <Text style={styles.detailsBtnText}>Details</Text>
                        </Pressable>
                      </View>
                    </View>

                    {/* Side Action Rail */}
                    <View style={styles.actionRail}>
                      <Pressable
                        onPress={() => toggleLike(item.id)}
                        style={styles.railAction}
                        accessibilityLabel={isLiked ? 'Unlike game' : 'Like game'}
                      >
                        <View style={styles.railIconCircle}>
                          <Icon
                            name="heart"
                            size={22}
                            color={isLiked ? colors.accent : colors.white}
                            filled={isLiked}
                          />
                        </View>
                        <Text style={styles.railLabel}>{formatCompactCount(item.likesCount)}</Text>
                      </Pressable>

                      <Pressable
                        onPress={() => openGameDetails(item.id)}
                        style={styles.railAction}
                        accessibilityLabel="Open comments"
                      >
                        <View style={styles.railIconCircle}>
                          <Icon name="message" size={21} color={colors.white} />
                        </View>
                        <Text style={styles.railLabel}>{item.commentsCount}</Text>
                      </Pressable>

                      <Pressable
                        onPress={() => toggleSave(item.id)}
                        style={styles.railAction}
                        accessibilityLabel={isSaved ? 'Unsave game' : 'Save game'}
                      >
                        <View style={styles.railIconCircle}>
                          <Icon
                            name="bookmark"
                            size={20}
                            color={isSaved ? colors.warning : colors.white}
                            filled={isSaved}
                          />
                        </View>
                        <Text style={styles.railLabel}>{isSaved ? 'Saved' : 'Save'}</Text>
                      </Pressable>

                      <Pressable
                        onPress={() => shareItem(item.title)}
                        style={styles.railAction}
                        accessibilityLabel="Share game"
                      >
                        <View style={styles.railIconCircle}>
                          <Icon name="share" size={20} color={colors.white} />
                        </View>
                        <Text style={styles.railLabel}>Share</Text>
                      </Pressable>
                    </View>
                  </View>
                </View>
              );
            }}
          />
        </View>

        {/* Next / Previous discovery controls for smooth mouse/desktop navigation */}
        {isDesktop ? (
          <View style={styles.pagerControls}>
            <Pressable
              onPress={() => scrollToIndex(activeIndex - 1)}
              disabled={activeIndex === 0}
              style={({ pressed }) => [
                styles.pagerBtn,
                activeIndex === 0 && styles.pagerDisabled,
                pressed && styles.pressed,
              ]}
              accessibilityLabel="Previous game"
            >
              <Icon name="chevronLeft" size={20} color={colors.textPrimary} />
            </Pressable>
            <Pressable
              onPress={() => scrollToIndex(activeIndex + 1)}
              disabled={activeIndex === reelGames.length - 1}
              style={({ pressed }) => [
                styles.pagerBtn,
                activeIndex === reelGames.length - 1 && styles.pagerDisabled,
                pressed && styles.pressed,
              ]}
              accessibilityLabel="Next game"
            >
              <Icon name="chevronRight" size={20} color={colors.textPrimary} />
            </Pressable>
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.canvasDeep,
  },
  centerStage: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 18,
  },
  viewportFrame: {
    overflow: 'hidden',
    backgroundColor: colors.black,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: colors.borderSubtle,
  },
  slide: {
    position: 'relative',
    backgroundColor: colors.surface,
  },
  bgImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  topScrim: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 110,
    boxShadow: 'inset 0 85px 60px -24px rgba(9, 10, 13, 0.85)',
  } as object,
  bottomScrim: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: '62%',
    boxShadow: 'inset 0 -280px 120px -40px rgba(9, 10, 13, 0.96)',
  } as object,
  topOverlay: {
    position: 'absolute',
    top: 16,
    left: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  topCounter: {
    color: 'rgba(255,255,255,0.8)',
    fontFamily: fonts.mono,
    fontSize: 12,
    fontWeight: '600',
  },
  bottomOverlay: {
    position: 'absolute',
    left: 16,
    right: 12,
    bottom: 20,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 12,
  },
  infoCol: {
    flex: 1,
    minWidth: 0,
    gap: 9,
  },
  creatorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flexWrap: 'wrap',
  },
  creatorPress: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  creatorHandle: {
    color: colors.white,
    fontFamily: fonts.display,
    fontSize: 14,
    fontWeight: '700',
  },
  followBtn: {
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.45)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radii.xs,
    backgroundColor: 'rgba(14,15,18,0.45)',
  },
  followingBtn: {
    borderColor: 'rgba(255,255,255,0.2)',
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  followBtnText: {
    color: colors.white,
    fontFamily: fonts.body,
    fontSize: 12,
    fontWeight: '600',
  },
  gameTitle: {
    color: colors.white,
    fontFamily: fonts.display,
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.4,
    lineHeight: 28,
  },
  metaText: {
    color: 'rgba(245,246,248,0.78)',
    fontFamily: fonts.body,
    fontSize: 12,
    fontWeight: '500',
  },
  gameDesc: {
    color: 'rgba(245,246,248,0.9)',
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 20,
  },
  ctaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  playNowBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.accent,
    paddingHorizontal: 18,
    height: 44,
    borderRadius: radii.sm,
  },
  playNowText: {
    color: colors.white,
    fontFamily: fonts.display,
    fontSize: 13,
    fontWeight: '700',
  },
  detailsBtn: {
    height: 44,
    paddingHorizontal: 14,
    borderRadius: radii.sm,
    backgroundColor: 'rgba(255,255,255,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailsBtnText: {
    color: colors.white,
    fontFamily: fonts.body,
    fontSize: 13,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.82,
    transform: [{ scale: 0.97 }],
  },
  actionRail: {
    alignItems: 'center',
    gap: 14,
    width: 54,
  },
  railAction: {
    alignItems: 'center',
    gap: 4,
  },
  railIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(14, 15, 18, 0.56)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  railLabel: {
    color: colors.white,
    fontFamily: fonts.mono,
    fontSize: 11,
    fontWeight: '600',
  },
  pagerControls: {
    gap: 10,
  },
  pagerBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surfaceRaised,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ rotate: '90deg' }],
  },
  pagerDisabled: {
    opacity: 0.35,
  },
});
