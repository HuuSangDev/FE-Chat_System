import { format, isToday, isYesterday, isThisYear, parseISO } from 'date-fns';
import { vi, enUS } from 'date-fns/locale';
import i18next from 'i18next';

function getDateFnsLocale() {
  return i18next.language === 'en' ? enUS : vi;
}

export function parseDate(dateInput: string | Date | number): Date {
  if (typeof dateInput === 'string') {
    return parseISO(dateInput);
  }
  return new Date(dateInput);
}

export function formatMessageTime(dateInput: string | Date | number): string {
  const date = parseDate(dateInput);
  return format(date, 'HH:mm');
}

export function formatConversationTime(dateInput: string | Date | number): string {
  const date = parseDate(dateInput);
  const locale = getDateFnsLocale();

  if (isToday(date)) {
    return format(date, 'HH:mm');
  }

  if (isYesterday(date)) {
    return i18next.t('chat.yesterday', 'Hôm qua');
  }

  if (isThisYear(date)) {
    return format(date, 'dd/MM', { locale });
  }

  return format(date, 'dd/MM/yyyy', { locale });
}

export function formatDateSeparator(dateInput: string | Date | number): string {
  const date = parseDate(dateInput);
  const locale = getDateFnsLocale();

  if (isToday(date)) {
    return i18next.t('chat.today', 'Hôm nay');
  }

  if (isYesterday(date)) {
    return i18next.t('chat.yesterday', 'Hôm qua');
  }

  if (isThisYear(date)) {
    return format(date, 'EEEE, dd MMMM', { locale });
  }

  return format(date, 'EEEE, dd MMMM yyyy', { locale });
}

export function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}
