interface FeatureCardProps {
  icon: string;
  title: string;
  description: string;
  highlight?: boolean;
}

export function FeatureCard({ icon, title, description, highlight = false }: FeatureCardProps) {
  return (
    <div className={`rounded-xl p-8 border transition-all duration-300 group hover:shadow-lg ${
      highlight 
        ? 'bg-surface-container-high border-primary/20 hover:border-primary/40 shadow-primary/10' 
        : 'bg-surface-container border-outline-variant/10 hover:border-outline-variant/30 hover:bg-surface-container-high/50'
    }`}>
      <span className="material-symbols-outlined text-primary mb-6 scale-125 block group-hover:scale-135 transition-transform duration-300">{icon}</span>
      <h4 className="text-lg font-bold text-white mb-3 group-hover:text-primary transition-colors duration-300">{title}</h4>
      <p className="text-sm text-on-surface-variant leading-relaxed group-hover:text-on-surface transition-colors duration-300">{description}</p>
    </div>
  );
}
