import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import { Avatar } from '@/src/components/common/Avatar';
import { GameThumb } from '@/src/components/common/GameThumb';
import { Icon } from '@/src/components/common/Icon';
import { GAME_CATEGORIES, formatCompactCount } from '@/src/constants/demoData';
import { useGameX } from '@/src/context/GameXContext';
import { colors, fonts, layout, radii } from '@/src/theme/tokens';
import type { GameCategory } from '@/src/types/models';

export function SearchScreen() {
  const {
    games,
    creators,
    getCreatorById,
    openGameDetails,
    openCreatorProfile,
    launchPlayableDemo,
  } = useGameX();

  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<GameCategory>('All');
  const { width } = useWindowDimensions();

  const isDesktop = width >= layout.desktopBreakpoint;
  const contentWidth = isDesktop
    ? Math.min(layout.exploreMaxWidth, width - layout.sidebarWidth - 40)
    : Math.min(layout.exploreMaxWidth, width - 32);
  const columns = contentWidth >= 760 ? 3 : 2;
  const gap = 12;
  const cardWidth = Math.floor((contentWidth - gap * (columns - 1)) / columns);

  const normalized = query.trim().toLowerCase();

  const filteredCreators = useMemo(() => {
    if (!normalized) return [];
    return creators.filter(
      (c) =>
        c.displayName.toLowerCase().includes(normalized) ||
        c.username.toLowerCase().includes(normalized) ||
        c.role.toLowerCase().includes(normalized),
    );
  }, [creators, normalized]);

  const filteredGames = useMemo(() => {
    return games.filter((game) => {
      const matchesCat = selectedCategory === 'All' || game.category === selectedCategory;
      if (!matchesCat) return false;
      if (!normalized) return true;
      const creator = getCreatorById(game.creatorId);
      return (
        game.title.toLowerCase().includes(normalized) ||
        game.description.toLowerCase().includes(normalized) ||
        game.category.toLowerCase().includes(normalized) ||
        (creator?.username.toLowerCase().includes(normalized) ?? false) ||
        (creator?.displayName.toLowerCase().includes(normalized) ?? false)
      );
    });
  }, [games, selectedCategory, normalized, getCreatorById]);

  const hasNoResults = filteredGames.length === 0 && filteredCreators.length === 0;

  return (
    <View style={styles.screen}>
      {/* Sticky Search Header */}
      <View style={styles.header}>
        <View style={styles.headerInner}>
          <View style={styles.searchBar}>
            <Icon name="search" size={18} color={colors.textMuted} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Search games, creators, or categories"
              placeholderTextColor={colors.textMuted}
              style={styles.searchInput}
              returnKeyType="search"
              autoCorrect={false}
              autoCapitalize="none"
            />
            {query.length > 0 ? (
              <Pressable
                onPress={() => setQuery('')}
                style={styles.clearBtn}
                accessibilityLabel="Clear search"
              >
                <Icon name="x" size={16} color={colors.textSecondary} />
              </Pressable>
            ) : null}
          </View>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Interactive Category Tabs */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoriesRow}
        >
          {GAME_CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <Pressable
                key={category}
                onPress={() => setSelectedCategory(category)}
                style={({ pressed }) => [
                  styles.categoryTab,
                  active && styles.categoryTabActive,
                  pressed && styles.pressed,
                ]}
              >
                <Text
                  style={[
                    styles.categoryText,
                    active && styles.categoryTextActive,
                  ]}
                >
                  {category}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Matching Creators */}
        {filteredCreators.length > 0 ? (
          <View style={styles.section}>
            <Text style={styles.sectionHeading}>Creators</Text>
            <View style={styles.creatorsList}>
              {filteredCreators.map((creator) => (
                <Pressable
                  key={creator.id}
                  onPress={() => openCreatorProfile(creator.id)}
                  style={({ pressed }) => [styles.creatorRow, pressed && styles.rowPressed]}
                >
                  <Avatar
                    initials={creator.initials}
                    backgroundColor={creator.avatarBg}
                    size={42}
                  />
                  <View style={styles.creatorInfo}>
                    <Text style={styles.creatorName}>{creator.displayName}</Text>
                    <Text style={styles.creatorMeta}>
                      @{creator.username} · {creator.role} ·{' '}
                      {formatCompactCount(creator.followersCount)} followers
                    </Text>
                  </View>
                  <Icon name="chevronRight" size={18} color={colors.textMuted} />
                </Pressable>
              ))}
            </View>
          </View>
        ) : null}

        {/* Empty State */}
        {hasNoResults ? (
          <View style={styles.emptyState}>
            <View style={styles.emptyIconWrap}>
              <Icon name="search" size={26} color={colors.textMuted} />
            </View>
            <Text style={styles.emptyTitle}>No matches found</Text>
            <Text style={styles.emptyDesc}>
              No games or creators matched "{query.trim()}" in {selectedCategory}. Try clearing the filter or searching another category.
            </Text>
            <Pressable
              onPress={() => {
                setQuery('');
                setSelectedCategory('All');
              }}
              style={styles.resetBtn}
            >
              <Text style={styles.resetBtnText}>Reset Search</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.section}>
            <View style={styles.sectionHeaderRow}>
              <Text style={styles.sectionHeading}>
                {selectedCategory === 'All' ? 'Explore Games' : `${selectedCategory} Games`}
              </Text>
              <Text style={styles.resultCount}>{filteredGames.length} games</Text>
            </View>

            <View style={[styles.grid, { gap }]}>
              {filteredGames.map((game) => {
                const creator = getCreatorById(game.creatorId);
                return (
                  <Pressable
                    key={game.id}
                    onPress={() => openGameDetails(game.id)}
                    style={({ pressed }) => [
                      styles.gridCard,
                      { width: cardWidth },
                      pressed && styles.pressed,
                    ]}
                  >
                    <View style={styles.thumbWrap}>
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
                        style={styles.quickPlayOverlay}
                        accessibilityLabel={`Play ${game.title}`}
                      >
                        <Icon name="play" size={14} color={colors.white} filled />
                      </Pressable>
                    </View>
                    <View style={styles.cardBody}>
                      <Text style={styles.cardTitle} numberOfLines={1}>
                        {game.title}
                      </Text>
                      <Text style={styles.cardMeta} numberOfLines={1}>
                        @{creator?.username || 'creator'} · {game.category}
                      </Text>
                      <Text style={styles.cardStats} numberOfLines={1}>
                        {formatCompactCount(game.playsCount)} plays · {formatCompactCount(game.likesCount)} likes
                      </Text>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.canvas,
  },
  header: {
    backgroundColor: '#000000',
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSubtle,
    paddingVertical: 12,
  },
  headerInner: {
    width: '100%',
    maxWidth: layout.exploreMaxWidth,
    alignSelf: 'center',
    paddingHorizontal: 16,
    gap: 10,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.surfaceRaised,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: radii.md,
    paddingHorizontal: 12,
    height: 44,
  },
  searchInput: {
    flex: 1,
    color: colors.textPrimary,
    fontFamily: fonts.body,
    fontSize: 14,
    paddingVertical: 0,
  },
  clearBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceHover,
  },
  scrollContent: {
    width: '100%',
    maxWidth: layout.exploreMaxWidth,
    alignSelf: 'center',
    paddingBottom: 28,
    gap: 18,
  },
  categoriesRow: {
    paddingHorizontal: 16,
    paddingTop: 14,
    gap: 8,
  },
  categoryTab: {
    height: 36,
    paddingHorizontal: 14,
    borderRadius: radii.sm,
    backgroundColor: colors.surfaceRaised,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryTabActive: {
    backgroundColor: colors.textPrimary,
    borderColor: colors.textPrimary,
  },
  categoryText: {
    color: colors.textSecondary,
    fontFamily: fonts.body,
    fontSize: 13,
    fontWeight: '600',
  },
  categoryTextActive: {
    color: colors.textInverse,
  },
  section: {
    paddingHorizontal: 16,
    gap: 12,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionHeading: {
    color: colors.textPrimary,
    fontFamily: fonts.display,
    fontSize: 16,
    fontWeight: '700',
  },
  resultCount: {
    color: colors.textMuted,
    fontFamily: fonts.mono,
    fontSize: 12,
  },
  creatorsList: {
    gap: 6,
  },
  creatorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 10,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceRaised,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
  },
  rowPressed: {
    backgroundColor: colors.surfaceHover,
  },
  creatorInfo: {
    flex: 1,
    gap: 2,
  },
  creatorName: {
    color: colors.textPrimary,
    fontFamily: fonts.display,
    fontSize: 14,
    fontWeight: '700',
  },
  creatorMeta: {
    color: colors.textMuted,
    fontFamily: fonts.body,
    fontSize: 12,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  gridCard: {
    borderRadius: radii.md,
    overflow: 'hidden',
    backgroundColor: colors.surfaceRaised,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
  },
  thumbWrap: {
    aspectRatio: 4 / 3,
    position: 'relative',
    backgroundColor: colors.surface,
  },
  quickPlayOverlay: {
    position: 'absolute',
    right: 8,
    bottom: 8,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(14, 15, 18, 0.8)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardBody: {
    padding: 10,
    gap: 3,
  },
  cardTitle: {
    color: colors.textPrimary,
    fontFamily: fonts.display,
    fontSize: 14,
    fontWeight: '700',
  },
  cardMeta: {
    color: colors.textSecondary,
    fontFamily: fonts.body,
    fontSize: 12,
  },
  cardStats: {
    color: colors.textMuted,
    fontFamily: fonts.body,
    fontSize: 11,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 56,
    paddingHorizontal: 28,
    gap: 10,
  },
  emptyIconWrap: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.surfaceRaised,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  emptyTitle: {
    color: colors.textPrimary,
    fontFamily: fonts.display,
    fontSize: 18,
    fontWeight: '700',
  },
  emptyDesc: {
    color: colors.textMuted,
    fontFamily: fonts.body,
    fontSize: 14,
    textAlign: 'center',
    maxWidth: 360,
    lineHeight: 20,
  },
  resetBtn: {
    marginTop: 6,
    backgroundColor: colors.accent,
    paddingHorizontal: 18,
    height: 40,
    borderRadius: radii.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resetBtnText: {
    color: colors.white,
    fontFamily: fonts.display,
    fontSize: 13,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.84,
    transform: [{ scale: 0.98 }],
  },
});
