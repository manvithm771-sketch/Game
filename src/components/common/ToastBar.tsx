import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { useGameX } from '@/src/context/GameXContext';
import { colors, fonts, layout, radii } from '@/src/theme/tokens';

export function ToastBar() {
  const { toastMessage } = useGameX();
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(10)).current;

  useEffect(() => {
    if (toastMessage) {
      Animated.parallel([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 180,
          useNativeDriver: false,
        }),
        Animated.timing(translateY, {
          toValue: 0,
          duration: 180,
          useNativeDriver: false,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(opacity, {
          toValue: 0,
          duration: 140,
          useNativeDriver: false,
        }),
        Animated.timing(translateY, {
          toValue: 10,
          duration: 140,
          useNativeDriver: false,
        }),
      ]).start();
    }
  }, [toastMessage, opacity, translateY]);

  if (!toastMessage) return null;

  return (
    <View style={styles.anchor} pointerEvents="none">
      <Animated.View
        style={[
          styles.toast,
          {
            opacity,
            transform: [{ translateY }],
          },
        ]}
      >
        <Text style={styles.text} numberOfLines={2}>
          {toastMessage}
        </Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  anchor: {
    position: 'absolute',
    bottom: layout.tabBarHeight + 16,
    left: 16,
    right: 16,
    alignItems: 'center',
    zIndex: 90,
  },
  toast: {
    backgroundColor: '#232732',
    borderWidth: 1,
    borderColor: colors.borderDefault,
    borderRadius: radii.md,
    paddingHorizontal: 16,
    paddingVertical: 10,
    maxWidth: 380,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 6,
  },
  text: {
    color: colors.textPrimary,
    fontFamily: fonts.body,
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
  },
});
