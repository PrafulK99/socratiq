import { useNavigate } from 'react-router-dom';

interface TopicCardProps {
  id: string;
  title: string;
  description: string;
  category: string;
  difficulty: 'Fundamental' | 'Intermediate' | 'Critical';
  icon: string;
  imageUrl?: string;
  assessmentCount?: number;
  assessmentTime?: string;
  averageScore?: number;
  isWide?: boolean;
  assessmentNote?: string;
}

export function TopicCard({
  id,
  title,
  description,
  category,
  difficulty,
  icon,
  imageUrl,
  assessmentCount = 0,
  assessmentTime = '30 mins',
  averageScore = 0,
  isWide = false,
  assessmentNote,
}: TopicCardProps) {
  const navigate = useNavigate();

  return (
    <div
      className={`glass-card p-10 rounded-3xl flex ${isWide ? 'md:flex-row' : 'flex-col'} ${isWide ? 'md:col-span-2' : ''} justify-between group transition-all duration-500 hover:bg-white/[0.06] hover:-translate-y-1 relative overflow-hidden`}
    >
      <div className="absolute top-0 right-0 p-10 opacity-5 group-hover:opacity-10 transition-opacity">
        <span className="material-symbols-outlined text-[10rem]" data-icon={icon}>
          {icon}
        </span>
      </div>

      <div className={`relative z-10 ${isWide ? 'md:w-1/2 p-4' : ''}`}>
        <div className="flex items-center gap-3 mb-8">
          <span className="px-3 py-1.5 bg-white/10 text-[10px] font-bold tracking-widest uppercase rounded-full border border-white/10 backdrop-blur-sm">
            {category}
          </span>
          <span className="text-neutral-500 text-[10px] font-bold tracking-widest uppercase">{difficulty}</span>
        </div>

        <h2 className="text-4xl font-bold tracking-tight text-white mb-4">{title}</h2>

        <p className="text-neutral-400 text-lg leading-relaxed mb-8 max-w-sm">{description}</p>

        {/* Assessment Stats */}
        <div className="grid grid-cols-3 gap-4 mb-8 p-4 bg-white/5 rounded-2xl border border-white/10">
          <div className="text-center">
            <div className="text-2xl font-bold text-white">{assessmentCount}</div>
            <div className="text-xs text-neutral-400 tracking-widest uppercase font-bold mt-1">Questions</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-white">{assessmentTime}</div>
            <div className="text-xs text-neutral-400 tracking-widest uppercase font-bold mt-1">Duration</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-white">{averageScore}%</div>
            <div className="text-xs text-neutral-400 tracking-widest uppercase font-bold mt-1">Your Score</div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 relative z-10">
          <button
            type="button"
            onClick={() => {
              if (document.documentElement.requestFullscreen) {
                document.documentElement.requestFullscreen().catch(() => {});
              }
              navigate(`/assessment/${id}`);
            }}
            className="px-8 py-4 border border-white/10 text-white font-bold text-xs uppercase tracking-widest rounded-2xl hover:bg-white/5 transition-all active:scale-95 backdrop-blur-sm inline-block"
          >
            Take Assessment
          </button>
        </div>
        {assessmentNote && (
          <div className="mt-3 text-[11px] text-red-400 font-semibold tracking-wide">
            {assessmentNote}
          </div>
        )}
      </div>

      {isWide && imageUrl && (
        <div className="hidden md:block w-[40%] aspect-[4/3] relative rounded-3xl overflow-hidden border border-white/10 grayscale group-hover:grayscale-0 transition-all duration-1000 shadow-2xl">
          <img alt={title} className="object-cover w-full h-full" src={imageUrl} />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
        </div>
      )}
    </div>
  );
}
