import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { GameThumb } from '@/src/components/common/GameThumb';
import { Icon } from '@/src/components/common/Icon';
import { GAME_THUMBNAILS } from '@/src/constants/demoData';
import { useGameX } from '@/src/context/GameXContext';
import { colors, fonts, radii } from '@/src/theme/tokens';

const PRESET_THUMBS = Object.entries(GAME_THUMBNAILS).map(([key, uri]) => ({ key, uri }));
const STORY_LABELS = ['Dev Update', 'Work in Progress', 'Playtest', 'Release'];

export function AddStoryModal() {
  const { isAddStoryOpen, setAddStoryOpen, addUserStorySlide } = useGameX();
  const [headline, setHeadline] = useState('');
  const [caption, setCaption] = useState('');
  const [label, setLabel] = useState(STORY_LABELS[0]);
  const [thumbnail, setThumbnail] = useState<string>(PRESET_THUMBS[0].uri);

  if (!isAddStoryOpen) return null;

  const handlePublish = () => {
    addUserStorySlide(headline, caption, thumbnail, label);
    setHeadline('');
    setCaption('');
  };

  return (
    <Modal
      visible
      animationType="slide"
      transparent
      onRequestClose={() => setAddStoryOpen(false)}
    >
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <Text style={styles.title}>Add Story</Text>
            <Pressable
              onPress={() => setAddStoryOpen(false)}
              style={styles.closeBtn}
              accessibilityLabel="Close add story"
            >
              <Icon name="x" size={20} color={colors.textPrimary} />
            </Pressable>
          </View>

          <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
            <Text style={styles.note}>
              Stories are stored locally in this demonstration build. Future builds connect directly to media storage uploads.
            </Text>

            <Text style={styles.fieldLabel}>Select cover frame</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.thumbRow}>
              {PRESET_THUMBS.map((item) => {
                const selected = thumbnail === item.uri;
                return (
                  <Pressable
                    key={item.key}
                    onPress={() => setThumbnail(item.uri)}
                    style={[styles.thumbChoice, selected && styles.thumbSelected]}
                  >
                    <GameThumb uri={item.uri} title={item.key} />
                  </Pressable>
                );
              })}
            </ScrollView>

            <Text style={styles.fieldLabel}>Story label</Text>
            <View style={styles.labelRow}>
              {STORY_LABELS.map((item) => (
                <Pressable
                  key={item}
                  onPress={() => setLabel(item)}
                  style={[styles.labelBtn, label === item && styles.labelBtnActive]}
                >
                  <Text style={[styles.labelBtnText, label === item && styles.labelBtnTextActive]}>
                    {item}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text style={styles.fieldLabel}>Headline</Text>
            <TextInput
              value={headline}
              onChangeText={setHeadline}
              placeholder="e.g. Tuning jump arc on level 3"
              placeholderTextColor={colors.textMuted}
              style={styles.input}
            />

            <Text style={styles.fieldLabel}>Caption</Text>
            <TextInput
              value={caption}
              onChangeText={setCaption}
              placeholder="Share what you're building or playtesting..."
              placeholderTextColor={colors.textMuted}
              style={[styles.input, styles.textArea]}
              multiline
              numberOfLines={3}
            />

            <Pressable onPress={handlePublish} style={styles.submitBtn}>
              <Text style={styles.submitText}>Post Story (Local Demo)</Text>
            </Pressable>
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
    maxWidth: 520,
    maxHeight: '88%',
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
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.surfaceRaised,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    padding: 18,
    gap: 12,
  },
  note: {
    color: colors.textMuted,
    fontFamily: fonts.body,
    fontSize: 12,
    lineHeight: 18,
  },
  fieldLabel: {
    color: colors.textSecondary,
    fontFamily: fonts.display,
    fontSize: 13,
    fontWeight: '600',
    marginTop: 4,
  },
  thumbRow: {
    gap: 10,
  },
  thumbChoice: {
    width: 96,
    height: 72,
    borderRadius: radii.sm,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  thumbSelected: {
    borderColor: colors.accent,
  },
  labelRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  labelBtn: {
    paddingHorizontal: 12,
    height: 34,
    borderRadius: radii.xs,
    backgroundColor: colors.surfaceRaised,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  labelBtnActive: {
    backgroundColor: colors.textPrimary,
    borderColor: colors.textPrimary,
  },
  labelBtnText: {
    color: colors.textSecondary,
    fontFamily: fonts.body,
    fontSize: 12,
    fontWeight: '600',
  },
  labelBtnTextActive: {
    color: colors.textInverse,
  },
  input: {
    backgroundColor: colors.surfaceRaised,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: radii.sm,
    paddingHorizontal: 12,
    height: 44,
    color: colors.textPrimary,
    fontFamily: fonts.body,
    fontSize: 14,
  },
  textArea: {
    height: 88,
    paddingTop: 10,
    textAlignVertical: 'top',
  },
  submitBtn: {
    marginTop: 8,
    height: 46,
    borderRadius: radii.md,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitText: {
    color: colors.white,
    fontFamily: fonts.display,
    fontSize: 14,
    fontWeight: '700',
  },
});
