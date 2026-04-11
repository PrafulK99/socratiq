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
    <div className={`p-12 rounded-xl flex flex-col border relative overflow-hidden transition-all duration-300 group hover:shadow-lg ${
      highlighted
        ? 'bg-surface-container-high border-primary/20 shadow-lg shadow-primary/10 md:scale-105 md:z-10'
        : 'bg-surface-container border-outline-variant/10 hover:border-outline-variant/30'
    }`}>
      {highlighted && (
        <div className="absolute top-0 right-0 bg-primary text-on-primary text-[10px] font-black uppercase px-4 py-2 tracking-widest rounded-bl-lg">
          Most Popular
        </div>
      )}
      <h3 className={`text-2xl font-bold mb-2 transition-colors duration-300 ${
        highlighted ? 'text-primary' : 'text-white group-hover:text-primary'
      }`}>{title}</h3>
      <div className={`text-4xl font-black mb-6 transition-colors duration-300 ${
        highlighted ? 'text-primary' : 'text-white'
      }`}>
        ${price}<span className="text-sm font-medium text-on-surface-variant">{period}</span>
      </div>
      <ul className={`space-y-4 mb-12 flex-grow text-left`}>
        {features.map((feature, idx) => (
          <li key={idx} className={`flex items-center gap-3 transition-colors duration-300 ${
            highlighted ? 'text-white' : 'text-on-surface-variant group-hover:text-on-surface'
          }`}>
            <span className={`material-symbols-outlined text-sm flex-shrink-0 transition-colors duration-300 ${
              highlighted ? 'text-primary' : 'text-primary group-hover:text-primary'
            }`}>
              {feature.icon}
            </span>
            {feature.text}
          </li>
        ))}
      </ul>
      <PrimaryButton
        to={buttonTo}
        variant={highlighted ? 'primary' : 'secondary'}
        className={highlighted ? '' : 'bg-surface-bright/20 border-white/10 hover:bg-surface-bright/40'}
      >
        {buttonText}
      </PrimaryButton>
    </div>
  );
}
