import React, { useEffect, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Avatar } from '@/src/components/common/Avatar';
import { GameThumb } from '@/src/components/common/GameThumb';
import { Icon } from '@/src/components/common/Icon';
import { useGameX } from '@/src/context/GameXContext';
import { colors, fonts, radii } from '@/src/theme/tokens';

const SLIDE_DURATION_MS = 5000;

export function StoryViewerModal() {
  const {
    stories,
    activeStoryCreatorId,
    closeStoryViewer,
    getCreatorById,
    getGameById,
    markStoryViewed,
    launchPlayableDemo,
  } = useGameX();

  const [storyIdx, setStoryIdx] = useState(0);
  const [slideIdx, setSlideIdx] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!activeStoryCreatorId) return;
    const foundIdx = stories.findIndex((s) => s.creatorId === activeStoryCreatorId);
    setStoryIdx(foundIdx >= 0 ? foundIdx : 0);
    setSlideIdx(0);
    setProgress(0);
  }, [activeStoryCreatorId, stories]);

  const currentStory = activeStoryCreatorId ? stories[storyIdx] : undefined;
  const currentSlide = currentStory?.slides[slideIdx];
  const creator = currentStory ? getCreatorById(currentStory.creatorId) : undefined;

  useEffect(() => {
    if (!currentStory) return;
    markStoryViewed(currentStory.id);
  }, [currentStory?.id, markStoryViewed]);

  const goNext = () => {
    if (!currentStory) return;
    if (slideIdx < currentStory.slides.length - 1) {
      setSlideIdx((s) => s + 1);
      setProgress(0);
    } else if (storyIdx < stories.length - 1) {
      setStoryIdx((i) => i + 1);
      setSlideIdx(0);
      setProgress(0);
    } else {
      closeStoryViewer();
    }
  };

  const goPrev = () => {
    if (!currentStory) return;
    if (slideIdx > 0) {
      setSlideIdx((s) => s - 1);
      setProgress(0);
    } else if (storyIdx > 0) {
      const prevStory = stories[storyIdx - 1];
      setStoryIdx((i) => i - 1);
      setSlideIdx(Math.max(0, prevStory.slides.length - 1));
      setProgress(0);
    } else {
      setProgress(0);
    }
  };

  useEffect(() => {
    if (!activeStoryCreatorId || !currentSlide) return;
    setProgress(0);
    const start = Date.now();
    const interval = setInterval(() => {
      const ratio = (Date.now() - start) / SLIDE_DURATION_MS;
      if (ratio >= 1) {
        clearInterval(interval);
        goNext();
      } else {
        setProgress(ratio);
      }
    }, 60);
    return () => clearInterval(interval);
  }, [activeStoryCreatorId, storyIdx, slideIdx]);

  if (!activeStoryCreatorId || !currentStory || !currentSlide || !creator) {
    return null;
  }

  const linkedGame = currentSlide.linkedGameId ? getGameById(currentSlide.linkedGameId) : undefined;

  return (
    <Modal visible animationType="fade" transparent onRequestClose={closeStoryViewer}>
      <View style={styles.backdrop}>
        <View style={[styles.frame, { backgroundColor: currentSlide.bgColor }]}>
          <GameThumb
            uri={currentSlide.thumbnail}
            title={currentSlide.headline}
            fallbackColor={currentSlide.bgColor}
            style={styles.bgMedia}
          />
          <View style={styles.topScrim} pointerEvents="none" />
          <View style={styles.bottomScrim} pointerEvents="none" />

          {/* Left / Right Tap Navigation Zones */}
          <View style={styles.tapZones}>
            <Pressable
              style={styles.tapLeft}
              onPress={goPrev}
              accessibilityLabel="Previous story slide"
            />
            <Pressable
              style={styles.tapRight}
              onPress={goNext}
              accessibilityLabel="Next story slide"
            />
          </View>

          {/* Progress Bars & Creator Header */}
          <View style={styles.topContent} pointerEvents="box-none">
            <View style={styles.progressRow}>
              {currentStory.slides.map((slide, idx) => {
                const fill =
                  idx < slideIdx ? 1 : idx === slideIdx ? progress : 0;
                return (
                  <View key={slide.id} style={styles.progressTrack}>
                    <View
                      style={[
                        styles.progressFill,
                        { width: `${Math.round(fill * 100)}%` },
                      ]}
                    />
                  </View>
                );
              })}
            </View>

            <View style={styles.headerRow}>
              <View style={styles.creatorInfo}>
                <Avatar
                  initials={creator.initials}
                  backgroundColor={creator.avatarBg}
                  size={36}
                />
                <View>
                  <Text style={styles.creatorName}>{creator.displayName}</Text>
                  <Text style={styles.storyMeta}>
                    {currentSlide.categoryLabel} · {currentSlide.timestamp}
                  </Text>
                </View>
              </View>

              <Pressable
                onPress={closeStoryViewer}
                style={styles.closeBtn}
                accessibilityLabel="Close story"
              >
                <Icon name="x" size={22} color={colors.white} />
              </Pressable>
            </View>
          </View>

          {/* Bottom Caption & Action */}
          <View style={styles.bottomContent} pointerEvents="box-none">
            <Text style={styles.headline}>{currentSlide.headline}</Text>
            <Text style={styles.caption}>{currentSlide.caption}</Text>

            {linkedGame ? (
              <Pressable
                onPress={() => {
                  closeStoryViewer();
                  launchPlayableDemo(linkedGame.playableDemoId, linkedGame.title);
                }}
                style={styles.playLinkBtn}
              >
                <Icon name="play" size={15} color={colors.white} filled />
                <Text style={styles.playLinkText}>Play {linkedGame.title}</Text>
              </Pressable>
            ) : null}
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(6, 7, 9, 0.94)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 0,
  },
  frame: {
    width: '100%',
    maxWidth: 440,
    height: '100%',
    maxHeight: 780,
    position: 'relative',
    overflow: 'hidden',
    borderRadius: 12,
  },
  bgMedia: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  topScrim: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 150,
    boxShadow: 'inset 0 110px 70px -24px rgba(0, 0, 0, 0.88)',
  } as object,
  bottomScrim: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: '48%',
    boxShadow: 'inset 0 -220px 100px -30px rgba(0, 0, 0, 0.95)',
  } as object,
  tapZones: {
    position: 'absolute',
    top: 80,
    left: 0,
    right: 0,
    bottom: 120,
    flexDirection: 'row',
    zIndex: 4,
  },
  tapLeft: {
    flex: 1,
  },
  tapRight: {
    flex: 1.5,
  },
  topContent: {
    position: 'absolute',
    top: 14,
    left: 14,
    right: 14,
    gap: 12,
    zIndex: 10,
  },
  progressRow: {
    flexDirection: 'row',
    gap: 5,
  },
  progressTrack: {
    flex: 1,
    height: 3,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.28)',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.white,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  creatorInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  creatorName: {
    color: colors.white,
    fontFamily: fonts.display,
    fontSize: 14,
    fontWeight: '700',
  },
  storyMeta: {
    color: 'rgba(255,255,255,0.8)',
    fontFamily: fonts.body,
    fontSize: 12,
  },
  closeBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottomContent: {
    position: 'absolute',
    left: 18,
    right: 18,
    bottom: 28,
    gap: 8,
    zIndex: 10,
  },
  headline: {
    color: colors.white,
    fontFamily: fonts.display,
    fontSize: 22,
    fontWeight: '800',
  },
  caption: {
    color: 'rgba(245,246,248,0.92)',
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 21,
  },
  playLinkBtn: {
    marginTop: 8,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.accent,
    paddingHorizontal: 18,
    height: 42,
    borderRadius: radii.sm,
  },
  playLinkText: {
    color: colors.white,
    fontFamily: fonts.display,
    fontSize: 13,
    fontWeight: '700',
  },
});
