export const normalizeEmail = (value: string): string => value.trim().toLowerCase();

export const sanitizeText = (value: string): string =>
  value
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

export const validatePassword = (password: string) => {
  const reasons: string[] = [];

  if (password.length < 12) reasons.push('Use at least 12 characters.');
  if (!/[A-Z]/.test(password)) reasons.push('Include an uppercase letter.');
  if (!/[a-z]/.test(password)) reasons.push('Include a lowercase letter.');
  if (!/\d/.test(password)) reasons.push('Include a number.');
  if (!/[^A-Za-z0-9]/.test(password)) reasons.push('Include a symbol.');

  return { valid: reasons.length === 0, reasons };
};

export const createSafeErrorMessage = (_message: string) =>
  'We could not complete that request. Please try again.';
