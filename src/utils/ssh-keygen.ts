/**
 * SSH 密钥对生成器
 *
 * 支持算法：
 *   - RSA (2048 / 3072 / 4096)
 *   - Ed25519 (via @noble/curves)
 *   - ECDSA (P-256 / P-384 / P-521)
 *
 * 输出格式：
 *   - OpenSSH 公钥格式 (ssh-rsa / ssh-ed25519 / ecdsa-sha2-nistp256 ...)
 *   - PEM 私钥格式 (PKCS#8 或 OpenSSH 格式)
 */

// ─── 类型定义 ───────────────────────────────────

export type KeyType = "rsa" | "ed25519" | "ecdsa";
export type RsaBits = 2048 | 3072 | 4096;
export type EcdsaCurve = "P-256" | "P-384" | "P-521";

export interface SSHKeyConfig {
  keyType: KeyType;
  rsaBits: RsaBits;
  ecdsaCurve: EcdsaCurve;
  comment: string; // 备注（会附加在公钥末尾）
  keyName: string; // 密钥文件名（不含扩展名）
}

export const SSH_DEFAULT_CONFIG: SSHKeyConfig = {
  keyType: "ed25519",
  rsaBits: 3072,
  ecdsaCurve: "P-256",
  comment: "generated@password-gen",
  keyName: "id_ed25519",
};

export interface SSHKeyPair {
  keyType: string; // 算法标识  ssh-rsa / ssh-ed25519 / ecdsa-sha2-nistp256
  publicKey: string; // OpenSSH 格式公钥
  privateKey: string; // PEM 私钥
  fingerprint: string; // SHA256 指纹
  config: SSHKeyConfig;
}

// ─── 辅助函数 ───────────────────────────────────

/** 将 Uint8Array 转为 base64 */
function toBase64(buf: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < buf.length; i++) {
    binary += String.fromCharCode(buf[i]);
  }
  return btoa(binary);
}

/** 将 base64 转为 Uint8Array */
function fromBase64(b64: string): Uint8Array<ArrayBuffer> {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes as Uint8Array<ArrayBuffer>;
}

/** 写 SSH 字符串: 4-byte big-endian 长度 + 数据 */
function sshString(data: Uint8Array | string): Uint8Array {
  const bytes = typeof data === "string" ? new TextEncoder().encode(data) : data;
  const len = bytes.length;
  const out = new Uint8Array(4 + len);
  out[0] = (len >> 24) & 0xff;
  out[1] = (len >> 16) & 0xff;
  out[2] = (len >> 8) & 0xff;
  out[3] = len & 0xff;
  out.set(bytes, 4);
  return out;
}

/** 写 SSH mpint: 大整数（去掉前导零，若最高位为1则补0） */
function sshMpint(bytes: Uint8Array): Uint8Array {
  // 去掉前导零
  let start = 0;
  while (start < bytes.length && bytes[start] === 0) start++;
  if (start === bytes.length) {
    return sshString(new Uint8Array([])); // 0
  }
  const trimmed = bytes.slice(start);
  // 如果最高位被设置，需要前导零字节
  if (trimmed[0] & 0x80) {
    const padded = new Uint8Array(trimmed.length + 1);
    padded[0] = 0;
    padded.set(trimmed, 1);
    return sshString(padded);
  }
  return sshString(trimmed);
}

/** 拼接多个 Uint8Array */
function concat(...arrays: Uint8Array[]): Uint8Array {
  const totalLen = arrays.reduce((s, a) => s + a.length, 0);
  const out = new Uint8Array(totalLen);
  let offset = 0;
  for (const a of arrays) {
    out.set(a, offset);
    offset += a.length;
  }
  return out;
}

/** 解析 DER 中的大整数（tag 02） */
function readDerInteger(data: Uint8Array, offset: number): { value: Uint8Array; nextOffset: number } {
  // tag
  if (data[offset] !== 0x02) throw new Error("Expected INTEGER tag");
  offset++;
  // length
  let len = data[offset++];
  if (len & 0x80) {
    const numLenBytes = len & 0x7f;
    len = 0;
    for (let i = 0; i < numLenBytes; i++) {
      len = (len << 8) | data[offset++];
    }
  }
  const value = data.slice(offset, offset + len);
  return { value, nextOffset: offset + len };
}

/** 解析 DER 序列中指定位置的数据 */
function readDerValue(
  data: Uint8Array,
  offset: number,
  expectedTag: number
): { value: Uint8Array; nextOffset: number } {
  if (data[offset] !== expectedTag) throw new Error(`Expected tag 0x${expectedTag.toString(16)}`);
  offset++;
  let len = data[offset++];
  if (len & 0x80) {
    const numLenBytes = len & 0x7f;
    len = 0;
    for (let i = 0; i < numLenBytes; i++) {
      len = (len << 8) | data[offset++];
    }
  }
  const value = data.slice(offset, offset + len);
  return { value, nextOffset: offset + len };
}

// ─── 从 SPKI DER 中提取 RSA 公钥参数 ──────────

function parseRsaSpki(spki: Uint8Array): { n: Uint8Array; e: Uint8Array } {
  // SPKI = SEQUENCE { AlgorithmIdentifier, BIT STRING { RSAPublicKey } }
  // 整个 spki 就是外层的 SEQUENCE
  const outer = readDerValue(spki, 0, 0x30);
  // outer.value 包含 (AlgorithmIdentifier + BIT STRING)，从 outer.value 内部解析
  let off = 0;
  const algo = readDerValue(outer.value, off, 0x30);
  off = algo.nextOffset;
  const bitStr = readDerValue(outer.value, off, 0x03);
  // BIT STRING 第一个字节是未使用位数 (应为 0x00)
  const rsaPub = bitStr.value.slice(1);
  // RSAPublicKey = SEQUENCE { INTEGER n, INTEGER e }
  const seq = readDerValue(rsaPub, 0, 0x30);
  // seq.value 是 INTEGER(n) + INTEGER(e)
  const mod = readDerInteger(seq.value, 0);
  const exp = readDerInteger(seq.value, mod.nextOffset);
  return { n: mod.value, e: exp.value };
}

// ─── 从 SPKI DER 中提取 ECDSA 公钥参数 ──────────

function parseEcdsaSpki(spki: Uint8Array): { q: Uint8Array; curveOid: number[] } {
  // SPKI = SEQUENCE { AlgorithmIdentifier, BIT STRING { EC point } }
  const outer = readDerValue(spki, 0, 0x30);
  let off = 0;
  const algo = readDerValue(outer.value, off, 0x30);
  // algo.value 内: OID (ecPublicKey) + OID (curve)
  let aoff = 0;
  const ecOid = readDerValue(algo.value, aoff, 0x06);
  aoff = ecOid.nextOffset;
  const curveOid = readDerValue(algo.value, aoff, 0x06);
  off = algo.nextOffset;
  // BIT STRING from outer.value
  const bitStr = readDerValue(outer.value, off, 0x03);
  // 未压缩点: 04 || x || y
  const q = bitStr.value.slice(1);
  return { q, curveOid: Array.from(curveOid.value) };
}

// ─── 构建 SSH 公钥 ─────────────────────────────

function buildSshRsaPublicKey(spki: Uint8Array, comment: string): string {
  const { n, e } = parseRsaSpki(spki);
  const body = concat(sshString("ssh-rsa"), sshMpint(e), sshMpint(n));
  return `ssh-rsa ${toBase64(body)} ${comment}`;
}

function buildSshEd25519PublicKey(pubKey: Uint8Array, comment: string): string {
  const body = concat(sshString("ssh-ed25519"), sshString(pubKey));
  return `ssh-ed25519 ${toBase64(body)} ${comment}`;
}

function buildSshEcdsaPublicKey(spki: Uint8Array, comment: string): string {
  const { q, curveOid } = parseEcdsaSpki(spki);
  
  // OID 映射
  const oidMap: Record<string, { algo: string; curveName: string }> = {
    "1.2.840.10045.3.1.7": { algo: "ecdsa-sha2-nistp256", curveName: "nistp256" },
    "1.3.132.0.34": { algo: "ecdsa-sha2-nistp384", curveName: "nistp384" },
    "1.3.132.0.35": { algo: "ecdsa-sha2-nistp521", curveName: "nistp521" },
  };
  const oidStr = curveOid.join(".");
  const info = oidMap[oidStr] || { algo: "ecdsa-sha2-nistp256", curveName: "nistp256" };

  const body = concat(
    sshString(info.algo),
    sshString(info.curveName),
    sshString(q)
  );
  return `${info.algo} ${toBase64(body)} ${comment}`;
}

// ─── 私钥 PEM 编码 ─────────────────────────────

function pemEncode(der: Uint8Array, label: string): string {
  const b64 = toBase64(der);
  const lines: string[] = [];
  lines.push(`-----BEGIN ${label}-----`);
  for (let i = 0; i < b64.length; i += 64) {
    lines.push(b64.slice(i, i + 64));
  }
  lines.push(`-----END ${label}-----`);
  return lines.join("\n") + "\n";
}

// ─── 构建 OpenSSH 格式私钥 (ed25519) ──────────

function buildOpenSshPrivateKey(
  keyType: string,
  pubKeyRaw: Uint8Array,
  privKeyRaw: Uint8Array,
  comment: string
): string {
  // OpenSSH 私钥格式 (binary):
  //   "openssh-key-v1" + \0
  //   cipher: "none"
  //   kdf: "none"
  //   kdf options: (empty)
  //   num_keys: 1
  //   public_key: sshString(type) + sshString(pub)
  //   private_key (encrypted): 随机check + type + pub + priv + comment + padding

  // 随机 check 值 (8 bytes)
  const check = crypto.getRandomValues(new Uint8Array(4));
  // 使用相同的 check 作为 check 值（标准做法）
  const checkBytes = new Uint8Array(8);
  checkBytes.set(check, 0);
  checkBytes.set(check, 4);

  // 私钥部分: check + type + pub + priv + comment + padding
  const privPart = concat(
    checkBytes,
    sshString(keyType),
    sshString(pubKeyRaw),
    sshString(privKeyRaw),
    sshString(comment),
    new Uint8Array([1, 2, 3, 4, 5]) // padding (对齐到8字节)
  );

  // 公钥部分
  const pubPart = concat(sshString(keyType), sshString(pubKeyRaw));

  // 完整结构
  const magic = new TextEncoder().encode("openssh-key-v1\0");
  const body = concat(
    sshString("none"), // cipher
    sshString("none"), // kdf
    sshString(new Uint8Array([])), // kdf options
    new Uint8Array([0, 0, 0, 1]), // num_keys = 1
    sshString(pubPart), // public key
    sshString(privPart), // private key (encrypted block)
  );

  return pemEncode(concat(sshString(magic.slice(0, -1)), body), "OPENSSH PRIVATE KEY");
}

// ─── 生成 Ed25519 密钥对 (with @noble/curves) ──

async function generateEd25519(config: SSHKeyConfig): Promise<SSHKeyPair> {
  // 动态导入 @noble/curves
  const { ed25519 } = await import("@noble/curves/ed25519.js");

  const privKey = ed25519.utils.randomSecretKey();
  const pubKey = ed25519.getPublicKey(privKey);

  // 扩展私钥 (seed + pub) — OpenSSH 使用 64 字节的扩展私钥
  const extendedPriv = concat(privKey, pubKey);

  const publicKey = buildSshEd25519PublicKey(pubKey, config.comment);
  const privateKey = buildOpenSshPrivateKey(
    "ssh-ed25519",
    pubKey,
    extendedPriv,
    config.comment
  );

  const fingerprint = await computeFingerprint(publicKey);

  return {
    keyType: "ssh-ed25519",
    publicKey,
    privateKey,
    fingerprint,
    config,
  };
}

// ─── 生成 RSA 密钥对 ───────────────────────────

async function generateRSA(config: SSHKeyConfig): Promise<SSHKeyPair> {
  const keyPair = await crypto.subtle.generateKey(
    {
      name: "RSA-OAEP",
      modulusLength: config.rsaBits,
      publicExponent: new Uint8Array([1, 0, 1]), // 65537
      hash: "SHA-256",
    },
    true,
    ["encrypt", "decrypt"]
  );

  const spki = new Uint8Array(
    await crypto.subtle.exportKey("spki", keyPair.publicKey)
  );
  const pkcs8 = new Uint8Array(
    await crypto.subtle.exportKey("pkcs8", keyPair.privateKey)
  );

  const publicKey = buildSshRsaPublicKey(spki, config.comment);
  const privateKey = pemEncode(pkcs8, "PRIVATE KEY");
  const fingerprint = await computeFingerprint(publicKey);

  return {
    keyType: "ssh-rsa",
    publicKey,
    privateKey,
    fingerprint,
    config,
  };
}

// ─── 生成 ECDSA 密钥对 ─────────────────────────

async function generateECDSA(config: SSHKeyConfig): Promise<SSHKeyPair> {
  const keyPair = await crypto.subtle.generateKey(
    {
      name: "ECDSA",
      namedCurve: config.ecdsaCurve,
    },
    true,
    ["sign", "verify"]
  );

  const spki = new Uint8Array(
    await crypto.subtle.exportKey("spki", keyPair.publicKey)
  );
  const pkcs8 = new Uint8Array(
    await crypto.subtle.exportKey("pkcs8", keyPair.privateKey)
  );

  const publicKey = buildSshEcdsaPublicKey(spki, config.comment);
  const privateKey = pemEncode(pkcs8, "PRIVATE KEY");
  const fingerprint = await computeFingerprint(publicKey);

  const curveAlgoMap: Record<string, string> = {
    "P-256": "ecdsa-sha2-nistp256",
    "P-384": "ecdsa-sha2-nistp384",
    "P-521": "ecdsa-sha2-nistp521",
  };
  const keyType = curveAlgoMap[config.ecdsaCurve] || "ecdsa-sha2-nistp256";

  return {
    keyType,
    publicKey,
    privateKey,
    fingerprint,
    config,
  };
}

// ─── 计算 SHA256 指纹 ──────────────────────────

async function computeFingerprint(publicKey: string): Promise<string> {
  // 公钥格式: "ssh-xxx base64data comment"
  const parts = publicKey.split(" ");
  if (parts.length < 2) return "";
  const keyData = fromBase64(parts[1]);
  const hash = await crypto.subtle.digest("SHA-256", keyData);
  const hashB64 = toBase64(new Uint8Array(hash)).replace(/=+$/, "");
  return `SHA256:${hashB64}`;
}

// ─── 公共 API ──────────────────────────────────

export async function generateSSHKey(config: SSHKeyConfig): Promise<SSHKeyPair> {
  switch (config.keyType) {
    case "ed25519":
      return generateEd25519(config);
    case "rsa":
      return generateRSA(config);
    case "ecdsa":
      return generateECDSA(config);
    default:
      throw new Error(`Unsupported key type: ${config.keyType}`);
  }
}

/**
 * 获取推荐的文件名
 */
export function getDefaultKeyName(keyType: KeyType, ecdsaCurve?: EcdsaCurve): string {
  const names: Record<KeyType, string> = {
    ed25519: "id_ed25519",
    rsa: "id_rsa",
    ecdsa: ecdsaCurve === "P-384" ? "id_ecdsa" : ecdsaCurve === "P-521" ? "id_ecdsa" : "id_ecdsa",
  };
  return names[keyType];
}
