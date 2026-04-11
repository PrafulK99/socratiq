import { getYouTubeSearchUrl, toYouTubeEmbedUrl, type TopicMeta } from '../lib/topicCatalog';
import { TopicVisualization } from './TopicVisualization';
import { BinarySearchVisualizer } from './visualizers/BinarySearchVisualizer';
import { TwoPointersVisualizer } from './visualizers/TwoPointersVisualizer';
import { SlidingWindowVisualizer } from './visualizers/SlidingWindowVisualizer';
import { MergeSortVisualizer } from './visualizers/MergeSortVisualizer';
import DynamicProgrammingVisualizer from './visualizers/DynamicProgrammingVisualizer';
import PercentagesVisualizer from './visualizers/PercentagesVisualizer';
import TimeWorkVisualizer from './visualizers/TimeWorkVisualizer';
import ProfitLossVisualizer from './visualizers/ProfitLossVisualizer';

export function TopicKickoff({ meta, onDismiss }: { meta: TopicMeta; onDismiss?: () => void }) {
  const embedUrl = toYouTubeEmbedUrl(meta.videoUrl);
  const searchUrl = getYouTubeSearchUrl(meta.label);

  return (
    <section className="rounded-3xl border border-neutral-800 bg-neutral-800/30 backdrop-blur-xl p-6 md:p-8">
      <div className="flex items-start justify-between gap-6">
        <div className="min-w-0">
          <div className="text-[10px] uppercase tracking-[0.35em] font-black text-neutral-500">Topic Kickoff</div>
          <h2 className="mt-2 text-2xl md:text-3xl font-black tracking-tight text-white truncate">{meta.label}</h2>
          <p className="mt-3 text-sm md:text-base text-neutral-400 leading-relaxed max-w-2xl">{meta.conceptText}</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="hidden md:flex items-center gap-2 text-xs font-bold text-neutral-500 uppercase tracking-widest">
            <span className="material-symbols-outlined text-base">play_circle</span>
            Video + Visual
          </div>
          {onDismiss && (
            <button
              onClick={onDismiss}
              className="p-2 rounded-xl hover:bg-white/5 text-neutral-500 hover:text-white transition-all"
              title="Hide"
              aria-label="Hide topic kickoff"
            >
              <span className="material-symbols-outlined text-base">close</span>
            </button>
          )}
        </div>
      </div>

      <div className={['binary-search', 'two-pointers', 'sliding-window', 'merge-sort', 'dynamic-programming', 'percentages', 'time-work', 'profit-loss'].includes(meta.key) ? 'mt-6 flex flex-col gap-6' : 'mt-6 grid grid-cols-1 lg:grid-cols-2 gap-6'}>
        <div className="rounded-2xl overflow-hidden border border-neutral-800 bg-neutral-900">
          {embedUrl ? (
            <div className="aspect-video">
              <iframe
                className="w-full h-full"
                src={embedUrl}
                title={`${meta.label} video`}
                loading="lazy"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
            </div>
          ) : (
            <div className="aspect-video flex flex-col items-center justify-center text-center p-6">
              <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mb-3">
                <span className="material-symbols-outlined text-neutral-300">smart_display</span>
              </div>
              <div className="text-sm font-bold text-white">No video link set for this topic</div>
              <div className="text-xs text-neutral-500 mt-1">Add `videoUrl` in `frontend/src/lib/topicCatalog.ts`.</div>
              <a
                className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white text-black text-xs font-black uppercase tracking-widest hover:brightness-110 active:scale-[0.98] transition-all"
                href={searchUrl}
                target="_blank"
                rel="noreferrer"
              >
                <span className="material-symbols-outlined text-base">search</span>
                Search YouTube
              </a>
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-neutral-800 bg-neutral-900 p-5 md:p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="text-[10px] uppercase tracking-[0.35em] font-black text-neutral-500">Visual Explanation</div>
            <span className="material-symbols-outlined text-neutral-600">auto_awesome</span>
          </div>
          {meta.key === 'binary-search' ? (
            <BinarySearchVisualizer />
          ) : meta.key === 'two-pointers' ? (
            <TwoPointersVisualizer />
          ) : meta.key === 'sliding-window' ? (
            <SlidingWindowVisualizer />
          ) : meta.key === 'merge-sort' ? (
            <MergeSortVisualizer />
          ) : meta.key === 'dynamic-programming' ? (
            <DynamicProgrammingVisualizer />
          ) : meta.key === 'percentages' ? (
            <PercentagesVisualizer />
          ) : meta.key === 'time-work' ? (
            <TimeWorkVisualizer />
          ) : meta.key === 'profit-loss' ? (
            <ProfitLossVisualizer />
          ) : (
            <TopicVisualization meta={meta} />
          )}
        </div>
      </div>
    </section>
  );
}
