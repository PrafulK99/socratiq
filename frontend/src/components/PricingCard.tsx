import { PrimaryButton } from './PrimaryButton';

interface PricingFeature {
  icon: string;
  text: string;
}

interface PricingCardProps {
  title: string;
  price: number;
  period?: string;
  features: PricingFeature[];
  highlighted?: boolean;
  buttonText: string;
  buttonTo?: string;
}

export function PricingCard({
  title,
  price,
  period = '/mo',
  features,
  highlighted = false,
  buttonText,
  buttonTo = '/register',
}: PricingCardProps) {
  return (
    <div className={`sa-pricing-card p-8 sm:p-12 rounded-2xl sm:rounded-3xl flex flex-col border relative overflow-hidden transition-all duration-500 group ${
      highlighted
        ? 'bg-gradient-to-br from-surface-container-high via-surface-container-high to-surface-container-low border-primary/40 shadow-2xl shadow-primary/20 md:scale-105 md:z-10 hover:shadow-3xl hover:shadow-primary/30 hover:border-primary/60'
        : 'bg-gradient-to-br from-surface-container via-surface-container to-surface-container-low border-outline-variant/20 hover:border-primary/40 hover:shadow-2xl hover:shadow-primary/10'
    }`}>
      {highlighted && (
        <div className="absolute top-0 right-0 bg-gradient-to-r from-primary to-primary/80 text-on-primary text-[10px] font-black uppercase px-4 py-2 tracking-widest rounded-bl-xl shadow-lg shadow-primary/50">
          ⭐ Most Popular
        </div>
      )}
      {highlighted && (
        <div className="absolute -top-20 -right-20 w-40 h-40 bg-primary/10 rounded-full blur-3xl pointer-events-none"></div>
      )}
      <h3 className={`text-3xl sm:text-4xl font-black mb-2 relative z-10 transition-all duration-300 ${
        highlighted ? 'text-primary' : 'text-white group-hover:text-primary'
      }`}>{title}</h3>
      <div className={`text-5xl sm:text-6xl font-black mb-2 relative z-10 transition-all duration-300 ${
        highlighted ? 'text-primary' : 'text-white'
      }`}>
        ${price}<span className="text-lg sm:text-xl font-bold text-on-surface-variant">{period}</span>
      </div>
      <p className="text-on-surface-variant/80 mb-8 relative z-10">Billed monthly</p>
      <ul className={`space-y-3 sm:space-y-4 mb-10 sm:mb-12 flex-grow text-left relative z-10`}>
        {features.map((feature, idx) => (
          <li key={idx} className={`flex items-center gap-3 transition-all duration-300 ${
            highlighted ? 'text-white group-hover:translate-x-1' : 'text-on-surface-variant group-hover:text-on-surface group-hover:translate-x-1'
          }`}>
            <span className={`material-symbols-outlined text-lg flex-shrink-0 font-bold transition-all duration-300 ${
              highlighted ? 'text-primary' : 'text-primary/80 group-hover:text-primary'
            }`}>
              {feature.icon}
            </span>
            <span className="font-medium">{feature.text}</span>
          </li>
        ))}
      </ul>
      <PrimaryButton
        to={buttonTo}
        variant={highlighted ? 'primary' : 'secondary'}
        className={`relative z-10 transition-all duration-300 ${highlighted ? '' : 'bg-primary/10 border-primary/30 hover:bg-primary/20 hover:border-primary/50'}`}
      >
        {buttonText}
      </PrimaryButton>
    </div>
  );
}
