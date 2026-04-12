export type SidebarTopicId = 'topic-1' | 'topic-2' | 'topic-3' | 'topic-4' | 'topic-5' | 'topic-6';

export type TopicKey =
  | 'binary-search'
  | 'two-pointers'
  | 'sliding-window'
  | 'merge-sort'
  | 'dynamic-programming'
  | 'percentages'
  | 'time-work'
  | 'profit-loss';

export type TopicCategory = 'dsa' | 'aptitude';

export type TopicMeta = {
  key: TopicKey;
  label: string;
  category: TopicCategory;
  sidebarId: SidebarTopicId;
  conceptText: string;
  /**
   * Optional YouTube URL for the kickoff video.
   * Examples:
   * - https://www.youtube.com/watch?v=<id>
   * - https://youtu.be/<id>
   * - https://www.youtube.com/embed/<id>
   */
  videoUrl?: string;
};

const TOPICS: TopicMeta[] = [
  {
    key: 'binary-search',
    label: 'Binary Search',
    category: 'dsa',
    sidebarId: 'topic-1',
    conceptText: 'Binary search divides a sorted array in half to find elements efficiently.',
    videoUrl: 'https://youtu.be/TbbSJrY5GqQ?si=-n9nxAhf4UZuEpO1',
  },
  {
    key: 'two-pointers',
    label: 'Two Pointers',
    category: 'dsa',
    sidebarId: 'topic-2',
    conceptText: 'Two pointers uses two indices moving through a structure to solve problems efficiently.',
    videoUrl: 'https://youtu.be/qYEjR6M0wSk?si=ls9GMCnWvfpWqM_K',
  },
  {
    key: 'sliding-window',
    label: 'Sliding Window',
    category: 'dsa',
    sidebarId: 'topic-3',
    conceptText: 'Sliding window maintains a moving range to compute answers over contiguous segments.',
    videoUrl: 'https://youtu.be/XwG5cozqfaM?si=8Iqo0KbTZurg-9Bk',
  },
  {
    key: 'merge-sort',
    label: 'Merge Sort',
    category: 'dsa',
    sidebarId: 'topic-4',
    conceptText: 'Merge sort uses divide and conquer to sort arrays in O(n log n) time.',
    videoUrl: 'https://youtu.be/cQDtOBTy7_Y?si=DvYq2KUwiI3d5K7x',
  },
  {
    key: 'dynamic-programming',
    label: 'Dynamic Programming',
    category: 'dsa',
    sidebarId: 'topic-1',
    conceptText: 'Dynamic programming solves overlapping subproblems using memoization.',
    videoUrl: 'https://youtu.be/Z8USYkiRvZw?si=HkQhrdXuxWrFxtLe',
  },
  {
    key: 'percentages',
    label: 'Percentages',
    category: 'aptitude',
    sidebarId: 'topic-5',
    conceptText: 'Percentages express parts of a whole as fractions of 100.',
    videoUrl: 'https://www.youtube.com/live/DGsaIWmzFIM?si=Tr6FrbewlMuyKMMy',
  },
  {
    key: 'time-work',
    label: 'Time & Work',
    category: 'aptitude',
    sidebarId: 'topic-6',
    conceptText: 'Time and work problems involve calculating rates and combined efforts.',
    videoUrl: 'https://www.youtube.com/live/ku68fP7L9ZI?si=YlO26sGWyY9V-QFg',
  },
  {
    key: 'profit-loss',
    label: 'Profit & Loss',
    category: 'aptitude',
    sidebarId: 'topic-5',
    conceptText: 'Profit and loss calculations determine financial gains or losses.',
    videoUrl: 'https://youtu.be/5VsvQRwMUG4?si=9xyTGycV0AMBa2Kz',
  },
];

export function getAllTopics(): TopicMeta[] {
  return [...TOPICS];
}

function normalize(input: string): string {
  return input.trim().toLowerCase().replace(/\s+/g, ' ');
}

export function getTopicMetaByKey(key: string | undefined | null): TopicMeta | null {
  if (!key) return null;
  const normalized = normalize(key);
  return TOPICS.find((t) => t.key === normalized) ?? null;
}

export function getTopicMetaByLabel(label: string | undefined | null): TopicMeta | null {
  if (!label) return null;
  const normalized = normalize(label);
  return TOPICS.find((t) => normalize(t.label) === normalized) ?? null;
}

export function getTopicMetaByRouteId(routeTopicId: string | undefined | null): TopicMeta | null {
  if (!routeTopicId) return null;
  // Route can be a slug key (binary-search) OR older sidebar ids (topic-1)
  const byKey = getTopicMetaByKey(routeTopicId);
  if (byKey) return byKey;

  const normalized = normalize(routeTopicId);
  if (/^topic-\d+$/.test(normalized)) {
    return TOPICS.find((t) => t.sidebarId === normalized) ?? null;
  }
  return null;
}

export function getSidebarTopicIdFromLabel(label: string | undefined | null): SidebarTopicId {
  const meta = getTopicMetaByLabel(label);
  return meta?.sidebarId ?? 'topic-1';
}

export function getTopicLabelFromSidebarId(sidebarId: string | undefined | null): string | null {
  if (!sidebarId) return null;
  const normalized = normalize(sidebarId);
  const meta = TOPICS.find((t) => t.sidebarId === normalized);
  return meta?.label ?? null;
}

function extractYouTubeVideoId(url: string): string | null {
  try {
    const parsed = new URL(url);

    // youtu.be/<id>
    if (parsed.hostname === 'youtu.be') {
      const id = parsed.pathname.replace('/', '').trim();
      return id || null;
    }

    // youtube.com/watch?v=<id>
    if (parsed.searchParams.has('v')) {
      return parsed.searchParams.get('v');
    }

    // youtube.com/embed/<id>
    const parts = parsed.pathname.split('/').filter(Boolean);
    const embedIdx = parts.findIndex((p) => p === 'embed');
    if (embedIdx >= 0 && parts[embedIdx + 1]) return parts[embedIdx + 1];

    // youtube.com/live/<id>
    const liveIdx = parts.findIndex((p) => p === 'live');
    if (liveIdx >= 0 && parts[liveIdx + 1]) return parts[liveIdx + 1];

    // youtube.com/shorts/<id>
    const shortsIdx = parts.findIndex((p) => p === 'shorts');
    if (shortsIdx >= 0 && parts[shortsIdx + 1]) return parts[shortsIdx + 1];

    return null;
  } catch {
    return null;
  }
}

export function toYouTubeEmbedUrl(url: string | undefined | null): string | null {
  if (!url) return null;
  const id = extractYouTubeVideoId(url);
  return id ? `https://www.youtube.com/embed/${id}` : null;
}

export function getYouTubeSearchUrl(topicLabel: string): string {
  const q = encodeURIComponent(`${topicLabel} explained`);
  return `https://www.youtube.com/results?search_query=${q}`;
}
