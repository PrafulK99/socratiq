import { useTheme } from '../context/ThemeContext';

type ThemeToggleProps = {
  label?: string;
};

export function ThemeToggle({ label = 'Theme' }: ThemeToggleProps) {
  const { theme, setTheme } = useTheme();

  return (
    <div className="flex items-center justify-between gap-4">
      <div>
        <p className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">{label}</p>
        <p className="text-xs text-neutral-500">Switch between light and dark mode.</p>
      </div>
      <div className="flex items-center gap-2 rounded-full border border-neutral-200 dark:border-white/10 bg-white dark:bg-neutral-900 p-1 transition-colors duration-200">
        <button
          type="button"
          onClick={() => setTheme('light')}
          className={`px-3 py-1 rounded-full text-xs font-semibold transition-all duration-200 ${
            theme === 'light'
              ? 'bg-neutral-200 text-neutral-900'
              : 'text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800'
          }`}
        >
          ☀️ Light
        </button>
        <button
          type="button"
          onClick={() => setTheme('dark')}
          className={`px-3 py-1 rounded-full text-xs font-semibold transition-all duration-200 ${
            theme === 'dark'
              ? 'bg-neutral-800 text-white'
              : 'text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800'
          }`}
        >
          🌙 Dark
        </button>
      </div>
    </div>
  );
}
