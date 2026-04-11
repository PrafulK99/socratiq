interface FeatureCardProps {
  icon: string;
  title: string;
  description: string;
  highlight?: boolean;
}

export function FeatureCard({ icon, title, description, highlight = false }: FeatureCardProps) {
  return (
    <div className={`sa-feature-card rounded-2xl sm:rounded-3xl p-8 sm:p-10 border relative overflow-hidden transition-all duration-500 group ${
      highlight 
        ? 'bg-gradient-to-br from-primary/15 via-surface-container-high to-surface-container-low border-primary/40 hover:border-primary/60 shadow-xl shadow-primary/20 hover:shadow-2xl hover:shadow-primary/30' 
        : 'bg-gradient-to-br from-surface-container-high via-surface-container to-surface-container-low border-outline-variant/20 hover:border-primary/50 hover:bg-gradient-to-br hover:from-surface-container-high hover:via-surface-container hover:to-surface-container-low hover:shadow-xl hover:shadow-primary/15'
    }`}>
      {/* Gradient overlay on hover */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/0 via-primary/0 to-primary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
      
      <div className="relative z-10">
        <span className="material-symbols-outlined text-primary mb-6 text-5xl block group-hover:text-primary/80 group-hover:scale-110 transition-all duration-300 group-hover:drop-shadow-lg">{icon}</span>
        <h4 className="text-xl sm:text-2xl font-bold text-white mb-3 group-hover:text-primary transition-colors duration-300">{title}</h4>
        <p className="text-sm sm:text-base text-on-surface-variant/80 leading-relaxed group-hover:text-on-surface transition-colors duration-300">{description}</p>
      </div>
    </div>
  );
}
