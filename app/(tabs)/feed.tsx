import Head from "expo-router/head";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Modal,
  Platform,
  Pressable,
  RefreshControl,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "@/components/common/Button";
import { EmptyState } from "@/components/common/EmptyState";
import { SyncStatusPill } from "@/components/common/SyncStatusPill";
import { DrinkCard } from "@/components/drink/DrinkCard";
import { useVisibleItems, VisibleItemsProvider } from "@/components/media/VisibleItems";
import { SessionCard } from "@/components/session/SessionCard";
import { useFeed } from "@/hooks/useFeed";
import { useQuickLogDrink } from "@/hooks/useDrinkLog";
import { useActiveSession, useEndSession, useStartSession } from "@/hooks/useSession";
import { useUnreadNotificationCount } from "@/hooks/useInAppNotifications";
import { useAuthStore } from "@/stores/authStore";
import { FeedEntry, FeedItem, SessionFeedGroup } from "@/types/models";

interface FeedSessionCardProps {
  group: SessionFeedGroup;
  currentUserId?: string;
  activeSessionId?: string;
  userId?: string;
}

const FeedSessionCard = React.memo(function FeedSessionCard({
  group,
  currentUserId,
  activeSessionId,
  userId,
}: FeedSessionCardProps) {
  const { mutateAsync: endSession, isPending: isEnding } = useEndSession();
  const { mutateAsync: quickLogDrink } = useQuickLogDrink();
  const isActive = !!activeSessionId && group.session_id === activeSessionId;

  const onEnd = useCallback(() => {
    if (activeSessionId) endSession(activeSessionId);
  }, [endSession, activeSessionId]);

  const onQuickLog = useCallback(
    async (item: FeedItem) => {
      if (!userId || !activeSessionId) return;
      await quickLogDrink({ userId, item, sessionId: activeSessionId });
    },
    [quickLogDrink, userId, activeSessionId]
  );

  return (
    <SessionCard
      group={group}
      currentUserId={currentUserId}
      isActive={isActive}
      onEnd={isActive ? onEnd : undefined}
      isEnding={isActive ? isEnding : undefined}
      onQuickLog={isActive && userId ? onQuickLog : undefined}
    />
  );
});

export default function FeedScreen() {
  const { user } = useAuthStore();
  const router = useRouter();
  const activeSession = useActiveSession();

  const [showStartModal, setShowStartModal] = useState(false);
  const [sessionTitle, setSessionTitle] = useState("");
  const { mutateAsync: startSession, isPending: isStarting } = useStartSession();

  const unreadCount = useUnreadNotificationCount();

  const {
    data,
    isLoading,
    isLoadingError,
    isRefetchError,
    isFetching,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch,
  } = useFeed(user?.id);

  // Only the user's own pull shows the pull-to-refresh spinner; background
  // refreshes show the "Updating…" pill instead.
  const [pulling, setPulling] = useState(false);
  const handlePullRefresh = useCallback(async () => {
    setPulling(true);
    try {
      await refetch();
    } finally {
      setPulling(false);
    }
  }, [refetch]);

  const entries = useMemo<FeedEntry[]>(() => {
    const allEntries = data?.pages.flatMap((p) => p.entries) ?? [];
    const seenKeys = new Set<string>();
    return allEntries.filter((entry) => {
      const key = entry.type === "session" ? `session-${entry.session_id}` : `drink-${entry.item.id}`;
      if (seenKeys.has(key)) return false;
      seenKeys.add(key);
      return true;
    });
  }, [data]);

  const handleEndReached = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) fetchNextPage();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const { visibleKeys, viewabilityProps } = useVisibleItems();

  const renderItem = useCallback(({ item: entry }: { item: FeedEntry }) => {
    if (entry.type === "session") {
      return (
        <FeedSessionCard
          group={entry}
          currentUserId={user?.id}
          activeSessionId={activeSession?.id}
          userId={user?.id}
        />
      );
    }
    return <DrinkCard item={entry.item} currentUserId={user?.id} />;
  }, [user?.id, activeSession?.id]);

  async function handleStartSession() {
    if (!user) return;
    await startSession({ userId: user.id, title: sessionTitle.trim() || undefined });
    setSessionTitle("");
    setShowStartModal(false);
    router.push("/(tabs)/log");
  }

  const topEdges = activeSession ? [] : ["top" as const];

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-background items-center justify-center" edges={topEdges}>
        <ActivityIndicator size="large" color="#f59e0b" />
      </SafeAreaView>
    );
  }

  // Only when there's nothing saved to show; otherwise keep the saved feed up.
  if (isLoadingError) {
    return (
      <SafeAreaView className="flex-1 bg-background" edges={topEdges}>
        <EmptyState
          emoji="😬"
          title="Couldn't load feed"
          subtitle="Check your connection and try again."
          action={<Button label="Retry" onPress={() => refetch()} variant="secondary" />}
        />
      </SafeAreaView>
    );
  }

  return (
    <>
      <Head>
        <title>Feed | Suds</title>
      </Head>
      <SafeAreaView className="flex-1 bg-background" edges={topEdges}>
        <VisibleItemsProvider value={visibleKeys}>
          <FlatList
            data={entries}
            keyExtractor={(entry) =>
              entry.type === "session" ? `session-${entry.session_id}` : `drink-${entry.item.id}`
            }
            renderItem={renderItem}
            ListHeaderComponent={
              <View className="px-4 pt-0 mt-0 pb-3 gap-3">
              <SyncStatusPill
                isFetching={isFetching && !isFetchingNextPage}
                isRefetchError={isRefetchError}
                isPullRefreshing={pulling}
              />
                {/* On web the nav bar above already has the logo and bell. */}
                {Platform.OS !== "web" && (
                  <View>
                    <View className="flex-row items-center justify-between">
                      <Text className="text-2xl font-bold text-foreground"> Suds</Text>
                      <Pressable
                        onPress={() => router.push("/notifications" as never)}
                        hitSlop={8}
                        accessibilityRole="button"
                        accessibilityLabel={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : "Notifications"}
                      >
                        <View>
                          <Ionicons name="notifications-outline" size={24} color={unreadCount > 0 ? "#f59e0b" : "#9ca3af"} />
                          {unreadCount > 0 && (
                            <View className="absolute -top-1 -right-1 bg-primary rounded-full w-4 h-4 items-center justify-center">
                              <Text className="text-white text-[9px] font-bold">
                                {unreadCount > 9 ? "9+" : unreadCount}
                              </Text>
                            </View>
                          )}
                        </View>
                      </Pressable>
                    </View>
                    <Text className="text-muted-foreground text-sm">What your crew is drinking</Text>
                  </View>
                )}

                {/* Night out CTA */}
                {!activeSession && (
                  <Pressable
                    className="bg-primary rounded-2xl px-4 py-3 flex-row items-center justify-between"
                    onPress={() => setShowStartModal(true)}
                    accessibilityRole="button"
                  >
                    <View>
                      <Text className="text-primary-foreground font-bold text-sm">Start a Night Out</Text>
                      <Text className="text-primary-foreground/70 text-xs">Track all your drinks as one session</Text>
                    </View>
                    <Ionicons name="moon" size={24} color="#f9fafb" />
                  </Pressable>
                )}
              </View>
            }
            ListEmptyComponent={
              <EmptyState
                emoji="👀"
                title="Your feed is empty"
                subtitle="Follow some friends or log your first drink."
                action={
                  <View className="gap-3">
                    <Button label="Log a Drink" onPress={() => router.push("/(tabs)/log")} />
                    <Button label="Find Friends" onPress={() => router.push("/(tabs)/search")} variant="secondary" />
                  </View>
                }
              />
            }
            ListFooterComponent={
              isFetchingNextPage ? (
                <View className="py-4 items-center">
                  <ActivityIndicator color="#f59e0b" />
                </View>
              ) : undefined
            }
            onEndReached={handleEndReached}
            onEndReachedThreshold={0.4}
            refreshControl={<RefreshControl refreshing={pulling} onRefresh={handlePullRefresh} tintColor="#f59e0b" />}
            initialNumToRender={6}
            maxToRenderPerBatch={4}
            windowSize={7}
            removeClippedSubviews={Platform.OS !== "web"}
            {...viewabilityProps}
          />
        </VisibleItemsProvider>

        {/* Start session modal */}
        {/* onRequestClose: Escape on web, the back button on Android. The two
            Pressables only catch taps (outside closes, inside doesn't), so
            they're kept out of the tab order. */}
        <Modal
          visible={showStartModal}
          transparent
          animationType="fade"
          onRequestClose={() => setShowStartModal(false)}
        >
          <Pressable
            className="flex-1 bg-black/40 items-center justify-center px-6"
            onPress={() => setShowStartModal(false)}
            accessible={false}
            tabIndex={-1}
          >
            <Pressable
              className="bg-card rounded-3xl p-6 w-full border border-border"
              onPress={(e) => e.stopPropagation()}
              accessible={false}
              tabIndex={-1}
              role="dialog"
              aria-modal
              aria-label="Start a Night Out"
            >
              <Text className="text-xl font-bold text-foreground mb-1">Start a Night Out</Text>
              <Text className="text-muted-foreground text-sm mb-4">
                Give it a name, or leave blank. All drinks you log will be grouped together.
              </Text>
              <TextInput
                className="bg-input border border-border rounded-xl px-4 py-3 text-base text-foreground mb-6"
                placeholder='e.g. "Friday at The Crown"'
                accessibilityLabel="Night out name (optional)"
                placeholderTextColor="#9ca3af"
                value={sessionTitle}
                onChangeText={setSessionTitle}
                autoFocus
                returnKeyType="done"
                onSubmitEditing={handleStartSession}
              />
              <View className="flex-row gap-3">
                <Button
                  label="Cancel"
                  variant="secondary"
                  onPress={() => setShowStartModal(false)}
                  className="flex-1"
                />
                <Button label="Let's go 🌙" loading={isStarting} onPress={handleStartSession} className="flex-1" />
              </View>
            </Pressable>
          </Pressable>
        </Modal>
      </SafeAreaView>
    </>
  );
}
