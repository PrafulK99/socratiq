type SessionItemProps = {
  title: string;
  topic: string;
  createdAt: Date;
  active?: boolean;
  onClick?: () => void;
};

function formatTimeAgo(date: Date) {
  const diff = Math.max(0, Date.now() - date.getTime());
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export function SessionItem({ title, topic, createdAt, active, onClick }: SessionItemProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full text-left rounded-xl px-4 py-3 transition-all duration-200 cursor-pointer ${
        active ? 'bg-neutral-800 text-white' : 'bg-neutral-800/70 text-neutral-200 hover:bg-neutral-700'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-semibold truncate">{title}</p>
        <span className="text-[10px] text-neutral-500 whitespace-nowrap">{formatTimeAgo(createdAt)}</span>
      </div>
      <p className="text-xs uppercase tracking-wider text-neutral-400 mt-1 truncate">{topic}</p>
    </button>
  );
}
