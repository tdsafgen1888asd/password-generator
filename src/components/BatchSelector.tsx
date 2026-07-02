interface BatchSelectorProps {
  value: number;
  onChange: (count: number) => void;
}

const OPTIONS = [1, 10, 20, 50, 100];

export function BatchSelector({ value, onChange }: BatchSelectorProps) {
  return (
    <div className="flex items-center gap-1 bg-gray-100 dark:bg-gray-800 rounded-lg p-1">
      {OPTIONS.map((n) => (
        <button
          key={n}
          onClick={() => onChange(n)}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
            value === n
              ? "bg-white dark:bg-gray-700 text-blue-600 dark:text-blue-400 shadow-sm"
              : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"
          }`}
        >
          {n}
        </button>
      ))}
    </div>
  );
}
