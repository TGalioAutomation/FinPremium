import React from 'react';

export interface CategoryStatCardProps {
  readonly label: string;
  readonly value: number;
  readonly suffix: string;
  readonly className?: string;
}

/**
 * Stat card for Categories page: label, bold value, optional suffix (e.g. "total").
 */
export const CategoryStatCard: React.FC<CategoryStatCardProps> = ({
  label,
  value,
  suffix,
  className = '',
}) => {
  return (
    <div
      className={`bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 flex flex-col gap-1 shadow-sm ${className}`}
    >
      <span className="text-slate-500 dark:text-slate-400 text-sm font-medium">{label}</span>
      <span className="text-2xl font-bold text-slate-900 dark:text-white">
        {value} <span className="text-slate-400 dark:text-slate-500 font-normal text-lg">{suffix}</span>
      </span>
    </div>
  );
};

export default CategoryStatCard;
