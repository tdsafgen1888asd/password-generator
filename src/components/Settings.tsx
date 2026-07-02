import type { PasswordConfig } from "../utils/password";

interface SettingsProps {
  config: PasswordConfig;
  onChange: (partial: Partial<PasswordConfig>) => void;
  onReset: () => void;
  onClose: () => void;
}

const LENGTH_PRESETS = [8, 12, 16, 20, 24, 32, 48, 64];

export function Settings({ config, onChange, onReset, onClose }: SettingsProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-10 pb-10">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/30 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Panel */}
      <div className="relative w-full max-w-md mx-4 bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-800 flex flex-col max-h-[calc(100vh-80px)]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-gray-800 shrink-0">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            设置
          </h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Body — scrollable */}
        <div className="px-6 py-4 space-y-5 overflow-y-auto flex-1">
          {/* 密码长度 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              密码长度
            </label>
            {/* Numeric input + slider */}
            <div className="flex items-center gap-3 mb-3">
              <input
                type="number"
                min={6}
                max={64}
                value={config.length}
                onChange={(e) => {
                  const v = parseInt(e.target.value) || 6;
                  onChange({ length: Math.min(64, Math.max(6, v)) });
                }}
                className="w-16 px-2.5 py-1.5 text-sm font-mono font-bold text-center rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-blue-600 dark:text-blue-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-colors"
              />
              <input
                type="range"
                min={6}
                max={64}
                value={config.length}
                onChange={(e) => onChange({ length: parseInt(e.target.value) })}
                className="flex-1 h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
            </div>
            {/* Quick presets */}
            <div className="flex flex-wrap gap-1.5">
              {LENGTH_PRESETS.map((n) => (
                <button
                  key={n}
                  onClick={() => onChange({ length: n })}
                  className={`px-2.5 py-1 text-xs rounded-md font-medium transition-all ${
                    config.length === n
                      ? "bg-blue-600 text-white shadow-sm"
                      : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700"
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>

          <hr className="border-gray-100 dark:border-gray-800" />

          {/* 字符类型 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
              字符类型
            </label>
            <div className="space-y-3">
              <ToggleRow
                label="包含大写字母 (A-Z)"
                checked={config.useUppercase}
                onChange={(v) => onChange({ useUppercase: v })}
              />
              <ToggleRow
                label="包含小写字母 (a-z)"
                checked={config.useLowercase}
                onChange={(v) => onChange({ useLowercase: v })}
              />
              <ToggleRow
                label="包含数字 (0-9)"
                checked={config.useDigits}
                onChange={(v) => onChange({ useDigits: v })}
              />
              <ToggleRow
                label="包含特殊字符 (!@#$%^&*)"
                checked={config.useSymbols}
                onChange={(v) => onChange({ useSymbols: v })}
              />
            </div>
          </div>

          {/* 特殊字符数量 */}
          {config.useSymbols && (
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                最少特殊字符数
              </label>
              <div className="flex items-center gap-3 mb-2">
                <input
                  type="number"
                  min={1}
                  max={Math.min(8, config.length)}
                  value={config.minSymbols}
                  onChange={(e) => {
                    const v = parseInt(e.target.value) || 1;
                    onChange({ minSymbols: Math.min(Math.min(8, config.length), Math.max(1, v)) });
                  }}
                  className="w-16 px-2.5 py-1.5 text-sm font-mono font-bold text-center rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-blue-600 dark:text-blue-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-colors"
                />
                <input
                  type="range"
                  min={1}
                  max={Math.min(8, config.length)}
                  value={config.minSymbols}
                  onChange={(e) =>
                    onChange({ minSymbols: parseInt(e.target.value) })
                  }
                  className="flex-1 h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
              </div>
            </div>
          )}

          <hr className="border-gray-100 dark:border-gray-800" />

          {/* 苹果格式 */}
          <div>
            <label className="flex items-center justify-between cursor-pointer">
              <div>
                <div className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  苹果密码格式
                </div>
                <div className="text-xs text-gray-400 mt-0.5">
                  xxxx-xxxx-xxxx-xxxx 分段式，无易混淆字符
                </div>
              </div>
              <Toggle
                checked={config.appleStyle}
                onChange={(v) => onChange({ appleStyle: v })}
              />
            </label>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50 shrink-0">
          <button
            onClick={onReset}
            className="text-sm text-gray-500 dark:text-gray-400 hover:text-red-500 dark:hover:text-red-400 transition-colors"
          >
            恢复默认
          </button>
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
          >
            完成
          </button>
        </div>
      </div>
    </div>
  );
}

function ToggleRow({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex items-center justify-between cursor-pointer">
      <span className="text-sm text-gray-600 dark:text-gray-400">{label}</span>
      <Toggle checked={checked} onChange={onChange} />
    </label>
  );
}

function Toggle({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 ${
        checked ? "bg-blue-600" : "bg-gray-300 dark:bg-gray-600"
      }`}
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-200 ${
          checked ? "translate-x-6" : "translate-x-1"
        }`}
      />
    </button>
  );
}
