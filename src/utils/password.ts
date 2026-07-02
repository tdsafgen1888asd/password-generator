/**
 * 密码生成核心逻辑
 * - 标准格式：混合大小写字母+数字+特殊字符
 * - 苹果格式：xxxx-xxxx-xxxx-xxxx 分段式，仅字母数字，无歧义字符
 */

export interface PasswordConfig {
  length: number;
  useUppercase: boolean;
  useLowercase: boolean;
  useDigits: boolean;
  useSymbols: boolean;
  minSymbols: number;
  appleStyle: boolean;
}

export const DEFAULT_CONFIG: PasswordConfig = {
  length: 16,
  useUppercase: true,
  useLowercase: true,
  useDigits: true,
  useSymbols: false,
  minSymbols: 1,
  appleStyle: false,
};

const UPPERCASE = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const LOWERCASE = "abcdefghijklmnopqrstuvwxyz";
const DIGITS = "0123456789";
const SYMBOLS = "!@#$%^&*()_+-=[]{}|;:,.<>?";

// 苹果格式：排除易混淆字符 (0/O/o, I/l/1)
const APPLE_UPPER = "ABCDEFGHJKMNPQRSTUVWXYZ"; // 去掉 I, O
const APPLE_LOWER = "abcdefghjkmnpqrstuvwxyz"; // 去掉 l, o
const APPLE_DIGITS = "23456789"; // 去掉 0, 1

function cryptoRandom(max: number): number {
  const array = new Uint32Array(1);
  crypto.getRandomValues(array);
  return array[0] % max;
}

function shuffleArray<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = cryptoRandom(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function buildCharset(config: PasswordConfig): string {
  let charset = "";
  if (config.useUppercase) charset += UPPERCASE;
  if (config.useLowercase) charset += LOWERCASE;
  if (config.useDigits) charset += DIGITS;
  if (config.useSymbols) charset += SYMBOLS;
  return charset;
}

/**
 * 生成一个标准密码
 */
function generateStandard(config: PasswordConfig): string {
  const charset = buildCharset(config);
  if (!charset) return "";

  const pw: string[] = [];

  // 确保每种需要的字符类型至少出现一次
  if (config.useUppercase) {
    pw.push(UPPERCASE[cryptoRandom(UPPERCASE.length)]);
  }
  if (config.useLowercase) {
    pw.push(LOWERCASE[cryptoRandom(LOWERCASE.length)]);
  }
  if (config.useDigits) {
    pw.push(DIGITS[cryptoRandom(DIGITS.length)]);
  }
  if (config.useSymbols) {
    const count = Math.max(config.minSymbols, 1);
    for (let i = 0; i < count; i++) {
      pw.push(SYMBOLS[cryptoRandom(SYMBOLS.length)]);
    }
  }

  // 填充剩余长度
  while (pw.length < config.length) {
    pw.push(charset[cryptoRandom(charset.length)]);
  }

  // Fisher-Yates 洗牌打乱顺序
  return shuffleArray(pw).join("");
}

/**
 * 生成苹果格式密码: xxxx-xxxx-xxxx-xxxx
 * 段长度自适应：优先选 6-6-6-2 或 5-5-5-5 等均匀分段
 */
function generateAppleStyle(config: PasswordConfig): string {
  let charset = "";
  if (config.useUppercase) charset += APPLE_UPPER;
  if (config.useLowercase) charset += APPLE_LOWER;
  if (config.useDigits) charset += APPLE_DIGITS;

  // 苹果格式至少需要字母和数字
  if (charset.length < 10) {
    charset = APPLE_UPPER + APPLE_LOWER + APPLE_DIGITS;
  }

  // 找最佳分段：段数 3-6 段，每段 4-6 个字符
  const total = config.length;
  let segments = 4;
  let segLen = Math.floor(total / segments);

  // 尝试找到最佳分段
  const candidates: { seg: number; len: number; remainder: number }[] = [];
  for (let s = 3; s <= 6; s++) {
    const sl = Math.floor(total / s);
    if (sl >= 3 && sl <= 6) {
      candidates.push({ seg: s, len: sl, remainder: total - s * sl });
    }
  }
  // 选余数最小的
  candidates.sort((a, b) => a.remainder - b.remainder);
  if (candidates.length > 0) {
    segments = candidates[0].seg;
    segLen = candidates[0].len;
  }

  const parts: string[] = [];
  let remaining = total;

  for (let s = 0; s < segments; s++) {
    if (s === segments - 1) {
      // 最后一段用剩余长度
      segLen = remaining;
    }
    let part = "";
    for (let i = 0; i < segLen; i++) {
      part += charset[cryptoRandom(charset.length)];
    }
    parts.push(part);
    remaining -= segLen;
  }

  return parts.join("-");
}

/**
 * 生成单个密码
 */
export function generatePassword(config: PasswordConfig): string {
  if (config.appleStyle) {
    return generateAppleStyle(config);
  }
  return generateStandard(config);
}

/**
 * 批量生成密码
 */
export function generatePasswords(
  config: PasswordConfig,
  count: number
): string[] {
  const passwords: string[] = [];
  for (let i = 0; i < count; i++) {
    passwords.push(generatePassword(config));
  }
  return passwords;
}

/**
 * 评估密码强度
 */
export function getPasswordStrength(password: string): {
  score: number;
  label: string;
  color: string;
} {
  let score = 0;

  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (password.length >= 16) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[a-z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score += 2;

  if (score <= 2) return { score, label: "弱", color: "#ef4444" };
  if (score <= 4) return { score, label: "中等", color: "#f59e0b" };
  if (score <= 6) return { score, label: "强", color: "#22c55e" };
  return { score, label: "极强", color: "#06b6d4" };
}
