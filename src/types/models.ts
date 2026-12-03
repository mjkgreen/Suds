import type { DrinkMedia } from '@/lib/media';

export type DrinkType =
  | 'beer'
  | 'wine'
  | 'cocktail'
  | 'spirit'
  | 'cider'
  | 'seltzer'
  | 'water'
  | 'soft_drink'
  | 'mocktail'
  | 'non_alcoholic'
  | 'other';

export const NON_ALCOHOLIC_DRINK_TYPES = new Set<DrinkType>([
  'water',
  'soft_drink',
  'mocktail',
  'non_alcoholic',
]);

export function isAlcoholicDrink(drinkType: DrinkType): boolean {
  return !NON_ALCOHOLIC_DRINK_TYPES.has(drinkType);
}

export type SubscriptionTier = 'free' | 'premium';

export interface Profile {
  id: string;
  username: string;
  display_name: string | null;
  avatar_url: string | null;
  bio: string | null;
  // Body metrics live on user_private_metrics (owner-only) and badges on
  // user_badges (migration 038); hydrated onto this object for the viewer's
  // own profile / approved views, absent from `profiles!fk(*)` embeds.
  height?: number | null;
  height_unit?: 'cm' | 'in' | null;
  weight?: number | null;
  weight_unit?: 'kg' | 'lb' | null;
  birthdate?: string | null;
  onboarded: boolean;
  subscription_tier: SubscriptionTier;
  is_private: boolean;
  displayed_badges?: string[]; // IDs like "milestone-100", "sober-7"
  created_at: string;
  updated_at: string;
  // Computed at query time
  followers_count?: number;
  following_count?: number;
  is_following?: boolean;
}

export interface DrinkLog {
  id: string;
  user_id: string;
  drink_type: DrinkType;
  drink_name: string | null;
  brand: string | null;
  quantity: number;
  location_name: string | null;
  location_lat: number | null;
  location_lng: number | null;
  notes: string | null;
  photo_url: string | null;
  photo_urls: string[];
  media: DrinkMedia[];
  /** People tagged in the drink (from get_feed / useDrinkTags) */
  tagged_users?: TaggedUser[];
  rating: number | null;
  event_name: string | null;
  session_id: string | null;
  logged_at: string;
  ended_at: string | null;
  created_at: string;
  // Joined
  profile?: Profile;
}

export interface Follow {
  follower_id: string;
  following_id: string;
  created_at: string;
}

/** Viewer's relationship to another user's account. */
export type FollowStatus = 'none' | 'requested' | 'following';

export interface FollowRequest {
  requester_id: string;
  target_id: string;
  created_at: string;
  // Joined
  requester?: Profile;
}

export interface DrinkTypeStats {
  drink_type: DrinkType;
  count: number;
}

export interface ActivityDay {
  date: string;
  count: number;
  alcohol_count: number;
  water_count: number;
}

export interface UserStats {
  total_drinks: number;
  total_quantity: number;
  favorite_drink_types: DrinkTypeStats[];
  drinks_this_week: number;
  drinks_this_month: number;
  activity_by_day: ActivityDay[];
  happy_hour_count: number;
  last_call_count: number;
  early_bird_count: number;
  unique_countries_count: number;
  weekly_limit: number;
  goal_updated_at: string | null;
  user_created_at: string;
}

export interface DrinkComment {
  id: string;
  drink_log_id: string;
  user_id: string;
  content: string;
  created_at: string;
  profile: Profile;
}

export interface FeedItem extends DrinkLog {
  profile: Profile;
  session_id: string | null;
  session_title?: string | null;
  like_count?: number;
  comment_count?: number;
  user_liked?: boolean;
}

export interface SessionFeedGroup {
  type: 'session';
  session_id: string;
  session_title: string | null;
  profile: Profile;
  items: FeedItem[];
  started_at: string;
  ended_at?: string | null;
  members?: SessionMember[];
}

export type FeedEntry =
  | { type: 'drink'; item: FeedItem }
  | SessionFeedGroup;

export interface Session {
  id: string;
  user_id: string;
  title: string | null;
  started_at: string;
  ended_at: string | null;
  created_at: string;
}

export type SessionMemberRole = 'host' | 'guest';

export interface SessionMember {
  session_id: string;
  user_id: string;
  role: SessionMemberRole;
  joined_at: string;
  username?: string;
  display_name?: string | null;
  avatar_url?: string | null;
}

export interface SessionInvite {
  id: string;
  session_id: string;
  inviter_id: string;
  invitee_id: string;
  status: 'pending' | 'accepted' | 'declined';
  token: string;
  expires_at: string;
  created_at: string;
}

export interface SessionWithRole extends Session {
  my_role: SessionMemberRole;
}

export type NotificationType =
  | 'like'
  | 'comment'
  | 'follow'
  | 'session_invite'
  | 'follow_request'
  | 'follow_request_accepted'
  | 'mention'
  | 'tag'
  /** Someone joined your night out through its share link (migration 051). */
  | 'share_link_join'
  /** Someone accepted your invite link and followed / requested you. */
  | 'invite_accepted';

/** A user tagged in a drink. */
export interface TaggedUser {
  id: string;
  username: string;
  display_name: string | null;
  avatar_url?: string | null;
}

export interface InAppNotification {
  id: string;
  user_id: string;
  actor_id: string | null;
  actor_name: string | null;
  type: NotificationType;
  context: {
    drink_log_id?: string;
    comment_preview?: string;
    session_id?: string;
    invite_token?: string;
    /** mention: whether it was in a drink's notes or a comment */
    source?: 'drink' | 'comment';
    /** share_link_join / invite_accepted: whether they followed or requested to. */
    follow_status?: 'following' | 'requested';
  };
  read: boolean;
  created_at: string;
}

// ── Route & Map Planning Types ────────────────────────────────

/**
 * Represents a geographic coordinate with chronological mapping information,
 * used to reconstruct route sequences (stops/venues) on the map during a session/night out.
 */
export interface Coordinate {
  latitude: number;
  longitude: number;
  timestamp: string; // ISO 8601 timestamp representing when the coordinate was logged
  sequence_order?: number; // Optional 1-based order of this coordinate point along the route
  session_id: string; // The session ID that this coordinate point is associated with
  location_name?: string | null; // Readable name of the location / venue
  drink_log_id?: string; // Optional reference to the specific drink log created at this coordinate
}

/**
 * Represents a session joined with its constituent logs and the computed chronological
 * route coordinates representing the route taken over the course of the session.
 */
export interface SessionWithLogs extends Session {
  logs: DrinkLog[];
  route?: Coordinate[]; // Structured coordinate sequence representing the route/path taken
}

/**
 * Represents a DrinkLog joined with its associated Profile and Session details.
 * Contains location coordinates (latitude/longitude), drink metadata, and session/profile details.
 */
export interface DrinkLogWithSessionAndProfile extends DrinkLog {
  profile?: Profile;
  session?: Session | null;
}

/**
 * Represents a Session joined with its associated logs.
 * The logs contain coordinates and specific drink details.
 */
export interface SessionWithLogsAndCoordinates extends Session {
  logs: (DrinkLog & {
    location_lat: number;
    location_lng: number;
  })[];
  route: Coordinate[];
}

// ── Streaks ──────────────────────────────────────────────────
export interface StreakData {
  drink_streak: number;
  sober_streak: number;
  last_drink_date: string | null;
}

// ── Milestones ───────────────────────────────────────────────
export interface MilestoneData {
  total_drinks: number;
  latest_milestone: number | null;
  latest_earned_at: string | null;
  is_new: boolean;
  all_earned: number[];
  by_type: Partial<Record<DrinkType, number>>;
}

// ── Goals (free — moderation) ────────────────────────────────
export interface Goal {
  id: string;
  user_id: string;
  weekly_limit: number;
  created_at: string;
  updated_at: string;
}

// ── Advanced Stats (premium) ─────────────────────────────────
export interface WeeklyTrendPoint {
  week_start: string;
  count: number;
  total_quantity: number;
}

export interface MonthlyTrendPoint {
  month: string; // "YYYY-MM"
  count: number;
  total_quantity: number;
}

export interface DayOfWeekPoint {
  day_of_week: number; // 0 = Sunday
  count: number;
}

export interface HourPoint {
  hour: number;
  count: number;
}

export interface AdvancedStats {
  weekly_trend: WeeklyTrendPoint[];
  monthly_trend: MonthlyTrendPoint[];
  by_day_of_week: DayOfWeekPoint[];
  by_hour: HourPoint[];
  this_year_count: number;
  last_year_count: number;
  avg_per_week: number;
  best_session_count: number | null;
}

export type LogDrinkFormData = {
  event_name?: string;
  drink_type: DrinkType;
  drink_name: string;
  brand: string;
  quantity: number;
  location_name: string;
  location_lat?: number;
  location_lng?: number;
  notes: string;
  rating: number;
  logged_at?: string;
  ended_at?: string;
};

/** What get_invite_preview returns. */
export interface InvitePreviewData {
  invite: {
    id: string;
    session_id: string;
    inviter_id: string;
    invitee_id: string;
    status: string;
    token: string;
    expires_at: string;
  };
  session: {
    id: string;
    user_id: string;
    title: string | null;
    started_at: string;
    ended_at: string | null;
    created_at: string;
  };
  inviter: {
    id: string;
    username: string;
    display_name: string | null;
    avatar_url: string | null;
  };
  error?: string;
}
