// Status transition rules
export const statusTransitions: Record<string, string[]> = {
  todo: ['doing', 'review'],
  doing: ['review', 'todo'],
  review: ['approval', 'reopen'],
  approval: ['done', 'reopen'],
  done: ['reopen'],
  reopen: ['doing', 'review'],
};

// Status labels in Vietnamese
export const statusLabels: Record<string, string> = {
  todo: 'To Do',
  doing: 'In Progress',
  review: 'Review',
  approval: 'Approval',
  done: 'Done',
  reopen: 'Reopen',
};

// Status descriptions
export const statusDescriptions: Record<string, string> = {
  todo: 'Task is waiting to be started',
  doing: 'Task is currently being worked on',
  review: 'Task is waiting for review',
  approval: 'Task is waiting for approval',
  done: 'Task has been completed',
  reopen: 'Task has been reopened for fixes',
};

// Get available next statuses for current status
export function getAvailableStatuses(currentStatus: string): string[] {
  return statusTransitions[currentStatus] || [];
}

// Check if transition is valid
export function isValidTransition(fromStatus: string, toStatus: string): boolean {
  const available = statusTransitions[fromStatus] || [];
  return available.includes(toStatus);
}

// Get status label
export function getStatusLabel(status: string): string {
  return statusLabels[status] || status;
}

// Get status description
export function getStatusDescription(status: string): string {
  return statusDescriptions[status] || '';
}

