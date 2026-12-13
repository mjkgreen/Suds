import { useMutation } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { notify } from '@/lib/dialogs';

export type ReportTargetType = 'drink_log' | 'comment' | 'user';

interface ReportInput {
  targetType: ReportTargetType;
  targetId: string;
  reason: string;
  details?: string;
}

export function useReportContent(currentUserId: string | undefined) {
  return useMutation({
    mutationFn: async ({ targetType, targetId, reason, details }: ReportInput) => {
      const { error } = await (supabase.from('content_reports') as any).insert({
        reporter_id: currentUserId!,
        target_type: targetType,
        target_id: targetId,
        reason,
        details: details ?? null,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      notify(
        'Report submitted',
        'Thanks for letting us know. Our team will review this content within 24 hours.',
      );
    },
    onError: () => {
      notify('Something went wrong', 'Your report could not be submitted. Please try again.');
    },
  });
}
