import { SessionItem } from './SessionItem';

export type RecentSession = {
  id: string;
  title: string;
  topic: string;
  createdAt: Date;
};

type RecentSessionsProps = {
  sessions: RecentSession[];
  activeId?: string | null;
  onSelect?: (id: string) => void;
  limit?: number;
};

export function RecentSessions({ sessions, activeId, onSelect, limit = 8 }: RecentSessionsProps) {
  const visible = sessions.slice(0, limit);

  return (
    <div className="flex flex-col gap-2 px-4">
      {visible.map((item) => (
        <SessionItem
          key={item.id}
          title={item.title}
          topic={item.topic}
          createdAt={item.createdAt}
          active={item.id === activeId}
          onClick={() => onSelect?.(item.id)}
        />
      ))}
    </div>
  );
}
