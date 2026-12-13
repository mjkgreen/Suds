import { Ionicons } from "@expo/vector-icons";
import { useQuery } from "@tanstack/react-query";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useMemo, useRef, useState, useEffect } from "react";
import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from "react-native";
import type { TextInputInstance } from "react-native";
import { useColorScheme } from "nativewind";
import { SafeAreaView } from "react-native-safe-area-context";
import { Avatar } from "@/components/common/Avatar";
import { MediaCarousel } from "@/components/common/MediaCarousel";
import { CommentComposer } from "@/components/social/CommentComposer";
import { useCommentAutoScroll } from "@/hooks/useCommentAutoScroll";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { MentionText } from "@/components/social/MentionText";
import { getDrinkMedia } from "@/lib/media";
import { DrinkIcon } from "@/components/icons/DrinkIcon";
import { NightOutBACProfile } from "@/components/session/NightOutBACProfile";
import { useAddComment, useComments, useDeleteComment } from "@/hooks/useComments";
import { useDeleteSession, useEndSession, useLeaveSession } from "@/hooks/useSession";
import { useDeleteDrinkLog, useRemoveDrinkFromSession } from "@/hooks/useDrinkLog";
import { useSessionMembers } from "@/hooks/useSessionMembers";
import { supabase } from "@/lib/supabase";
import { drinkTotal } from "@/lib/drinkCounts";
import { DRINK_TYPE_MAP } from "@/lib/constants";
import { useAuthStore } from "@/stores/authStore";
import {
  DrinkComment,
  DrinkLog,
  DrinkType,
  Profile,
  Session,
  SessionMember,
} from "@/types/models";
import {
  formatDate,
  formatDateTime,
  formatDuration,
  formatTime,
  relativeTime,
} from "@/utils/dateHelpers";
import { formatMemberNames, getDisplayName, getUsername } from "@/utils/profileHelpers";
import { goBack } from "@/lib/navigation";

export default function SessionDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuthStore();
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === "dark";
  const { width } = useWindowDimensions();
  const isDesktop = Platform.OS === "web" && width >= 1024;
  const [commentText, setCommentText] = useState("");
  const inputRef = useRef<TextInputInstance>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["sessionDetail", id],
    queryFn: async () => {
      const { data: session, error: sessionError } = await supabase
        .from("sessions")
        .select("*")
        .eq("id", id!)
        .single();
      if (sessionError) throw sessionError;

      const { data: drinks, error: drinksError } = await supabase
        .from("drink_logs")
        .select("*")
        .eq("session_id", id!)
        .order("logged_at", { ascending: true });
      if (drinksError) throw drinksError;

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", (session as Session).user_id)
        .single();
      if (profileError) throw profileError;

      return {
        session: session as Session,
        drinks: (drinks ?? []) as DrinkLog[],
        profile: profile as Profile,
      };
    },
    enabled: !!id,
    refetchInterval: (query) => (query.state.data?.session.ended_at ? false : 15_000),
  });

  const { data: members } = useSessionMembers(id);
  const { mutateAsync: endSession, isPending: isEnding } = useEndSession();
  const { mutateAsync: leaveSession, isPending: isLeaving } = useLeaveSession();
  const { mutateAsync: deleteSession, isPending: isDeleting } = useDeleteSession();
  const { mutateAsync: removeDrinkFromSession } = useRemoveDrinkFromSession();
  const { mutate: deleteDrink } = useDeleteDrinkLog();
  const [confirmAction, setConfirmAction] = useState(false);

  const myMembership = useMemo(
    () => members?.find((m) => m.user_id === user?.id),
    [members, user?.id]
  );

  const isActive = !data?.session.ended_at;
  const isHost = myMembership?.role === "host";
  const canEnd = isActive && isHost;
  const canLeave = isActive && myMembership?.role === "guest";

  const [currentTime, setCurrentTime] = useState(() => new Date());
  useEffect(() => {
    if (!isActive) return;
    setCurrentTime(new Date());
    const interval = setInterval(() => setCurrentTime(new Date()), 30000);
    return () => clearInterval(interval);
  }, [isActive]);
  const isPendingAction = isEnding || isLeaving || isDeleting;

  function handleDeleteSession() {
    if (!data) return;
    const sessionId = data.session.id;
    const myDrinks = data.drinks.filter((d) => d.user_id === user?.id);
    const othersHaveDrinks = data.drinks.some((d) => d.user_id !== user?.id);
    const intro = isActive
      ? "This will end the night out for all members and permanently delete it."
      : "This will permanently delete this night out.";
    const othersNote = othersHaveDrinks ? " Other members' drinks stay in their own history." : "";

    async function remove(deleteOwnDrinks: boolean) {
      await deleteSession({ sessionId, deleteOwnDrinks });
      router.replace("/(tabs)/feed");
    }

    // Nothing of yours to keep or delete: a plain confirm.
    if (myDrinks.length === 0) {
      const message = `${intro}${othersNote} This cannot be undone.`;
      if (Platform.OS === "web") {
        if (window.confirm(`Delete Night Out?\n\n${message}`)) void remove(false);
        return;
      }
      Alert.alert("Delete Night Out?", message, [
        { text: "Cancel", style: "cancel" },
        { text: "Delete", style: "destructive", onPress: () => void remove(false) },
      ]);
      return;
    }

    const count = myDrinks.length === 1 ? "your drink" : `your ${myDrinks.length} drinks`;
    const message =
      `${intro} Do you also want to delete ${count} from it? ` +
      `If you keep them, they stay in your history as separate drinks.${othersNote} This cannot be undone.`;

    // Web can't show a multi-button Alert: ask twice instead.
    if (Platform.OS === "web") {
      if (!window.confirm(`Delete Night Out?\n\n${intro}${othersNote} This cannot be undone.`)) return;
      const deleteMine = window.confirm(
        `Also delete ${count} from this night out?\n\nOK deletes them. Cancel keeps them in your history as separate drinks.`
      );
      void remove(deleteMine);
      return;
    }

    Alert.alert("Delete Night Out?", message, [
      { text: "Cancel", style: "cancel" },
      { text: "Keep My Drinks", onPress: () => void remove(false) },
      { text: "Delete My Drinks Too", style: "destructive", onPress: () => void remove(true) },
    ]);
  }

  // Web can't show a multi-button Alert, so the choice opens inline there.
  const [drinkActionsFor, setDrinkActionsFor] = useState<string | null>(null);

  function handleRemoveDrink(drink: DrinkLog) {
    if (!user || !id) return;
    if (Platform.OS === "web") {
      setDrinkActionsFor((cur) => (cur === drink.id ? null : drink.id));
      return;
    }
    // "Remove" only unlinks the drink, so it shows up again as its own entry
    // in the feed. Offer a real delete alongside it.
    Alert.alert(
      "Remove this drink?",
      "Remove it from this night out (it stays in your history as a separate drink), or delete it entirely.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Remove from Night Out",
          onPress: () => removeDrinkFromSession({ id: drink.id, sessionId: id, userId: user.id }),
        },
        {
          text: "Delete Drink",
          style: "destructive",
          onPress: () => deleteDrink({ id: drink.id, userId: user.id, sessionId: id }),
        },
      ]
    );
  }

  async function handleEndOrLeave() {
    if (!data || !user?.id) return;
    if (!confirmAction) {
      setConfirmAction(true);
      setTimeout(() => setConfirmAction(false), 3000);
      return;
    }
    if (canEnd) {
      await endSession(data.session.id);
    } else if (canLeave) {
      await leaveSession({ sessionId: data.session.id, userId: user.id });
    }
    setConfirmAction(false);
    goBack(router);
  }

  const memberMap = useMemo(() => {
    const map = new Map<string, SessionMember>();
    (members ?? []).forEach((m) => map.set(m.user_id, m));
    return map;
  }, [members]);

  const memberBreakdowns = useMemo(() => {
    if (!members || members.length <= 1 || !data) return [];
    return members.map((m) => {
      const mDrinks = data.drinks.filter((d) => d.user_id === m.user_id);
      const mTotal = drinkTotal(mDrinks);
      const mTypes = [...new Set(mDrinks.map((d) => d.drink_type))];
      return { member: m, drinkCount: mTotal, drinkTypes: mTypes };
    });
  }, [members, data]);

  const representativeDrinkId = data?.drinks[0]?.id;
  const { data: comments, isLoading: commentsLoading } = useComments(representativeDrinkId);
  const { scrollRef, onComposerFocus, onCommentSent } = useCommentAutoScroll(comments?.length ?? 0);
  const addComment = useAddComment(user?.id);
  const deleteComment = useDeleteComment(user?.id);

  async function handleSendComment() {
    const trimmed = commentText.trim();
    if (!trimmed || !user || !representativeDrinkId) return;
    setCommentText("");
    onCommentSent();
    await addComment.mutateAsync({ drinkLogId: representativeDrinkId, content: trimmed });
  }

  if (isLoading || !data) {
    return (
      <SafeAreaView
        className={`flex-1 bg-background items-center justify-center ${isDark ? "dark" : ""}`}
      >
        <ActivityIndicator size="large" color="#f59e0b" />
      </SafeAreaView>
    );
  }

  const { session, drinks, profile } = data;
  const isMultiMember = (members?.length ?? 1) > 1;

  // Alcoholic drinks by quantity — the same count as the profile and BAC.
  const totalQuantity = drinkTotal(drinks);
  const locations = [
    ...new Set(drinks.map((d) => d.location_name).filter(Boolean)),
  ] as string[];
  const drinkTypes = [...new Set(drinks.map((d) => d.drink_type))];
  const media = drinks.flatMap((d) => getDrinkMedia(d).slice(0, 1));
  const duration = formatDuration(session.started_at, session.ended_at ?? currentTime.toISOString());
  const hoursElapsed =
    ((session.ended_at ? new Date(session.ended_at) : currentTime).getTime() -
      new Date(session.started_at).getTime()) /
    (1000 * 60 * 60);
  const drinksPerHour =
    hoursElapsed >= 0.25 && totalQuantity > 0
      ? (totalQuantity / hoursElapsed).toFixed(1)
      : "—";

  // My own drinks only (for BAC)
  const myDrinks = drinks.filter((d) => d.user_id === user?.id);

  return (
    <SafeAreaView className={`flex-1 bg-background ${isDark ? "dark" : ""}`}>
      <View
        className={isDesktop ? "border-l border-r border-border" : ""}
        style={{
          flex: 1,
          width: "100%",
          maxWidth: isDesktop ? 680 : undefined,
          alignSelf: "center",
        }}
      >
        {/* Nav bar */}
        <View className="flex-row items-center justify-between px-4 py-3 border-b border-border">
          <Pressable onPress={() => goBack(router)} accessibilityRole="button" accessibilityLabel="Back" className="p-2">
            <Ionicons name="close" size={24} color="orange" />
          </Pressable>
          <Text className="font-bold text-foreground text-base">Night Out</Text>

          {/* End / Leave action */}
          {(canEnd || canLeave) && (
            <Pressable
              onPress={handleEndOrLeave}
              disabled={isPendingAction}
              className="flex-row items-center gap-1 bg-red-500/10 border border-red-500/30 rounded-full px-3 py-1.5"
            >
              {isPendingAction ? (
                <ActivityIndicator size="small" color="#ef4444" />
              ) : (
                <>
                  <Ionicons
                    name={canEnd ? "stop-circle-outline" : "exit-outline"}
                    size={14}
                    color="#ef4444"
                  />
                  <Text className="text-red-500 text-xs font-bold">
                    {confirmAction ? "Tap again" : canEnd ? "End" : "Leave"}
                  </Text>
                </>
              )}
            </Pressable>
          )}
          {/* Delete button — hosts only, ended sessions */}
          {isHost && !isActive && (
            <Pressable onPress={handleDeleteSession} disabled={isDeleting} className="p-2">
              {isDeleting ? (
                <ActivityIndicator size="small" color="#ef4444" />
              ) : (
                <Ionicons name="trash-outline" size={20} color="#ef4444" />
              )}
            </Pressable>
          )}
          {!(canEnd || canLeave) && !(isHost && !isActive) && <View className="w-10" />}
        </View>

          <KeyboardAwareScrollView
            ref={scrollRef}
            className="flex-1"
            contentContainerStyle={{ padding: 24 }}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="interactive"
          >
            {/* Photos carousel */}
            {media.length > 0 && (
              <MediaCarousel media={media} borderRadius={16} />
            )}

            {/* Title + time */}
            <View className="mt-4 mb-4">
              <View className="flex-row items-center gap-2 mb-1">
                {isActive && (
                  <View className="flex-row items-center gap-1.5">
                    <View className="w-2 h-2 rounded-full bg-primary" />
                    <Text className="text-primary text-xs font-semibold">In progress</Text>
                  </View>
                )}
              </View>
              <Text className="text-2xl font-bold text-foreground mb-1">
                {session.title ?? "Night Out"}
              </Text>
              <Text className="text-muted-foreground text-sm">
                {formatDate(session.started_at)}
                {" · "}
                {formatTime(session.started_at)}
                {session.ended_at ? ` – ${formatTime(session.ended_at)}` : " · ongoing"}
              </Text>
              {members && members.length > 1 && (
                <Text className="text-sm text-muted-foreground mt-0.5">
                  with {formatMemberNames(members.filter((m) => m.user_id !== user?.id))}
                </Text>
              )}
            </View>

            {/* Members row (multi-participant) */}
            {isMultiMember && members && (
              <View className="bg-card rounded-2xl p-4 mb-4">
                <Text className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">
                  Members ({members.length})
                </Text>
                <View className="flex-row flex-wrap gap-3">
                  {members.map((m) => (
                    <Pressable
                      key={m.user_id}
                      className="items-center gap-1.5"
                      onPress={() => router.push(`/user/${m.user_id}`)}
                    >
                      <View className="relative">
                        <Avatar
                          uri={m.avatar_url}
                          name={m.display_name ?? m.username}
                          size={44}
                        />
                        {m.role === "host" && (
                          <View className="absolute -bottom-1 -right-1 bg-primary rounded-full w-4 h-4 items-center justify-center">
                            <Ionicons name="star" size={9} color="#fff" />
                          </View>
                        )}
                      </View>
                      <Text className="text-foreground text-xs font-medium text-center" numberOfLines={1}>
                        {m.display_name ?? m.username ?? "?"}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            )}

            {/* Group stats */}
            <View className="bg-card rounded-2xl p-4 mb-4">
              {isMultiMember && (
                <Text className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">
                  Group Stats
                </Text>
              )}
              <View className="flex-row justify-around">
                <View className="items-center">
                  <Text className="text-xl font-bold text-primary">{totalQuantity}</Text>
                  <Text className="text-xs text-muted-foreground">drinks</Text>
                </View>
                <View className="items-center">
                  <Text className="text-xl font-bold text-primary">{duration}</Text>
                  <Text className="text-xs text-muted-foreground">duration</Text>
                </View>
                <View className="items-center">
                  <Text className="text-xl font-bold text-primary">{drinksPerHour}</Text>
                  <Text className="text-xs text-muted-foreground">per hour</Text>
                </View>
                {locations.length > 0 && (
                  <View className="items-center">
                    <Text className="text-xl font-bold text-primary">{locations.length}</Text>
                    <Text className="text-xs text-muted-foreground">
                      {locations.length === 1 ? "spot" : "spots"}
                    </Text>
                  </View>
                )}
              </View>
            </View>

            {/* Per-member breakdown */}
            {isMultiMember && memberBreakdowns.length > 0 && (
              <View className="bg-card rounded-2xl p-4 mb-4 gap-3">
                <Text className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                  Per Person
                </Text>
                {memberBreakdowns.map(({ member, drinkCount, drinkTypes: mTypes }) => (
                  <View key={member.user_id} className="flex-row items-center gap-3">
                    <Avatar
                      uri={member.avatar_url}
                      name={member.display_name ?? member.username}
                      size={34}
                    />
                    <View className="flex-1">
                      <Text className="text-foreground text-sm font-semibold">
                        {member.display_name ?? member.username ?? "Unknown"}
                        {member.user_id === user?.id && (
                          <Text className="text-muted-foreground font-normal"> (you)</Text>
                        )}
                      </Text>
                      <View className="flex-row items-center gap-2 mt-0.5 flex-wrap">
                        {mTypes.map((t) => {
                          const info = DRINK_TYPE_MAP[t as DrinkType] ?? DRINK_TYPE_MAP["other"];
                          return (
                            <DrinkIcon
                              key={t}
                              type={t as DrinkType}
                              size={13}
                              color={info.color}
                            />
                          );
                        })}
                      </View>
                    </View>
                    <View className="items-end">
                      <Text className="text-primary font-bold text-base">{drinkCount}</Text>
                      <Text className="text-muted-foreground text-xs">drinks</Text>
                    </View>
                  </View>
                ))}
              </View>
            )}

            {/* Drink types */}
            <View className="flex-row gap-2 flex-wrap mb-4">
              {drinkTypes.map((type) => {
                const info = DRINK_TYPE_MAP[type as DrinkType] ?? DRINK_TYPE_MAP["other"];
                // Sum quantities: one log of 2 beers is 2 beers, not 1.
                const count = drinks
                  .filter((d) => d.drink_type === type)
                  .reduce((sum, d) => sum + Number(d.quantity), 0);
                return (
                  <View
                    key={type}
                    className="flex-row items-center bg-accent rounded-full px-3 py-1.5 gap-1.5"
                  >
                    <DrinkIcon type={type as DrinkType} size={18} color={info.color} />
                    <Text className="text-sm text-muted-foreground font-medium">
                      {info.label} ×{count}
                    </Text>
                  </View>
                );
              })}
            </View>

            {/* Locations */}
            {locations.length > 0 && (
              <View className="flex-row items-center gap-1.5 mb-4">
                <Ionicons name="location-outline" size={14} color="gray" />
                <Text className="text-muted-foreground text-sm">{locations.join(" → ")}</Text>
              </View>
            )}

            {/* BAC Profile — filtered to current user's drinks only */}
            {myDrinks.length > 0 && user?.id && (
              <View>
                {isMultiMember && (
                  <Text className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
                    Your BAC
                  </Text>
                )}
                <NightOutBACProfile session={session} drinks={myDrinks} />
              </View>
            )}

            {/* Drinks list */}
            <Text className="text-muted-foreground text-xs font-semibold uppercase tracking-wide mb-3">
              Drinks ({totalQuantity})
            </Text>
            <View className="bg-card rounded-2xl p-4 gap-3 mb-4">
              {drinks.map((drink) => {
                const info =
                  DRINK_TYPE_MAP[drink.drink_type as DrinkType] ?? DRINK_TYPE_MAP["other"];
                const author = memberMap.get(drink.user_id);
                const showAuthor = isMultiMember && !!author;
                const isOwnDrink = drink.user_id === user?.id;
                return (
                  <View key={drink.id} className="gap-2">
                  <View className="flex-row items-center gap-2">
                    <Pressable
                      className="flex-row items-center gap-3 flex-1"
                      onPress={() => router.push(`/drink/${drink.id}`)}
                    >
                      <View
                        style={{ backgroundColor: info.color + "15" }}
                        className="w-10 h-10 rounded-xl items-center justify-center"
                      >
                        <DrinkIcon
                          type={drink.drink_type as DrinkType}
                          size={22}
                          color={info.color}
                        />
                      </View>
                      <View className="flex-1">
                        <Text className="text-foreground text-sm font-medium">
                          {drink.drink_name || drink.event_name || info.label}
                          {drink.quantity !== 1 && (
                            <Text className="text-muted-foreground font-normal">
                              {" "}
                              ×{drink.quantity}
                            </Text>
                          )}
                          {drink.brand ? (
                            <Text className="text-muted-foreground font-normal">
                              {" "}
                              · {drink.brand}
                            </Text>
                          ) : null}
                        </Text>
                        {showAuthor && (
                          <View className="flex-row items-center gap-1 mt-0.5">
                            <Avatar
                              uri={author.avatar_url}
                              name={author.display_name ?? author.username}
                              size={14}
                            />
                            <Text className="text-muted-foreground text-[11px]">
                              {author.display_name ?? author.username}
                            </Text>
                          </View>
                        )}
                        {drink.location_name ? (
                          <Text className="text-muted-foreground text-xs">{drink.location_name}</Text>
                        ) : null}
                        <Text className="text-muted-foreground text-xs">
                          {formatDateTime(drink.logged_at)}
                        </Text>
                      </View>
                      <Ionicons
                        name="chevron-forward"
                        size={16}
                        color="hsl(var(--muted-foreground))"
                      />
                    </Pressable>
                    {isOwnDrink && (
                      <Pressable
                        onPress={() => handleRemoveDrink(drink)}
                        hitSlop={8}
                        className="p-1"
                        accessibilityLabel="Remove or delete drink"
                      >
                        <Ionicons name="close-circle-outline" size={18} color="#6b7280" />
                      </Pressable>
                    )}
                  </View>
                  {drinkActionsFor === drink.id && user && (
                    <View className="flex-row flex-wrap items-center gap-2 pl-[52px]">
                      <Pressable
                        onPress={() => {
                          setDrinkActionsFor(null);
                          removeDrinkFromSession({ id: drink.id, sessionId: id!, userId: user.id });
                        }}
                        className="bg-accent border border-border rounded-full px-3 py-1.5"
                      >
                        <Text className="text-foreground text-xs font-semibold">Remove from Night Out</Text>
                      </Pressable>
                      <Pressable
                        onPress={() => {
                          setDrinkActionsFor(null);
                          deleteDrink({ id: drink.id, userId: user.id, sessionId: id });
                        }}
                        className="border border-red-500/40 rounded-full px-3 py-1.5"
                      >
                        <Text className="text-red-500 text-xs font-semibold">Delete Drink</Text>
                      </Pressable>
                      <Pressable onPress={() => setDrinkActionsFor(null)} className="px-2 py-1.5">
                        <Text className="text-muted-foreground text-xs">Cancel</Text>
                      </Pressable>
                    </View>
                  )}
                  </View>
                );
              })}
            </View>

            {/* Delete Night Out — hosts only, active sessions (ended sessions use nav bar trash) */}
            {isHost && isActive && (
              <Pressable
                onPress={handleDeleteSession}
                disabled={isDeleting}
                className="flex-row items-center justify-center gap-2 border border-red-500/30 rounded-2xl py-3 mb-4"
              >
                {isDeleting ? (
                  <ActivityIndicator size="small" color="#ef4444" />
                ) : (
                  <>
                    <Ionicons name="trash-outline" size={15} color="#ef4444" />
                    <Text className="text-red-500 text-sm font-semibold">Delete Night Out</Text>
                  </>
                )}
              </Pressable>
            )}

            {/* Host profile */}
            <Pressable
              className="flex-row items-center p-3 bg-card rounded-2xl mb-6"
              onPress={() => router.push(`/user/${profile.id}`)}
            >
              <Avatar
                uri={profile.avatar_url}
                name={profile.display_name ?? profile.username}
                size={38}
              />
              <View className="ml-3 flex-1">
                <Text className="font-semibold text-foreground">
                  {profile.display_name ?? profile.username}
                </Text>
                <Text className="text-muted-foreground text-xs">@{profile.username}</Text>
              </View>
              <View className="flex-row items-center gap-1.5 mr-2">
                <Ionicons name="star" size={11} color="#f59e0b" />
                <Text className="text-muted-foreground text-xs">Host</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color="hsl(var(--muted-foreground))" />
            </Pressable>

            {/* Comments */}
            {representativeDrinkId && (
              <View>
                <Text className="text-muted-foreground text-xs font-semibold uppercase tracking-wide mb-3">
                  Comments{" "}
                  {comments && comments.length > 0 ? `(${comments.length})` : ""}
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
                        onDelete={() =>
                          deleteComment.mutate({
                            commentId: comment.id,
                            drinkLogId: representativeDrinkId,
                          })
                        }
                        isDeleting={
                          deleteComment.isPending &&
                          (
                            deleteComment.variables as
                              | { commentId: string }
                              | undefined
                          )?.commentId === comment.id
                        }
                        onNavigate={(userId) => router.push(`/user/${userId}`)}
                      />
                    ))}
                  </View>
                ) : (
                  <Text className="text-muted-foreground text-sm">No comments yet.</Text>
                )}

              </View>
            )}
          </KeyboardAwareScrollView>

          {/* Comment box, pinned above the keyboard */}
          {user && representativeDrinkId && (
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
  onNavigate: (userId: string) => void;
}

function CommentRow({ comment, isOwn, onDelete, isDeleting, onNavigate }: CommentRowProps) {
  const profile = comment.profile;
  return (
    <View className="flex-row gap-3">
      <Pressable onPress={() => onNavigate(comment.user_id)}>
        <Avatar uri={profile?.avatar_url} name={getDisplayName(profile)} size={32} />
      </Pressable>
      <View className="flex-1">
        <View className="flex-row items-center gap-1.5 flex-wrap">
          <Pressable onPress={() => onNavigate(comment.user_id)}>
            <Text className="text-foreground font-semibold text-sm">
              {getDisplayName(profile)}
            </Text>
          </Pressable>
          <Text className="text-muted-foreground text-xs">@{getUsername(profile)}</Text>
          <Text className="text-muted-foreground text-xs">
            · {relativeTime(comment.created_at)}
          </Text>
        </View>
        <MentionText className="text-foreground text-sm mt-0.5 leading-5">{comment.content}</MentionText>
      </View>
      {isOwn && (
        <Pressable onPress={onDelete} disabled={isDeleting} hitSlop={8} className="pt-0.5">
          {isDeleting ? (
            <ActivityIndicator size="small" color="gray" />
          ) : (
            <Ionicons name="trash-outline" size={15} color="gray" />
          )}
        </Pressable>
      )}
    </View>
  );
}
