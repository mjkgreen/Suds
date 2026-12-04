import type { MergeDeep } from 'type-fest';
import type { Database as GeneratedDatabase } from './database.generated';
import type { DrinkMedia } from '@/lib/media';
import type {
  AdvancedStats,
  DrinkType,
  InvitePreviewData,
  MilestoneData,
  StreakData,
  UserStats,
} from './models';

export type { Json } from './database.generated';

/**
 * The database types the app uses: the generated schema
 * (./database.generated.ts, never edited by hand) refined where Postgres
 * can't say what the app knows: columns stored as text/JSON that hold a
 * known shape, and RPCs that return JSON objects.
 *
 * Add to this when a new JSON column or JSON-returning RPC needs a shape.
 */
export type Database = MergeDeep<
  GeneratedDatabase,
  {
    public: {
      Tables: {
        drink_logs: {
          Row: { drink_type: DrinkType; media: DrinkMedia[] };
          Insert: { drink_type: DrinkType; media?: DrinkMedia[] };
          Update: { drink_type?: DrinkType; media?: DrinkMedia[] };
        };
      };
      Functions: {
        get_user_stats: { Returns: UserStats };
        get_advanced_stats: { Returns: AdvancedStats };
        get_milestones: { Returns: MilestoneData };
        get_streaks: { Returns: StreakData };
        get_invite_preview: { Returns: InvitePreviewData };
      };
    };
  }
>;
