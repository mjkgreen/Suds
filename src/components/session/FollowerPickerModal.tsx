import { Ionicons } from "@expo/vector-icons";
import React, { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Modal,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";
import { useColorScheme } from "nativewind";
import { Avatar } from "@/components/common/Avatar";
import { ShareInviteLinkSection } from "@/components/invite/ShareInviteLinkSection";
import { useFollowing } from "@/hooks/useFollow";
import { useInviteToSession } from "@/hooks/useSessionMembers";
import { useAuthStore } from "@/stores/authStore";
import { Profile, SessionInvite, SessionMember } from "@/types/models";
import { getDisplayName, getUsername } from "@/utils/profileHelpers";

interface FollowerPickerModalProps {
  visible: boolean;
  onClose: () => void;
  sessionId: string;
  sessionTitle?: string | null;
  currentInvites: SessionInvite[];
  currentMembers: SessionMember[];
}

interface FollowerRowProps {
  item: Profile;
  isMember: boolean;
  isInvited: boolean;
  isInFlight: boolean;
  isSending: boolean;
  onInvite: (profile: Profile) => void;
}

const FollowerRow = React.memo(function FollowerRow({
  item,
  isMember,
  isInvited,
  isInFlight,
  isSending,
  onInvite,
}: FollowerRowProps) {
  return (
    <View className="flex-row items-center gap-3">
      <Avatar uri={item.avatar_url} name={getDisplayName(item)} size={44} />
      <View className="flex-1">
        <Text className="text-foreground font-semibold text-sm">
          {getDisplayName(item)}
        </Text>
        <Text className="text-muted-foreground text-xs">
          @{getUsername(item)}
        </Text>
      </View>
      {isMember ? (
        <View className="px-3 py-1.5 rounded-full bg-muted">
          <Text className="text-muted-foreground text-xs font-semibold">In session</Text>
        </View>
      ) : isInvited ? (
        <View className="px-3 py-1.5 rounded-full border border-border">
          <Text className="text-muted-foreground text-xs font-semibold">Invited</Text>
        </View>
      ) : (
        <Pressable
          onPress={() => onInvite(item)}
          disabled={isInFlight || isSending}
          accessibilityRole="button"
          accessibilityLabel={`Invite ${item.display_name ?? item.username}`}
          className="flex-row items-center gap-1 bg-primary rounded-full px-3 py-1.5 active:opacity-70"
        >
          {isInFlight ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <>
              <Ionicons name="paper-plane-outline" size={12} color="#fff" />
              <Text className="text-white text-xs font-semibold">Invite</Text>
            </>
          )}
        </Pressable>
      )}
    </View>
  );
});

const FollowerSeparator = () => <View className="h-3" />;

export function FollowerPickerModal({
  visible,
  onClose,
  sessionId,
  sessionTitle,
  currentInvites,
  currentMembers,
}: FollowerPickerModalProps) {
  const { user } = useAuthStore();
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === "dark";
  const [search, setSearch] = useState("");

  const { data: following, isLoading } = useFollowing(visible ? user?.id : undefined);
  const { mutate: sendInvite, isPending: isSending } = useInviteToSession();

  // Track which invitee IDs are currently in-flight so button updates immediately
  const [pendingIds, setPendingIds] = useState<Set<string>>(new Set());

  const memberIds = useMemo(() => new Set(currentMembers.map((m) => m.user_id)), [currentMembers]);
  const invitedIds = useMemo(
    () =>
      new Set(
        currentInvites
          .filter((i) => i.status === "pending" || i.status === "accepted")
          .map((i) => i.invitee_id)
      ),
    [currentInvites]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return (following ?? []) as Profile[];
    return ((following ?? []) as Profile[]).filter((p) => {
      const name = getDisplayName(p)?.toLowerCase() ?? "";
      const uname = (p.username ?? "").toLowerCase();
      return name.includes(q) || uname.includes(q);
    });
  }, [following, search]);

  const handleInvite = useCallback((profile: Profile) => {
    setPendingIds((prev) => new Set(prev).add(profile.id));
    sendInvite(
      { sessionId, inviteeId: profile.id },
      {
        onSettled: () =>
          setPendingIds((prev) => {
            const next = new Set(prev);
            next.delete(profile.id);
            return next;
          }),
      }
    );
  }, [sessionId, sendInvite]);

  const renderItem = useCallback(({ item }: { item: Profile }) => (
    <FollowerRow
      item={item}
      isMember={memberIds.has(item.id)}
      isInvited={invitedIds.has(item.id)}
      isInFlight={pendingIds.has(item.id)}
      isSending={isSending}
      onInvite={handleInvite}
    />
  ), [memberIds, invitedIds, pendingIds, isSending, handleInvite]);

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View className={`flex-1 bg-background ${isDark ? "dark" : ""}`}>
        {/* Header */}
        <View className="flex-row items-center justify-between px-4 py-3 border-b border-border">
          <Text className="text-foreground font-semibold text-base">Invite to Session</Text>
          <Pressable onPress={onClose} hitSlop={8} accessibilityRole="button" accessibilityLabel="Close">
            <Ionicons name="close" size={22} color={isDark ? "#9ca3af" : "#6b7280"} />
          </Pressable>
        </View>

        {/* Anyone, on Suds or not */}
        <View className="px-4 pt-4">
          <ShareInviteLinkSection kind="session" sessionId={sessionId} sessionTitle={sessionTitle} enabled={visible} />
        </View>

        {/* Search */}
        <View className="px-4 py-3 border-b border-border">
          <View className="flex-row items-center bg-muted rounded-xl px-3 gap-2">
            <Ionicons name="search-outline" size={16} color={isDark ? "#9ca3af" : "#6b7280"} />
            <TextInput
              value={search}
              onChangeText={setSearch}
              placeholder="Search following…"
              placeholderTextColor={isDark ? "#6b7280" : "#9ca3af"}
              className="flex-1 text-foreground text-sm py-2"
              autoCapitalize="none"
              autoCorrect={false}
            />
            {search.length > 0 && (
              <Pressable onPress={() => setSearch("")} hitSlop={8}>
                <Ionicons name="close-circle" size={16} color={isDark ? "#9ca3af" : "#6b7280"} />
              </Pressable>
            )}
          </View>
        </View>

        {/* List */}
        {isLoading ? (
          <View className="flex-1 items-center justify-center">
            <ActivityIndicator color="#f59e0b" />
          </View>
        ) : (
          <FlatList
            data={filtered}
            keyExtractor={(p) => p.id}
            contentContainerStyle={{ padding: 16 }}
            ListEmptyComponent={
              <Text className="text-muted-foreground text-sm text-center mt-12">
                {search ? "No results." : "You're not following anyone yet."}
              </Text>
            }
            ItemSeparatorComponent={FollowerSeparator}
            renderItem={renderItem}
          />
        )}
      </View>
    </Modal>
  );
}
