import React from 'react';
import { SafeAreaView, StatusBar, StyleSheet, View, useWindowDimensions } from 'react-native';
import { ToastBar } from '@/src/components/common/ToastBar';
import { BottomTabBar } from '@/src/components/navigation/BottomTabBar';
import { DesktopSidebar } from '@/src/components/navigation/DesktopSidebar';
import { useGameX } from '@/src/context/GameXContext';
import { CreateGameModal } from '@/src/screens/Create/CreateGameModal';
import { GameDetailsModal } from '@/src/screens/GameDetails/GameDetailsModal';
import { GamePlayerModal } from '@/src/screens/GameDetails/GamePlayerModal';
import { HomeScreen } from '@/src/screens/Home/HomeScreen';
import { NotificationsModal } from '@/src/screens/Home/NotificationsModal';
import { MessagesScreen } from '@/src/screens/Messages/MessagesScreen';
import { EditProfileModal } from '@/src/screens/Profile/EditProfileModal';
import { ProfileScreen } from '@/src/screens/Profile/ProfileScreen';
import { ReelsScreen } from '@/src/screens/Reels/ReelsScreen';
import { SearchScreen } from '@/src/screens/Search/SearchScreen';
import { AddStoryModal } from '@/src/screens/Stories/AddStoryModal';
import { StoryViewerModal } from '@/src/screens/Stories/StoryViewerModal';
import { colors, layout } from '@/src/theme/tokens';

export function GameXShell() {
  const { activeTab, activeConversationId, selectedCreatorId, closeCreatorProfile } = useGameX();
  const { width } = useWindowDimensions();
  const isDesktop = width >= layout.desktopBreakpoint;
  const hideBottomBar = activeTab === 'Messages' && Boolean(activeConversationId);

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="light-content" />

      <View style={styles.workspaceRow}>
        {isDesktop ? <DesktopSidebar /> : null}

        <View style={styles.mainColumn}>
          {/* Keep primary tab screens mounted to preserve scroll/input/chat state */}
          <View style={[styles.tabPane, activeTab !== 'Home' && styles.hidden]}>
            <HomeScreen />
          </View>
          <View style={[styles.tabPane, activeTab !== 'Reels' && styles.hidden]}>
            <ReelsScreen />
          </View>
          <View style={[styles.tabPane, activeTab !== 'Search' && styles.hidden]}>
            <SearchScreen />
          </View>
          <View style={[styles.tabPane, activeTab !== 'Messages' && styles.hidden]}>
            <MessagesScreen />
          </View>
          <View style={[styles.tabPane, activeTab !== 'Profile' && styles.hidden]}>
            <ProfileScreen />
          </View>

          {/* Creator Profile push overlay */}
          {selectedCreatorId ? (
            <View style={[styles.overlayScreen, hideBottomBar && styles.overlayFull]}>
              <ProfileScreen
                creatorId={selectedCreatorId}
                onBack={closeCreatorProfile}
              />
            </View>
          ) : null}

          {!hideBottomBar ? <BottomTabBar /> : null}
        </View>
      </View>

      {/* Modals & Interactive Overlays */}
      <GameDetailsModal />
      <GamePlayerModal />
      <StoryViewerModal />
      <AddStoryModal />
      <CreateGameModal />
      <NotificationsModal />
      <EditProfileModal />
      <ToastBar />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.canvas,
    width: '100%',
    height: '100%',
  },
  workspaceRow: {
    flex: 1,
    flexDirection: 'row',
    overflow: 'hidden',
  },
  mainColumn: {
    flex: 1,
    position: 'relative',
    backgroundColor: colors.canvas,
    overflow: 'hidden',
  },
  tabPane: {
    flex: 1,
  },
  hidden: {
    display: 'none',
  },
  overlayScreen: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: layout.tabBarHeight,
    backgroundColor: colors.canvas,
    zIndex: 25,
  },
  overlayFull: {
    bottom: 0,
  },
});
