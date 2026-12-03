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
      spatial_ref_sys: {
        Row: {
          auth_name: string | null;
          auth_srid: number | null;
          proj4text: string | null;
          srid: number;
          srtext: string | null;
        };
        ComputedFields: never;
        Insert: {
          auth_name?: string | null;
          auth_srid?: number | null;
          proj4text?: string | null;
          srid: number;
          srtext?: string | null;
        };
        Update: {
          auth_name?: string | null;
          auth_srid?: number | null;
          proj4text?: string | null;
          srid?: number;
          srtext?: string | null;
        };
        Relationships: [];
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
      geography_columns: {
        Row: {
          coord_dimension: number | null;
          f_geography_column: unknown;
          f_table_catalog: unknown;
          f_table_name: unknown;
          f_table_schema: unknown;
          srid: number | null;
          type: string | null;
        };
        ComputedFields: never;
        Relationships: [];
      };
      geometry_columns: {
        Row: {
          coord_dimension: number | null;
          f_geometry_column: unknown;
          f_table_catalog: string | null;
          f_table_name: unknown;
          f_table_schema: unknown;
          srid: number | null;
          type: string | null;
        };
        ComputedFields: never;
        Insert: {
          coord_dimension?: number | null;
          f_geometry_column?: unknown;
          f_table_catalog?: string | null;
          f_table_name?: unknown;
          f_table_schema?: unknown;
          srid?: number | null;
          type?: string | null;
        };
        Update: {
          coord_dimension?: number | null;
          f_geometry_column?: unknown;
          f_table_catalog?: string | null;
          f_table_name?: unknown;
          f_table_schema?: unknown;
          srid?: number | null;
          type?: string | null;
        };
        Relationships: [];
      };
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
      _postgis_deprecate: {
        Args: { newname: string; oldname: string; version: string };
        Returns: undefined;
      };
      _postgis_index_extent: { Args: { col: string; tbl: unknown }; Returns: unknown };
      _postgis_pgsql_version: { Args: Record<PropertyKey, never>; Returns: string };
      _postgis_scripts_pgsql_version: { Args: Record<PropertyKey, never>; Returns: string };
      _postgis_selectivity: {
        Args: { att_name: string; geom: unknown; mode?: string; tbl: unknown };
        Returns: number;
      };
      _postgis_stats: { Args: { ""?: string; att_name: string; tbl: unknown }; Returns: string };
      _st_3dintersects: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean };
      _st_contains: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean };
      _st_containsproperly: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean };
      _st_coveredby:
        | { Args: { geog1: unknown; geog2: unknown }; Returns: boolean }
        | { Args: { geom1: unknown; geom2: unknown }; Returns: boolean };
      _st_covers:
        | { Args: { geog1: unknown; geog2: unknown }; Returns: boolean }
        | { Args: { geom1: unknown; geom2: unknown }; Returns: boolean };
      _st_crosses: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean };
      _st_dwithin: {
        Args: { geog1: unknown; geog2: unknown; tolerance: number; use_spheroid?: boolean };
        Returns: boolean;
      };
      _st_equals: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean };
      _st_intersects: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean };
      _st_linecrossingdirection: { Args: { line1: unknown; line2: unknown }; Returns: number };
      _st_longestline: { Args: { geom1: unknown; geom2: unknown }; Returns: unknown };
      _st_maxdistance: { Args: { geom1: unknown; geom2: unknown }; Returns: number };
      _st_orderingequals: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean };
      _st_overlaps: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean };
      _st_sortablehash: { Args: { geom: unknown }; Returns: number };
      _st_touches: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean };
      _st_voronoi: {
        Args: { clip?: unknown; g1: unknown; return_polygons?: boolean; tolerance?: number };
        Returns: unknown;
      };
      _st_within: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean };
      accept_follow_request: { Args: { p_requester: string }; Returns: undefined };
      accept_session_invite: { Args: { p_token: string }; Returns: Json };
      accept_share_invite: { Args: { p_token: string }; Returns: Json };
      addauth: { Args: { "": string }; Returns: boolean };
      addgeometrycolumn:
        | {
            Args: {
              catalog_name: string;
              column_name: string;
              new_dim: number;
              new_srid_in: number;
              new_type: string;
              schema_name: string;
              table_name: string;
              use_typmod?: boolean;
            };
            Returns: string;
          }
        | {
            Args: {
              column_name: string;
              new_dim: number;
              new_srid: number;
              new_type: string;
              schema_name: string;
              table_name: string;
              use_typmod?: boolean;
            };
            Returns: string;
          }
        | {
            Args: {
              column_name: string;
              new_dim: number;
              new_srid: number;
              new_type: string;
              table_name: string;
              use_typmod?: boolean;
            };
            Returns: string;
          };
      auto_end_stale_sessions: { Args: Record<PropertyKey, never>; Returns: undefined };
      block_user: { Args: { p_blocked: string }; Returns: undefined };
      call_edge_function: { Args: { p_body?: Json; p_name: string }; Returns: undefined };
      can_view_user: { Args: { p_target: string; p_viewer: string }; Returns: boolean };
      delete_account: { Args: Record<PropertyKey, never>; Returns: undefined };
      delete_session_with_drinks: {
        Args: { p_delete_own_drinks?: boolean; p_session_id: string };
        Returns: undefined;
      };
      disablelongtransactions: { Args: Record<PropertyKey, never>; Returns: string };
      drink_log_file_urls: {
        Args: { p_media: Json; p_photo_url: string; p_photo_urls: string[] };
        Returns: {
          url: string;
        }[];
      };
      drink_search_pattern: { Args: { p_query: string }; Returns: string };
      dropgeometrycolumn:
        | {
            Args: {
              catalog_name: string;
              column_name: string;
              schema_name: string;
              table_name: string;
            };
            Returns: string;
          }
        | {
            Args: { column_name: string; schema_name: string; table_name: string };
            Returns: string;
          }
        | { Args: { column_name: string; table_name: string }; Returns: string };
      dropgeometrytable:
        | {
            Args: { catalog_name: string; schema_name: string; table_name: string };
            Returns: string;
          }
        | { Args: { schema_name: string; table_name: string }; Returns: string }
        | { Args: { table_name: string }; Returns: string };
      enablelongtransactions: { Args: Record<PropertyKey, never>; Returns: string };
      equals: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean };
      extract_mentions: { Args: { p_text: string }; Returns: string[] };
      follow_or_request: { Args: { p_follower: string; p_target: string }; Returns: string };
      geometry: { Args: { "": string }; Returns: unknown };
      geometry_above: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean };
      geometry_below: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean };
      geometry_cmp: { Args: { geom1: unknown; geom2: unknown }; Returns: number };
      geometry_contained_3d: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean };
      geometry_contains: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean };
      geometry_contains_3d: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean };
      geometry_distance_box: { Args: { geom1: unknown; geom2: unknown }; Returns: number };
      geometry_distance_centroid: { Args: { geom1: unknown; geom2: unknown }; Returns: number };
      geometry_eq: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean };
      geometry_ge: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean };
      geometry_gt: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean };
      geometry_le: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean };
      geometry_left: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean };
      geometry_lt: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean };
      geometry_overabove: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean };
      geometry_overbelow: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean };
      geometry_overlaps: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean };
      geometry_overlaps_3d: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean };
      geometry_overleft: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean };
      geometry_overright: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean };
      geometry_right: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean };
      geometry_same: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean };
      geometry_same_3d: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean };
      geometry_within: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean };
      geomfromewkt: { Args: { "": string }; Returns: unknown };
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
      gettransactionid: { Args: Record<PropertyKey, never>; Returns: unknown };
      handle_new_user_signup: { Args: Record<PropertyKey, never>; Returns: undefined };
      is_alcoholic_drink: { Args: { p_drink_type: string }; Returns: boolean };
      is_blocked: { Args: { a: string; b: string }; Returns: boolean };
      is_searchable_place: { Args: { p_lat: number; p_name: string }; Returns: boolean };
      join_session_via_link: { Args: { p_token: string }; Returns: Json };
      longtransactionsenabled: { Args: Record<PropertyKey, never>; Returns: boolean };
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
      populate_geometry_columns:
        | { Args: { tbl_oid: unknown; use_typmod?: boolean }; Returns: number }
        | { Args: { use_typmod?: boolean }; Returns: string };
      postgis_constraint_dims: {
        Args: { geomcolumn: string; geomschema: string; geomtable: string };
        Returns: number;
      };
      postgis_constraint_srid: {
        Args: { geomcolumn: string; geomschema: string; geomtable: string };
        Returns: number;
      };
      postgis_constraint_type: {
        Args: { geomcolumn: string; geomschema: string; geomtable: string };
        Returns: string;
      };
      postgis_extensions_upgrade: { Args: { target_version?: string }; Returns: string };
      postgis_full_version: { Args: Record<PropertyKey, never>; Returns: string };
      postgis_geos_compiled_version: { Args: Record<PropertyKey, never>; Returns: string };
      postgis_geos_version: { Args: Record<PropertyKey, never>; Returns: string };
      postgis_lib_build_date: { Args: Record<PropertyKey, never>; Returns: string };
      postgis_lib_revision: { Args: Record<PropertyKey, never>; Returns: string };
      postgis_lib_version: { Args: Record<PropertyKey, never>; Returns: string };
      postgis_libjson_version: { Args: Record<PropertyKey, never>; Returns: string };
      postgis_liblwgeom_version: { Args: Record<PropertyKey, never>; Returns: string };
      postgis_libprotobuf_version: { Args: Record<PropertyKey, never>; Returns: string };
      postgis_libxml_version: { Args: Record<PropertyKey, never>; Returns: string };
      postgis_proj_version: { Args: Record<PropertyKey, never>; Returns: string };
      postgis_scripts_build_date: { Args: Record<PropertyKey, never>; Returns: string };
      postgis_scripts_installed: { Args: Record<PropertyKey, never>; Returns: string };
      postgis_scripts_released: { Args: Record<PropertyKey, never>; Returns: string };
      postgis_srs: {
        Args: { auth_name: string; auth_srid: string };
        Returns: {
          auth_name: string;
          auth_srid: string;
          point_ne: unknown;
          point_sw: unknown;
          proj4text: string;
          srname: string;
          srtext: string;
        }[];
      };
      postgis_srs_all: {
        Args: Record<PropertyKey, never>;
        Returns: {
          auth_name: string;
          auth_srid: string;
          point_ne: unknown;
          point_sw: unknown;
          proj4text: string;
          srname: string;
          srtext: string;
        }[];
      };
      postgis_srs_codes: { Args: { auth_name: string }; Returns: string[] };
      postgis_srs_search: {
        Args: { authname?: string; bounds: unknown };
        Returns: {
          auth_name: string;
          auth_srid: string;
          point_ne: unknown;
          point_sw: unknown;
          proj4text: string;
          srname: string;
          srtext: string;
        }[];
      };
      postgis_svn_version: { Args: Record<PropertyKey, never>; Returns: string };
      postgis_transform_pipeline_geometry: {
        Args: { forward: boolean; geom: unknown; pipeline: string; to_srid: number };
        Returns: unknown;
      };
      postgis_type_name: {
        Args: { coord_dimension: number; geomname: string; use_new_name?: boolean };
        Returns: string;
      };
      postgis_version: { Args: Record<PropertyKey, never>; Returns: string };
      postgis_wagyu_version: { Args: Record<PropertyKey, never>; Returns: string };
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
      st_3dclosestpoint: { Args: { geom1: unknown; geom2: unknown }; Returns: unknown };
      st_3ddistance: { Args: { geom1: unknown; geom2: unknown }; Returns: number };
      st_3dintersects: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean };
      st_3dlongestline: { Args: { geom1: unknown; geom2: unknown }; Returns: unknown };
      st_3dmakebox: { Args: { geom1: unknown; geom2: unknown }; Returns: unknown };
      st_3dmaxdistance: { Args: { geom1: unknown; geom2: unknown }; Returns: number };
      st_3dshortestline: { Args: { geom1: unknown; geom2: unknown }; Returns: unknown };
      st_addpoint: { Args: { geom1: unknown; geom2: unknown }; Returns: unknown };
      st_angle:
        | { Args: { line1: unknown; line2: unknown }; Returns: number }
        | { Args: { pt1: unknown; pt2: unknown; pt3: unknown; pt4?: unknown }; Returns: number };
      st_area:
        | { Args: { geog: unknown; use_spheroid?: boolean }; Returns: number }
        | { Args: { "": string }; Returns: number };
      st_asencodedpolyline: { Args: { geom: unknown; nprecision?: number }; Returns: string };
      st_asewkt: { Args: { "": string }; Returns: string };
      st_asgeojson:
        | { Args: { geog: unknown; maxdecimaldigits?: number; options?: number }; Returns: string }
        | { Args: { geom: unknown; maxdecimaldigits?: number; options?: number }; Returns: string }
        | {
            Args: {
              geom_column?: string;
              maxdecimaldigits?: number;
              pretty_bool?: boolean;
              r: Record<string, unknown>;
            };
            Returns: string;
          }
        | { Args: { "": string }; Returns: string };
      st_asgml:
        | {
            Args: {
              geog: unknown;
              id?: string;
              maxdecimaldigits?: number;
              nprefix?: string;
              options?: number;
            };
            Returns: string;
          }
        | { Args: { geom: unknown; maxdecimaldigits?: number; options?: number }; Returns: string }
        | { Args: { "": string }; Returns: string }
        | {
            Args: {
              geog: unknown;
              id?: string;
              maxdecimaldigits?: number;
              nprefix?: string;
              options?: number;
              version: number;
            };
            Returns: string;
          }
        | {
            Args: {
              geom: unknown;
              id?: string;
              maxdecimaldigits?: number;
              nprefix?: string;
              options?: number;
              version: number;
            };
            Returns: string;
          };
      st_askml:
        | { Args: { geog: unknown; maxdecimaldigits?: number; nprefix?: string }; Returns: string }
        | { Args: { geom: unknown; maxdecimaldigits?: number; nprefix?: string }; Returns: string }
        | { Args: { "": string }; Returns: string };
      st_aslatlontext: { Args: { geom: unknown; tmpl?: string }; Returns: string };
      st_asmarc21: { Args: { format?: string; geom: unknown }; Returns: string };
      st_asmvtgeom: {
        Args: {
          bounds: unknown;
          buffer?: number;
          clip_geom?: boolean;
          extent?: number;
          geom: unknown;
        };
        Returns: unknown;
      };
      st_assvg:
        | { Args: { geog: unknown; maxdecimaldigits?: number; rel?: number }; Returns: string }
        | { Args: { geom: unknown; maxdecimaldigits?: number; rel?: number }; Returns: string }
        | { Args: { "": string }; Returns: string };
      st_astext: { Args: { "": string }; Returns: string };
      st_astwkb:
        | {
            Args: {
              geom: unknown;
              prec?: number;
              prec_m?: number;
              prec_z?: number;
              with_boxes?: boolean;
              with_sizes?: boolean;
            };
            Returns: string;
          }
        | {
            Args: {
              geom: unknown[];
              ids: number[];
              prec?: number;
              prec_m?: number;
              prec_z?: number;
              with_boxes?: boolean;
              with_sizes?: boolean;
            };
            Returns: string;
          };
      st_asx3d: {
        Args: { geom: unknown; maxdecimaldigits?: number; options?: number };
        Returns: string;
      };
      st_azimuth:
        | { Args: { geog1: unknown; geog2: unknown }; Returns: number }
        | { Args: { geom1: unknown; geom2: unknown }; Returns: number };
      st_boundingdiagonal: { Args: { fits?: boolean; geom: unknown }; Returns: unknown };
      st_buffer:
        | { Args: { geom: unknown; options?: string; radius: number }; Returns: unknown }
        | { Args: { geom: unknown; quadsegs: number; radius: number }; Returns: unknown };
      st_centroid: { Args: { "": string }; Returns: unknown };
      st_clipbybox2d: { Args: { box: unknown; geom: unknown }; Returns: unknown };
      st_closestpoint: { Args: { geom1: unknown; geom2: unknown }; Returns: unknown };
      st_collect: { Args: { geom1: unknown; geom2: unknown }; Returns: unknown };
      st_concavehull: {
        Args: { param_allow_holes?: boolean; param_geom: unknown; param_pctconvex: number };
        Returns: unknown;
      };
      st_contains: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean };
      st_containsproperly: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean };
      st_coorddim: { Args: { geometry: unknown }; Returns: number };
      st_coveredby:
        | { Args: { geog1: unknown; geog2: unknown }; Returns: boolean }
        | { Args: { geom1: unknown; geom2: unknown }; Returns: boolean };
      st_covers:
        | { Args: { geog1: unknown; geog2: unknown }; Returns: boolean }
        | { Args: { geom1: unknown; geom2: unknown }; Returns: boolean };
      st_crosses: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean };
      st_curvetoline: {
        Args: { flags?: number; geom: unknown; tol?: number; toltype?: number };
        Returns: unknown;
      };
      st_delaunaytriangles: {
        Args: { flags?: number; g1: unknown; tolerance?: number };
        Returns: unknown;
      };
      st_difference: {
        Args: { geom1: unknown; geom2: unknown; gridsize?: number };
        Returns: unknown;
      };
      st_disjoint: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean };
      st_distance:
        | { Args: { geog1: unknown; geog2: unknown; use_spheroid?: boolean }; Returns: number }
        | { Args: { geom1: unknown; geom2: unknown }; Returns: number };
      st_distancesphere:
        | { Args: { geom1: unknown; geom2: unknown }; Returns: number }
        | { Args: { geom1: unknown; geom2: unknown; radius: number }; Returns: number };
      st_distancespheroid: { Args: { geom1: unknown; geom2: unknown }; Returns: number };
      st_dwithin: {
        Args: { geog1: unknown; geog2: unknown; tolerance: number; use_spheroid?: boolean };
        Returns: boolean;
      };
      st_equals: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean };
      st_expand:
        | { Args: { box: unknown; dx: number; dy: number }; Returns: unknown }
        | { Args: { box: unknown; dx: number; dy: number; dz?: number }; Returns: unknown }
        | {
            Args: { dm?: number; dx: number; dy: number; dz?: number; geom: unknown };
            Returns: unknown;
          };
      st_force3d: { Args: { geom: unknown; zvalue?: number }; Returns: unknown };
      st_force3dm: { Args: { geom: unknown; mvalue?: number }; Returns: unknown };
      st_force3dz: { Args: { geom: unknown; zvalue?: number }; Returns: unknown };
      st_force4d: { Args: { geom: unknown; mvalue?: number; zvalue?: number }; Returns: unknown };
      st_generatepoints:
        | { Args: { area: unknown; npoints: number }; Returns: unknown }
        | { Args: { area: unknown; npoints: number; seed: number }; Returns: unknown };
      st_geogfromtext: { Args: { "": string }; Returns: unknown };
      st_geographyfromtext: { Args: { "": string }; Returns: unknown };
      st_geohash:
        | { Args: { geog: unknown; maxchars?: number }; Returns: string }
        | { Args: { geom: unknown; maxchars?: number }; Returns: string };
      st_geomcollfromtext: { Args: { "": string }; Returns: unknown };
      st_geometricmedian: {
        Args: {
          fail_if_not_converged?: boolean;
          g: unknown;
          max_iter?: number;
          tolerance?: number;
        };
        Returns: unknown;
      };
      st_geometryfromtext: { Args: { "": string }; Returns: unknown };
      st_geomfromewkt: { Args: { "": string }; Returns: unknown };
      st_geomfromgeojson:
        | { Args: { "": Json }; Returns: unknown }
        | { Args: { "": Json }; Returns: unknown }
        | { Args: { "": string }; Returns: unknown };
      st_geomfromgml: { Args: { "": string }; Returns: unknown };
      st_geomfromkml: { Args: { "": string }; Returns: unknown };
      st_geomfrommarc21: { Args: { marc21xml: string }; Returns: unknown };
      st_geomfromtext: { Args: { "": string }; Returns: unknown };
      st_gmltosql: { Args: { "": string }; Returns: unknown };
      st_hasarc: { Args: { geometry: unknown }; Returns: boolean };
      st_hausdorffdistance: { Args: { geom1: unknown; geom2: unknown }; Returns: number };
      st_hexagon: {
        Args: { cell_i: number; cell_j: number; origin?: unknown; size: number };
        Returns: unknown;
      };
      st_hexagongrid: {
        Args: { bounds: unknown; size: number };
        Returns: Record<string, unknown>[];
      };
      st_interpolatepoint: { Args: { line: unknown; point: unknown }; Returns: number };
      st_intersection: {
        Args: { geom1: unknown; geom2: unknown; gridsize?: number };
        Returns: unknown;
      };
      st_intersects:
        | { Args: { geog1: unknown; geog2: unknown }; Returns: boolean }
        | { Args: { geom1: unknown; geom2: unknown }; Returns: boolean };
      st_inversetransformpipeline: {
        Args: { geom: unknown; pipeline: string; to_srid?: number };
        Returns: unknown;
      };
      st_isvaliddetail: {
        Args: { flags?: number; geom: unknown };
        Returns: Database["public"]["CompositeTypes"]["valid_detail"];
        SetofOptions: {
          from: "*";
          to: "valid_detail";
          isOneToOne: true;
          isSetofReturn: false;
        };
      };
      st_largestemptycircle: {
        Args: { boundary?: unknown; geom: unknown; tolerance?: number };
        Returns: Record<string, unknown>;
      };
      st_length:
        | { Args: { geog: unknown; use_spheroid?: boolean }; Returns: number }
        | { Args: { "": string }; Returns: number };
      st_letters: { Args: { font?: Json; letters: string }; Returns: unknown };
      st_linecrossingdirection: { Args: { line1: unknown; line2: unknown }; Returns: number };
      st_lineextend: {
        Args: { distance_backward?: number; distance_forward: number; geom: unknown };
        Returns: unknown;
      };
      st_linefromencodedpolyline: {
        Args: { nprecision?: number; txtin: string };
        Returns: unknown;
      };
      st_linefromtext: { Args: { "": string }; Returns: unknown };
      st_linelocatepoint: { Args: { geom1: unknown; geom2: unknown }; Returns: number };
      st_linetocurve: { Args: { geometry: unknown }; Returns: unknown };
      st_locatealong: {
        Args: { geometry: unknown; leftrightoffset?: number; measure: number };
        Returns: unknown;
      };
      st_locatebetween: {
        Args: {
          frommeasure: number;
          geometry: unknown;
          leftrightoffset?: number;
          tomeasure: number;
        };
        Returns: unknown;
      };
      st_locatebetweenelevations: {
        Args: { fromelevation: number; geometry: unknown; toelevation: number };
        Returns: unknown;
      };
      st_longestline: { Args: { geom1: unknown; geom2: unknown }; Returns: unknown };
      st_makebox2d: { Args: { geom1: unknown; geom2: unknown }; Returns: unknown };
      st_makeline: { Args: { geom1: unknown; geom2: unknown }; Returns: unknown };
      st_makevalid: { Args: { geom: unknown; params: string }; Returns: unknown };
      st_maxdistance: { Args: { geom1: unknown; geom2: unknown }; Returns: number };
      st_minimumboundingcircle: {
        Args: { inputgeom: unknown; segs_per_quarter?: number };
        Returns: unknown;
      };
      st_mlinefromtext: { Args: { "": string }; Returns: unknown };
      st_mpointfromtext: { Args: { "": string }; Returns: unknown };
      st_mpolyfromtext: { Args: { "": string }; Returns: unknown };
      st_multilinestringfromtext: { Args: { "": string }; Returns: unknown };
      st_multipointfromtext: { Args: { "": string }; Returns: unknown };
      st_multipolygonfromtext: { Args: { "": string }; Returns: unknown };
      st_node: { Args: { g: unknown }; Returns: unknown };
      st_normalize: { Args: { geom: unknown }; Returns: unknown };
      st_offsetcurve: {
        Args: { distance: number; line: unknown; params?: string };
        Returns: unknown;
      };
      st_orderingequals: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean };
      st_overlaps: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean };
      st_perimeter: { Args: { geog: unknown; use_spheroid?: boolean }; Returns: number };
      st_pointfromtext: { Args: { "": string }; Returns: unknown };
      st_pointm: {
        Args: { mcoordinate: number; srid?: number; xcoordinate: number; ycoordinate: number };
        Returns: unknown;
      };
      st_pointz: {
        Args: { srid?: number; xcoordinate: number; ycoordinate: number; zcoordinate: number };
        Returns: unknown;
      };
      st_pointzm: {
        Args: {
          mcoordinate: number;
          srid?: number;
          xcoordinate: number;
          ycoordinate: number;
          zcoordinate: number;
        };
        Returns: unknown;
      };
      st_polyfromtext: { Args: { "": string }; Returns: unknown };
      st_polygonfromtext: { Args: { "": string }; Returns: unknown };
      st_project:
        | { Args: { azimuth: number; distance: number; geog: unknown }; Returns: unknown }
        | { Args: { distance: number; geog_from: unknown; geog_to: unknown }; Returns: unknown }
        | { Args: { azimuth: number; distance: number; geom1: unknown }; Returns: unknown }
        | { Args: { distance: number; geom1: unknown; geom2: unknown }; Returns: unknown };
      st_quantizecoordinates: {
        Args: { g: unknown; prec_m?: number; prec_x: number; prec_y?: number; prec_z?: number };
        Returns: unknown;
      };
      st_reduceprecision: { Args: { geom: unknown; gridsize: number }; Returns: unknown };
      st_relate: { Args: { geom1: unknown; geom2: unknown }; Returns: string };
      st_removerepeatedpoints: { Args: { geom: unknown; tolerance?: number }; Returns: unknown };
      st_segmentize: { Args: { geog: unknown; max_segment_length: number }; Returns: unknown };
      st_setsrid:
        | { Args: { geog: unknown; srid: number }; Returns: unknown }
        | { Args: { geom: unknown; srid: number }; Returns: unknown };
      st_sharedpaths: { Args: { geom1: unknown; geom2: unknown }; Returns: unknown };
      st_shortestline: { Args: { geom1: unknown; geom2: unknown }; Returns: unknown };
      st_simplifypolygonhull: {
        Args: { geom: unknown; is_outer?: boolean; vertex_fraction: number };
        Returns: unknown;
      };
      st_split: { Args: { geom1: unknown; geom2: unknown }; Returns: unknown };
      st_square: {
        Args: { cell_i: number; cell_j: number; origin?: unknown; size: number };
        Returns: unknown;
      };
      st_squaregrid: {
        Args: { bounds: unknown; size: number };
        Returns: Record<string, unknown>[];
      };
      st_srid:
        | { Args: { geog: unknown }; Returns: number }
        | { Args: { geom: unknown }; Returns: number };
      st_subdivide: {
        Args: { geom: unknown; gridsize?: number; maxvertices?: number };
        Returns: unknown[];
      };
      st_swapordinates: { Args: { geom: unknown; ords: unknown }; Returns: unknown };
      st_symdifference: {
        Args: { geom1: unknown; geom2: unknown; gridsize?: number };
        Returns: unknown;
      };
      st_symmetricdifference: { Args: { geom1: unknown; geom2: unknown }; Returns: unknown };
      st_tileenvelope: {
        Args: { bounds?: unknown; margin?: number; x: number; y: number; zoom: number };
        Returns: unknown;
      };
      st_touches: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean };
      st_transform:
        | { Args: { from_proj: string; geom: unknown; to_proj: string }; Returns: unknown }
        | { Args: { from_proj: string; geom: unknown; to_srid: number }; Returns: unknown }
        | { Args: { geom: unknown; to_proj: string }; Returns: unknown };
      st_transformpipeline: {
        Args: { geom: unknown; pipeline: string; to_srid?: number };
        Returns: unknown;
      };
      st_triangulatepolygon: { Args: { g1: unknown }; Returns: unknown };
      st_union:
        | { Args: { geom1: unknown; geom2: unknown }; Returns: unknown }
        | { Args: { geom1: unknown; geom2: unknown; gridsize: number }; Returns: unknown };
      st_voronoilines: {
        Args: { extend_to?: unknown; g1: unknown; tolerance?: number };
        Returns: unknown;
      };
      st_voronoipolygons: {
        Args: { extend_to?: unknown; g1: unknown; tolerance?: number };
        Returns: unknown;
      };
      st_within: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean };
      st_wkbtosql: { Args: { wkb: string }; Returns: unknown };
      st_wkttosql: { Args: { "": string }; Returns: unknown };
      st_wrapx: { Args: { geom: unknown; move: number; wrap: number }; Returns: unknown };
      storage_path_from_url: { Args: { p_bucket: string; p_url: string }; Returns: string };
      unlockrows: { Args: { "": string }; Returns: number };
      updategeometrysrid: {
        Args: {
          catalogn_name: string;
          column_name: string;
          new_srid_in: number;
          schema_name: string;
          table_name: string;
        };
        Returns: string;
      };
      upsert_push_token: { Args: { p_platform: string; p_token: string }; Returns: undefined };
    };
    Enums: {
      report_target_type: "drink_log" | "comment" | "user";
    };
    CompositeTypes: {
      geometry_dump: {
        path: number[] | null;
        geom: unknown;
      };
      valid_detail: {
        valid: boolean | null;
        reason: string | null;
        location: unknown;
      };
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
