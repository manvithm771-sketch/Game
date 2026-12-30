import React, { useRef, useState } from 'react';
import {
  ActivityIndicator,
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
import {
  GAME_CATEGORIES,
  GAME_THUMBNAILS,
  PLAYABLE_DEMOS_META,
} from '@/src/constants/demoData';
import { useGameX } from '@/src/context/GameXContext';
import { formatBytes, runLocalPublishWorkflow } from '@/src/services/api/publishService';
import { colors, fonts, layout, radii } from '@/src/theme/tokens';
import type { GameCategory, PlayableGameId, UploadProgressState } from '@/src/types/models';

const PUBLISH_CATEGORIES = GAME_CATEGORIES.filter(
  (c): c is Exclude<GameCategory, 'All'> => c !== 'All',
);
const THUMB_CHOICES = Object.entries(GAME_THUMBNAILS).map(([key, uri]) => ({ key, uri }));
const DEMO_CHOICES: PlayableGameId[] = [
  'memory-match',
  'reaction-challenge',
  'number-puzzle',
];

export function CreateGameModal() {
  const { isCreateOpen, setCreateOpen, publishLocalGame, setActiveTab } = useGameX();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<Exclude<GameCategory, 'All'>>('Puzzle');
  const [thumbnail, setThumbnail] = useState<string>(THUMB_CHOICES[0].uri);
  const [playableDemoId, setPlayableDemoId] = useState<PlayableGameId>('memory-match');
  const [archiveFileName, setArchiveFileName] = useState('');
  const [archiveSizeBytes, setArchiveSizeBytes] = useState(0);
  const [uploadState, setUploadState] = useState<UploadProgressState>({
    stage: 'idle',
    progress: 0,
    message: '',
  });
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!isCreateOpen) return null;

  const isUploading =
    uploadState.stage === 'validating_archive' ||
    uploadState.stage === 'preparing_metadata' ||
    uploadState.stage === 'saving_local_preview';

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setCategory('Puzzle');
    setArchiveFileName('');
    setArchiveSizeBytes(0);
    setUploadState({ stage: 'idle', progress: 0, message: '' });
  };

  const handleClose = () => {
    if (isUploading) return;
    setCreateOpen(false);
  };

  const handleSelectSampleZip = () => {
    const slug = (title.trim() || 'my-gamex-build')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-');
    setArchiveFileName(`${slug}.zip`);
    setArchiveSizeBytes(4_280_000);
    setUploadState({ stage: 'idle', progress: 0, message: '' });
  };

  const handleDeviceFilePicked = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setArchiveFileName(file.name);
    setArchiveSizeBytes(file.size);
    setUploadState({ stage: 'idle', progress: 0, message: '' });
  };

  const handlePublish = async () => {
    const draft = {
      title,
      description,
      category,
      thumbnail,
      archiveFileName,
      archiveSizeBytes,
      playableDemoId,
    };

    const result = await runLocalPublishWorkflow(draft, setUploadState);
    if (result.success) {
      publishLocalGame(draft, result.localGameId);
      setTimeout(() => {
        resetForm();
        setCreateOpen(false);
        setActiveTab('Home');
      }, 650);
    }
  };

  return (
    <Modal
      visible
      animationType="slide"
      transparent={false}
      onRequestClose={handleClose}
    >
      <View style={styles.screen}>
        <View style={styles.header}>
          <View style={styles.headerInner}>
            <Text style={styles.headerTitle}>Publish Game</Text>
            <Pressable
              onPress={handleClose}
              style={styles.closeBtn}
              accessibilityLabel="Close publisher"
            >
              <Icon name="x" size={21} color={colors.textPrimary} />
            </Pressable>
          </View>
        </View>

        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          {/* Honest Prototype Architecture Banner */}
          <View style={styles.infoBox}>
            <Text style={styles.infoTitle}>Local prototype publishing workflow</Text>
            <Text style={styles.infoDesc}>
              No Cloudflare R2 bucket or backend API is connected yet. Selected ZIP metadata is validated locally and added to your on-device feed so the full creator flow can be tested transparently.
            </Text>
          </View>

          {/* ZIP Archive Selector */}
          <View style={styles.section}>
            <Text style={styles.label}>Game archive (.zip)</Text>
            <View style={styles.uploadBox}>
              <View style={styles.uploadIcon}>
                <Icon
                  name={archiveFileName ? 'fileArchive' : 'upload'}
                  size={24}
                  color={archiveFileName ? colors.success : colors.accent}
                />
              </View>
              {archiveFileName ? (
                <View style={styles.fileSelectedInfo}>
                  <Text style={styles.fileName} numberOfLines={1}>
                    {archiveFileName}
                  </Text>
                  <Text style={styles.fileMeta}>
                    {formatBytes(archiveSizeBytes)} · Ready for local validation
                  </Text>
                </View>
              ) : (
                <View style={styles.fileSelectedInfo}>
                  <Text style={styles.uploadPrompt}>
                    Select a zipped game build exported from your studio
                  </Text>
                  <Text style={styles.fileMeta}>
                    Max 120 MB · Target storage adapter: Cloudflare R2
                  </Text>
                </View>
              )}

              <View style={styles.uploadActions}>
                <Pressable
                  onPress={() => fileInputRef.current?.click()}
                  style={styles.secondaryBtn}
                >
                  <Text style={styles.secondaryBtnText}>Choose ZIP</Text>
                </Pressable>
                <Pressable
                  onPress={handleSelectSampleZip}
                  style={styles.ghostBtn}
                >
                  <Text style={styles.ghostBtnText}>Use sample ZIP</Text>
                </Pressable>
              </View>

              {/* Native hidden file picker for preview environments */}
              <input
                ref={fileInputRef}
                type="file"
                accept=".zip,application/zip"
                onChange={handleDeviceFilePicked}
                style={{ display: 'none' }}
              />
            </View>
          </View>

          {/* Metadata Fields */}
          <View style={styles.section}>
            <Text style={styles.label}>Game title</Text>
            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder="e.g. Harbor Drift"
              placeholderTextColor={colors.textMuted}
              style={styles.input}
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.label}>Description</Text>
            <TextInput
              value={description}
              onChangeText={setDescription}
              placeholder="Describe the core loop, vibe, and goal in 1–2 sentences..."
              placeholderTextColor={colors.textMuted}
              style={[styles.input, styles.textArea]}
              multiline
              numberOfLines={3}
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.label}>Category</Text>
            <View style={styles.chipsWrap}>
              {PUBLISH_CATEGORIES.map((cat) => {
                const active = cat === category;
                return (
                  <Pressable
                    key={cat}
                    onPress={() => setCategory(cat)}
                    style={[styles.chipBtn, active && styles.chipBtnActive]}
                  >
                    <Text style={[styles.chipText, active && styles.chipTextActive]}>
                      {cat}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.label}>Cover thumbnail</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.thumbRow}
            >
              {THUMB_CHOICES.map((item) => {
                const active = thumbnail === item.uri;
                return (
                  <Pressable
                    key={item.key}
                    onPress={() => setThumbnail(item.uri)}
                    style={[styles.thumbChoice, active && styles.thumbChoiceActive]}
                  >
                    <GameThumb uri={item.uri} title={item.key} />
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>

          <View style={styles.section}>
            <Text style={styles.label}>Playable demo preview</Text>
            <Text style={styles.helperText}>
              Attach one of the local interactive builds so feed visitors can tap Play right away.
            </Text>
            <View style={styles.chipsWrap}>
              {DEMO_CHOICES.map((id) => {
                const meta = PLAYABLE_DEMOS_META[id];
                const active = playableDemoId === id;
                return (
                  <Pressable
                    key={id}
                    onPress={() => setPlayableDemoId(id)}
                    style={[styles.chipBtn, active && styles.chipBtnActive]}
                  >
                    <Text style={[styles.chipText, active && styles.chipTextActive]}>
                      {meta.title}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Live Feed Preview */}
          <View style={styles.section}>
            <Text style={styles.label}>Preview card</Text>
            <View style={styles.previewCard}>
              <View style={styles.previewThumb}>
                <GameThumb uri={thumbnail} title={title || 'Untitled Game'} />
              </View>
              <View style={styles.previewBody}>
                <Text style={styles.previewTitle} numberOfLines={1}>
                  {title.trim() || 'Your Game Title'}
                </Text>
                <Text style={styles.previewMeta}>
                  {category} · {PLAYABLE_DEMOS_META[playableDemoId].title}
                  {archiveFileName ? ` · ${archiveFileName}` : ''}
                </Text>
                <Text style={styles.previewDesc} numberOfLines={2}>
                  {description.trim() || 'Your short game description will appear in the GameX feed.'}
                </Text>
              </View>
            </View>
          </View>

          {/* Upload Status Progress */}
          {uploadState.stage !== 'idle' ? (
            <View
              style={[
                styles.statusBox,
                uploadState.stage === 'error' && styles.statusError,
                uploadState.stage === 'published_local' && styles.statusSuccess,
              ]}
            >
              <View style={styles.statusRow}>
                {isUploading ? (
                  <ActivityIndicator size="small" color={colors.accent} />
                ) : (
                  <Icon
                    name={uploadState.stage === 'error' ? 'x' : 'checkCircle'}
                    size={18}
                    color={
                      uploadState.stage === 'error' ? colors.danger : colors.success
                    }
                  />
                )}
                <Text style={styles.statusMessage}>{uploadState.message}</Text>
              </View>
              {isUploading || uploadState.stage === 'published_local' ? (
                <View style={styles.progressTrack}>
                  <View
                    style={[
                      styles.progressFill,
                      {
                        width: `${Math.round(uploadState.progress * 100)}%`,
                        backgroundColor:
                          uploadState.stage === 'published_local'
                            ? colors.success
                            : colors.accent,
                      },
                    ]}
                  />
                </View>
              ) : null}
            </View>
          ) : null}

          <Pressable
            onPress={handlePublish}
            disabled={isUploading}
            style={({ pressed }) => [
              styles.publishBtn,
              isUploading && styles.disabled,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.publishBtnText}>
              {isUploading ? 'Validating locally...' : 'Publish to Local Feed'}
            </Text>
          </Pressable>
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.canvas,
  },
  header: {
    height: layout.headerHeight,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSubtle,
    justifyContent: 'center',
  },
  headerInner: {
    width: '100%',
    maxWidth: 680,
    alignSelf: 'center',
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerTitle: {
    color: colors.textPrimary,
    fontFamily: fonts.display,
    fontSize: 18,
    fontWeight: '700',
  },
  closeBtn: {
    width: 40,
    height: 40,
    borderRadius: radii.sm,
    backgroundColor: colors.surfaceRaised,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    width: '100%',
    maxWidth: 680,
    alignSelf: 'center',
    padding: 16,
    gap: 18,
    paddingBottom: 40,
  },
  infoBox: {
    backgroundColor: colors.surfaceRaised,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    borderRadius: radii.md,
    padding: 14,
    gap: 4,
  },
  infoTitle: {
    color: colors.textPrimary,
    fontFamily: fonts.display,
    fontSize: 13,
    fontWeight: '700',
  },
  infoDesc: {
    color: colors.textSecondary,
    fontFamily: fonts.body,
    fontSize: 12,
    lineHeight: 18,
  },
  section: {
    gap: 8,
  },
  label: {
    color: colors.textPrimary,
    fontFamily: fonts.display,
    fontSize: 14,
    fontWeight: '600',
  },
  helperText: {
    color: colors.textMuted,
    fontFamily: fonts.body,
    fontSize: 12,
  },
  uploadBox: {
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.borderStrong,
    backgroundColor: colors.surfaceRaised,
    borderRadius: radii.lg,
    padding: 18,
    alignItems: 'center',
    gap: 10,
  },
  uploadIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.surfaceHover,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fileSelectedInfo: {
    alignItems: 'center',
    gap: 2,
  },
  uploadPrompt: {
    color: colors.textPrimary,
    fontFamily: fonts.display,
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
  fileName: {
    color: colors.success,
    fontFamily: fonts.mono,
    fontSize: 13,
    fontWeight: '600',
  },
  fileMeta: {
    color: colors.textMuted,
    fontFamily: fonts.body,
    fontSize: 12,
    textAlign: 'center',
  },
  uploadActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 4,
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  secondaryBtn: {
    height: 38,
    paddingHorizontal: 16,
    borderRadius: radii.sm,
    backgroundColor: colors.surfaceHover,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBtnText: {
    color: colors.textPrimary,
    fontFamily: fonts.display,
    fontSize: 13,
    fontWeight: '600',
  },
  ghostBtn: {
    height: 38,
    paddingHorizontal: 12,
    borderRadius: radii.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ghostBtnText: {
    color: colors.accent,
    fontFamily: fonts.body,
    fontSize: 13,
    fontWeight: '600',
  },
  input: {
    height: 46,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceRaised,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    paddingHorizontal: 14,
    color: colors.textPrimary,
    fontFamily: fonts.body,
    fontSize: 14,
  },
  textArea: {
    height: 92,
    paddingTop: 12,
    textAlignVertical: 'top',
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chipBtn: {
    height: 36,
    paddingHorizontal: 13,
    borderRadius: radii.sm,
    backgroundColor: colors.surfaceRaised,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipBtnActive: {
    backgroundColor: colors.textPrimary,
    borderColor: colors.textPrimary,
  },
  chipText: {
    color: colors.textSecondary,
    fontFamily: fonts.body,
    fontSize: 12,
    fontWeight: '600',
  },
  chipTextActive: {
    color: colors.textInverse,
  },
  thumbRow: {
    gap: 10,
  },
  thumbChoice: {
    width: 112,
    height: 84,
    borderRadius: radii.sm,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  thumbChoiceActive: {
    borderColor: colors.accent,
  },
  previewCard: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: colors.surfaceRaised,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: radii.md,
    padding: 12,
    alignItems: 'center',
  },
  previewThumb: {
    width: 96,
    height: 72,
    borderRadius: radii.xs,
    overflow: 'hidden',
  },
  previewBody: {
    flex: 1,
    gap: 3,
  },
  previewTitle: {
    color: colors.textPrimary,
    fontFamily: fonts.display,
    fontSize: 15,
    fontWeight: '700',
  },
  previewMeta: {
    color: colors.textMuted,
    fontFamily: fonts.body,
    fontSize: 11,
  },
  previewDesc: {
    color: colors.textSecondary,
    fontFamily: fonts.body,
    fontSize: 12,
    lineHeight: 17,
  },
  statusBox: {
    backgroundColor: colors.surfaceRaised,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    borderRadius: radii.md,
    padding: 14,
    gap: 10,
  },
  statusError: {
    borderColor: 'rgba(239,83,80,0.45)',
    backgroundColor: colors.dangerSoft,
  },
  statusSuccess: {
    borderColor: 'rgba(34,197,139,0.45)',
    backgroundColor: colors.successSoft,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  statusMessage: {
    flex: 1,
    color: colors.textPrimary,
    fontFamily: fonts.body,
    fontSize: 13,
    fontWeight: '600',
  },
  progressTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.1)',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
  },
  publishBtn: {
    height: 48,
    borderRadius: radii.md,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  publishBtnText: {
    color: colors.white,
    fontFamily: fonts.display,
    fontSize: 15,
    fontWeight: '700',
  },
  disabled: {
    opacity: 0.6,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.985 }],
  },
});
