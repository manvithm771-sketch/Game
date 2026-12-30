import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Icon, type IconName } from '@/src/components/common/Icon';
import { useGameX } from '@/src/context/GameXContext';
import { colors, fonts, layout } from '@/src/theme/tokens';
import type { TabRoute } from '@/src/types/models';

const TABS: { key: TabRoute; label: string; icon: IconName }[] = [
  { key: 'Home', label: 'Home', icon: 'home' },
  { key: 'Reels', label: 'Games', icon: 'play' },
  { key: 'Search', label: 'Search', icon: 'search' },
  { key: 'Messages', label: 'Messages', icon: 'message' },
  { key: 'Profile', label: 'Profile', icon: 'user' },
];

export function BottomTabBar() {
  const { activeTab, setActiveTab, unreadMessagesCount } = useGameX();

  return (
    <View style={styles.wrapper} accessibilityRole="tablist">
      <View style={styles.inner}>
        {TABS.map((tab) => {
          const isActive = activeTab === tab.key;
          const iconColor = isActive ? colors.accent : colors.textMuted;
          return (
            <Pressable
              key={tab.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: isActive }}
              accessibilityLabel={tab.label}
              onPress={() => setActiveTab(tab.key)}
              style={({ pressed }) => [
                styles.tabButton,
                pressed && styles.tabPressed,
              ]}
            >
              <View style={styles.iconWrap}>
                <Icon
                  name={tab.icon}
                  size={21}
                  color={iconColor}
                  strokeWidth={isActive ? 2.25 : 1.85}
                  filled={isActive && (tab.key === 'Home' || tab.key === 'Reels')}
                />
                {tab.key === 'Messages' && unreadMessagesCount > 0 ? (
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>
                      {unreadMessagesCount > 9 ? '9+' : unreadMessagesCount}
                    </Text>
                  </View>
                ) : null}
              </View>
              <Text
                style={[
                  styles.label,
                  {
                    color: isActive ? colors.textPrimary : colors.textMuted,
                    fontWeight: isActive ? '600' : '500',
                  },
                ]}
                numberOfLines={1}
              >
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    height: layout.tabBarHeight,
    backgroundColor: '#000000',
    borderTopWidth: 1,
    borderTopColor: colors.borderSubtle,
    paddingBottom: Platform.OS === 'ios' ? 4 : 0,
    zIndex: 40,
  },
  inner: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
    paddingHorizontal: 8,
  },
  tabButton: {
    flex: 1,
    minHeight: layout.touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    borderRadius: 10,
  },
  tabPressed: {
    opacity: 0.72,
    transform: [{ scale: 0.96 }],
  },
  iconWrap: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    height: 24,
    width: 28,
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -6,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
    borderWidth: 1.5,
    borderColor: '#000000',
  },
  badgeText: {
    color: colors.white,
    fontFamily: fonts.mono,
    fontSize: 9,
    fontWeight: '700',
  },
  label: {
    fontFamily: fonts.body,
    fontSize: 11,
    letterSpacing: -0.1,
  },
});
