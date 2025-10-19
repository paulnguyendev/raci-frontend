import { z } from 'zod';

// Helper function to validate date format (YYYY-MM-DD)
const isValidDateFormat = (dateString: string): boolean => {
  if (!dateString) return true; // Allow empty for optional fields
  const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
  if (!dateRegex.test(dateString)) return false;

  const date = new Date(dateString);
  return date instanceof Date && !isNaN(date.getTime());
};

// Helper function to check if date is valid (not 00/00/0000)
const isValidDate = (dateString: string): boolean => {
  if (!dateString) return true;
  const date = new Date(dateString);
  return date instanceof Date && !isNaN(date.getTime());
};

// Helper function to check valid day of month
const isValidDayOfMonth = (dateString: string): boolean => {
  if (!dateString) return true;
  const date = new Date(dateString);
  if (!(date instanceof Date) || isNaN(date.getTime())) return false;

  const day = date.getDate();
  const month = date.getMonth() + 1;

  // Days in each month
  const daysInMonth = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

  // Check for leap year
  const year = date.getFullYear();
  if (month === 2 && ((year % 4 === 0 && year % 100 !== 0) || year % 400 === 0)) {
    return day <= 29;
  }

  return day <= daysInMonth[month - 1];
};

export const taskSchema = z.object({
  title: z.string()
    .min(5, 'Tiêu đề phải có ít nhất 5 ký tự')
    .max(255, 'Tiêu đề không được vượt quá 255 ký tự'),
  description: z.string()
    .max(2000, 'Mô tả không được vượt quá 2000 ký tự'),
  status: z.enum(['todo', 'doing', 'review', 'approval', 'reopen', 'done']),
  priority: z.enum(['low', 'medium', 'high', 'urgent']),
  start_date: z.string()
    .refine(isValidDateFormat, 'Kiểm tra trường hợp không nhập')
    .refine(isValidDate, 'Kiểm tra trường hợp nhập ngày sai định dạng (dd/MM/yyyy)')
    .refine(isValidDayOfMonth, 'Kiểm tra trường hợp nhập 0 vào ngày, tháng, năm (00/00/0000)'),
  due_date: z.string()
    .min(1, 'Ngày hạn chót là bắt buộc')
    .refine(isValidDateFormat, 'Kiểm tra trường hợp không nhập')
    .refine(isValidDate, 'Kiểm tra trường hợp nhập ngày sai định dạng (dd/MM/yyyy)')
    .refine(isValidDayOfMonth, 'Kiểm tra trường hợp nhập 0 vào ngày, tháng, năm (00/00/0000)'),
  responsible_id: z.string()
    .min(1, 'Người chịu trách nhiệm là bắt buộc'),
  consulted_id: z.string().optional(),
  accountable_id: z.string().optional(),
  accountable_contact_id: z.string().optional(),
  informed_user_ids: z.array(z.string()),
  estimated_effort: z.number().optional().refine(
    (val) => val === undefined || (val >= 0 && val <= 999),
    'Nỗ lực ước tính phải từ 0 đến 999 giờ'
  ),
  depends_on: z.array(z.number()).optional(),
  acceptance_criteria: z.string()
    .max(5000, 'Tiêu chí chấp nhận không được vượt quá 5000 ký tự')
    .optional(),
}).refine(
  (data) => {
    if (!data.start_date || data.start_date === '') return true;
    return new Date(data.start_date) <= new Date(data.due_date);
  },
  { message: 'Ngày bắt đầu phải trước hoặc bằng ngày hạn chót', path: ['start_date'] }
).refine(
  (data) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const dueDate = new Date(data.due_date);
    dueDate.setHours(0, 0, 0, 0);
    return dueDate >= today;
  },
  { message: 'Ngày hạn chót phải là hôm nay hoặc sau này', path: ['due_date'] }
);

export type TaskFormData = z.infer<typeof taskSchema>;

