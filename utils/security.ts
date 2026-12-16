import DOMPurify from 'dompurify';
import { User, UserRole } from '../types';

const ROLE_WEIGHT: Record<UserRole, number> = {
  [UserRole.USER]: 1,
  [UserRole.MEMBER]: 2,
  [UserRole.MANAGER]: 3,
  [UserRole.MOD]: 4,
  [UserRole.ADMIN]: 5,
  [UserRole.OWNER]: 6,
};

export const OWNER_EMAILS = ['warlock6918@gmail.com'];
export const PRIMARY_OWNER_USERNAMES = ['disouza'];

export const isPrimaryOwner = (user: User | null | undefined): boolean => {
  if (!user || user.role !== UserRole.OWNER) return false;
  const email = (user.email || '').trim().toLowerCase();
  const username = (user.username || '').trim().toLowerCase();
  return OWNER_EMAILS.includes(email) || PRIMARY_OWNER_USERNAMES.includes(username);
};

export const hasMinRole = (user: User | null | undefined, minRole: UserRole): boolean => {
  if (!user) return false;
  return (ROLE_WEIGHT[user.role] || 0) >= ROLE_WEIGHT[minRole];
};

export const sanitizeHtml = (dirtyHtml: string): string => {
  if (!dirtyHtml) return '';
  return DOMPurify.sanitize(dirtyHtml.replace(/&nbsp;/g, ' '), {
    ALLOWED_TAGS: [
      'p', 'br', 'strong', 'b', 'em', 'i', 'u', 's', 'strike',
      'h1', 'h2', 'h3', 'h4', 'blockquote', 'ul', 'ol', 'li',
      'a', 'img', 'span', 'div', 'hr',
    ],
    ALLOWED_ATTR: ['href', 'src', 'alt', 'title', 'target', 'rel', 'class'],
    ALLOW_DATA_ATTR: false,
    FORBID_TAGS: ['script', 'style', 'iframe', 'object', 'embed', 'form', 'input'],
    FORBID_ATTR: ['onerror', 'onload', 'onclick', 'onmouseover', 'style'],
  });
};

export const sanitizeUrl = (url?: string | null): string => {
  if (!url) return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
};

export const sanitizeText = (input: string, maxLength = 250): string => {
  return (input || '').replace(/[\u0000-\u001F\u007F]/g, '').trim().slice(0, maxLength);
};

export const isValidEmail = (email: string): boolean => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
};

export interface PasswordStrength {
  score: number; // 0 to 4
  label: string;
  checks: {
    length: boolean;
    upper: boolean;
    lower: boolean;
    numberOrSymbol: boolean;
  };
  isValid: boolean;
}

export const evaluatePasswordStrength = (password: string): PasswordStrength => {
  const checks = {
    length: password.length >= 8,
    upper: /[A-Z]/.test(password),
    lower: /[a-z]/.test(password),
    numberOrSymbol: /[0-9!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(password),
  };

  const score = Object.values(checks).filter(Boolean).length;
  const labels = ['Muito fraca', 'Fraca', 'Razoável', 'Boa', 'Forte'];

  return {
    score,
    label: labels[score] || 'Muito fraca',
    checks,
    isValid: checks.length && checks.lower && (checks.upper || checks.numberOrSymbol),
  };
};

export const generateSafeId = (prefix = ''): string => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return prefix ? `${prefix}_${crypto.randomUUID().slice(0, 12)}` : crypto.randomUUID().slice(0, 16);
  }
  return `${prefix}${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 9)}`;
};
