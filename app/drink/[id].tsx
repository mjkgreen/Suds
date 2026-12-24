import { Ionicons } from "@expo/vector-icons";
import { useQuery } from "@tanstack/react-query";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useRef, useState } from "react";
import { ActivityIndicator, Platform, Pressable, Text, TextInput, View, useWindowDimensions } from "react-native";
import type { TextInputInstance } from "react-native";
import { useColorScheme } from "nativewind";
import { SafeAreaView } from "react-native-safe-area-context";
import { Avatar } from "@/components/common/Avatar";
import { MediaCarousel } from "@/components/common/MediaCarousel";
import { getDrinkMedia } from "@/lib/media";
import { DrinkBadge } from "@/components/drink/DrinkBadge";
import { DrinkIcon } from "@/components/icons/DrinkIcon";
import { useDeleteDrinkLog } from "@/hooks/useDrinkLog";
import { useAddComment, useComments, useDeleteComment } from "@/hooks/useComments";
import { useBlocks } from "@/hooks/useBlocks";
import { useReportContent } from "@/hooks/useReports";
import { useLikers } from "@/hooks/useLikers";
import { AvatarStack } from "@/components/social/AvatarStack";
import { LikersModal } from "@/components/social/LikersModal";
import { CommentComposer } from "@/components/social/CommentComposer";
import { useCommentAutoScroll } from "@/hooks/useCommentAutoScroll";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { MentionText } from "@/components/social/MentionText";
import { TaggedUsersLine } from "@/components/social/TaggedUsersLine";
import { useDrinkTags, useRemoveMyTag } from "@/hooks/useDrinkTags";
import { shareLink } from "@/lib/share";
import { supabase } from "@/lib/supabase";
import { DRINK_TYPE_MAP } from "@/lib/constants";
import { useAuthStore } from "@/stores/authStore";
import { DrinkComment, DrinkLog, DrinkType, Profile } from "@/types/models";
import { relativeTime, formatDateTime } from "@/utils/dateHelpers";
import { getDisplayName, getUsername } from "@/utils/profileHelpers";
import { confirmAction } from "@/lib/dialogs";
import { chooseAction, chooseReportReason } from "@/lib/actionSheet";
import { goBack } from "@/lib/navigation";

export default function DrinkDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuthStore();
  const { mutateAsync: deleteDrink } = useDeleteDrinkLog();
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === "dark";
  const { width } = useWindowDimensions();
  const isDesktop = Platform.OS === "web" && width >= 1024;
  const [commentText, setCommentText] = useState("");
  const [showLikers, setShowLikers] = useState(false);
  const inputRef = useRef<TextInputInstance>(null);

  const { data: comments, isLoading: commentsLoading } = useComments(id);
  const { scrollRef, onComposerFocus, onCommentSent } = useCommentAutoScroll(comments?.length ?? 0);
  const { data: likers } = useLikers(id);
  const { data: taggedUsers = [] } = useDrinkTags(id);
  const removeMyTag = useRemoveMyTag();
  const isTagged = !!user && taggedUsers.some((u) => u.id === user.id);
  const addComment = useAddComment(user?.id);
  const deleteComment = useDeleteComment(user?.id);
  const { block } = useBlocks(user?.id);
  const reportContent = useReportContent(user?.id);

  async function handleSendComment() {
    const trimmed = commentText.trim();
    if (!trimmed || !user || !id) return;
    setCommentText("");
    onCommentSent();
    await addComment.mutateAsync({ drinkLogId: id, content: trimmed });
  }

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["drinkDetail", id],
    queryFn: async () => {
      // maybeSingle: a drink that was deleted, or that you can't see, is "not
      // available" (null), not an error to retry while a spinner runs forever.
      const { data: log, error: logError } = await supabase.from("drink_logs").select("*").eq("id", id!).maybeSingle();
      if (logError) throw logError;
      if (!log) return null;

      const drinkLog = log as unknown as DrinkLog;

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", drinkLog.user_id)
        .single();
      if (profileError) throw profileError;

      return { ...drinkLog, profile: profile as Profile };
    },
    enabled: !!id,
  });

  function handleReportPost() {
    if (!data) return;
    void chooseReportReason("Report this post?").then(
      (reason) => reason && reportContent.mutate({ targetType: "drink_log" as const, targetId: data.id, reason }),
    );
  }

  function handleBlockAuthor() {
    if (!data?.profile) return;
    const username = data.profile.username;
    void confirmAction(
      `Block @${username}?`,
      "You won't see each other's drinks, comments, or likes, and you'll stop following each other.",
      "Block",
      { destructive: true },
    ).then((ok) => {
      if (!ok) return;
      block.mutate(data.user_id);
      goBack(router);
    });
  }

  function handleMoreOptions() {
    void chooseAction("Options", [
      ...(isTagged ? [{ label: "Remove Me from Tags", value: "untag" as const }] : []),
      { label: "Report Post", value: "report" as const },
      { label: "Block User", value: "block" as const, destructive: true },
    ]).then((choice) => {
      if (choice === "untag") removeMyTag.mutate({ drinkLogId: id!, userId: user!.id });
      else if (choice === "report") handleReportPost();
      else if (choice === "block") handleBlockAuthor();
    });
  }

  function handleReportComment(comment: DrinkComment) {
    void chooseReportReason("Report this comment?").then(
      (reason) => reason && reportContent.mutate({ targetType: "comment" as const, targetId: comment.id, reason }),
    );
  }

  async function handleDelete() {
    if (!data || !user) return;
    if (!(await confirmAction("Delete Drink?", "This cannot be undone.", "Delete", { destructive: true }))) return;
    await deleteDrink({ id: data.id, userId: user.id });
    router.replace("/(tabs)/feed");
  }

  if (isLoading) {
    return (
      <SafeAreaView className={`flex-1 bg-background items-center justify-center ${isDark ? "dark" : ""}`}>
        <ActivityIndicator size="large" color="#f59e0b" />
      </SafeAreaView>
    );
  }

  if (!data) {
    return (
      <SafeAreaView className={`flex-1 bg-background items-center justify-center px-8 gap-3 ${isDark ? "dark" : ""}`}>
        <Ionicons name={isError ? "cloud-offline-outline" : "eye-off-outline"} size={48} color="#9ca3af" />
        <Text role="heading" className="text-foreground text-lg font-bold text-center">
          {isError ? "Couldn't load this drink" : "This drink isn't available"}
        </Text>
        <Text className="text-muted-foreground text-sm text-center">
          {isError
            ? "Check your connection and try again."
            : "It may have been deleted, or it's from an account you can't see."}
        </Text>
        <View className="flex-row gap-3 mt-2">
          {isError && (
            <Pressable onPress={() => void refetch()} accessibilityRole="button" className="bg-primary rounded-full px-5 py-2.5">
              <Text className="text-primary-foreground font-semibold">Try again</Text>
            </Pressable>
          )}
          <Pressable onPress={() => goBack(router)} accessibilityRole="button" className="border border-border rounded-full px-5 py-2.5">
            <Text className="text-foreground font-semibold">Go back</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }


  const info = DRINK_TYPE_MAP[data.drink_type as DrinkType] ?? DRINK_TYPE_MAP["other"];
  const isOwner = user?.id === data.user_id;

  return (
    <SafeAreaView className={`flex-1 bg-background ${isDark ? "dark" : ""}`}>
      <View
        className={isDesktop ? "border-l border-r border-border" : ""}
        style={{ flex: 1, width: "100%", maxWidth: isDesktop ? 680 : undefined, alignSelf: "center" }}
      >
      {/* Nav bar */}
      <View className="flex-row items-center justify-between px-4 py-3 border-b border-border">
        <Pressable onPress={() => goBack(router)} accessibilityRole="button" accessibilityLabel="Back" className="p-2">
          <Ionicons name="close" size={24} color="orange" />
        </Pressable>
        <Text className="font-bold text-foreground text-base">Drink</Text>
        <View className="flex-row gap-1">
          <Pressable
            onPress={() =>
              shareLink(`/drink/${data.id}`, `Check out ${getDisplayName(data.profile)}'s ${data.drink_name || info.label} on Suds`)
            }
            className="p-2"
            accessibilityRole="button"
            accessibilityLabel="Share"
          >
            <Ionicons name="paper-plane-outline" size={22} color="orange" />
          </Pressable>
        {isOwner ? (
          <>
            <Pressable
              onPress={() => router.push(`/drink/edit/${data?.id}`)}
              className="p-2"
              accessibilityRole="button"
              accessibilityLabel="Edit drink"
            >
              <Ionicons name="pencil-outline" size={22} color="orange" />
            </Pressable>
            <Pressable onPress={handleDelete} className="p-2" accessibilityRole="button" accessibilityLabel="Delete drink">
              <Ionicons name="trash-outline" size={22} color="#ef4444" />
            </Pressable>
          </>
        ) : (
          <Pressable onPress={handleMoreOptions} className="p-2" accessibilityRole="button" accessibilityLabel="More options">
            <Ionicons name="ellipsis-horizontal" size={22} color="hsl(var(--muted-foreground))" />
          </Pressable>
        )}
        </View>
      </View>

      <KeyboardAwareScrollView
        ref={scrollRef}
        className="flex-1"
        contentContainerStyle={{ padding: 24 }}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="interactive"
      >
        {/* Photos */}
        {(() => {
          const media = getDrinkMedia(data);
          return media.length > 0 ? (
            <View style={{ marginBottom: 20 }}>
              <MediaCarousel media={media} borderRadius={16} />
            </View>
          ) : null;
        })()}

        {/* Drink */}
        <View className="flex-row items-center mb-4">
          <View
            style={{ backgroundColor: info.color + "15" }}
            className="w-16 h-16 rounded-2xl items-center justify-center mr-4"
          >
            <DrinkIcon type={data.drink_type as DrinkType} size={36} color={info.color} />
          </View>
          <View className="flex-1">
            <Text className="text-2xl font-bold text-foreground">{data.event_name || info.label}</Text>
            {data.drink_name ? <Text className="text-foreground text-base mt-0.5">{data.drink_name}</Text> : null}
            {data.brand ? <Text className="text-muted-foreground text-lg mt-0.5">{data.brand}</Text> : null}
          </View>
          <View>
            {data.rating ? (
              <View className="flex-row items-center">
                <Text className="text-foreground font-bold">{data.rating}/10 </Text>
              </View>
            ) : null}
          </View>
        </View>

        {/* Meta */}
        <View className="bg-card  rounded-2xl p-4 gap-3 mb-4">
          <View className="flex-row items-center">
            <View className="flex-row items-center">
              <Ionicons name="beaker-outline" size={18} color="hsl(var(--muted-foreground))" />
              <Text className="text-muted-foreground ml-2">
                <Text className="font-semibold text-foreground">{data.quantity}</Text> standard drink
                {data.quantity !== 1 ? "s" : ""}
              </Text>
            </View>
            <View className="flex-row items-center">
              <Ionicons name="time-outline" size={18} color="hsl(var(--muted-foreground))" />
              <Text className="text-muted-foreground ml-2">{formatDateTime(data.logged_at)}</Text>
            </View>
          </View>
          {data.location_name && (
            <View className="flex-row items-center">
              <Ionicons name="location-outline" size={18} color="hsl(var(--muted-foreground))" />
              <Text className="text-muted-foreground ml-2">{data.location_name}</Text>
            </View>
          )}
        </View>

        {/* Notes */}
        {data.notes && (
          <View className="mb-4">
            <Text className="text-muted-foreground text-xs font-semibold uppercase tracking-wide mb-1">Notes</Text>
            <MentionText className="text-foreground text-base">{data.notes}</MentionText>
          </View>
        )}

        {/* Tagged people */}
        {taggedUsers.length > 0 && (
          <View className="mb-4 flex-row items-center flex-wrap gap-2">
            <TaggedUsersLine users={taggedUsers} className="text-base" />
            {isTagged && (
              <Pressable
                onPress={() => removeMyTag.mutate({ drinkLogId: id!, userId: user!.id })}
                disabled={removeMyTag.isPending}
                hitSlop={6}
              >
                <Text className="text-muted-foreground text-xs underline">Remove me</Text>
              </Pressable>
            )}
          </View>
        )}

        {/* Author */}
        {data.profile && (
          <Pressable
            className="flex-row items-center mt-2 p-3 bg-card rounded-2xl"
            onPress={() => router.push(`/user/${data.profile?.id}`)}
          >
            <Avatar uri={data.profile.avatar_url} name={data.profile.display_name ?? data.profile.username} size={38} />
            <View className="ml-3">
              <Text className="font-semibold text-foreground">
                {data.profile.display_name ?? data.profile.username}
              </Text>
              <Text className="text-muted-foreground text-xs">@{data.profile.username}</Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={18}
              color="hsl(var(--muted-foreground))"
              style={{ marginLeft: "auto" }}
            />
          </Pressable>
        )}

        {/* Likers */}
        {likers && likers.length > 0 && (
          <View className="mt-6">
            <Text className="text-muted-foreground text-xs font-semibold uppercase tracking-wide mb-3">Liked by</Text>
            <AvatarStack
              profiles={likers}
              totalCount={likers.length}
              onPress={() => setShowLikers(true)}
              size={32}
              max={3}
            />
            <LikersModal
              drinkLogId={id!}
              visible={showLikers}
              onClose={() => setShowLikers(false)}
              currentUserId={user?.id}
            />
          </View>
        )}

        {/* Comments */}
        <View className="mt-6">
          <Text className="text-muted-foreground text-xs font-semibold uppercase tracking-wide mb-3">
            Comments {comments && comments.length > 0 ? `(${comments.length})` : ""}
          </Text>

          {commentsLoading ? (
            <ActivityIndicator color="#f59e0b" />
          ) : comments && comments.length > 0 ? (
            <View className="gap-4">
              {comments.map((comment) => (
                <CommentRow
                  key={comment.id}
                  comment={comment}
                  isOwn={comment.user_id === user?.id}
                  onDelete={() => deleteComment.mutate({ commentId: comment.id, drinkLogId: id! })}
                  isDeleting={deleteComment.isPending && (deleteComment.variables as any)?.commentId === comment.id}
                  onReport={() => handleReportComment(comment)}
                  onNavigate={(userId) => router.push(`/user/${userId}`)}
                />
              ))}
            </View>
          ) : (
            <Text className="text-muted-foreground text-sm">No comments yet.</Text>
          )}

        </View>
      </KeyboardAwareScrollView>

      {/* Comment box, pinned above the keyboard */}
      {user && (
        <CommentComposer
          ref={inputRef}
          value={commentText}
          onChangeText={setCommentText}
          onSend={handleSendComment}
          onFocus={onComposerFocus}
          isSending={addComment.isPending}
        />
      )}
      </View>
    </SafeAreaView>
  );
}

interface CommentRowProps {
  comment: DrinkComment;
  isOwn: boolean;
  onDelete: () => void;
  isDeleting: boolean;
  onReport: () => void;
  onNavigate: (userId: string) => void;
}

function CommentRow({ comment, isOwn, onDelete, isDeleting, onReport, onNavigate }: CommentRowProps) {
  const profile = comment.profile;
  return (
    <View className="flex-row gap-3">
      <Pressable onPress={() => onNavigate(comment.user_id)}>
        <Avatar uri={profile?.avatar_url} name={getDisplayName(profile)} size={32} />
      </Pressable>
      <View className="flex-1">
        <View className="flex-row items-center gap-1.5 flex-wrap">
          <Pressable onPress={() => onNavigate(comment.user_id)}>
            <Text className="text-foreground font-semibold text-sm">{getDisplayName(profile)}</Text>
          </Pressable>
          <Text className="text-muted-foreground text-xs">@{getUsername(profile)}</Text>
          <Text className="text-muted-foreground text-xs">· {relativeTime(comment.created_at)}</Text>
        </View>
        <MentionText className="text-foreground text-sm mt-0.5 leading-5">{comment.content}</MentionText>
      </View>
      {isOwn ? (
        <Pressable onPress={onDelete} disabled={isDeleting} hitSlop={8} className="pt-0.5">
          {isDeleting ? (
            <ActivityIndicator size="small" color="gray" />
          ) : (
            <Ionicons name="trash-outline" size={15} color="gray" />
          )}
        </Pressable>
      ) : (
        <Pressable onPress={onReport} hitSlop={8} className="pt-0.5">
          <Ionicons name="flag-outline" size={15} color="gray" />
        </Pressable>
      )}
    </View>
  );
}
