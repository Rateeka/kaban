// src/components/ui/Avatar.jsx

const COLORS = [
  '#6c63ff', '#22d3a0', '#f59e0b', '#ef4444',
  '#06b6d4', '#8b5cf6', '#ec4899', '#84cc16',
];

function getColor(name = '') {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + hash * 31;
  return COLORS[Math.abs(hash) % COLORS.length];
}

export default function Avatar({ name = '', size = 'sm', className = '' }) {
  const initials = name
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('');

  const color = getColor(name);

  const sizeMap = {
    xs: 'w-6 h-6 text-[10px]',
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-12 h-12 text-base',
  };

  return (
    <div
      className={[
        'rounded-full flex items-center justify-center font-semibold flex-shrink-0 font-display',
        sizeMap[size] || sizeMap.sm,
        className,
      ].join(' ')}
      style={{
        backgroundColor: `${color}22`,
        color,
        border: `1.5px solid ${color}55`,
      }}
      title={name}
    >
      {initials || '?'}
    </div>
  );
}