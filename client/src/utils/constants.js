export const TASK_STATUS = {
  todo: { label: 'To Do', color: 'bg-surface-400', icon: 'Circle' },
  in_progress: { label: 'In Progress', color: 'bg-blue-500', icon: 'Clock' },
  review: { label: 'Review', color: 'bg-yellow-500', icon: 'Eye' },
  testing: { label: 'Testing', color: 'bg-purple-500', icon: 'Flask' },
  completed: { label: 'Completed', color: 'bg-green-500', icon: 'CheckCircle' },
  blocked: { label: 'Blocked', color: 'bg-red-500', icon: 'Ban' },
  cancelled: { label: 'Cancelled', color: 'bg-surface-500', icon: 'XCircle' },
};

export const TASK_PRIORITY = {
  low: { label: 'Low', color: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300' },
  medium: { label: 'Medium', color: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300' },
  high: { label: 'High', color: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300' },
  urgent: { label: 'Urgent', color: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300' },
};

export const PROJECT_STATUS = {
  planning: { label: 'Planning', color: 'badge-primary' },
  active: { label: 'Active', color: 'badge-success' },
  on_hold: { label: 'On Hold', color: 'badge-warning' },
  completed: { label: 'Completed', color: 'badge-success' },
  cancelled: { label: 'Cancelled', color: 'badge-danger' },
};

export const PROJECT_ROLES = [
  { value: 'admin', label: 'Admin' },
  { value: 'manager', label: 'Manager' },
  { value: 'developer', label: 'Developer' },
  { value: 'tester', label: 'Tester' },
  { value: 'viewer', label: 'Viewer' },
];

export const FILE_TYPES = {
  image: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
  video: ['video/mp4', 'video/webm'],
  document: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
  spreadsheet: ['application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'],
  archive: ['application/zip', 'application/x-rar-compressed'],
};
