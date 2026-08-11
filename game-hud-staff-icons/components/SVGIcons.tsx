
import React from 'react';

// Common badge background and frame
const IconWrapper: React.FC<{ children: React.ReactNode; strokeColor: string }> = ({ children, strokeColor }) => (
  <svg viewBox="0 0 512 512" className="w-full h-full drop-shadow-2xl">
    <defs>
      <linearGradient id="bgGradient" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" style={{ stopColor: '#0c0c1e', stopOpacity: 1 }} />
        <stop offset="100%" style={{ stopColor: '#050510', stopOpacity: 1 }} />
      </linearGradient>
      <filter id="glow">
        <feGaussianBlur stdDeviation="3" result="coloredBlur" />
        <feMerge>
          <feMergeNode in="coloredBlur" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>
    {/* Circular Background */}
    <circle cx="256" cy="256" r="248" fill="url(#bgGradient)" />
    {/* Outer Frame */}
    <circle cx="256" cy="256" r="246" fill="none" stroke={strokeColor} strokeWidth="2" opacity="0.3" filter="url(#glow)" />
    <circle cx="256" cy="256" r="250" fill="none" stroke={strokeColor} strokeWidth="4" strokeDasharray="1500 100" />
    
    {/* Character and content clip circle */}
    <mask id="circleMask">
      <circle cx="256" cy="256" r="250" fill="white" />
    </mask>
    <g mask="url(#circleMask)">
      {children}
    </g>
  </svg>
);

export const BeautyIcon: React.FC = () => (
  <IconWrapper strokeColor="#FF6B6B">
    {/* Hair */}
    <path d="M160 380 Q160 120 256 120 T352 380" fill="#FF4757" stroke="#330000" strokeWidth="12" />
    <circle cx="350" cy="260" r="50" fill="#FF4757" stroke="#330000" strokeWidth="8" /> {/* Ponytail */}
    {/* Face */}
    <path d="M180 300 Q180 420 256 420 T332 300 V220 Q256 180 180 220 Z" fill="#FFE0BD" stroke="#330000" strokeWidth="12" />
    {/* Eyes */}
    <circle cx="220" cy="280" r="8" fill="#330000" />
    <circle cx="292" cy="280" r="8" fill="#330000" />
    <path d="M220 270 Q256 260 292 270" fill="none" stroke="#FF4757" strokeWidth="4" />
    {/* Mouth */}
    <path d="M240 350 Q256 370 272 350" fill="none" stroke="#FF4757" strokeWidth="6" strokeLinecap="round" />
    {/* Clothes */}
    <path d="M150 420 Q256 500 362 420 V512 H150 Z" fill="#FF6B6B" stroke="#330000" strokeWidth="12" />
    <path d="M256 420 L256 512" stroke="#330000" strokeWidth="8" />
    {/* Accessory: Hand Mirror */}
    <g transform="translate(380, 360) rotate(15)">
      <rect x="0" y="40" width="10" height="40" rx="5" fill="#555" stroke="#000" strokeWidth="4" />
      <circle cx="5" cy="20" r="25" fill="#A4B0BE" stroke="#000" strokeWidth="6" />
      <circle cx="5" cy="20" r="18" fill="#DFF9FB" opacity="0.8" />
    </g>
  </IconWrapper>
);

export const JiaowuIcon: React.FC = () => (
  <IconWrapper strokeColor="#2ECC71">
    {/* Hair */}
    <path d="M180 220 Q256 140 332 220" fill="#2F3542" stroke="#000" strokeWidth="12" />
    {/* Face */}
    <path d="M180 220 Q180 400 256 400 T332 220 V200 H180 Z" fill="#FFE0BD" stroke="#000" strokeWidth="12" />
    {/* Glasses */}
    <circle cx="220" cy="270" r="30" fill="none" stroke="#000" strokeWidth="8" />
    <circle cx="292" cy="270" r="30" fill="none" stroke="#000" strokeWidth="8" />
    <line x1="250" y1="270" x2="262" y2="270" stroke="#000" strokeWidth="8" />
    {/* Eyes */}
    <circle cx="220" cy="270" r="4" fill="#000" />
    <circle cx="292" cy="270" r="4" fill="#000" />
    {/* Shirt */}
    <path d="M150 400 Q256 480 362 400 V512 H150 Z" fill="#2ECC71" stroke="#000" strokeWidth="12" />
    <path d="M256 400 L220 450 M256 400 L292 450" fill="none" stroke="#000" strokeWidth="8" />
    {/* Accessory: Schedule Clip */}
    <g transform="translate(100, 320) rotate(-10)">
      <rect x="0" y="0" width="80" height="110" rx="5" fill="#7F8C8D" stroke="#000" strokeWidth="6" />
      <rect x="10" y="20" width="60" height="80" fill="#FFF" />
      <line x1="20" y1="40" x2="60" y2="40" stroke="#DDD" strokeWidth="4" />
      <line x1="20" y1="60" x2="60" y2="60" stroke="#DDD" strokeWidth="4" />
      <line x1="20" y1="80" x2="60" y2="80" stroke="#DDD" strokeWidth="4" />
      <rect x="25" y="-10" width="30" height="20" rx="2" fill="#555" stroke="#000" strokeWidth="4" />
    </g>
  </IconWrapper>
);

export const XuewuIcon: React.FC = () => (
  <IconWrapper strokeColor="#E67E22">
    {/* Face */}
    <path d="M190 220 Q190 410 256 410 T322 220 V180 H190 Z" fill="#FFE0BD" stroke="#331A00" strokeWidth="12" />
    {/* Serious Hair */}
    <path d="M180 200 Q256 120 332 200" fill="#2F3542" stroke="#000" strokeWidth="10" />
    {/* Serious Eyes */}
    <path d="M210 270 L240 275" stroke="#331A00" strokeWidth="8" strokeLinecap="round" />
    <path d="M272 275 L302 270" stroke="#331A00" strokeWidth="8" strokeLinecap="round" />
    <circle cx="225" cy="285" r="4" fill="#331A00" />
    <circle cx="287" cy="285" r="4" fill="#331A00" />
    {/* Uniform */}
    <path d="M140 410 Q256 500 372 410 V512 H140 Z" fill="#E67E22" stroke="#331A00" strokeWidth="12" />
    <rect x="240" y="440" width="32" height="12" rx="2" fill="#F1C40F" stroke="#331A00" strokeWidth="4" /> {/* Badge */}
    {/* Accessory: Megaphone */}
    <g transform="translate(360, 320) rotate(20)">
      <path d="M0 20 L60 0 L60 80 L0 60 Z" fill="#ECF0F1" stroke="#000" strokeWidth="6" />
      <rect x="60" y="-10" width="15" height="100" rx="5" fill="#E74C3C" stroke="#000" strokeWidth="6" />
      <rect x="0" y="50" width="20" height="30" rx="2" fill="#333" stroke="#000" strokeWidth="4" />
    </g>
  </IconWrapper>
);

export const HRIcon: React.FC = () => (
  <IconWrapper strokeColor="#3498DB">
    {/* Hair: Sleek Black */}
    <path d="M170 180 Q256 100 342 180" fill="#1E272E" stroke="#000" strokeWidth="10" />
    {/* Face: Calm & Stern */}
    <path d="M190 180 Q190 380 256 380 T322 180 V160 H190 Z" fill="#FFE0BD" stroke="#000" strokeWidth="12" />
    {/* Eyes: Rational/Intimidating */}
    <line x1="210" y1="260" x2="245" y2="260" stroke="#000" strokeWidth="6" />
    <line x1="267" y1="260" x2="302" y2="260" stroke="#000" strokeWidth="6" />
    <circle cx="227" cy="260" r="3" fill="#000" />
    <circle cx="285" cy="260" r="3" fill="#000" />
    {/* Clothes: Professional Blue */}
    <path d="M140 380 Q256 460 372 380 V512 H140 Z" fill="#3498DB" stroke="#000" strokeWidth="12" />
    <path d="M256 380 L256 512" stroke="#000" strokeWidth="4" />
    {/* Accessory: Folder */}
    <g transform="translate(80, 360) rotate(-15)">
      <rect x="0" y="0" width="90" height="120" rx="4" fill="#2980B9" stroke="#000" strokeWidth="8" />
      <rect x="20" y="20" width="50" height="10" rx="2" fill="#1E272E" />
    </g>
  </IconWrapper>
);

export const ChunaIcon: React.FC = () => (
  <IconWrapper strokeColor="#F1C40F">
    {/* Hair: Slightly messy brown */}
    <path d="M180 200 Q256 150 332 200" fill="#744D2F" stroke="#331A00" strokeWidth="10" />
    {/* Face: Shrewd & Cautious */}
    <path d="M180 200 Q180 390 256 390 T332 200 V180 H180 Z" fill="#FFE0BD" stroke="#331A00" strokeWidth="12" />
    {/* Eyes: Sharp */}
    <path d="M210 280 Q225 265 240 280" fill="none" stroke="#331A00" strokeWidth="8" />
    <path d="M272 280 Q287 265 302 280" fill="none" stroke="#331A00" strokeWidth="8" />
    {/* Clothes: Old but clean yellow */}
    <path d="M140 390 Q256 480 372 390 V512 H140 Z" fill="#F1C40F" stroke="#331A00" strokeWidth="12" />
    <circle cx="256" cy="450" r="8" fill="#D4AC0D" stroke="#331A00" strokeWidth="4" />
    {/* Accessory: Coin Bag */}
    <g transform="translate(380, 380) rotate(10)">
      <path d="M-40 0 Q-60 60 0 80 Q60 60 40 0 Z" fill="#D35400" stroke="#000" strokeWidth="6" />
      <circle cx="0" cy="-5" r="15" fill="#D35400" stroke="#000" strokeWidth="6" />
      <line x1="-15" y1="5" x2="15" y2="5" stroke="#000" strokeWidth="4" />
      <text x="-5" y="45" fill="#F1C40F" fontSize="30" fontWeight="bold">$</text>
    </g>
  </IconWrapper>
);

export const MeigongIcon: React.FC = () => (
  <IconWrapper strokeColor="#9B59B6">
    {/* Hair: Rebellious Purple Spike */}
    <path d="M150 250 L180 120 L220 180 L256 80 L300 180 L340 120 L370 250 Z" fill="#FF00FF" stroke="#2D132C" strokeWidth="12" />
    {/* Face: Creative */}
    <path d="M190 220 Q190 400 256 400 T322 220 V200 H190 Z" fill="#FFE0BD" stroke="#2D132C" strokeWidth="12" />
    {/* Eyes: Energetic */}
    <circle cx="225" cy="280" r="10" fill="#2D132C" />
    <circle cx="287" cy="280" r="10" fill="#2D132C" />
    <path d="M210 260 Q225 250 240 260" fill="none" stroke="#FF00FF" strokeWidth="6" />
    <path d="M272 260 Q287 250 302 260" fill="none" stroke="#FF00FF" strokeWidth="6" />
    {/* Clothes: Artistic Purple */}
    <path d="M140 400 Q256 490 372 400 V512 H140 Z" fill="#9B59B6" stroke="#2D132C" strokeWidth="12" />
    {/* Accessory: Paintbrush */}
    <g transform="translate(100, 350) rotate(-30)">
      <rect x="0" y="30" width="12" height="100" rx="6" fill="#8E44AD" stroke="#000" strokeWidth="4" />
      <rect x="-4" y="20" width="20" height="20" rx="2" fill="#BDC3C7" stroke="#000" strokeWidth="4" />
      <path d="M-10 20 Q6 -20 22 20 Z" fill="#FF00FF" stroke="#000" strokeWidth="6" />
    </g>
  </IconWrapper>
);
