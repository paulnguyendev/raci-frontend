import { z } from 'zod';

export const statusChangeSchema = z.object({
  new_status: z.enum(['todo', 'doing', 'review', 'approval', 'done', 'reopen']),
  reason: z.string().optional(),
  comment: z.string().optional(),
  proof: z.instanceof(File).optional(),
}).refine(
  (data) => {
    // Reason is required when reopening
    if (data.new_status === 'reopen') {
      return data.reason && data.reason.length >= 5;
    }
    return true;
  },
  {
    message: 'Reason is required when reopening (minimum 5 characters)',
    path: ['reason'],
  }
);

export type StatusChangeData = z.infer<typeof statusChangeSchema>;

