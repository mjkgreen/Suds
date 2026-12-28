// GENERATED FILE: do not edit by hand. Regenerate with `npm run db:types`
// (applies supabase/migrations to a local Postgres and runs
// `supabase gen types`). App-specific refinements live in ./database.ts.

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      content_reports: {
        Row: {
          created_at: string;
          details: string | null;
          id: string;
          reason: string;
          reporter_id: string;
          target_id: string;
          target_type: Database["public"]["Enums"]["report_target_type"];
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          details?: string | null;
          id?: string;
          reason: string;
          reporter_id: string;
          target_id: string;
          target_type: Database["public"]["Enums"]["report_target_type"];
        };
        Update: {
          created_at?: string;
          details?: string | null;
          id?: string;
          reason?: string;
          reporter_id?: string;
          target_id?: string;
          target_type?: Database["public"]["Enums"]["report_target_type"];
        };
        Relationships: [
          {
            foreignKeyName: "content_reports_reporter_id_fkey";
            columns: ["reporter_id"];
            isOneToOne: false;
            referencedRelation: "profile_counts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "content_reports_reporter_id_fkey";
            columns: ["reporter_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      dismissed_suggestions: {
        Row: {
          created_at: string;
          kind: string;
          target: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          kind: string;
          target: string;
          user_id?: string;
        };
        Update: {
          created_at?: string;
          kind?: string;
          target?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "dismissed_suggestions_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profile_counts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "dismissed_suggestions_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      drink_catalog: {
        Row: {
          created_at: string;
          drink_type: string;
          hidden: boolean;
          id: number;
          kind: string;
          label: string;
          normalized: string | null;
          source: string;
          updated_at: string;
          user_count: number;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          drink_type: string;
          hidden?: boolean;
          id?: never;
          kind: string;
          label: string;
          normalized?: never;
          source?: string;
          updated_at?: string;
          user_count?: number;
        };
        Update: {
          created_at?: string;
          drink_type?: string;
          hidden?: boolean;
          id?: never;
          kind?: string;
          label?: string;
          normalized?: never;
          source?: string;
          updated_at?: string;
          user_count?: number;
        };
        Relationships: [];
      };
      drink_catalog_blocked_terms: {
        Row: {
          term: string;
        };
        ComputedFields: never;
        Insert: {
          term: string;
        };
        Update: {
          term?: string;
        };
        Relationships: [];
      };
      drink_comments: {
        Row: {
          content: string;
          created_at: string;
          drink_log_id: string;
          id: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          content: string;
          created_at?: string;
          drink_log_id: string;
          id?: string;
          user_id: string;
        };
        Update: {
          content?: string;
          created_at?: string;
          drink_log_id?: string;
          id?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "drink_comments_drink_log_id_fkey";
            columns: ["drink_log_id"];
            isOneToOne: false;
            referencedRelation: "drink_logs";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "drink_comments_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profile_counts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "drink_comments_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      drink_likes: {
        Row: {
          created_at: string;
          drink_log_id: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          drink_log_id: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          drink_log_id?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "drink_likes_drink_log_id_fkey";
            columns: ["drink_log_id"];
            isOneToOne: false;
            referencedRelation: "drink_logs";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "drink_likes_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profile_counts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "drink_likes_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      drink_logs: {
        Row: {
          brand: string | null;
          created_at: string;
          drink_name: string | null;
          drink_type: string;
          ended_at: string | null;
          event_name: string | null;
          id: string;
          location_country_code: string | null;
          location_geom: unknown;
          location_lat: number | null;
          location_lng: number | null;
          location_name: string | null;
          logged_at: string;
          media: NonNullable<Json>;
          notes: string | null;
          photo_url: string | null;
          photo_urls: string[];
          quantity: number;
          rating: number | null;
          session_id: string | null;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          brand?: string | null;
          created_at?: string;
          drink_name?: string | null;
          drink_type: string;
          ended_at?: string | null;
          event_name?: string | null;
          id?: string;
          location_country_code?: string | null;
          location_geom?: unknown;
          location_lat?: number | null;
          location_lng?: number | null;
          location_name?: string | null;
          logged_at?: string;
          media?: NonNullable<Json>;
          notes?: string | null;
          photo_url?: string | null;
          photo_urls?: string[];
          quantity: number;
          rating?: number | null;
          session_id?: string | null;
          user_id: string;
        };
        Update: {
          brand?: string | null;
          created_at?: string;
          drink_name?: string | null;
          drink_type?: string;
          ended_at?: string | null;
          event_name?: string | null;
          id?: string;
          location_country_code?: string | null;
          location_geom?: unknown;
          location_lat?: number | null;
          location_lng?: number | null;
          location_name?: string | null;
          logged_at?: string;
          media?: NonNullable<Json>;
          notes?: string | null;
          photo_url?: string | null;
          photo_urls?: string[];
          quantity?: number;
          rating?: number | null;
          session_id?: string | null;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "drink_logs_session_id_fkey";
            columns: ["session_id"];
            isOneToOne: false;
            referencedRelation: "sessions";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "drink_logs_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profile_counts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "drink_logs_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      drink_tags: {
        Row: {
          created_at: string;
          drink_log_id: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          drink_log_id: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          drink_log_id?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "drink_tags_drink_log_id_fkey";
            columns: ["drink_log_id"];
            isOneToOne: false;
            referencedRelation: "drink_logs";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "drink_tags_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profile_counts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "drink_tags_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      follow_requests: {
        Row: {
          created_at: string;
          requester_id: string;
          target_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          requester_id: string;
          target_id: string;
        };
        Update: {
          created_at?: string;
          requester_id?: string;
          target_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "follow_requests_requester_id_fkey";
            columns: ["requester_id"];
            isOneToOne: false;
            referencedRelation: "profile_counts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "follow_requests_requester_id_fkey";
            columns: ["requester_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "follow_requests_target_id_fkey";
            columns: ["target_id"];
            isOneToOne: false;
            referencedRelation: "profile_counts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "follow_requests_target_id_fkey";
            columns: ["target_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      follows: {
        Row: {
          created_at: string;
          follower_id: string;
          following_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          follower_id: string;
          following_id: string;
        };
        Update: {
          created_at?: string;
          follower_id?: string;
          following_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "follows_follower_id_fkey";
            columns: ["follower_id"];
            isOneToOne: false;
            referencedRelation: "profile_counts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "follows_follower_id_fkey";
            columns: ["follower_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "follows_following_id_fkey";
            columns: ["following_id"];
            isOneToOne: false;
            referencedRelation: "profile_counts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "follows_following_id_fkey";
            columns: ["following_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      goals: {
        Row: {
          created_at: string;
          id: string;
          updated_at: string;
          user_id: string;
          weekly_limit: number;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          updated_at?: string;
          user_id: string;
          weekly_limit: number;
        };
        Update: {
          created_at?: string;
          id?: string;
          updated_at?: string;
          user_id?: string;
          weekly_limit?: number;
        };
        Relationships: [
          {
            foreignKeyName: "goals_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: true;
            referencedRelation: "profile_counts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "goals_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: true;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      in_app_notifications: {
        Row: {
          actor_id: string | null;
          actor_name: string | null;
          context: NonNullable<Json>;
          created_at: string;
          id: string;
          pushed_at: string | null;
          read: boolean;
          type: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          actor_id?: string | null;
          actor_name?: string | null;
          context?: NonNullable<Json>;
          created_at?: string;
          id?: string;
          pushed_at?: string | null;
          read?: boolean;
          type: string;
          user_id: string;
        };
        Update: {
          actor_id?: string | null;
          actor_name?: string | null;
          context?: NonNullable<Json>;
          created_at?: string;
          id?: string;
          pushed_at?: string | null;
          read?: boolean;
          type?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "in_app_notifications_actor_id_fkey";
            columns: ["actor_id"];
            isOneToOne: false;
            referencedRelation: "profile_counts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "in_app_notifications_actor_id_fkey";
            columns: ["actor_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "in_app_notifications_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profile_counts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "in_app_notifications_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      notification_preferences: {
        Row: {
          created_at: string;
          notify_comments: boolean;
          notify_follows: boolean;
          notify_likes: boolean;
          notify_mentions: boolean;
          notify_session_invites: boolean;
          updated_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          notify_comments?: boolean;
          notify_follows?: boolean;
          notify_likes?: boolean;
          notify_mentions?: boolean;
          notify_session_invites?: boolean;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          notify_comments?: boolean;
          notify_follows?: boolean;
          notify_likes?: boolean;
          notify_mentions?: boolean;
          notify_session_invites?: boolean;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "notification_preferences_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: true;
            referencedRelation: "profile_counts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "notification_preferences_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: true;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      profiles: {
        Row: {
          avatar_url: string | null;
          bio: string | null;
          created_at: string;
          display_name: string | null;
          id: string;
          is_private: boolean;
          onboarded: boolean;
          subscription_tier: string;
          updated_at: string;
          username: string;
        };
        ComputedFields: never;
        Insert: {
          avatar_url?: string | null;
          bio?: string | null;
          created_at?: string;
          display_name?: string | null;
          id: string;
          is_private?: boolean;
          onboarded?: boolean;
          subscription_tier?: string;
          updated_at?: string;
          username: string;
        };
        Update: {
          avatar_url?: string | null;
          bio?: string | null;
          created_at?: string;
          display_name?: string | null;
          id?: string;
          is_private?: boolean;
          onboarded?: boolean;
          subscription_tier?: string;
          updated_at?: string;
          username?: string;
        };
        Relationships: [];
      };
      push_tokens: {
        Row: {
          created_at: string;
          id: string;
          platform: string;
          token: string;
          updated_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          platform: string;
          token: string;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          platform?: string;
          token?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "push_tokens_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profile_counts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "push_tokens_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      session_invites: {
        Row: {
          created_at: string;
          expires_at: string;
          id: string;
          invitee_id: string;
          inviter_id: string;
          session_id: string;
          status: string;
          token: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          expires_at?: string;
          id?: string;
          invitee_id: string;
          inviter_id: string;
          session_id: string;
          status?: string;
          token?: string;
        };
        Update: {
          created_at?: string;
          expires_at?: string;
          id?: string;
          invitee_id?: string;
          inviter_id?: string;
          session_id?: string;
          status?: string;
          token?: string;
        };
        Relationships: [
          {
            foreignKeyName: "session_invites_invitee_id_fkey";
            columns: ["invitee_id"];
            isOneToOne: false;
            referencedRelation: "profile_counts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "session_invites_invitee_id_fkey";
            columns: ["invitee_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "session_invites_inviter_id_fkey";
            columns: ["inviter_id"];
            isOneToOne: false;
            referencedRelation: "profile_counts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "session_invites_inviter_id_fkey";
            columns: ["inviter_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "session_invites_session_id_fkey";
            columns: ["session_id"];
            isOneToOne: false;
            referencedRelation: "sessions";
            referencedColumns: ["id"];
          },
        ];
      };
      session_members: {
        Row: {
          joined_at: string;
          role: string;
          session_id: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          joined_at?: string;
          role: string;
          session_id: string;
          user_id: string;
        };
        Update: {
          joined_at?: string;
          role?: string;
          session_id?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "session_members_session_id_fkey";
            columns: ["session_id"];
            isOneToOne: false;
            referencedRelation: "sessions";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "session_members_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profile_counts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "session_members_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      sessions: {
        Row: {
          created_at: string;
          ended_at: string | null;
          id: string;
          started_at: string;
          title: string | null;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          ended_at?: string | null;
          id?: string;
          started_at?: string;
          title?: string | null;
          user_id: string;
        };
        Update: {
          created_at?: string;
          ended_at?: string | null;
          id?: string;
          started_at?: string;
          title?: string | null;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "sessions_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profile_counts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "sessions_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      share_link_uses: {
        Row: {
          created_at: string;
          joined_session: boolean;
          link_id: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          joined_session?: boolean;
          link_id: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          joined_session?: boolean;
          link_id?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "share_link_uses_link_id_fkey";
            columns: ["link_id"];
            isOneToOne: false;
            referencedRelation: "share_links";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "share_link_uses_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profile_counts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "share_link_uses_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      share_links: {
        Row: {
          created_at: string;
          expires_at: string | null;
          id: string;
          inviter_id: string;
          kind: string;
          revoked_at: string | null;
          session_id: string | null;
          token: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          expires_at?: string | null;
          id?: string;
          inviter_id: string;
          kind: string;
          revoked_at?: string | null;
          session_id?: string | null;
          token?: string;
        };
        Update: {
          created_at?: string;
          expires_at?: string | null;
          id?: string;
          inviter_id?: string;
          kind?: string;
          revoked_at?: string | null;
          session_id?: string | null;
          token?: string;
        };
        Relationships: [
          {
            foreignKeyName: "share_links_inviter_id_fkey";
            columns: ["inviter_id"];
            isOneToOne: false;
            referencedRelation: "profile_counts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "share_links_inviter_id_fkey";
            columns: ["inviter_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "share_links_session_id_fkey";
            columns: ["session_id"];
            isOneToOne: false;
            referencedRelation: "sessions";
            referencedColumns: ["id"];
          },
        ];
      };
      storage_cleanup_queue: {
        Row: {
          bucket_id: string;
          created_at: string;
          id: number;
          path: string;
        };
        ComputedFields: never;
        Insert: {
          bucket_id: string;
          created_at?: string;
          id?: number;
          path: string;
        };
        Update: {
          bucket_id?: string;
          created_at?: string;
          id?: number;
          path?: string;
        };
        Relationships: [];
      };
      user_badges: {
        Row: {
          badge_ids: string[];
          updated_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          badge_ids?: string[];
          updated_at?: string;
          user_id: string;
        };
        Update: {
          badge_ids?: string[];
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "user_badges_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: true;
            referencedRelation: "profile_counts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "user_badges_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: true;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      user_blocks: {
        Row: {
          blocked_id: string;
          blocker_id: string;
          created_at: string;
        };
        ComputedFields: never;
        Insert: {
          blocked_id: string;
          blocker_id: string;
          created_at?: string;
        };
        Update: {
          blocked_id?: string;
          blocker_id?: string;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "user_blocks_blocked_id_fkey";
            columns: ["blocked_id"];
            isOneToOne: false;
            referencedRelation: "profile_counts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "user_blocks_blocked_id_fkey";
            columns: ["blocked_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "user_blocks_blocker_id_fkey";
            columns: ["blocker_id"];
            isOneToOne: false;
            referencedRelation: "profile_counts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "user_blocks_blocker_id_fkey";
            columns: ["blocker_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      user_private_metrics: {
        Row: {
          birthdate: string | null;
          height: number | null;
          height_unit: string | null;
          updated_at: string;
          user_id: string;
          weight: number | null;
          weight_unit: string | null;
        };
        ComputedFields: never;
        Insert: {
          birthdate?: string | null;
          height?: number | null;
          height_unit?: string | null;
          updated_at?: string;
          user_id: string;
          weight?: number | null;
          weight_unit?: string | null;
        };
        Update: {
          birthdate?: string | null;
          height?: number | null;
          height_unit?: string | null;
          updated_at?: string;
          user_id?: string;
          weight?: number | null;
          weight_unit?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "user_private_metrics_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: true;
            referencedRelation: "profile_counts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "user_private_metrics_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: true;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      profile_counts: {
        Row: {
          avatar_url: string | null;
          bio: string | null;
          created_at: string;
          display_name: string | null;
          followers_count: number | null;
          following_count: number | null;
          id: string;
          username: string;
        };
        ComputedFields: never;
        Relationships: [];
      };
    };
    Functions: {
      accept_follow_request: { Args: { p_requester: string }; Returns: undefined };
      accept_session_invite: { Args: { p_token: string }; Returns: Json };
      accept_share_invite: { Args: { p_token: string }; Returns: Json };
      auto_end_stale_sessions: { Args: Record<PropertyKey, never>; Returns: undefined };
      block_user: { Args: { p_blocked: string }; Returns: undefined };
      call_edge_function: { Args: { p_body?: Json; p_name: string }; Returns: undefined };
      can_view_user: { Args: { p_target: string; p_viewer: string }; Returns: boolean };
      delete_account: { Args: Record<PropertyKey, never>; Returns: undefined };
      delete_session_with_drinks: {
        Args: { p_delete_own_drinks?: boolean; p_session_id: string };
        Returns: undefined;
      };
      drink_log_file_urls: {
        Args: { p_media: Json; p_photo_url: string; p_photo_urls: string[] };
        Returns: {
          url: string;
        }[];
      };
      drink_search_pattern: { Args: { p_query: string }; Returns: string };
      extract_mentions: { Args: { p_text: string }; Returns: string[] };
      follow_or_request: { Args: { p_follower: string; p_target: string }; Returns: string };
      get_advanced_stats: { Args: { p_tz?: string; p_user_id: string }; Returns: Json };
      get_advanced_stats_unguarded: { Args: { p_tz?: string; p_user_id: string }; Returns: Json };
      get_feed: {
        Args: { p_limit?: number; p_offset?: number; p_user_id: string };
        Returns: {
          avatar_url: string;
          brand: string;
          comment_count: number;
          created_at: string;
          display_name: string;
          displayed_badges: string[];
          drink_name: string;
          drink_type: string;
          ended_at: string;
          event_name: string;
          id: string;
          like_count: number;
          location_lat: number;
          location_lng: number;
          location_name: string;
          logged_at: string;
          media: Json;
          notes: string;
          photo_url: string;
          photo_urls: string[];
          quantity: number;
          rating: number;
          session_ended_at: string;
          session_id: string;
          session_started_at: string;
          session_title: string;
          tagged_users: Json;
          user_id: string;
          user_liked: boolean;
          username: string;
        }[];
      };
      get_invite_preview: { Args: { p_token: string }; Returns: Json };
      get_matching_drinks: {
        Args: {
          p_kind?: string;
          p_label?: string;
          p_limit?: number;
          p_offset?: number;
          p_place?: string;
        };
        Returns: {
          avatar_url: string;
          brand: string;
          comment_count: number;
          created_at: string;
          display_name: string;
          displayed_badges: string[];
          drink_name: string;
          drink_type: string;
          ended_at: string;
          event_name: string;
          id: string;
          like_count: number;
          location_lat: number;
          location_lng: number;
          location_name: string;
          logged_at: string;
          media: Json;
          notes: string;
          photo_url: string;
          photo_urls: string[];
          quantity: number;
          rating: number;
          session_ended_at: string;
          session_id: string;
          session_started_at: string;
          session_title: string;
          tagged_users: Json;
          user_id: string;
          user_liked: boolean;
          username: string;
        }[];
      };
      get_milestones: { Args: { p_user_id: string }; Returns: Json };
      get_milestones_unguarded: { Args: { p_user_id: string }; Returns: Json };
      get_my_active_session: {
        Args: Record<PropertyKey, never>;
        Returns: {
          created_at: string;
          ended_at: string;
          id: string;
          my_role: string;
          started_at: string;
          title: string;
          user_id: string;
        }[];
      };
      get_my_session_ids: { Args: Record<PropertyKey, never>; Returns: string[] };
      get_or_create_share_link: { Args: { p_kind: string; p_session_id?: string }; Returns: Json };
      get_session_members_with_profiles: {
        Args: { p_session_id: string };
        Returns: {
          avatar_url: string;
          display_name: string;
          joined_at: string;
          role: string;
          user_id: string;
          username: string;
        }[];
      };
      get_share_preview: { Args: { p_token: string }; Returns: Json };
      get_streaks: { Args: { p_tz?: string; p_user_id: string }; Returns: Json };
      get_streaks_unguarded: { Args: { p_tz?: string; p_user_id: string }; Returns: Json };
      get_user_stats: { Args: { p_tz?: string; p_user_id: string }; Returns: Json };
      get_user_stats_unguarded: { Args: { p_tz?: string; p_user_id: string }; Returns: Json };
      handle_new_user_signup: { Args: Record<PropertyKey, never>; Returns: undefined };
      is_alcoholic_drink: { Args: { p_drink_type: string }; Returns: boolean };
      is_blocked: { Args: { a: string; b: string }; Returns: boolean };
      is_searchable_place: { Args: { p_lat: number; p_name: string }; Returns: boolean };
      is_tagged_or_mentioned_in_drink: {
        Args: { p_drink_log_id: string; p_viewer: string };
        Returns: boolean;
      };
      join_session_via_link: { Args: { p_token: string }; Returns: Json };
      normalize_drink_label: { Args: { p: string }; Returns: string };
      notify_mentions: {
        Args: {
          p_actor: string;
          p_drink_log_id: string;
          p_old_text: string;
          p_skip?: string;
          p_source: string;
          p_text: string;
        };
        Returns: undefined;
      };
      popular_places: {
        Args: { p_days?: number; p_limit?: number };
        Returns: {
          drink_count: number;
          last_logged_at: string;
          people_count: number;
          place_name: string;
        }[];
      };
      refresh_drink_catalog: { Args: { p_min_users?: number }; Returns: undefined };
      revoke_share_link: { Args: { p_token: string }; Returns: undefined };
      safe_time_zone: { Args: { p_tz: string }; Returns: string };
      search_drinks: {
        Args: { p_limit?: number; p_query: string };
        Returns: {
          drink_count: number;
          drink_type: string;
          kind: string;
          label: string;
          last_logged_at: string;
          people_count: number;
        }[];
      };
      search_places: {
        Args: { p_limit?: number; p_query: string };
        Returns: {
          drink_count: number;
          last_logged_at: string;
          people_count: number;
          place_name: string;
        }[];
      };
      share_link_state: {
        Args: { p_token: string };
        Returns: {
          can_join: boolean;
          link: Database["public"]["Tables"]["share_links"]["Row"];
          revoked: boolean;
          viewable: boolean;
        }[];
      };
      storage_path_from_url: { Args: { p_bucket: string; p_url: string }; Returns: string };
      upsert_push_token: { Args: { p_platform: string; p_token: string }; Returns: undefined };
    };
    Enums: {
      report_target_type: "drink_log" | "comment" | "user";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {
      report_target_type: ["drink_log", "comment", "user"],
    },
  },
} as const;
