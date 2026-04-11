import { SidebarItem } from './SidebarItem';
import { SectionLabel } from './SectionLabel';
import { RecentSessions, type RecentSession } from './RecentSessions';
import { getAllTopics } from '../lib/topicCatalog';

type SidebarProps = {
  items?: RecentSession[];
  activeId?: string | null;
  activeTopicId?: string;
  onSelect?: (id: string) => void;
  onSelectTopic?: (id: string) => void;
};

const defaultSessions: RecentSession[] = [
  { id: 'session-1', title: 'New Binary Search Chat', topic: 'BINARY SEARCH', createdAt: new Date() },
];

export function Sidebar({
  items = defaultSessions,
  activeId = null,
  activeTopicId = 'topic-3',
  onSelect,
  onSelectTopic
}: SidebarProps) {
  const topics = getAllTopics();
  const dsaTopics = topics.filter((t) => t.category === 'dsa');
  const aptitudeTopics = topics.filter((t) => t.category === 'aptitude');

  return (
    <aside className="bg-neutral-900 text-neutral-200 border-r border-neutral-800 h-screen w-64 flex flex-col overflow-hidden">
      <div className="flex-1 overflow-y-auto sidebar-scroll py-6">
        <div className="flex flex-col gap-6">
          <div className="space-y-2">
            <SectionLabel label="DSA Topics" />
            <div className="flex flex-col gap-2 px-3">
              {dsaTopics.map((topic) => (
                <SidebarItem
                  key={topic.key}
                  label={topic.label}
                  active={topic.key === activeTopicId}
                  onClick={() => onSelectTopic?.(topic.key)}
                />
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <SectionLabel label="Aptitude Topics" />
            <div className="flex flex-col gap-2 px-3">
              {aptitudeTopics.map((topic) => (
                <SidebarItem
                  key={topic.key}
                  label={topic.label}
                  active={topic.key === activeTopicId}
                  onClick={() => onSelectTopic?.(topic.key)}
                />
              ))}
            </div>
          </div>

          <div className="px-4">
            <div className="border-t border-neutral-800"></div>
          </div>

          <div className="space-y-2">
            <SectionLabel label="Recent Sessions" />
            <RecentSessions sessions={items} activeId={activeId} onSelect={onSelect} />
          </div>
        </div>
      </div>

      <div className="px-4 py-4 border-t border-neutral-800 mt-auto">
        <div className="flex items-center gap-2 text-neutral-400">
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-neutral-700 text-xs">S</span>
          <span className="text-sm uppercase tracking-wider">Socratiq AI</span>
        </div>
      </div>
    </aside>
  );
}
