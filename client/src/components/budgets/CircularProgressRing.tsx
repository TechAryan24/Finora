import { motion } from 'framer-motion';

interface CircularProgressRingProps {
  percent: number;
  size?: number;
  strokeWidth?: number;
}

const getColor = (percent: number) => {
  if (percent > 100) return '#ef4444'; // Red
  if (percent >= 80) return '#f97316'; // Orange
  if (percent >= 60) return '#eab308'; // Yellow
  return '#10b981'; // Green
};

export default function CircularProgressRing({
  percent,
  size = 140,
  strokeWidth = 12,
}: CircularProgressRingProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clampedPercent = Math.min(Math.max(percent, 0), 100);
  const strokeDashoffset = circumference - (clampedPercent / 100) * circumference;
  const strokeColor = getColor(percent);

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="transform -rotate-90">
        {/* Background Circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-muted/30 fill-none"
        />
        {/* Progress Circle */}
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset }}
          transition={{ duration: 1.2, ease: 'easeInOut' }}
          strokeLinecap="round"
          className="fill-none"
        />
      </svg>
      <div className="absolute flex flex-col items-center justify-center text-center">
        <span className="text-2xl font-extrabold tracking-tight" style={{ color: strokeColor }}>
          {percent}%
        </span>
        <span className="text-[10px] uppercase font-bold text-muted-foreground">Used</span>
      </div>
    </div>
  );
}
