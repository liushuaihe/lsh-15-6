import type { AttributeType, PetStage } from '../types/pet';

interface PetColors {
  primary: string;
  secondary: string;
  glow: string;
  accent: string;
}

const DEFAULT_COLORS: PetColors = {
  primary: '#a855f7',
  secondary: '#6366f1',
  glow: 'rgba(168, 85, 247, 0.6)',
  accent: '#c084fc',
};

const FIRE_COLORS: PetColors = {
  primary: '#ff6b35',
  secondary: '#ff8c42',
  glow: 'rgba(255, 107, 53, 0.6)',
  accent: '#ffb347',
};

const ICE_COLORS: PetColors = {
  primary: '#00f0ff',
  secondary: '#67e8f9',
  glow: 'rgba(0, 240, 255, 0.6)',
  accent: '#a5f3fc',
};

const PSY_COLORS: PetColors = {
  primary: '#a855f7',
  secondary: '#c084fc',
  glow: 'rgba(168, 85, 247, 0.6)',
  accent: '#e9d5ff',
};

export function getAttributeColors(attr: AttributeType | null): PetColors {
  if (!attr) return DEFAULT_COLORS;
  switch (attr) {
    case 'fire': return FIRE_COLORS;
    case 'ice': return ICE_COLORS;
    case 'psy': return PSY_COLORS;
  }
}

interface PetSVGProps {
  stage: PetStage;
  colors: PetColors;
  isDanger: boolean;
}

export function PetStageSVG({ stage, colors, isDanger }: PetSVGProps) {
  const glowId = `pet-glow-${Math.random().toString(36).slice(2, 8)}`;
  const dangerGlow = isDanger ? 'rgba(239,68,68,0.8)' : colors.glow;

  if (stage === 0) {
    return (
      <svg viewBox="0 0 200 200" className="w-full h-full">
        <defs>
          <radialGradient id={`${glowId}-core`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={colors.accent} stopOpacity="1" />
            <stop offset="60%" stopColor={colors.primary} stopOpacity="0.7" />
            <stop offset="100%" stopColor={colors.secondary} stopOpacity="0.2" />
          </radialGradient>
          <filter id={glowId}>
            <feGaussianBlur stdDeviation="4" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        {isDanger && (
          <circle cx="100" cy="100" r="85" fill="none" stroke="#ef4444" strokeWidth="2" opacity="0.6" className="animate-pulse" />
        )}
        <ellipse cx="100" cy="110" rx="25" ry="8" fill={colors.glow} opacity="0.3" />
        <circle cx="100" cy="95" r="50" fill={`url(#${glowId}-core)`} filter={`url(#${glowId})`} />
        <circle cx="100" cy="95" r="35" fill="none" stroke={colors.accent} strokeWidth="1" opacity="0.5" strokeDasharray="4 4" />
        <circle cx="88" cy="88" r="5" fill="white" opacity="0.8" />
        <circle cx="87" cy="87" r="2" fill="#1a0a2e" />
        <circle cx="112" cy="88" r="5" fill="white" opacity="0.8" />
        <circle cx="111" cy="87" r="2" fill="#1a0a2e" />
        <path d="M92 108 Q100 112 108 108" fill="none" stroke={colors.accent} strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }

  if (stage === 1) {
    return (
      <svg viewBox="0 0 200 200" className="w-full h-full">
        <defs>
          <linearGradient id={`${glowId}-body`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={colors.accent} />
            <stop offset="100%" stopColor={colors.primary} />
          </linearGradient>
          <filter id={glowId}>
            <feGaussianBlur stdDeviation="3" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <ellipse cx="100" cy="155" rx="35" ry="6" fill={colors.glow} opacity="0.3" />
        {isDanger && (
          <circle cx="100" cy="105" r="70" fill="none" stroke="#ef4444" strokeWidth="2" opacity="0.6" className="animate-pulse" />
        )}
        <ellipse cx="100" cy="110" rx="55" ry="50" fill={`url(#${glowId}-body)`} filter={`url(#${glowId})`} />
        <ellipse cx="75" cy="65" rx="12" ry="18" fill={colors.secondary} transform="rotate(-20 75 65)" />
        <ellipse cx="125" cy="65" rx="12" ry="18" fill={colors.secondary} transform="rotate(20 125 65)" />
        <ellipse cx="82" cy="95" rx="8" ry="10" fill="white" opacity="0.9" />
        <circle cx="80" cy="95" r="4" fill="#1a0a2e" />
        <circle cx="79" cy="94" r="1.5" fill="white" />
        <ellipse cx="118" cy="95" rx="8" ry="10" fill="white" opacity="0.9" />
        <circle cx="116" cy="95" r="4" fill="#1a0a2e" />
        <circle cx="115" cy="94" r="1.5" fill="white" />
        <ellipse cx="100" cy="118" rx="5" ry="3" fill={colors.secondary} opacity="0.6" />
        <path d="M88 135 Q100 142 112 135" fill="none" stroke={colors.accent} strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="65" cy="115" r="6" fill={colors.glow} opacity="0.5" />
        <circle cx="135" cy="115" r="6" fill={colors.glow} opacity="0.5" />
      </svg>
    );
  }

  if (stage === 2) {
    return (
      <svg viewBox="0 0 200 200" className="w-full h-full">
        <defs>
          <linearGradient id={`${glowId}-body`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={colors.accent} />
            <stop offset="50%" stopColor={colors.primary} />
            <stop offset="100%" stopColor={colors.secondary} />
          </linearGradient>
          <filter id={glowId}>
            <feGaussianBlur stdDeviation="4" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <ellipse cx="100" cy="170" rx="45" ry="5" fill={colors.glow} opacity="0.3" />
        {isDanger && (
          <circle cx="100" cy="100" r="85" fill="none" stroke="#ef4444" strokeWidth="2" opacity="0.6" className="animate-pulse" />
        )}
        <path d="M60 80 Q40 50 55 35 Q70 45 75 60 Z" fill={colors.secondary} opacity="0.9" />
        <path d="M140 80 Q160 50 145 35 Q130 45 125 60 Z" fill={colors.secondary} opacity="0.9" />
        <ellipse cx="100" cy="110" rx="60" ry="55" fill={`url(#${glowId}-body)`} filter={`url(#${glowId})`} />
        <path d="M70 55 L75 35 L85 55 Z" fill={colors.primary} stroke={colors.accent} strokeWidth="1" />
        <path d="M130 55 L125 35 L115 55 Z" fill={colors.primary} stroke={colors.accent} strokeWidth="1" />
        <ellipse cx="78" cy="100" rx="10" ry="13" fill="white" opacity="0.95" />
        <ellipse cx="76" cy="102" r="5" fill="#1a0a2e" />
        <circle cx="74" cy="100" r="2" fill="white" />
        <ellipse cx="122" cy="100" rx="10" ry="13" fill="white" opacity="0.95" />
        <ellipse cx="120" cy="102" r="5" fill="#1a0a2e" />
        <circle cx="118" cy="100" r="2" fill="white" />
        <path d="M100 115 L95 125 L105 125 Z" fill={colors.secondary} />
        <path d="M85 142 Q100 152 115 142 L110 148 Q100 155 90 148 Z" fill={colors.accent} />
        <circle cx="45" cy="100" r="7" fill={colors.glow} opacity="0.6" className="animate-pulse" />
        <circle cx="155" cy="100" r="7" fill={colors.glow} opacity="0.6" className="animate-pulse" />
        <circle cx="50" cy="140" r="5" fill={colors.glow} opacity="0.4" />
        <circle cx="150" cy="140" r="5" fill={colors.glow} opacity="0.4" />
      </svg>
    );
  }

  if (stage === 3) {
    return (
      <svg viewBox="0 0 200 200" className="w-full h-full">
        <defs>
          <linearGradient id={`${glowId}-body`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={colors.accent} />
            <stop offset="40%" stopColor={colors.primary} />
            <stop offset="100%" stopColor={colors.secondary} />
          </linearGradient>
          <linearGradient id={`${glowId}-wing`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={colors.accent} stopOpacity="0.8" />
            <stop offset="100%" stopColor={colors.secondary} stopOpacity="0.3" />
          </linearGradient>
          <filter id={glowId}>
            <feGaussianBlur stdDeviation="5" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <ellipse cx="100" cy="180" rx="55" ry="4" fill={colors.glow} opacity="0.3" />
        {isDanger && (
          <circle cx="100" cy="100" r="95" fill="none" stroke="#ef4444" strokeWidth="2" opacity="0.6" className="animate-pulse" />
        )}
        <path d="M40 90 Q10 70 15 110 Q25 130 55 120 Z" fill={`url(#${glowId}-wing)`} filter={`url(#${glowId})`} />
        <path d="M160 90 Q190 70 185 110 Q175 130 145 120 Z" fill={`url(#${glowId}-wing)`} filter={`url(#${glowId})`} />
        <path d="M55 70 L65 30 L80 60 Z" fill={colors.primary} stroke={colors.accent} strokeWidth="1.5" />
        <path d="M145 70 L135 30 L120 60 Z" fill={colors.primary} stroke={colors.accent} strokeWidth="1.5" />
        <circle cx="60" cy="30" r="5" fill={colors.accent} className="animate-pulse-glow" />
        <circle cx="140" cy="30" r="5" fill={colors.accent} className="animate-pulse-glow" />
        <ellipse cx="100" cy="115" rx="55" ry="60" fill={`url(#${glowId}-body)`} filter={`url(#${glowId})`} />
        <path d="M60 100 Q55 130 70 165 L85 155 Q75 130 80 105 Z" fill={colors.secondary} opacity="0.7" />
        <path d="M140 100 Q145 130 130 165 L115 155 Q125 130 120 105 Z" fill={colors.secondary} opacity="0.7" />
        <ellipse cx="78" cy="105" rx="12" ry="15" fill="white" opacity="0.95" />
        <ellipse cx="76" cy="108" rx="6" ry="8" fill="#1a0a2e" />
        <circle cx="73" cy="105" r="2.5" fill="white" />
        <ellipse cx="122" cy="105" rx="12" ry="15" fill="white" opacity="0.95" />
        <ellipse cx="120" cy="108" rx="6" ry="8" fill="#1a0a2e" />
        <circle cx="117" cy="105" r="2.5" fill="white" />
        <path d="M90 135 L100 125 L110 135 L105 145 L95 145 Z" fill={colors.accent} />
        <path d="M80 160 Q100 175 120 160 L115 168 Q100 178 85 168 Z" fill={colors.secondary} />
        <circle cx="30" cy="80" r="8" fill={colors.glow} opacity="0.7" className="animate-pulse" />
        <circle cx="170" cy="80" r="8" fill={colors.glow} opacity="0.7" className="animate-pulse" />
        <circle cx="25" cy="140" r="6" fill={colors.glow} opacity="0.5" />
        <circle cx="175" cy="140" r="6" fill={colors.glow} opacity="0.5" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 200 200" className="w-full h-full">
      <defs>
        <radialGradient id={`${glowId}-aura`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={colors.accent} stopOpacity="0.4" />
          <stop offset="70%" stopColor={colors.primary} stopOpacity="0.1" />
          <stop offset="100%" stopColor={colors.secondary} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${glowId}-body`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
          <stop offset="20%" stopColor={colors.accent} />
          <stop offset="50%" stopColor={colors.primary} />
          <stop offset="80%" stopColor={colors.secondary} />
          <stop offset="100%" stopColor={colors.primary} />
        </linearGradient>
        <linearGradient id={`${glowId}-wing`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="white" stopOpacity="0.9" />
          <stop offset="50%" stopColor={colors.accent} stopOpacity="0.6" />
          <stop offset="100%" stopColor={colors.primary} stopOpacity="0.2" />
        </linearGradient>
        <filter id={glowId}>
          <feGaussianBlur stdDeviation="6" result="coloredBlur" />
          <feMerge>
            <feMergeNode in="coloredBlur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <circle cx="100" cy="100" r="95" fill={`url(#${glowId}-aura)`} />
      <ellipse cx="100" cy="185" rx="60" ry="3" fill={colors.glow} opacity="0.4" />
      {isDanger && (
        <circle cx="100" cy="100" r="90" fill="none" stroke="#ef4444" strokeWidth="3" opacity="0.7" className="animate-pulse" />
      )}
      <path d="M25 85 Q-5 50 5 100 Q15 140 55 130 Q50 110 45 95 Z" fill={`url(#${glowId}-wing)`} filter={`url(#${glowId})`} />
      <path d="M175 85 Q205 50 195 100 Q185 140 145 130 Q150 110 155 95 Z" fill={`url(#${glowId}-wing)`} filter={`url(#${glowId})`} />
      <path d="M20 120 Q-10 140 10 170 Q35 160 55 140 Z" fill={`url(#${glowId}-wing)`} opacity="0.7" filter={`url(#${glowId})`} />
      <path d="M180 120 Q210 140 190 170 Q165 160 145 140 Z" fill={`url(#${glowId}-wing)`} opacity="0.7" filter={`url(#${glowId})`} />
      <path d="M50 55 L55 10 L75 45 Z" fill={colors.primary} stroke="white" strokeWidth="1" opacity="0.9" />
      <path d="M150 55 L145 10 L125 45 Z" fill={colors.primary} stroke="white" strokeWidth="1" opacity="0.9" />
      <circle cx="55" cy="10" r="6" fill="white" className="animate-pulse-glow" />
      <circle cx="145" cy="10" r="6" fill="white" className="animate-pulse-glow" />
      <circle cx="55" cy="10" r="3" fill={colors.accent} />
      <circle cx="145" cy="10" r="3" fill={colors.accent} />
      <ellipse cx="100" cy="110" rx="50" ry="60" fill={`url(#${glowId}-body)`} filter={`url(#${glowId})`} stroke="white" strokeWidth="0.5" />
      <path d="M55 90 Q50 130 65 175 L82 160 Q70 130 78 100 Z" fill={colors.secondary} opacity="0.6" />
      <path d="M145 90 Q150 130 135 175 L118 160 Q130 130 122 100 Z" fill={colors.secondary} opacity="0.6" />
      <ellipse cx="78" cy="100" rx="13" ry="16" fill="white" opacity="0.95" />
      <ellipse cx="76" cy="103" rx="7" ry="9" fill="#1a0a2e" />
      <circle cx="73" cy="100" r="3" fill="white" />
      <circle cx="75" cy="97" r="1" fill={colors.accent} />
      <ellipse cx="122" cy="100" rx="13" ry="16" fill="white" opacity="0.95" />
      <ellipse cx="120" cy="103" rx="7" ry="9" fill="#1a0a2e" />
      <circle cx="117" cy="100" r="3" fill="white" />
      <circle cx="119" cy="97" r="1" fill={colors.accent} />
      <path d="M88 135 L100 120 L112 135 L108 150 L92 150 Z" fill={colors.accent} stroke="white" strokeWidth="0.5" />
      <circle cx="100" cy="135" r="3" fill="white" />
      <path d="M75 165 Q100 185 125 165 L118 175 Q100 188 82 175 Z" fill="white" opacity="0.9" />
      <circle cx="15" cy="60" r="10" fill="white" opacity="0.8" className="animate-pulse-glow" />
      <circle cx="15" cy="60" r="5" fill={colors.accent} />
      <circle cx="185" cy="60" r="10" fill="white" opacity="0.8" className="animate-pulse-glow" />
      <circle cx="185" cy="60" r="5" fill={colors.accent} />
      <circle cx="20" cy="150" r="7" fill={colors.glow} opacity="0.7" />
      <circle cx="180" cy="150" r="7" fill={colors.glow} opacity="0.7" />
      <circle cx="100" cy="190" r="5" fill={colors.accent} opacity="0.8" className="animate-pulse" />
    </svg>
  );
}
