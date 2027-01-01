// Shared form input validation helpers for Storefront & Admin Panel

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const BD_MOBILE_REGEX = /^(\+?880|0)?1[3-9]\d{8}$/;
export const INTL_PHONE_REGEX = /^\+?\d{8,15}$/;
export const TRX_ID_REGEX = /^[A-Za-z0-9]{6,25}$/;
export const USERNAME_REGEX = /^[a-zA-Z0-9._-]{3,24}$/;

export function cleanPhone(value = '') {
  return String(value).replace(/[\s\-()]/g, '').trim();
}

export function isValidEmail(value = '') {
  return EMAIL_REGEX.test(String(value).trim());
}

export function isValidPhone(value = '') {
  const cleaned = cleanPhone(value);
  return BD_MOBILE_REGEX.test(cleaned) || INTL_PHONE_REGEX.test(cleaned);
}

export function isValidMfsNumber(value = '') {
  const cleaned = cleanPhone(value);
  return BD_MOBILE_REGEX.test(cleaned);
}

export function isValidTrxId(value = '') {
  return TRX_ID_REGEX.test(String(value).trim());
}

export function isValidUsername(value = '') {
  return USERNAME_REGEX.test(String(value).trim());
}
