import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
}

export const Card: React.FC<CardProps> = ({ children, className = '' }) => {
  return (
    <div className={`bg-white rounded-lg shadow-md p-6 ${className}`}>
      {children}
    </div>
  );
};

interface StatCardProps {
  label: string;
  value: string | number;
  icon?: React.ReactNode;
  subtitle?: string;
  className?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  icon,
  subtitle,
  className = '',
}) => {
  return (
    <Card className={`text-center ${className}`}>
      {icon && <div className="text-3xl mb-2">{icon}</div>}
      <p className="text-gray-600 text-sm font-medium mb-1">{label}</p>
      <p className="text-3xl font-bold text-gray-800">{value}</p>
      {subtitle && <p className="text-xs text-gray-500 mt-1">{subtitle}</p>}
    </Card>
  );
};

interface BadgeProps {
  status: 'critical' | 'warning' | 'improving' | 'expert' | 'intermediate' | 'beginner';
  label?: string;
}

export const Badge: React.FC<BadgeProps> = ({ status, label }) => {
  const statusStyles = {
    critical: 'bg-red-100 text-red-800',
    warning: 'bg-yellow-100 text-yellow-800',
    improving: 'bg-blue-100 text-blue-800',
    expert: 'bg-green-100 text-green-800',
    intermediate: 'bg-indigo-100 text-indigo-800',
    beginner: 'bg-purple-100 text-purple-800',
  };

  return (
    <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${statusStyles[status]}`}>
      {label || status}
    </span>
  );
};

interface ProgressBarProps {
  percentage: number;
  color?: 'red' | 'yellow' | 'green' | 'blue';
  className?: string;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  percentage,
  color = 'blue',
  className = '',
}) => {
  const colorMap = {
    red: 'bg-red-500',
    yellow: 'bg-yellow-500',
    green: 'bg-green-500',
    blue: 'bg-blue-500',
  };

  return (
    <div className={`w-full bg-gray-200 rounded-full h-2 overflow-hidden ${className}`}>
      <div
        className={`h-full rounded-full transition-all duration-300 ${colorMap[color]}`}
        style={{ width: `${percentage}%` }}
      />
    </div>
  );
};
