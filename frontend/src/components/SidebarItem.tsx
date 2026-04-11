type SidebarItemProps = {
  label: string;
  active?: boolean;
  onClick?: () => void;
};

export function SidebarItem({ label, active, onClick }: SidebarItemProps) {
  return (
    <button
      className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all duration-200 ${
        active ? 'bg-neutral-800 text-white font-semibold' : 'text-neutral-300 hover:bg-neutral-800'
      }`}
      type="button"
      onClick={onClick}
    >
      <span className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-neutral-600 text-neutral-200 text-sm leading-none">
        +
      </span>
      <span className="truncate">{label}</span>
    </button>
  );
}
