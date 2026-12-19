const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i;

export function cleanText(value: unknown, max: number): string {
  return String(value ?? "")
    .replace(/[<>]/g, "")
    .trim()
    .slice(0, max);
}

export function isEmail(value: string): boolean {
  return EMAIL_RE.test(value) && value.length <= 160;
}

/** Téléphone français : 10 chiffres commençant par 0, ou +33 / 0033. */
export function normalizeFrPhone(value: string): string | null {
  const digits = value.replace(/\D/g, "");
  let national = digits;
  if (digits.startsWith("0033")) national = `0${digits.slice(4)}`;
  else if (digits.startsWith("33") && digits.length === 11) national = `0${digits.slice(2)}`;
  if (!/^0[1-9]\d{8}$/.test(national)) return null;
  return national;
}

export function isPostalCode(value: string): boolean {
  return /^\d{5}$/.test(value);
}

function luhnOk(digits: string): boolean {
  let sum = 0;
  for (let i = 0; i < digits.length; i += 1) {
    let n = Number(digits[digits.length - 1 - i]);
    if (i % 2 === 1) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
  }
  return sum % 10 === 0;
}

export function normalizeSiret(value: string): string | null {
  const digits = value.replace(/\s/g, "");
  if (!/^\d{14}$/.test(digits)) return null;
  if (!luhnOk(digits) || !luhnOk(digits.slice(0, 9))) return null;
  return digits;
}

export function honeypotFilled(value: unknown): boolean {
  return cleanText(value, 200).length > 0;
}
