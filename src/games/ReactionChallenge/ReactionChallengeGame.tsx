import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Icon } from '@/src/components/common/Icon';
import { soundFx } from '@/src/services/sound/soundEffects';
import { localStore } from '@/src/services/storage/localStore';
import { colors, fonts, radii } from '@/src/theme/tokens';

type Phase = 'ready' | 'waiting' | 'go' | 'result' | 'too_early';

function ratingForMs(ms: number): string {
  if (ms < 200) return 'Lightning fast';
  if (ms < 250) return 'Pro-level reflex';
  if (ms < 320) return 'Sharp response';
  if (ms < 420) return 'Solid timing';
  return 'Keep warming up';
}

export function ReactionChallengeGame() {
  const [phase, setPhase] = useState<Phase>('ready');
  const [lastMs, setLastMs] = useState<number | null>(null);
  const [history, setHistory] = useState<number[]>([]);
  const [bestMs, setBestMs] = useState<number | null>(() =>
    localStore.get<number | null>('best_reaction_ms', null),
  );
  const goStartRef = useRef<number>(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimer = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => {
    return () => clearTimer();
  }, []);

  const startRound = useCallback(() => {
    clearTimer();
    soundFx.tap();
    setPhase('waiting');
    const delay = 1500 + Math.floor(Math.random() * 2400);
    timerRef.current = setTimeout(() => {
      goStartRef.current = typeof performance !== 'undefined' ? performance.now() : Date.now();
      soundFx.goSignal();
      setPhase('go');
    }, delay);
  }, []);

  const handlePadPress = () => {
    if (phase === 'ready' || phase === 'result' || phase === 'too_early') {
      startRound();
      return;
    }
    if (phase === 'waiting') {
      clearTimer();
      soundFx.falseStart();
      setPhase('too_early');
      return;
    }
    if (phase === 'go') {
      const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
      const elapsed = Math.max(1, Math.round(now - goStartRef.current));
      soundFx.match();
      setLastMs(elapsed);
      setHistory((prev) => [elapsed, ...prev].slice(0, 5));
      if (bestMs === null || elapsed < bestMs) {
        setBestMs(elapsed);
        localStore.set('best_reaction_ms', elapsed);
      }
      setPhase('result');
    }
  };

  const averageMs =
    history.length > 0
      ? Math.round(history.reduce((sum, v) => sum + v, 0) / history.length)
      : null;

  const padBg =
    phase === 'go'
      ? '#168B61'
      : phase === 'waiting'
        ? '#8D3427'
        : phase === 'too_early'
          ? '#6E4A16'
          : colors.surfaceRaised;

  const padBorder =
    phase === 'go'
      ? '#22C58B'
      : phase === 'waiting'
        ? '#FF5A36'
        : phase === 'too_early'
          ? '#F5B041'
          : colors.borderDefault;

  return (
    <View style={styles.container}>
      {/* Stats Header */}
      <View style={styles.hud}>
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>Best</Text>
          <Text style={styles.statValue}>{bestMs !== null ? `${bestMs}ms` : '—'}</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>Average</Text>
          <Text style={styles.statValue}>{averageMs !== null ? `${averageMs}ms` : '—'}</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>Runs</Text>
          <Text style={styles.statValue}>{history.length}</Text>
        </View>
      </View>

      {/* Main Interactive Signal Surface */}
      <Pressable
        onPress={handlePadPress}
        style={({ pressed }) => [
          styles.pad,
          { backgroundColor: padBg, borderColor: padBorder },
          pressed && styles.padPressed,
        ]}
        accessibilityRole="button"
        accessibilityLabel="Reaction test tap area"
      >
        <View style={styles.iconCircle}>
          <Icon
            name={
              phase === 'go'
                ? 'zap'
                : phase === 'waiting'
                  ? 'target'
                  : phase === 'too_early'
                    ? 'restart'
                    : 'play'
            }
            size={32}
            color={colors.white}
            filled={phase === 'ready'}
          />
        </View>

        {phase === 'ready' ? (
          <>
            <Text style={styles.padTitle}>Ready to test your reflexes?</Text>
            <Text style={styles.padSub}>Tap anywhere here to begin. Wait for green, then tap immediately.</Text>
          </>
        ) : null}

        {phase === 'waiting' ? (
          <>
            <Text style={styles.padTitle}>Hold steady...</Text>
            <Text style={styles.padSub}>Wait for the green go signal before tapping.</Text>
          </>
        ) : null}

        {phase === 'go' ? (
          <>
            <Text style={styles.padBigGo}>Tap now</Text>
            <Text style={styles.padSub}>Green signal is live</Text>
          </>
        ) : null}

        {phase === 'too_early' ? (
          <>
            <Text style={styles.padTitle}>Too early</Text>
            <Text style={styles.padSub}>Tap to try that round again.</Text>
          </>
        ) : null}

        {phase === 'result' && lastMs !== null ? (
          <>
            <Text style={styles.padResultMs}>{lastMs} ms</Text>
            <Text style={styles.padRating}>
              {ratingForMs(lastMs)}
              {bestMs === lastMs ? ' · Personal best' : ''}
            </Text>
            <Text style={styles.padSub}>Tap anywhere to run again.</Text>
          </>
        ) : null}
      </Pressable>

      {/* Recent Runs */}
      {history.length > 0 ? (
        <View style={styles.historyBlock}>
          <Text style={styles.historyHeading}>Recent attempts</Text>
          <View style={styles.historyRow}>
            {history.map((ms, idx) => (
              <View key={`${ms}_${idx}`} style={styles.historyCell}>
                <Text style={styles.historyLabel}>#{history.length - idx}</Text>
                <Text style={[styles.historyVal, ms === bestMs && { color: colors.success }]}>
                  {ms}ms
                </Text>
              </View>
            ))}
          </View>
        </View>
      ) : null}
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
    fontSize: 19,
    fontWeight: '700',
  },
  pad: {
    width: '100%',
    minHeight: 280,
    borderRadius: radii.xl,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 28,
    gap: 12,
  },
  padPressed: {
    transform: [{ scale: 0.985 }],
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  padTitle: {
    color: colors.white,
    fontFamily: fonts.display,
    fontSize: 22,
    fontWeight: '700',
    textAlign: 'center',
  },
  padBigGo: {
    color: colors.white,
    fontFamily: fonts.display,
    fontSize: 34,
    fontWeight: '800',
    textAlign: 'center',
    letterSpacing: -0.6,
  },
  padResultMs: {
    color: colors.white,
    fontFamily: fonts.mono,
    fontSize: 42,
    fontWeight: '700',
    textAlign: 'center',
  },
  padRating: {
    color: colors.success,
    fontFamily: fonts.display,
    fontSize: 15,
    fontWeight: '700',
    textAlign: 'center',
  },
  padSub: {
    color: 'rgba(245,246,248,0.82)',
    fontFamily: fonts.body,
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    maxWidth: 280,
  },
  historyBlock: {
    gap: 8,
  },
  historyHeading: {
    color: colors.textSecondary,
    fontFamily: fonts.display,
    fontSize: 13,
    fontWeight: '600',
  },
  historyRow: {
    flexDirection: 'row',
    gap: 8,
  },
  historyCell: {
    flex: 1,
    backgroundColor: colors.surfaceRaised,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: radii.sm,
    paddingVertical: 10,
    alignItems: 'center',
    gap: 2,
  },
  historyLabel: {
    color: colors.textMuted,
    fontFamily: fonts.mono,
    fontSize: 10,
  },
  historyVal: {
    color: colors.textPrimary,
    fontFamily: fonts.mono,
    fontSize: 13,
    fontWeight: '700',
  },
});
