import { format, formatDistanceToNow, isToday, isTomorrow, isYesterday } from 'date-fns';

export const cn = (...classes) => classes.filter(Boolean).join(' ');

export const formatDate = (date) => {
  if (!date) return '';
  const d = new Date(date);
  if (isToday(d)) return 'Today';
  if (isTomorrow(d)) return 'Tomorrow';
  if (isYesterday(d)) return 'Yesterday';
  return format(d, 'MMM d, yyyy');
};

export const formatDateTime = (date) => {
  if (!date) return '';
  return format(new Date(date), 'MMM d, yyyy h:mm a');
};

export const formatRelativeTime = (date) => {
  if (!date) return '';
  return formatDistanceToNow(new Date(date), { addSuffix: true });
};

export const getInitials = (name) => {
  if (!name) return '?';
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
};

export const truncate = (str, length = 100) => {
  if (!str || str.length <= length) return str || '';
  return `${str.substring(0, length)}...`;
};

export const getFileIcon = (type) => {
  if (type?.startsWith('image/')) return 'Image';
  if (type?.startsWith('video/')) return 'Video';
  if (type?.includes('pdf')) return 'FileText';
  if (type?.includes('word') || type?.includes('document')) return 'FileText';
  if (type?.includes('excel') || type?.includes('spreadsheet')) return 'Table';
  if (type?.includes('zip') || type?.includes('rar')) return 'Archive';
  return 'File';
};

export const getFileSize = (bytes) => {
  if (!bytes) return '0 B';
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${(bytes / Math.pow(1024, i)).toFixed(1)} ${sizes[i]}`;
};
