import { format, formatDistanceToNow, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';
export function formatDate(value, pattern = 'd MMM yyyy, HH:mm') {
    if (!value)
        return '—';
    try {
        return format(parseISO(value), pattern, { locale: fr });
    }
    catch {
        return '—';
    }
}
export function formatDateShort(value) {
    return formatDate(value, 'd MMM yyyy');
}
export function formatRelative(value) {
    if (!value)
        return '—';
    try {
        return formatDistanceToNow(parseISO(value), { addSuffix: true, locale: fr });
    }
    catch {
        return '—';
    }
}
export function formatMinutes(minutes) {
    if (minutes === null || minutes === undefined || Number.isNaN(minutes))
        return '—';
    if (minutes < 60)
        return `${Math.round(minutes)} min`;
    const hours = minutes / 60;
    if (hours < 24)
        return `${hours.toFixed(1)} h`;
    return `${(hours / 24).toFixed(1)} j`;
}
export function formatFileSize(bytes) {
    if (bytes < 1024)
        return `${bytes} o`;
    if (bytes < 1024 * 1024)
        return `${(bytes / 1024).toFixed(1)} Ko`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} Mo`;
}
export function formatPercent(value) {
    if (value === null || value === undefined)
        return '—';
    return `${value.toFixed(1)} %`;
}
export function initials(name) {
    return name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase())
        .join('');
}
