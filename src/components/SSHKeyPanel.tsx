import { useState } from "react";
import {
  type SSHKeyConfig,
  type KeyType,
  type RsaBits,
  type EcdsaCurve,
  type SSHKeyPair,
  SSH_DEFAULT_CONFIG,
  generateSSHKey,
  getDefaultKeyName,
} from "../utils/ssh-keygen";

export function SSHKeyPanel() {
  const [config, setConfig] = useState<SSHKeyConfig>({
    ...SSH_DEFAULT_CONFIG,
  });
  const [keyPair, setKeyPair] = useState<SSHKeyPair | null>(null);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  const updateConfig = (partial: Partial<SSHKeyConfig>) => {
    const newConfig = { ...config, ...partial };
    // 切换类型时自动更新默认名称
    if (partial.keyType) {
      newConfig.keyName = getDefaultKeyName(partial.keyType, newConfig.ecdsaCurve);
    }
    if (partial.ecdsaCurve) {
      newConfig.keyName = getDefaultKeyName(newConfig.keyType, partial.ecdsaCurve);
    }
    setConfig(newConfig);
  };

  const handleGenerate = async () => {
    setGenerating(true);
    setError(null);
    try {
      const kp = await generateSSHKey(config);
      setKeyPair(kp);
    } catch (e: any) {
      setError(e.message || "密钥生成失败");
    } finally {
      setGenerating(false);
    }
  };

  const copyText = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(label);
      setTimeout(() => setCopied(null), 2000);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      setCopied(label);
      setTimeout(() => setCopied(null), 2000);
    }
  };

  const downloadKey = (content: string, filename: string) => {
    const blob = new Blob([content], { type: "application/x-pem-file" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* 配置区域 */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-6 space-y-4">
        <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">
          SSH 密钥配置
        </h3>

        {/* 密钥类型 */}
        <div>
          <label className="block text-sm text-gray-600 dark:text-gray-400 mb-2">
            密钥类型
          </label>
          <div className="grid grid-cols-3 gap-2">
            {([
              { value: "ed25519" as KeyType, label: "Ed25519", desc: "推荐" },
              { value: "rsa" as KeyType, label: "RSA", desc: "兼容性最佳" },
              { value: "ecdsa" as KeyType, label: "ECDSA", desc: "均衡选择" },
            ]).map((t) => (
              <button
                key={t.value}
                onClick={() => updateConfig({ keyType: t.value })}
                className={`p-3 rounded-lg border text-center transition-all duration-200 ${
                  config.keyType === t.value
                    ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400"
                    : "border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 text-gray-600 dark:text-gray-400"
                }`}
              >
                <div className="text-sm font-semibold">{t.label}</div>
                <div className="text-[10px] opacity-60 mt-0.5">{t.desc}</div>
              </button>
            ))}
          </div>
        </div>

        {/* RSA 位数选择 */}
        {config.keyType === "rsa" && (
          <div>
            <label className="block text-sm text-gray-600 dark:text-gray-400 mb-2">
              RSA 密钥长度
            </label>
            <div className="flex gap-2">
              {([2048, 3072, 4096] as RsaBits[]).map((bits) => (
                <button
                  key={bits}
                  onClick={() => updateConfig({ rsaBits: bits })}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                    config.rsaBits === bits
                      ? "bg-blue-600 text-white"
                      : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700"
                  }`}
                >
                  {bits}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* ECDSA 曲线选择 */}
        {config.keyType === "ecdsa" && (
          <div>
            <label className="block text-sm text-gray-600 dark:text-gray-400 mb-2">
              ECDSA 曲线
            </label>
            <div className="flex gap-2">
              {([
                { value: "P-256" as EcdsaCurve, label: "P-256" },
                { value: "P-384" as EcdsaCurve, label: "P-384" },
                { value: "P-521" as EcdsaCurve, label: "P-521" },
              ]).map((curve) => (
                <button
                  key={curve.value}
                  onClick={() => updateConfig({ ecdsaCurve: curve.value })}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                    config.ecdsaCurve === curve.value
                      ? "bg-blue-600 text-white"
                      : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700"
                  }`}
                >
                  {curve.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 密钥名称 */}
        <div>
          <label className="block text-sm text-gray-600 dark:text-gray-400 mb-1.5">
            密钥文件名
          </label>
          <input
            type="text"
            value={config.keyName}
            onChange={(e) => updateConfig({ keyName: e.target.value })}
            placeholder="id_ed25519"
            className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-colors"
          />
          <p className="text-[10px] text-gray-400 mt-1">
            生成后将保存为 {config.keyName} 和 {config.keyName}.pub
          </p>
        </div>

        {/* 备注 */}
        <div>
          <label className="block text-sm text-gray-600 dark:text-gray-400 mb-1.5">
            备注 (Comment)
          </label>
          <input
            type="text"
            value={config.comment}
            onChange={(e) => updateConfig({ comment: e.target.value })}
            placeholder="user@hostname"
            className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-colors"
          />
          <p className="text-[10px] text-gray-400 mt-1">
            备注会附加在公钥末尾，用于标识密钥用途
          </p>
        </div>

        {/* 生成按钮 */}
        <button
          onClick={handleGenerate}
          disabled={generating}
          className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition-all duration-200 shadow-lg shadow-emerald-600/25 hover:shadow-emerald-600/40 active:scale-[0.98] flex items-center justify-center gap-2"
        >
          {generating ? (
            <>
              <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                />
              </svg>
              正在生成...
            </>
          ) : (
            <>
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
              </svg>
              生成 SSH 密钥对
            </>
          )}
        </button>

        {error && (
          <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-sm text-red-600 dark:text-red-400">
            {error}
          </div>
        )}
      </div>

      {/* 密钥结果 */}
      {keyPair && (
        <div className="space-y-4">
          {/* 指纹 */}
          <div className="flex items-center gap-2 px-4 py-3 bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800">
            <svg className="w-4 h-4 text-gray-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
            <span className="text-xs text-gray-500 dark:text-gray-400">
              指纹:{" "}
            </span>
            <code className="text-xs font-mono text-gray-700 dark:text-gray-300">
              {keyPair.fingerprint}
            </code>
          </div>

          {/* 公钥 */}
          <KeyOutputCard
            title={`公钥 (${config.keyName}.pub)`}
            content={keyPair.publicKey}
            copiedLabel="pub"
            copied={copied}
            onCopy={copyText}
            onDownload={() =>
              downloadKey(keyPair.publicKey, `${config.keyName}.pub`)
            }
          />

          {/* 私钥 */}
          <KeyOutputCard
            title={`私钥 (${config.keyName})`}
            content={keyPair.privateKey}
            copiedLabel="priv"
            copied={copied}
            onCopy={copyText}
            onDownload={() =>
              downloadKey(keyPair.privateKey, config.keyName)
            }
            warning="⚠️ 私钥请妥善保管，不要分享给任何人"
          />
        </div>
      )}
    </div>
  );
}

function KeyOutputCard({
  title,
  content,
  copiedLabel,
  copied,
  onCopy,
  onDownload,
  warning,
}: {
  title: string;
  content: string;
  copiedLabel: string;
  copied: string | null;
  onCopy: (text: string, label: string) => void;
  onDownload: () => void;
  warning?: string;
}) {
  return (
    <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2.5 bg-gray-50 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-800">
        <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300">
          {title}
        </h4>
        <div className="flex gap-2">
          <button
            onClick={() => onCopy(content, copiedLabel)}
            className={`px-2.5 py-1 text-xs rounded-md transition-all duration-200 ${
              copied === copiedLabel
                ? "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400"
                : "bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-300 dark:hover:bg-gray-600"
            }`}
          >
            {copied === copiedLabel ? "✓ 已复制" : "复制"}
          </button>
          <button
            onClick={onDownload}
            className="px-2.5 py-1 text-xs rounded-md bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
          >
            下载
          </button>
        </div>
      </div>
      <pre className="p-4 text-xs font-mono text-gray-600 dark:text-gray-400 overflow-x-auto whitespace-pre-wrap break-all max-h-48 overflow-y-auto">
        {content}
      </pre>
      {warning && (
        <div className="px-4 py-2 bg-amber-50 dark:bg-amber-900/20 border-t border-amber-200 dark:border-amber-800 text-xs text-amber-700 dark:text-amber-400">
          {warning}
        </div>
      )}
    </div>
  );
}
