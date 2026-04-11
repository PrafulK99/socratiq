import { ThemeToggle } from '../components/ThemeToggle';

export function SettingsPage() {
  return (
    <div className="min-h-screen bg-white dark:bg-[#020212] text-neutral-900 dark:text-neutral-100 transition-colors duration-300">
      <div className="max-w-3xl mx-auto px-6 py-10">
        <div className="mb-8">
          <p className="text-xs uppercase tracking-wider text-neutral-500">Settings</p>
          <h1 className="text-2xl font-bold">Preferences</h1>
        </div>

        <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-white/10 rounded-2xl p-6 transition-colors duration-300">
          <ThemeToggle label="Appearance" />
        </div>
      </div>
    </div>
  );
}
