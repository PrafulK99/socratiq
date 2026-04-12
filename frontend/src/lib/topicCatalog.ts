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

/**
 * Detect topic from user message
 * Returns topic label if found, null otherwise
 */
export function detectTopicFromMessage(message: string): string | null {
  const lowerMsg = message.toLowerCase();
  
  const topicKeywords: Record<string, string[]> = {
    'Binary Search': ['binary search', 'binary', 'logarithmic search', 'divide and conquer search'],
    'Two Pointers': ['two pointer', 'two-pointer', 'dual pointer', 'multiple pointer', 'fast and slow'],
    'Sliding Window': ['sliding window', 'sliding', 'fixed window', 'contiguous subarray'],
    'Merge Sort': ['merge sort', 'merge sorting', 'divide and conquer sort', 'stable sort'],
    'Dynamic Programming': ['dynamic programming', 'dp', 'memoization', 'tabulation', 'overlapping subproblems'],
    'Percentages': ['percentage', 'percent', 'discount', 'markup', 'tax', 'profit margin'],
    'Time & Work': ['time and work', 'time work', 'rate of work', 'combined effort', 'work problem'],
    'Profit & Loss': ['profit and loss', 'profit loss', 'p & l', 'cost price', 'selling price', 'revenue'],
  };

  for (const [topic, keywords] of Object.entries(topicKeywords)) {
    for (const keyword of keywords) {
      if (lowerMsg.includes(keyword)) {
        return topic;
      }
    }
  }

  return null;
}

/**
 * Detect user intent from message for free chat mode
 * Returns: 'learning', 'problem', or 'exploration'
 */
export function detectIntentFromMessage(message: string): 'learning' | 'problem' | 'exploration' {
  const lowerMsg = message.toLowerCase();

  // Learning intent: user wants to understand/learn a concept
  const learningKeywords = ['learn', 'teach', 'explain', 'understand', 'how does', 'what is', 'concept', 'theory'];
  if (learningKeywords.some(kw => lowerMsg.includes(kw))) {
    return 'learning';
  }

  // Problem intent: user has a specific problem to solve
  const problemKeywords = ['solve', 'problem', 'help me with', 'how do i', 'implement', 'code', 'fix', 'debug', 'issue'];
  if (problemKeywords.some(kw => lowerMsg.includes(kw))) {
    return 'problem';
  }

  // Default to exploration
  return 'exploration';
}

/**
 * Get Socratic entry response based on detected intent
 */
export function getSocraticEntryResponse(intent: 'learning' | 'problem' | 'exploration', userMessage: string): string {
  switch (intent) {
    case 'learning':
      return `Great — let's explore this step by step. What do you already know about ${extractTopicFromMessage(userMessage) || 'this topic'}?`;
    case 'problem':
      return `Interesting — before we solve this, how would you approach this problem? What's the first step you'd take?`;
    case 'exploration':
    default:
      return `That's an interesting direction. What part of this would you like to understand first?`;
  }
}

/**
 * Extract a noun/topic from message for better responses
 */
function extractTopicFromMessage(message: string): string | null {
  const words = message.split(/\s+/).filter(w => w.length > 3);
  // Return last few words or null
  return words.slice(-2).join(' ') || null;
}

/**
 * Generate a Socratic follow-up question for free chat continuation
 * Used when no specific topic is detected on subsequent messages
 */
export function generateSocraticFollowUp(userMessage: string, conversationHistory: Array<{ role: string; content: string }>): string {
  const lowerMsg = userMessage.toLowerCase();
  
  // Categorize the type of response and generate appropriate follow-up
  const followUpTemplates = [
    `That makes sense. And how would you apply that to solve similar problems?`,
    `I follow. What do you think would happen if we changed that approach?`,
    `Interesting observation. Can you think of an example where that would be important?`,
    `That's a good start. What other factors might we need to consider?`,
    `I see. What would be the first step to test your thinking?`,
    `Good thinking. How might that connect to what we discussed earlier?`,
    `That's a solid point. What challenges do you anticipate with that strategy?`,
    `Right. And how would you validate that solution?`,
  ];

  // Pick a follow-up based on conversation length (rotate through templates)
  const index = conversationHistory.length % followUpTemplates.length;
  return followUpTemplates[index];
}
