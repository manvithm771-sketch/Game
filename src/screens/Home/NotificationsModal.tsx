import React from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Avatar } from '@/src/components/common/Avatar';
import { Icon } from '@/src/components/common/Icon';
import { useGameX } from '@/src/context/GameXContext';
import { colors, fonts, radii } from '@/src/theme/tokens';

export function NotificationsModal() {
  const {
    isNotificationsOpen,
    setNotificationsOpen,
    notifications,
    markAllNotificationsRead,
    openGameDetails,
  } = useGameX();

  if (!isNotificationsOpen) return null;

  return (
    <Modal
      visible
      animationType="slide"
      transparent
      onRequestClose={() => setNotificationsOpen(false)}
    >
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <Text style={styles.title}>Notifications</Text>
            <View style={styles.headerRight}>
              <Pressable onPress={markAllNotificationsRead} style={styles.markReadBtn}>
                <Text style={styles.markReadText}>Mark read</Text>
              </Pressable>
              <Pressable
                onPress={() => setNotificationsOpen(false)}
                style={styles.closeBtn}
                accessibilityLabel="Close notifications"
              >
                <Icon name="x" size={19} color={colors.textPrimary} />
              </Pressable>
            </View>
          </View>

          <ScrollView contentContainerStyle={styles.list}>
            {notifications.map((item) => (
              <Pressable
                key={item.id}
                onPress={() => {
                  setNotificationsOpen(false);
                  if (item.targetGameId) {
                    openGameDetails(item.targetGameId);
                  }
                }}
                style={({ pressed }) => [
                  styles.row,
                  !item.isRead && styles.rowUnread,
                  pressed && styles.pressed,
                ]}
              >
                <Avatar
                  initials={item.actorInitials}
                  backgroundColor={item.actorBg}
                  size={40}
                />
                <View style={styles.rowBody}>
                  <Text style={styles.rowText}>
                    <Text style={styles.actor}>@{item.actorUsername} </Text>
                    {item.message}
                  </Text>
                  <Text style={styles.time}>{item.timestamp}</Text>
                </View>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  sheet: {
    width: '100%',
    maxWidth: 480,
    maxHeight: '72%',
    backgroundColor: colors.surface,
    borderTopLeftRadius: radii.xl,
    borderTopRightRadius: radii.xl,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSubtle,
  },
  title: {
    color: colors.textPrimary,
    fontFamily: fonts.display,
    fontSize: 17,
    fontWeight: '700',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  markReadBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  markReadText: {
    color: colors.accent,
    fontFamily: fonts.body,
    fontSize: 13,
    fontWeight: '600',
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.surfaceRaised,
    alignItems: 'center',
    justifyContent: 'center',
  },
  list: {
    paddingBottom: 24,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 18,
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSubtle,
  },
  rowUnread: {
    backgroundColor: 'rgba(255, 90, 54, 0.06)',
  },
  pressed: {
    backgroundColor: colors.surfaceHover,
  },
  rowBody: {
    flex: 1,
    gap: 3,
  },
  rowText: {
    color: colors.textSecondary,
    fontFamily: fonts.body,
    fontSize: 13,
    lineHeight: 19,
  },
  actor: {
    color: colors.textPrimary,
    fontWeight: '700',
  },
  time: {
    color: colors.textMuted,
    fontFamily: fonts.body,
    fontSize: 11,
  },
});
