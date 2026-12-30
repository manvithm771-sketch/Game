import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { Icon, type IconName } from '@/src/components/common/Icon';
import { soundFx } from '@/src/services/sound/soundEffects';
import { localStore } from '@/src/services/storage/localStore';
import { colors, fonts, radii } from '@/src/theme/tokens';

interface CardItem {
  id: number;
  pairKey: string;
  icon: IconName;
  tint: string;
  isFlipped: boolean;
  isMatched: boolean;
}

const EMBLEMS: { pairKey: string; icon: IconName; tint: string }[] = [
  { pairKey: 'flame', icon: 'flame', tint: '#FF6B47' },
  { pairKey: 'zap', icon: 'zap', tint: '#F5B041' },
  { pairKey: 'trophy', icon: 'trophy', tint: '#E2A748' },
  { pairKey: 'star', icon: 'star', tint: '#F07167' },
  { pairKey: 'target', icon: 'target', tint: '#22C58B' },
  { pairKey: 'sparkles', icon: 'sparkles', tint: '#8CA0E8' },
  { pairKey: 'shield', icon: 'shieldCheck', tint: '#5BB6B0' },
  { pairKey: 'gamepad', icon: 'gamepad', tint: '#C996E8' },
];

function createShuffledDeck(): CardItem[] {
  const doubled = [...EMBLEMS, ...EMBLEMS].map((item, idx) => ({
    id: idx,
    pairKey: item.pairKey,
    icon: item.icon,
    tint: item.tint,
    isFlipped: false,
    isMatched: false,
  }));
  for (let i = doubled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [doubled[i], doubled[j]] = [doubled[j], doubled[i]];
  }
  return doubled;
}

export function MemoryMatchGame() {
  const [cards, setCards] = useState<CardItem[]>(() => createShuffledDeck());
  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [matches, setMatches] = useState(0);
  const [locked, setLocked] = useState(false);
  const [bestMoves, setBestMoves] = useState<number | null>(() =>
    localStore.get<number | null>('best_memory_moves', null),
  );
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const winScale = useRef(new Animated.Value(0.92)).current;

  const isComplete = matches === EMBLEMS.length;

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  useEffect(() => {
    if (isComplete) {
      soundFx.win();
      if (bestMoves === null || moves < bestMoves) {
        setBestMoves(moves);
        localStore.set('best_memory_moves', moves);
      }
      winScale.setValue(0.92);
      Animated.spring(winScale, {
        toValue: 1,
        useNativeDriver: false,
        friction: 6,
      }).start();
    }
  }, [isComplete, moves, bestMoves, winScale]);

  const restart = useCallback(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    soundFx.tap();
    setCards(createShuffledDeck());
    setSelectedIndices([]);
    setMoves(0);
    setMatches(0);
    setLocked(false);
  }, []);

  const handleCardPress = (index: number) => {
    if (locked || isComplete) return;
    const target = cards[index];
    if (!target || target.isFlipped || target.isMatched) return;

    soundFx.flip();
    const updated = cards.map((card, i) =>
      i === index ? { ...card, isFlipped: true } : card,
    );
    const nextSelected = [...selectedIndices, index];
    setCards(updated);
    setSelectedIndices(nextSelected);

    if (nextSelected.length === 2) {
      const [firstIdx, secondIdx] = nextSelected;
      const firstCard = updated[firstIdx];
      const secondCard = updated[secondIdx];
      setMoves((m) => m + 1);
      setLocked(true);

      if (firstCard.pairKey === secondCard.pairKey) {
        timeoutRef.current = setTimeout(() => {
          soundFx.match();
          setCards((prev) =>
            prev.map((c, i) =>
              i === firstIdx || i === secondIdx ? { ...c, isMatched: true } : c,
            ),
          );
          setMatches((m) => m + 1);
          setSelectedIndices([]);
          setLocked(false);
        }, 280);
      } else {
        timeoutRef.current = setTimeout(() => {
          soundFx.mismatch();
          setCards((prev) =>
            prev.map((c, i) =>
              i === firstIdx || i === secondIdx ? { ...c, isFlipped: false } : c,
            ),
          );
          setSelectedIndices([]);
          setLocked(false);
        }, 680);
      }
    }
  };

  return (
    <View style={styles.container}>
      {/* Stats Strip */}
      <View style={styles.hud}>
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>Pairs</Text>
          <Text style={styles.statValue}>
            {matches}/{EMBLEMS.length}
          </Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>Moves</Text>
          <Text style={styles.statValue}>{moves}</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>Best</Text>
          <Text style={styles.statValue}>{bestMoves ?? '—'}</Text>
        </View>
      </View>

      {/* 4x4 Grid */}
      <View style={styles.board}>
        {cards.map((card, index) => {
          const revealed = card.isFlipped || card.isMatched;
          return (
            <Pressable
              key={card.id}
              onPress={() => handleCardPress(index)}
              disabled={locked || revealed}
              style={({ pressed }) => [
                styles.tile,
                revealed && styles.tileRevealed,
                card.isMatched && [
                  styles.tileMatched,
                  { borderColor: `${card.tint}88`, backgroundColor: `${card.tint}1A` },
                ],
                !revealed && pressed && styles.tilePressed,
              ]}
              accessibilityLabel={revealed ? card.pairKey : 'Hidden card'}
            >
              {revealed ? (
                <Icon
                  name={card.icon}
                  size={28}
                  color={card.tint}
                  strokeWidth={2}
                />
              ) : (
                <View style={styles.backPattern} />
              )}
            </Pressable>
          );
        })}
      </View>

      {/* Completion or Controls */}
      {isComplete ? (
        <Animated.View style={[styles.victoryCard, { transform: [{ scale: winScale }] }]}>
          <Text style={styles.victoryTitle}>All pairs matched</Text>
          <Text style={styles.victorySub}>
            Cleared in {moves} moves
            {bestMoves === moves ? ' · New personal best' : ''}
          </Text>
          <Pressable onPress={restart} style={styles.primaryBtn}>
            <Icon name="restart" size={16} color={colors.white} />
            <Text style={styles.primaryBtnText}>Play Again</Text>
          </Pressable>
        </Animated.View>
      ) : (
        <View style={styles.footer}>
          <Text style={styles.hint}>Tap any two cards to reveal and match identical symbols.</Text>
          <Pressable onPress={restart} style={styles.restartBtn}>
            <Icon name="restart" size={15} color={colors.textPrimary} />
            <Text style={styles.restartText}>Restart</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
    gap: 18,
    paddingVertical: 8,
  },
  hud: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceRaised,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: radii.md,
    paddingVertical: 12,
    paddingHorizontal: 10,
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  statLabel: {
    color: colors.textMuted,
    fontFamily: fonts.body,
    fontSize: 12,
  },
  statValue: {
    color: colors.textPrimary,
    fontFamily: fonts.mono,
    fontSize: 20,
    fontWeight: '700',
  },
  board: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    justifyContent: 'space-between',
  },
  tile: {
    width: '22.5%',
    aspectRatio: 1,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceRaised,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileRevealed: {
    backgroundColor: '#232732',
    borderColor: colors.borderStrong,
  },
  tileMatched: {
    borderWidth: 1.5,
  },
  tilePressed: {
    transform: [{ scale: 0.94 }],
    backgroundColor: colors.surfaceHover,
  },
  backPattern: {
    width: 14,
    height: 14,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.08)',
    transform: [{ rotate: '45deg' }],
  },
  victoryCard: {
    backgroundColor: colors.surfaceRaised,
    borderWidth: 1,
    borderColor: 'rgba(34, 197, 139, 0.35)',
    borderRadius: radii.lg,
    padding: 18,
    alignItems: 'center',
    gap: 8,
  },
  victoryTitle: {
    color: colors.textPrimary,
    fontFamily: fonts.display,
    fontSize: 18,
    fontWeight: '700',
  },
  victorySub: {
    color: colors.success,
    fontFamily: fonts.body,
    fontSize: 13,
    fontWeight: '600',
  },
  primaryBtn: {
    marginTop: 6,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.accent,
    paddingHorizontal: 20,
    height: 44,
    borderRadius: radii.sm,
  },
  primaryBtnText: {
    color: colors.white,
    fontFamily: fonts.display,
    fontSize: 14,
    fontWeight: '700',
  },
  footer: {
    alignItems: 'center',
    gap: 12,
  },
  hint: {
    color: colors.textMuted,
    fontFamily: fonts.body,
    fontSize: 13,
    textAlign: 'center',
  },
  restartBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 40,
    paddingHorizontal: 16,
    borderRadius: radii.sm,
    backgroundColor: colors.surfaceRaised,
    borderWidth: 1,
    borderColor: colors.borderDefault,
  },
  restartText: {
    color: colors.textPrimary,
    fontFamily: fonts.body,
    fontSize: 13,
    fontWeight: '600',
  },
});
