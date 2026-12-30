import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import { Avatar } from '@/src/components/common/Avatar';
import { Icon } from '@/src/components/common/Icon';
import { CURRENT_USER_ID } from '@/src/constants/demoData';
import { useGameX } from '@/src/context/GameXContext';
import { colors, fonts, layout, radii } from '@/src/theme/tokens';
import type { Conversation } from '@/src/types/models';

type InboxFolder = 'primary' | 'requests' | 'general';
type InboxFilter = 'all' | 'unread' | 'online';

const SHORT_TIME_LABELS: Record<string, string> = {
  '10:28 AM': '13h',
  '10:15 AM': '13h',
  '10:12 AM': '13h',
  '9:04 AM': '22h',
  Yesterday: '1d',
  Mon: '2d',
  Sun: '4d',
  Sat: '5d',
};

function toShortTime(raw?: string): string {
  if (!raw) return '';
  return SHORT_TIME_LABELS[raw] || raw;
}

function VerifiedBadge({ size = 15 }: { size?: number }) {
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: '#258CF4',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Icon name="check" size={Math.round(size * 0.68)} color="#FFFFFF" strokeWidth={3.2} />
    </View>
  );
}

export function MessagesScreen() {
  const {
    currentUser,
    creators,
    stories,
    conversations,
    activeConversationId,
    openConversation,
    openChatWithCreator,
    closeConversation,
    getCreatorById,
    sendMessage,
    openCreatorProfile,
    setActiveTab,
  } = useGameX();

  const { width } = useWindowDimensions();
  const isSplitView = width >= 860;

  const [folder, setFolder] = useState<InboxFolder>('primary');
  const [filterMode, setFilterMode] = useState<InboxFilter>('all');
  const [isFilterMenuOpen, setFilterMenuOpen] = useState(false);
  const [isComposeOpen, setComposeOpen] = useState(false);
  const [isManageOpen, setManageOpen] = useState(false);
  const [draftText, setDraftText] = useState('');
  const chatListRef = useRef<React.ComponentRef<typeof ScrollView>>(null);

  const storyStatusByCreator = useMemo(() => {
    const map = new Map<string, boolean>();
    stories.forEach((story) => {
      map.set(story.creatorId, !story.isViewed);
    });
    return map;
  }, [stories]);

  const filteredConversations = useMemo(() => {
    return conversations.filter((conv, index) => {
      const participant = getCreatorById(conv.participantId);
      if (!participant) return false;

      // Organize sample threads across Primary, Requests, and General folders
      if (folder === 'requests') {
        if (conv.unreadCount === 0 && index !== 4) return false;
      } else if (folder === 'general') {
        if (index < 3) return false;
      }

      if (filterMode === 'unread' && conv.unreadCount === 0) return false;
      if (filterMode === 'online' && !participant.isOnline) return false;

      return true;
    });
  }, [conversations, folder, filterMode, getCreatorById]);

  const selectedConversation: Conversation | undefined =
    conversations.find((c) => c.id === activeConversationId) ||
    (isSplitView ? filteredConversations[0] || conversations[0] : undefined);

  const selectedParticipant = selectedConversation
    ? getCreatorById(selectedConversation.participantId)
    : undefined;

  useEffect(() => {
    const timer = setTimeout(() => {
      chatListRef.current?.scrollToEnd({ animated: true });
    }, 60);
    return () => clearTimeout(timer);
  }, [selectedConversation?.id, selectedConversation?.messages.length]);

  const handleSend = () => {
    if (!selectedConversation || !draftText.trim()) return;
    sendMessage(selectedConversation.id, draftText);
    setDraftText('');
  };

  const filterLabel =
    filterMode === 'all' ? 'Filters' : filterMode === 'unread' ? 'Unread' : 'Online';

  const renderConversationList = () => (
    <View style={[styles.listPane, isSplitView && styles.listPaneSplit]}>
      {/* Reference-matched Centered Header */}
      <View style={styles.header}>
        <Pressable
          onPress={() => setManageOpen(true)}
          style={({ pressed }) => [styles.headerIconBtn, pressed && styles.pressed]}
          accessibilityLabel="Message options"
        >
          <Icon name="list" size={24} color={colors.white} strokeWidth={2} />
        </Pressable>

        <Pressable
          onPress={() => setActiveTab('Profile')}
          style={({ pressed }) => [styles.usernameBtn, pressed && styles.pressed]}
          accessibilityLabel="Open your profile"
        >
          <Text style={styles.usernameTitle} numberOfLines={1}>
            {currentUser.username}
          </Text>
          <Icon name="chevronDown" size={18} color={colors.white} strokeWidth={2.2} />
        </Pressable>

        <Pressable
          onPress={() => setComposeOpen(true)}
          style={({ pressed }) => [styles.headerIconBtn, pressed && styles.pressed]}
          accessibilityLabel="New message"
        >
          <Icon name="squarePen" size={22} color={colors.white} strokeWidth={2} />
        </Pressable>
      </View>

      {/* Filter & Folder Pill Row */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.pillsScroller}
        contentContainerStyle={styles.pillsRow}
      >
        <Pressable
          onPress={() => setFilterMenuOpen(true)}
          style={({ pressed }) => [
            styles.pill,
            filterMode !== 'all' ? styles.pillActive : styles.pillOutline,
            pressed && styles.pressed,
          ]}
          accessibilityLabel="Filter messages"
        >
          <Icon name="sliders" size={14} color={colors.white} strokeWidth={2.1} />
          <Text style={styles.pillText}>{filterLabel}</Text>
          <Icon name="chevronDown" size={14} color={colors.white} strokeWidth={2.1} />
        </Pressable>

        <Pressable
          onPress={() => setFolder('primary')}
          style={({ pressed }) => [
            styles.pill,
            folder === 'primary' ? styles.pillActive : styles.pillOutline,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.pillText}>Primary</Text>
        </Pressable>

        <Pressable
          onPress={() => setFolder('requests')}
          style={({ pressed }) => [
            styles.pill,
            folder === 'requests' ? styles.pillActive : styles.pillOutline,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.pillText}>Requests</Text>
        </Pressable>

        <Pressable
          onPress={() => setFolder('general')}
          style={({ pressed }) => [
            styles.pill,
            folder === 'general' ? styles.pillActive : styles.pillOutline,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.pillText}>General</Text>
        </Pressable>
      </ScrollView>

      {/* Borderless Message Rows */}
      <FlatList
        data={filteredConversations}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyListBox}>
            <Text style={styles.emptyListTitle}>No conversations here</Text>
            <Text style={styles.emptyListSub}>
              Try switching folders or resetting the message filter.
            </Text>
            <Pressable
              onPress={() => {
                setFolder('primary');
                setFilterMode('all');
              }}
              style={styles.resetFilterBtn}
            >
              <Text style={styles.resetFilterText}>Show all messages</Text>
            </Pressable>
          </View>
        }
        renderItem={({ item }) => {
          const participant = getCreatorById(item.participantId);
          if (!participant) return null;
          const lastMsg = item.messages[item.messages.length - 1];
          const isSelected = Boolean(isSplitView && selectedConversation?.id === item.id);
          const hasUnviewedStory = storyStatusByCreator.get(participant.id) === true;
          const isUnread = item.unreadCount > 0;
          const previewText = lastMsg
            ? lastMsg.senderId === CURRENT_USER_ID
              ? `Active ${participant.isOnline ? 'now' : 'yesterday'}`
              : lastMsg.text
            : `Say hello to ${participant.displayName}`;
          const timeLabel = toShortTime(lastMsg?.timestamp);

          return (
            <Pressable
              onPress={() => openConversation(item.id)}
              style={({ pressed }) => [
                styles.convRow,
                isSelected && styles.convRowSelected,
                pressed && styles.rowPressed,
              ]}
            >
              <View style={styles.avatarSlot}>
                <Avatar
                  initials={participant.initials}
                  backgroundColor={participant.avatarBg}
                  accentColor={participant.avatarAccent}
                  size={54}
                  ring={hasUnviewedStory ? 'active' : 'none'}
                  showOnline={Boolean(participant.isOnline)}
                />
              </View>

              <View style={styles.convBody}>
                <View style={styles.nameRow}>
                  <Text style={styles.convName} numberOfLines={1}>
                    {participant.displayName}
                  </Text>
                  {participant.isVerified ? <VerifiedBadge size={15} /> : null}
                </View>

                <View style={styles.previewRow}>
                  <Text
                    style={[
                      styles.convPreview,
                      isUnread && styles.convPreviewUnread,
                    ]}
                    numberOfLines={1}
                  >
                    {previewText}
                  </Text>
                  {timeLabel ? (
                    <Text style={styles.convTime}>{timeLabel}</Text>
                  ) : null}
                </View>
              </View>
            </Pressable>
          );
        }}
      />
    </View>
  );

  const renderChatPane = () => {
    if (!selectedConversation || !selectedParticipant) {
      return (
        <View style={styles.emptyChatPane}>
          <Icon name="message" size={32} color={colors.textMuted} />
          <Text style={styles.emptyChatTitle}>Select a conversation</Text>
          <Text style={styles.emptyChatSub}>
            Messages stay locally on this device in prototype mode.
          </Text>
        </View>
      );
    }

    return (
      <KeyboardAvoidingView
        style={styles.chatPane}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* Chat Header */}
        <View style={styles.chatHeader}>
          {!isSplitView || activeConversationId ? (
            <Pressable
              onPress={closeConversation}
              style={styles.backBtn}
              accessibilityLabel="Back to conversations"
            >
              <Icon name="arrowLeft" size={22} color={colors.white} />
            </Pressable>
          ) : null}
          <Pressable
            onPress={() => openCreatorProfile(selectedParticipant.id)}
            style={styles.chatUserPress}
          >
            <Avatar
              initials={selectedParticipant.initials}
              backgroundColor={selectedParticipant.avatarBg}
              size={38}
              showOnline={Boolean(selectedParticipant.isOnline)}
            />
            <View style={styles.chatUserMeta}>
              <View style={styles.chatNameLine}>
                <Text style={styles.chatUserName} numberOfLines={1}>
                  {selectedParticipant.displayName}
                </Text>
                {selectedParticipant.isVerified ? <VerifiedBadge size={14} /> : null}
              </View>
              <Text style={styles.chatUserSub} numberOfLines={1}>
                {selectedParticipant.isOnline ? 'Active now' : 'Active recently'}
              </Text>
            </View>
          </Pressable>
        </View>

        {/* Message History */}
        <ScrollView
          ref={chatListRef}
          style={styles.messagesScroll}
          contentContainerStyle={styles.messagesContent}
          showsVerticalScrollIndicator={false}
        >
          {selectedConversation.messages.length === 0 ? (
            <Text style={styles.emptyThreadHint}>
              Say hello to @{selectedParticipant.username} to kick off this thread.
            </Text>
          ) : (
            selectedConversation.messages.map((msg) => {
              const isMine = msg.senderId === CURRENT_USER_ID;
              return (
                <View
                  key={msg.id}
                  style={[styles.bubbleRow, isMine ? styles.bubbleRowMine : styles.bubbleRowTheirs]}
                >
                  <View
                    style={[
                      styles.bubble,
                      isMine ? styles.bubbleMine : styles.bubbleTheirs,
                    ]}
                  >
                    <Text style={[styles.bubbleText, isMine && styles.bubbleTextMine]}>
                      {msg.text}
                    </Text>
                  </View>
                  <Text style={styles.bubbleTime}>{msg.timestamp}</Text>
                </View>
              );
            })
          )}
        </ScrollView>

        {/* Composer */}
        <View style={styles.composerBar}>
          <TextInput
            value={draftText}
            onChangeText={setDraftText}
            placeholder="Message..."
            placeholderTextColor={colors.textMuted}
            style={styles.composerInput}
            onSubmitEditing={handleSend}
            returnKeyType="send"
          />
          <Pressable
            onPress={handleSend}
            disabled={!draftText.trim()}
            style={({ pressed }) => [
              styles.sendBtn,
              !draftText.trim() && styles.sendBtnDisabled,
              pressed && styles.pressed,
            ]}
            accessibilityLabel="Send message"
          >
            <Icon name="send" size={18} color={colors.white} />
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    );
  };

  return (
    <View style={styles.rootWrap}>
      {isSplitView ? (
        <View style={styles.splitContainer}>
          {renderConversationList()}
          {renderChatPane()}
        </View>
      ) : activeConversationId ? (
        renderChatPane()
      ) : (
        renderConversationList()
      )}

      {/* Filter Sheet */}
      <Modal
        visible={isFilterMenuOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setFilterMenuOpen(false)}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setFilterMenuOpen(false)}
        >
          <View style={styles.sheetCard}>
            <Text style={styles.sheetTitle}>Filter messages</Text>
            {(
              [
                { key: 'all', label: 'All messages' },
                { key: 'unread', label: 'Unread only' },
                { key: 'online', label: 'Active now' },
              ] as { key: InboxFilter; label: string }[]
            ).map((opt) => (
              <Pressable
                key={opt.key}
                onPress={() => {
                  setFilterMode(opt.key);
                  setFilterMenuOpen(false);
                }}
                style={({ pressed }) => [styles.sheetOption, pressed && styles.rowPressed]}
              >
                <Text style={styles.sheetOptionText}>{opt.label}</Text>
                {filterMode === opt.key ? (
                  <Icon name="check" size={18} color={colors.accent} />
                ) : null}
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Modal>

      {/* Manage / List Menu Sheet */}
      <Modal
        visible={isManageOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setManageOpen(false)}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setManageOpen(false)}
        >
          <View style={styles.sheetCard}>
            <Text style={styles.sheetTitle}>Inbox view</Text>
            <Pressable
              onPress={() => {
                setFolder('primary');
                setFilterMode('all');
                setManageOpen(false);
              }}
              style={({ pressed }) => [styles.sheetOption, pressed && styles.rowPressed]}
            >
              <Text style={styles.sheetOptionText}>Show all threads</Text>
            </Pressable>
            <Pressable
              onPress={() => {
                setFilterMode('unread');
                setManageOpen(false);
              }}
              style={({ pressed }) => [styles.sheetOption, pressed && styles.rowPressed]}
            >
              <Text style={styles.sheetOptionText}>Filter unread threads</Text>
            </Pressable>
            <Pressable
              onPress={() => {
                setManageOpen(false);
                setComposeOpen(true);
              }}
              style={({ pressed }) => [styles.sheetOption, pressed && styles.rowPressed]}
            >
              <Text style={styles.sheetOptionText}>Start new message</Text>
            </Pressable>
          </View>
        </Pressable>
      </Modal>

      {/* New Message Creator Picker */}
      <Modal
        visible={isComposeOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setComposeOpen(false)}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setComposeOpen(false)}
        >
          <View style={styles.sheetCard}>
            <View style={styles.sheetHeaderRow}>
              <Text style={styles.sheetTitle}>New message</Text>
              <Pressable
                onPress={() => setComposeOpen(false)}
                style={styles.sheetCloseBtn}
                accessibilityLabel="Close new message"
              >
                <Icon name="x" size={18} color={colors.white} />
              </Pressable>
            </View>
            {creators
              .filter((c) => !c.isCurrentUser)
              .map((creator) => (
                <Pressable
                  key={creator.id}
                  onPress={() => {
                    setComposeOpen(false);
                    openChatWithCreator(creator.id);
                  }}
                  style={({ pressed }) => [styles.pickerRow, pressed && styles.rowPressed]}
                >
                  <Avatar
                    initials={creator.initials}
                    backgroundColor={creator.avatarBg}
                    size={42}
                    showOnline={Boolean(creator.isOnline)}
                  />
                  <View style={styles.pickerText}>
                    <View style={styles.nameRow}>
                      <Text style={styles.convName}>{creator.displayName}</Text>
                      {creator.isVerified ? <VerifiedBadge size={14} /> : null}
                    </View>
                    <Text style={styles.convPreview}>@{creator.username}</Text>
                  </View>
                </Pressable>
              ))}
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  rootWrap: {
    flex: 1,
    backgroundColor: '#000000',
  },
  splitContainer: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: '#000000',
  },
  listPane: {
    flex: 1,
    backgroundColor: '#000000',
  },
  listPaneSplit: {
    flex: 0,
    width: 360,
    borderRightWidth: 1,
    borderRightColor: colors.borderSubtle,
  },
  header: {
    height: 60,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#000000',
  },
  headerIconBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  usernameBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 8,
    height: 40,
    maxWidth: '68%',
  },
  usernameTitle: {
    color: colors.white,
    fontFamily: fonts.display,
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  pillsScroller: {
    flexGrow: 0,
    backgroundColor: '#000000',
  },
  pillsRow: {
    paddingHorizontal: 14,
    paddingTop: 8,
    paddingBottom: 14,
    gap: 10,
    alignItems: 'center',
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 36,
    paddingHorizontal: 16,
    borderRadius: 999,
  },
  pillActive: {
    backgroundColor: '#25292F',
    borderWidth: 1,
    borderColor: '#25292F',
  },
  pillOutline: {
    backgroundColor: '#000000',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.24)',
  },
  pillText: {
    color: colors.white,
    fontFamily: fonts.body,
    fontSize: 13.5,
    fontWeight: '600',
    letterSpacing: -0.1,
  },
  listContent: {
    paddingTop: 4,
    paddingBottom: 24,
  },
  convRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 16,
    paddingVertical: 11,
    backgroundColor: '#000000',
  },
  convRowSelected: {
    backgroundColor: '#121215',
  },
  rowPressed: {
    backgroundColor: '#16161A',
  },
  avatarSlot: {
    width: 62,
    height: 62,
    alignItems: 'center',
    justifyContent: 'center',
  },
  convBody: {
    flex: 1,
    minWidth: 0,
    gap: 3,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  convName: {
    color: colors.white,
    fontFamily: fonts.display,
    fontSize: 15.5,
    fontWeight: '700',
    letterSpacing: -0.2,
    flexShrink: 1,
  },
  previewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  convPreview: {
    color: '#9BA3AF',
    fontFamily: fonts.body,
    fontSize: 14.5,
    fontWeight: '400',
    flexShrink: 1,
  },
  convPreviewUnread: {
    color: colors.white,
    fontWeight: '600',
  },
  convTime: {
    color: '#9BA3AF',
    fontFamily: fonts.body,
    fontSize: 14,
    fontWeight: '400',
  },
  emptyListBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 56,
    paddingHorizontal: 28,
    gap: 8,
  },
  emptyListTitle: {
    color: colors.white,
    fontFamily: fonts.display,
    fontSize: 16,
    fontWeight: '700',
  },
  emptyListSub: {
    color: '#9BA3AF',
    fontFamily: fonts.body,
    fontSize: 13,
    textAlign: 'center',
  },
  resetFilterBtn: {
    marginTop: 8,
    height: 38,
    paddingHorizontal: 16,
    borderRadius: 999,
    backgroundColor: '#25292F',
    alignItems: 'center',
    justifyContent: 'center',
  },
  resetFilterText: {
    color: colors.white,
    fontFamily: fonts.body,
    fontSize: 13,
    fontWeight: '600',
  },
  chatPane: {
    flex: 1,
    backgroundColor: '#000000',
  },
  chatHeader: {
    height: layout.headerHeight,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSubtle,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#000000',
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: radii.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chatUserPress: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
    minWidth: 0,
  },
  chatUserMeta: {
    flex: 1,
    minWidth: 0,
  },
  chatNameLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  chatUserName: {
    color: colors.white,
    fontFamily: fonts.display,
    fontSize: 15,
    fontWeight: '700',
  },
  chatUserSub: {
    color: '#9BA3AF',
    fontFamily: fonts.body,
    fontSize: 12,
  },
  messagesScroll: {
    flex: 1,
    backgroundColor: '#000000',
  },
  messagesContent: {
    padding: 16,
    gap: 12,
  },
  emptyThreadHint: {
    color: colors.textSecondary,
    fontFamily: fonts.body,
    fontSize: 14,
    textAlign: 'center',
    paddingVertical: 32,
  },
  bubbleRow: {
    maxWidth: '78%',
    gap: 4,
  },
  bubbleRowMine: {
    alignSelf: 'flex-end',
    alignItems: 'flex-end',
  },
  bubbleRowTheirs: {
    alignSelf: 'flex-start',
    alignItems: 'flex-start',
  },
  bubble: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 18,
  },
  bubbleMine: {
    backgroundColor: colors.accent,
    borderBottomRightRadius: 4,
  },
  bubbleTheirs: {
    backgroundColor: '#1B1B20',
    borderBottomLeftRadius: 4,
  },
  bubbleText: {
    color: colors.white,
    fontFamily: fonts.body,
    fontSize: 14.5,
    lineHeight: 20,
  },
  bubbleTextMine: {
    color: colors.white,
  },
  bubbleTime: {
    color: colors.textMuted,
    fontFamily: fonts.body,
    fontSize: 11,
  },
  composerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: colors.borderSubtle,
    backgroundColor: '#000000',
  },
  composerInput: {
    flex: 1,
    height: 44,
    borderRadius: 999,
    backgroundColor: '#1B1B20',
    paddingHorizontal: 16,
    color: colors.white,
    fontFamily: fonts.body,
    fontSize: 14,
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendBtnDisabled: {
    opacity: 0.4,
  },
  pressed: {
    opacity: 0.72,
  },
  emptyChatPane: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    gap: 10,
    backgroundColor: '#000000',
  },
  emptyChatTitle: {
    color: colors.white,
    fontFamily: fonts.display,
    fontSize: 17,
    fontWeight: '700',
  },
  emptyChatSub: {
    color: colors.textMuted,
    fontFamily: fonts.body,
    fontSize: 13,
    textAlign: 'center',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  sheetCard: {
    width: '100%',
    maxWidth: 480,
    backgroundColor: '#121215',
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 28,
    gap: 6,
  },
  sheetHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  sheetTitle: {
    color: colors.white,
    fontFamily: fonts.display,
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 6,
  },
  sheetCloseBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#1F2025',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 48,
    paddingHorizontal: 10,
    borderRadius: radii.sm,
  },
  sheetOptionText: {
    color: colors.white,
    fontFamily: fonts.body,
    fontSize: 15,
    fontWeight: '500',
  },
  pickerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
    paddingHorizontal: 6,
    borderRadius: radii.sm,
  },
  pickerText: {
    flex: 1,
    gap: 2,
  },
});
