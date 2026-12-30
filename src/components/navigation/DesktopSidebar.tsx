import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Avatar } from '@/src/components/common/Avatar';
import { Icon } from '@/src/components/common/Icon';
import { PLAYABLE_DEMOS_META, formatCompactCount } from '@/src/constants/demoData';
import { useGameX } from '@/src/context/GameXContext';
import { colors, fonts, layout, radii } from '@/src/theme/tokens';
import type { PlayableGameId } from '@/src/types/models';

const QUICK_PLAY_ORDER: PlayableGameId[] = [
  'memory-match',
  'reaction-challenge',
  'number-puzzle',
];

export function DesktopSidebar() {
  const {
    creators,
    followedCreatorIds,
    toggleFollow,
    openCreatorProfile,
    setCreateOpen,
    launchPlayableDemo,
  } = useGameX();

  const suggestedCreators = creators.filter((c) => !c.isCurrentUser).slice(0, 4);

  return (
    <View style={styles.rail}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <Pressable
          onPress={() => setCreateOpen(true)}
          style={({ pressed }) => [styles.publishButton, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel="Publish Game"
        >
          <Icon name="plus" size={18} color={colors.white} strokeWidth={2.4} />
          <Text style={styles.publishButtonText}>Publish Game</Text>
        </Pressable>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Play</Text>
          <View style={styles.quickList}>
            {QUICK_PLAY_ORDER.map((id) => {
              const meta = PLAYABLE_DEMOS_META[id];
              return (
                <Pressable
                  key={id}
                  onPress={() => launchPlayableDemo(id, meta.title)}
                  style={({ pressed }) => [styles.quickRow, pressed && styles.rowPressed]}
                >
                  <View style={[styles.quickIcon, { backgroundColor: `${meta.accentColor}1E` }]}>
                    <Icon name="play" size={14} color={meta.accentColor} filled />
                  </View>
                  <View style={styles.quickText}>
                    <Text style={styles.quickTitle} numberOfLines={1}>
                      {meta.title}
                    </Text>
                    <Text style={styles.quickSub} numberOfLines={1}>
                      {meta.shortTag}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Creators to Follow</Text>
          <View style={styles.creatorList}>
            {suggestedCreators.map((creator) => {
              const isFollowing = followedCreatorIds.has(creator.id);
              return (
                <View key={creator.id} style={styles.creatorRow}>
                  <Pressable
                    onPress={() => openCreatorProfile(creator.id)}
                    style={styles.creatorInfo}
                  >
                    <Avatar
                      initials={creator.initials}
                      backgroundColor={creator.avatarBg}
                      size={36}
                      ring="none"
                    />
                    <View style={styles.creatorMeta}>
                      <Text style={styles.creatorName} numberOfLines={1}>
                        {creator.displayName}
                      </Text>
                      <Text style={styles.creatorSub} numberOfLines={1}>
                        {formatCompactCount(creator.followersCount)} followers
                      </Text>
                    </View>
                  </Pressable>
                  <Pressable
                    onPress={() => toggleFollow(creator.id)}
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
                </View>
              );
            })}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  rail: {
    width: layout.sidebarWidth,
    backgroundColor: colors.surface,
    borderRightWidth: 1,
    borderRightColor: colors.borderSubtle,
  },
  scrollContent: {
    padding: 18,
    gap: 22,
  },
  publishButton: {
    height: 44,
    borderRadius: radii.md,
    backgroundColor: colors.accent,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  publishButtonText: {
    color: colors.white,
    fontFamily: fonts.display,
    fontSize: 14,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
  rowPressed: {
    backgroundColor: colors.surfaceHover,
  },
  section: {
    gap: 12,
  },
  sectionTitle: {
    color: colors.textSecondary,
    fontFamily: fonts.display,
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: 0.1,
  },
  quickList: {
    gap: 6,
  },
  quickRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderRadius: radii.sm,
  },
  quickIcon: {
    width: 30,
    height: 30,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickText: {
    flex: 1,
    gap: 1,
  },
  quickTitle: {
    color: colors.textPrimary,
    fontFamily: fonts.body,
    fontSize: 13,
    fontWeight: '600',
  },
  quickSub: {
    color: colors.textMuted,
    fontFamily: fonts.body,
    fontSize: 11,
  },
  divider: {
    height: 1,
    backgroundColor: colors.borderSubtle,
  },
  creatorList: {
    gap: 12,
  },
  creatorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  creatorInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
    minWidth: 0,
  },
  creatorMeta: {
    flex: 1,
    minWidth: 0,
  },
  creatorName: {
    color: colors.textPrimary,
    fontFamily: fonts.body,
    fontSize: 13,
    fontWeight: '600',
  },
  creatorSub: {
    color: colors.textMuted,
    fontFamily: fonts.body,
    fontSize: 11,
  },
  followBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radii.xs,
    backgroundColor: colors.surfaceHover,
  },
  followingBtn: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: colors.borderDefault,
  },
  followBtnText: {
    color: colors.textPrimary,
    fontFamily: fonts.body,
    fontSize: 11,
    fontWeight: '600',
  },
  followingBtnText: {
    color: colors.textSecondary,
  },
});
