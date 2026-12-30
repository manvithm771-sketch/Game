import React, { useCallback } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { Icon } from '@/src/components/common/Icon';
import { GamePostCard } from '@/src/components/feed/GamePostCard';
import { StoriesBar } from '@/src/components/stories/StoriesBar';
import { useGameX } from '@/src/context/GameXContext';
import { colors, fonts, layout, radii } from '@/src/theme/tokens';
import type { GameItem } from '@/src/types/models';

export function HomeScreen() {
  const { games, setCreateOpen } = useGameX();
  const { width } = useWindowDimensions();
  const isDesktop = width >= layout.desktopBreakpoint;

  const renderItem = useCallback(
    ({ item, index }: { item: GameItem; index: number }) => (
      <GamePostCard game={item} index={index} />
    ),
    [],
  );

  const keyExtractor = useCallback((item: GameItem) => item.id, []);

  return (
    <View style={styles.screen}>
      {/* Sticky Top Header */}
      <View style={styles.header}>
        <View style={styles.headerInner}>
          <Text style={styles.wordmark}>GameX</Text>

          {!isDesktop ? (
            <View style={styles.headerActions}>
              <Pressable
                onPress={() => setCreateOpen(true)}
                style={({ pressed }) => [styles.iconBtn, pressed && styles.pressed]}
                accessibilityLabel="Create and publish a game"
              >
                <Icon name="plus" size={22} color={colors.textPrimary} strokeWidth={2.1} />
              </Pressable>
            </View>
          ) : null}
        </View>
      </View>

      {/* Scrollable Feed */}
      <FlatList
        data={games}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        ListHeaderComponent={StoriesBar}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        style={styles.list}
        initialNumToRender={4}
        maxToRenderPerBatch={4}
        windowSize={5}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.canvas,
  },
  header: {
    height: layout.headerHeight,
    backgroundColor: '#000000',
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSubtle,
    justifyContent: 'center',
    zIndex: 10,
  },
  headerInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    maxWidth: layout.feedMaxWidth,
    alignSelf: 'center',
    paddingHorizontal: 16,
  },
  wordmark: {
    color: colors.textPrimary,
    fontFamily: fonts.display,
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.6,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  iconBtn: {
    width: layout.touchTarget,
    height: layout.touchTarget,
    borderRadius: radii.sm,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  pressed: {
    backgroundColor: colors.surfaceHover,
  },
  list: {
    flex: 1,
  },
  listContent: {
    width: '100%',
    maxWidth: layout.feedMaxWidth,
    alignSelf: 'center',
    paddingBottom: 24,
  },
});
