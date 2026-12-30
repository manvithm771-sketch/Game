import React from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Icon } from '@/src/components/common/Icon';
import { PLAYABLE_DEMOS_META } from '@/src/constants/demoData';
import { useGameX } from '@/src/context/GameXContext';
import { MemoryMatchGame } from '@/src/games/MemoryMatch/MemoryMatchGame';
import { NumberPuzzleGame } from '@/src/games/NumberPuzzle/NumberPuzzleGame';
import { ReactionChallengeGame } from '@/src/games/ReactionChallenge/ReactionChallengeGame';
import { colors, fonts, layout, radii } from '@/src/theme/tokens';
import type { PlayableGameId } from '@/src/types/models';

const DEMO_ORDER: PlayableGameId[] = [
  'memory-match',
  'reaction-challenge',
  'number-puzzle',
];

export function GamePlayerModal() {
  const { activePlayableDemo, launchPlayableDemo, closePlayableDemo } = useGameX();

  if (!activePlayableDemo) return null;

  const meta = PLAYABLE_DEMOS_META[activePlayableDemo.id];

  return (
    <Modal
      visible
      animationType="slide"
      transparent={false}
      onRequestClose={closePlayableDemo}
    >
      <View style={styles.screen}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerInner}>
            <View style={styles.titleBlock}>
              <Text style={styles.title} numberOfLines={1}>
                {meta.title}
              </Text>
              <Text style={styles.subtitle} numberOfLines={1}>
                {activePlayableDemo.sourceTitle
                  ? `Playing via ${activePlayableDemo.sourceTitle} · Local demo`
                  : `${meta.shortTag} · Local interactive demo`}
              </Text>
            </View>
            <Pressable
              onPress={closePlayableDemo}
              style={styles.closeBtn}
              accessibilityLabel="Close game"
            >
              <Icon name="x" size={22} color={colors.textPrimary} />
            </Pressable>
          </View>
        </View>

        {/* Demo Switcher Tabs */}
        <View style={styles.switcherWrap}>
          <View style={styles.switcherInner}>
            {DEMO_ORDER.map((id) => {
              const item = PLAYABLE_DEMOS_META[id];
              const active = id === activePlayableDemo.id;
              return (
                <Pressable
                  key={id}
                  onPress={() => launchPlayableDemo(id)}
                  style={[styles.switchTab, active && styles.switchTabActive]}
                >
                  <Text
                    style={[styles.switchText, active && styles.switchTextActive]}
                    numberOfLines={1}
                  >
                    {item.title}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Active Playable Canvas */}
        <ScrollView
          contentContainerStyle={styles.stage}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.summary}>{meta.summary}</Text>

          {activePlayableDemo.id === 'memory-match' ? <MemoryMatchGame /> : null}
          {activePlayableDemo.id === 'reaction-challenge' ? <ReactionChallengeGame /> : null}
          {activePlayableDemo.id === 'number-puzzle' ? <NumberPuzzleGame /> : null}
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.canvas,
  },
  header: {
    height: layout.headerHeight + 6,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSubtle,
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  headerInner: {
    width: '100%',
    maxWidth: 680,
    alignSelf: 'center',
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  titleBlock: {
    flex: 1,
    minWidth: 0,
  },
  title: {
    color: colors.textPrimary,
    fontFamily: fonts.display,
    fontSize: 18,
    fontWeight: '700',
  },
  subtitle: {
    color: colors.textMuted,
    fontFamily: fonts.body,
    fontSize: 12,
  },
  closeBtn: {
    width: 42,
    height: 42,
    borderRadius: radii.sm,
    backgroundColor: colors.surfaceRaised,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  switcherWrap: {
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSubtle,
    backgroundColor: colors.canvas,
  },
  switcherInner: {
    width: '100%',
    maxWidth: 680,
    alignSelf: 'center',
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 8,
  },
  switchTab: {
    flex: 1,
    height: 36,
    borderRadius: radii.sm,
    backgroundColor: colors.surfaceRaised,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  switchTabActive: {
    backgroundColor: colors.textPrimary,
    borderColor: colors.textPrimary,
  },
  switchText: {
    color: colors.textSecondary,
    fontFamily: fonts.body,
    fontSize: 12,
    fontWeight: '600',
  },
  switchTextActive: {
    color: colors.textInverse,
  },
  stage: {
    width: '100%',
    maxWidth: 680,
    alignSelf: 'center',
    paddingHorizontal: 16,
    paddingVertical: 20,
    gap: 14,
  },
  summary: {
    color: colors.textSecondary,
    fontFamily: fonts.body,
    fontSize: 14,
    textAlign: 'center',
    maxWidth: 420,
    alignSelf: 'center',
    lineHeight: 20,
  },
});
