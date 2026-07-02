import { useState, useEffect } from "react";
import { useSettings } from "./hooks/useSettings";
import { generatePasswords } from "./utils/password";
import { BatchSelector } from "./components/BatchSelector";
import { Settings } from "./components/Settings";
import { PasswordList } from "./components/PasswordList";
import { SSHKeyPanel } from "./components/SSHKeyPanel";

type TabType = "password" | "ssh";

function App() {
  const { config, updateConfig, resetConfig, showSettings, setShowSettings } =
    useSettings();
  const [count, setCount] = useState(1);
  const [passwords, setPasswords] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<TabType>("password");

  const handleGenerate = () => {
    const pwds = generatePasswords(config, count);
    setPasswords(pwds);
  };

  // 生成预览密码
  const previewPassword =
    config.appleStyle
      ? generatePasswords(
          {
            ...config,
            useUppercase: config.useUppercase,
            useLowercase: config.useLowercase,
            useDigits: config.useDigits,
          },
          1
        )[0]
      : generatePasswords(config, 1)[0];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-gray-100 transition-colors">
      {/* Header */}
      <header className="border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <div>
              <h1 className="text-lg font-bold">密码生成器</h1>
              <p className="text-xs text-gray-400">安全·随机·便捷</p>
            </div>
          </div>
          {activeTab === "password" && (
            <button
              onClick={() => setShowSettings(true)}
              className="p-2 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              title="设置"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </button>
          )}
        </div>
      </header>

      {/* Tab Bar */}
      <div className="border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
        <div className="max-w-2xl mx-auto px-4 flex gap-0">
          {([
            { id: "password" as TabType, label: "密码生成", icon: "🔑" },
            { id: "ssh" as TabType, label: "SSH 密钥", icon: "🔐" },
          ]).map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-5 py-3 text-sm font-medium transition-all duration-200 border-b-2 -mb-px ${
                activeTab === tab.id
                  ? "border-blue-600 text-blue-600 dark:text-blue-400 dark:border-blue-400"
                  : "border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 hover:border-gray-300"
              }`}
            >
              <span className="mr-1.5">{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-2xl mx-auto px-4 py-8 space-y-6">
        {activeTab === "password" ? (
          <>
            {/* Quick Info Bar */}
            <div className="flex items-center gap-2 text-xs text-gray-400">
              <span>
                当前设置: {config.length} 位
                {config.appleStyle ? " · 苹果格式" : ""}
                {config.useSymbols ? " · 含特殊字符" : ""}
              </span>
              <span className="text-gray-300 dark:text-gray-600">|</span>
              <span className="font-mono text-gray-500 dark:text-gray-400 truncate max-w-[200px]">
                预览: {previewPassword || "—"}
              </span>
            </div>

            {/* Generate Controls */}
            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-6 space-y-5">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  生成数量
                </span>
                <BatchSelector value={count} onChange={setCount} />
              </div>

              <button
                onClick={handleGenerate}
                className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-semibold rounded-xl transition-all duration-200 shadow-lg shadow-blue-600/25 hover:shadow-blue-600/40 active:scale-[0.98] flex items-center justify-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                一键生成 {count} 个密码
              </button>
            </div>

            <PasswordList passwords={passwords} appleStyle={config.appleStyle} />

            {passwords.length === 0 && (
              <div className="text-center py-16">
                <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 dark:bg-gray-800 rounded-2xl flex items-center justify-center">
                  <svg className="w-8 h-8 text-gray-300 dark:text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                </div>
                <p className="text-gray-400 dark:text-gray-500 text-sm">
                  点击上方按钮生成密码
                </p>
                <p className="text-gray-300 dark:text-gray-600 text-xs mt-1">
                  使用 ⌘, 打开设置调整参数
                </p>
              </div>
            )}

            <div className="text-center text-xs text-gray-300 dark:text-gray-600">
              提示: 按 <kbd className="px-1.5 py-0.5 bg-gray-100 dark:bg-gray-800 rounded text-gray-400 dark:text-gray-500 font-mono">⌘</kbd> +{" "}
              <kbd className="px-1.5 py-0.5 bg-gray-100 dark:bg-gray-800 rounded text-gray-400 dark:text-gray-500 font-mono">,</kbd>{" "}
              打开设置 · 按 <kbd className="px-1.5 py-0.5 bg-gray-100 dark:bg-gray-800 rounded text-gray-400 dark:text-gray-500 font-mono">⌘</kbd> +{" "}
              <kbd className="px-1.5 py-0.5 bg-gray-100 dark:bg-gray-800 rounded text-gray-400 dark:text-gray-500 font-mono">G</kbd>{" "}
              快速生成
            </div>
          </>
        ) : (
          <SSHKeyPanel />
        )}
      </main>

      {/* Settings Modal */}
      {showSettings && (
        <Settings
          config={config}
          onChange={updateConfig}
          onReset={resetConfig}
          onClose={() => setShowSettings(false)}
        />
      )}

      {/* Keyboard shortcuts */}
      <KeyboardShortcuts
        onSettings={() => setShowSettings((v) => !v)}
        onGenerate={handleGenerate}
      />
    </div>
  );
}

function KeyboardShortcuts({
  onSettings,
  onGenerate,
}: {
  onSettings: () => void;
  onGenerate: () => void;
}) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === ",") {
        e.preventDefault();
        onSettings();
      }
      if ((e.metaKey || e.ctrlKey) && e.key === "g") {
        e.preventDefault();
        onGenerate();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onSettings, onGenerate]);
  return null;
}

export default App;
