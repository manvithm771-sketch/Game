import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '@/src/theme/tokens';

interface AvatarProps {
  initials: string;
  backgroundColor: string;
  accentColor?: string;
  size?: number;
  ring?: 'none' | 'active' | 'seen' | 'accent';
  showOnline?: boolean;
}

export const Avatar = React.memo(function Avatar({
  initials,
  backgroundColor,
  accentColor = colors.accent,
  size = 42,
  ring = 'none',
  showOnline = false,
}: AvatarProps) {
  const ringPadding = ring === 'none' ? 0 : 2.5;
  const outerSize = size + ringPadding * 2 + (ring === 'none' ? 0 : 4);
  const ringColor =
    ring === 'active'
      ? colors.storyActive
      : ring === 'accent'
        ? accentColor
        : ring === 'seen'
          ? colors.storySeen
          : 'transparent';

  const fontSize = Math.max(11, Math.round(size * 0.35));
  const dotSize = Math.max(10, Math.round(size * 0.25));

  return (
    <View
      style={[
        styles.outer,
        {
          width: outerSize,
          height: outerSize,
          borderRadius: outerSize / 2,
          borderWidth: ring === 'none' ? 0 : 2,
          borderColor: ringColor,
          padding: ringPadding,
        },
      ]}
    >
      <View
        style={[
          styles.inner,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor,
            borderColor: 'rgba(255,255,255,0.1)',
          },
        ]}
      >
        <Text
          style={[
            styles.initials,
            {
              fontSize,
              color: colors.textPrimary,
            },
          ]}
          numberOfLines={1}
        >
          {initials}
        </Text>
      </View>

      {showOnline ? (
        <View
          style={[
            styles.onlineDot,
            {
              width: dotSize,
              height: dotSize,
              borderRadius: dotSize / 2,
              right: ring === 'none' ? 0 : 2,
              bottom: ring === 'none' ? 0 : 2,
            },
          ]}
        />
      ) : null}
    </View>
  );
});

const styles = StyleSheet.create({
  outer: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  inner: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  initials: {
    fontFamily: fonts.display,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
  onlineDot: {
    position: 'absolute',
    backgroundColor: '#22C55E',
    borderWidth: 2.5,
    borderColor: '#000000',
  },
});
