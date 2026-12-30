import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Avatar } from '@/src/components/common/Avatar';
import { Icon } from '@/src/components/common/Icon';
import { useGameX } from '@/src/context/GameXContext';
import { colors, fonts } from '@/src/theme/tokens';

export function StoriesBar() {
  const { currentUser, stories, getCreatorById, openStoryViewer, setAddStoryOpen } = useGameX();
  const currentUserStory = stories.find((s) => s.creatorId === currentUser.id);
  const otherStories = stories.filter((s) => s.creatorId !== currentUser.id);

  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Add Story / Current User */}
        <View style={styles.storyItem}>
          <Pressable
            onPress={() => {
              if (currentUserStory) {
                openStoryViewer(currentUser.id);
              } else {
                setAddStoryOpen(true);
              }
            }}
            style={({ pressed }) => [styles.avatarPress, pressed && styles.pressed]}
            accessibilityLabel={currentUserStory ? 'View your story' : 'Add your story'}
          >
            <Avatar
              initials={currentUser.initials}
              backgroundColor={currentUser.avatarBg}
              size={58}
              ring={currentUserStory ? (currentUserStory.isViewed ? 'seen' : 'active') : 'none'}
            />
            <Pressable
              onPress={(e) => {
                e.stopPropagation();
                setAddStoryOpen(true);
              }}
              style={styles.addBadge}
              accessibilityLabel="Add new story"
            >
              <Icon name="plus" size={12} color={colors.white} strokeWidth={2.8} />
            </Pressable>
          </Pressable>
          <Text style={styles.username} numberOfLines={1}>
            Your story
          </Text>
        </View>

        {/* Creator Stories */}
        {otherStories.map((story) => {
          const creator = getCreatorById(story.creatorId);
          if (!creator) return null;
          return (
            <Pressable
              key={story.id}
              onPress={() => openStoryViewer(creator.id)}
              style={({ pressed }) => [styles.storyItem, pressed && styles.pressed]}
              accessibilityLabel={`View ${creator.displayName}'s story`}
            >
              <View style={styles.avatarPress}>
                <Avatar
                  initials={creator.initials}
                  backgroundColor={creator.avatarBg}
                  accentColor={creator.avatarAccent}
                  size={58}
                  ring={story.isViewed ? 'seen' : 'active'}
                />
              </View>
              <Text
                style={[styles.username, story.isViewed && styles.usernameSeen]}
                numberOfLines={1}
              >
                {creator.username.split('.')[0]}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSubtle,
    backgroundColor: colors.canvas,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 14,
    alignItems: 'center',
  },
  storyItem: {
    width: 72,
    alignItems: 'center',
    gap: 6,
  },
  avatarPress: {
    position: 'relative',
    width: 66,
    height: 66,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.78,
    transform: [{ scale: 0.96 }],
  },
  addBadge: {
    position: 'absolute',
    right: 2,
    bottom: 2,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.accent,
    borderWidth: 2,
    borderColor: colors.canvas,
    alignItems: 'center',
    justifyContent: 'center',
  },
  username: {
    color: colors.textPrimary,
    fontFamily: fonts.body,
    fontSize: 12,
    fontWeight: '500',
    textAlign: 'center',
    width: '100%',
  },
  usernameSeen: {
    color: colors.textMuted,
  },
});
