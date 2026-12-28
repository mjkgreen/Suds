import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback } from 'react';
import { ActivityIndicator, FlatList, Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Avatar } from '@/components/common/Avatar';
import { FollowButton } from '@/components/social/FollowButton';
import { useFollowing, useFollowStatus } from '@/hooks/useFollow';
import { useProfile } from '@/hooks/useProfile';
import { useAuthStore } from '@/stores/authStore';
import { useColorScheme } from 'nativewind';
import { Profile } from '@/types/models';
import { getDisplayName, getUsername } from '@/utils/profileHelpers';
import { goBack } from '@/lib/navigation';

const FollowingRow = React.memo(function FollowingRow({ item, currentUserId }: { item: Profile; currentUserId?: string }) {
  const router = useRouter();
  return (
    <Pressable
      className="flex-row items-center px-6 py-4 border-b border-border bg-background active:bg-accent"
      onPress={() => router.push(`/user/${item.id}`)}
      accessibilityRole="link"
      accessibilityLabel={`${getDisplayName(item)}, @${getUsername(item)}`}
    >
      <Avatar uri={item.avatar_url} name={getDisplayName(item)} size={48} />
      <View className="flex-1 ml-4 justify-center">
        <Text className="text-foreground font-bold text-base">{getDisplayName(item)}</Text>
        <Text className="text-muted-foreground text-sm">@{getUsername(item)}</Text>
      </View>
      {/* Follow from the list, without opening each profile first. */}
      {currentUserId && <FollowButton targetProfile={item} currentUserId={currentUserId} />}
    </Pressable>
  );
});

export default function FollowingScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';

  const { user: currentUser } = useAuthStore();
  const { data: targetProfile } = useProfile(id);
  const { data: followStatus = 'none' } = useFollowStatus(currentUser?.id, id);
  // Private accounts hide their follower/following lists from non-approved viewers.
  const locked =
    !!targetProfile?.is_private && id !== currentUser?.id && followStatus !== 'following';

  const { data: following, isLoading } = useFollowing(locked ? undefined : id);

  const renderItem = useCallback(({ item }: { item: Profile }) => (
    <FollowingRow item={item} currentUserId={currentUser?.id} />
  ), [currentUser?.id]);

  if (isLoading) {
    return (
      <SafeAreaView className={`flex-1 bg-background items-center justify-center ${isDark ? 'dark' : ''}`}>
        <ActivityIndicator size="large" color="#f59e0b" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className={`flex-1 bg-background ${isDark ? 'dark' : ''}`}>
      <View className="flex-row items-center px-4 py-3 bg-background border-b border-border">
        <Pressable onPress={() => goBack(router)} accessibilityRole="button" accessibilityLabel="Back" className="p-2 mr-2">
          <Ionicons name="arrow-back" size={22} color="orange" />
        </Pressable>
        <Text className="font-bold text-foreground text-base flex-1">Following</Text>
      </View>
      {locked ? (
        <View className="py-16 items-center flex-1 px-8">
          <Text className="text-3xl mb-2">🔒</Text>
          <Text className="text-foreground text-base font-semibold">This account is private</Text>
          <Text className="text-muted-foreground text-sm mt-1 text-center">
            Follow this account to see who they follow.
          </Text>
        </View>
      ) : (
        <FlatList
          data={following as Profile[] ?? []}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          ListEmptyComponent={
            <View className="py-16 items-center flex-1 justify-center">
              <Text className="text-muted-foreground text-base">Not following anyone yet.</Text>
            </View>
          }
          contentContainerStyle={{ paddingBottom: 32 }}
        />
      )}
    </SafeAreaView>
  );
}
