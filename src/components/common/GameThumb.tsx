import React, { useState } from 'react';
import { Image, StyleSheet, Text, View, type ImageStyle, type StyleProp } from 'react-native';
import { Icon } from './Icon';
import { colors, fonts } from '@/src/theme/tokens';

interface GameThumbProps {
  uri: string;
  title: string;
  fallbackColor?: string;
  style?: StyleProp<ImageStyle>;
  resizeMode?: 'cover' | 'contain';
}

export const GameThumb = React.memo(function GameThumb({
  uri,
  title,
  fallbackColor = colors.surfaceRaised,
  style,
  resizeMode = 'cover',
}: GameThumbProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !uri) {
    return (
      <View style={[styles.fallback, { backgroundColor: fallbackColor }, style]}>
        <Icon name="gamepad" size={28} color={colors.textMuted} />
        <Text style={styles.fallbackTitle} numberOfLines={2}>
          {title}
        </Text>
      </View>
    );
  }

  return (
    <Image
      source={{ uri }}
      accessibilityLabel={title}
      resizeMode={resizeMode}
      onError={() => setFailed(true)}
      style={[styles.image, { backgroundColor: fallbackColor }, style]}
    />
  );
});

const styles = StyleSheet.create({
  image: {
    width: '100%',
    height: '100%',
  },
  fallback: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    gap: 8,
  },
  fallbackTitle: {
    color: colors.textSecondary,
    fontFamily: fonts.display,
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
  },
});
