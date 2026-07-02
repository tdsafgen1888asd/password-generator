import { useState } from "react";
import { getPasswordStrength } from "../utils/password";

interface PasswordListProps {
  passwords: string[];
  appleStyle: boolean;
}

export function PasswordList({ passwords, appleStyle }: PasswordListProps) {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [copiedAll, setCopiedAll] = useState(false);

  const copyToClipboard = async (text: string, index: number) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIndex(index);
      setTimeout(() => setCopiedIndex(null), 1500);
    } catch {
      // Fallback for older browsers
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      setCopiedIndex(index);
      setTimeout(() => setCopiedIndex(null), 1500);
    }
  };

  const copyAll = async () => {
    const text = passwords.join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopiedAll(true);
      setTimeout(() => setCopiedAll(false), 2000);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      setCopiedAll(true);
      setTimeout(() => setCopiedAll(false), 2000);
    }
  };

  const exportCSV = () => {
    const csv = passwords.map((pw, i) => `${i + 1},"${pw}"`).join("\n");
    const blob = new Blob(["序号,密码\n" + csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "passwords.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  if (passwords.length === 0) return null;

  return (
    <div className="mt-6 space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">
          已生成 {passwords.length} 个密码
        </h3>
        <div className="flex gap-2">
          <button
            onClick={copyAll}
            className="px-3 py-1.5 text-xs font-medium rounded-md bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
          >
            {copiedAll ? "✓ 已复制全部" : "复制全部"}
          </button>
          <button
            onClick={exportCSV}
            className="px-3 py-1.5 text-xs font-medium rounded-md bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
          >
            导出 CSV
          </button>
        </div>
      </div>

      <div className="space-y-1.5 max-h-[500px] overflow-y-auto rounded-lg border border-gray-200 dark:border-gray-700">
        {passwords.map((pw, i) => {
          const strength = getPasswordStrength(pw);
          return (
            <div
              key={i}
              className="flex items-center justify-between px-3 py-2.5 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors group"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="text-xs text-gray-400 dark:text-gray-500 w-6 shrink-0">
                  {i + 1}
                </span>
                <span
                  className={`font-mono text-sm truncate ${
                    appleStyle ? "tracking-wider" : ""
                  }`}
                >
                  {pw}
                </span>
                <span
                  className="text-[10px] px-1.5 py-0.5 rounded-full font-medium shrink-0"
                  style={{
                    backgroundColor: strength.color + "20",
                    color: strength.color,
                  }}
                >
                  {strength.label}
                </span>
              </div>

              <button
                onClick={() => copyToClipboard(pw, i)}
                className={`ml-2 px-2.5 py-1 text-xs rounded-md transition-all duration-200 shrink-0 ${
                  copiedIndex === i
                    ? "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400"
                    : "opacity-0 group-hover:opacity-100 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700"
                }`}
              >
                {copiedIndex === i ? "✓ 已复制" : "复制"}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
