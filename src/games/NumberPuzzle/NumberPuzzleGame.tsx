import React, { useCallback, useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Icon } from '@/src/components/common/Icon';
import { soundFx } from '@/src/services/sound/soundEffects';
import { localStore } from '@/src/services/storage/localStore';
import { colors, fonts, radii } from '@/src/theme/tokens';

const SOLVED = [1, 2, 3, 4, 5, 6, 7, 8, 0];

function isSolved(board: number[]): boolean {
  return board.every((v, i) => v === SOLVED[i]);
}

function getAdjacentIndices(emptyIdx: number): number[] {
  const row = Math.floor(emptyIdx / 3);
  const col = emptyIdx % 3;
  const neighbors: number[] = [];
  if (row > 0) neighbors.push(emptyIdx - 3);
  if (row < 2) neighbors.push(emptyIdx + 3);
  if (col > 0) neighbors.push(emptyIdx - 1);
  if (col < 2) neighbors.push(emptyIdx + 1);
  return neighbors;
}

/**
 * Generates a guaranteed solvable 3x3 sliding board by applying random valid moves
 * starting from the solved state. Avoids unsolvable odd-inversion permutations.
 */
function createSolvableBoard(): number[] {
  const board = [...SOLVED];
  let emptyIdx = 8;
  let previousIdx = -1;
  for (let step = 0; step < 36; step++) {
    const candidates = getAdjacentIndices(emptyIdx).filter((idx) => idx !== previousIdx);
    const pick = candidates[Math.floor(Math.random() * candidates.length)];
    [board[emptyIdx], board[pick]] = [board[pick], board[emptyIdx]];
    previousIdx = emptyIdx;
    emptyIdx = pick;
  }
  if (isSolved(board)) {
    [board[7], board[8]] = [board[8], board[7]];
  }
  return board;
}

export function NumberPuzzleGame() {
  const [board, setBoard] = useState<number[]>(() => createSolvableBoard());
  const [moves, setMoves] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [hasStarted, setHasStarted] = useState(false);
  const [bestMoves, setBestMoves] = useState<number | null>(() =>
    localStore.get<number | null>('best_puzzle_moves', null),
  );

  const solved = isSolved(board);

  useEffect(() => {
    if (!hasStarted || solved) return;
    const interval = setInterval(() => {
      setSeconds((s) => s + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [hasStarted, solved]);

  useEffect(() => {
    if (solved && moves > 0) {
      soundFx.win();
      if (bestMoves === null || moves < bestMoves) {
        setBestMoves(moves);
        localStore.set('best_puzzle_moves', moves);
      }
    }
  }, [solved, moves, bestMoves]);

  const restart = useCallback(() => {
    soundFx.tap();
    setBoard(createSolvableBoard());
    setMoves(0);
    setSeconds(0);
    setHasStarted(false);
  }, []);

  const emptyIndex = board.indexOf(0);
  const movableSet = new Set(getAdjacentIndices(emptyIndex));

  const handleTilePress = (index: number) => {
    if (solved || !movableSet.has(index)) return;
    soundFx.flip();
    const next = [...board];
    [next[emptyIndex], next[index]] = [next[index], next[emptyIndex]];
    setBoard(next);
    setMoves((m) => m + 1);
    if (!hasStarted) setHasStarted(true);
  };

  const formatTime = (totalSec: number) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <View style={styles.container}>
      {/* Stats Strip */}
      <View style={styles.hud}>
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>Moves</Text>
          <Text style={styles.statValue}>{moves}</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>Time</Text>
          <Text style={styles.statValue}>{formatTime(seconds)}</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>Best</Text>
          <Text style={styles.statValue}>{bestMoves ?? '—'}</Text>
        </View>
      </View>

      {/* 3x3 Sliding Board */}
      <View style={styles.board}>
        {board.map((num, idx) => {
          const isEmpty = num === 0;
          const isMovable = movableSet.has(idx) && !solved;
          const inCorrectSlot = num === idx + 1;
          return (
            <Pressable
              key={isEmpty ? 'empty' : `tile_${num}`}
              onPress={() => handleTilePress(idx)}
              disabled={isEmpty || !isMovable}
              style={({ pressed }) => [
                styles.tile,
                isEmpty && styles.tileEmpty,
                !isEmpty && inCorrectSlot && styles.tileCorrect,
                !isEmpty && isMovable && styles.tileMovable,
                pressed && isMovable && styles.tilePressed,
              ]}
              accessibilityLabel={isEmpty ? 'Empty slot' : `Tile ${num}`}
            >
              {!isEmpty ? (
                <Text
                  style={[
                    styles.tileNumber,
                    inCorrectSlot && { color: colors.success },
                  ]}
                >
                  {num}
                </Text>
              ) : null}
            </Pressable>
          );
        })}
      </View>

      {solved ? (
        <View style={styles.victoryCard}>
          <Text style={styles.victoryTitle}>Puzzle solved</Text>
          <Text style={styles.victorySub}>
            Finished in {moves} moves · {formatTime(seconds)}
            {bestMoves === moves ? ' · New best' : ''}
          </Text>
          <Pressable onPress={restart} style={styles.primaryBtn}>
            <Icon name="restart" size={16} color={colors.white} />
            <Text style={styles.primaryBtnText}>Shuffle & Replay</Text>
          </Pressable>
        </View>
      ) : (
        <View style={styles.footer}>
          <Text style={styles.hint}>
            Tap any highlighted tile next to the open slot to order 1 through 8.
          </Text>
          <Pressable onPress={restart} style={styles.restartBtn}>
            <Icon name="restart" size={15} color={colors.textPrimary} />
            <Text style={styles.restartText}>Shuffle Board</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    maxWidth: 380,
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
    backgroundColor: '#12141A',
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: radii.lg,
    padding: 12,
  },
  tile: {
    width: '31%',
    aspectRatio: 1,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceRaised,
    borderWidth: 1.5,
    borderColor: colors.borderDefault,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileEmpty: {
    backgroundColor: 'transparent',
    borderStyle: 'dashed',
    borderColor: 'rgba(255,255,255,0.08)',
  },
  tileMovable: {
    borderColor: 'rgba(255, 90, 54, 0.45)',
    backgroundColor: '#222630',
  },
  tileCorrect: {
    backgroundColor: 'rgba(34, 197, 139, 0.1)',
    borderColor: 'rgba(34, 197, 139, 0.45)',
  },
  tilePressed: {
    transform: [{ scale: 0.94 }],
  },
  tileNumber: {
    color: colors.textPrimary,
    fontFamily: fonts.mono,
    fontSize: 30,
    fontWeight: '700',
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
