
import React from 'react';

type AbaoAvatarProps = {
  className?: string;
};

/**
 * Abao Boss Avatar
 * Style: Game Boss HUD Icon, thick lines, flat vector, high contrast.
 * Features: Messy hair, stubble, wrinkled shirt, hungry gaze, blue drool.
 */
const AbaoAvatar: React.FC<AbaoAvatarProps> = ({ className }) => (
  <svg
    width="512"
    height="512"
    viewBox="0 0 512 512"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
    focusable="false"
  >
    {/* Dark Circular Frame */}
    <circle cx="256" cy="256" r="248" fill="#0F172A" />
    <circle cx="256" cy="256" r="240" fill="#1E293B" stroke="#F59E0B" strokeWidth="16"/>
    
    <defs>
      <linearGradient id="shirtGradient" x1="256" y1="350" x2="256" y2="500" gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor="#FBBF24" />
        <stop offset="1" stopColor="#D97706" />
      </linearGradient>
    </defs>

    {/* Torso: Wrinkled, Untidy Polo Shirt */}
    <path 
      d="M80 430 C 80 340, 180 310, 256 325 C 332 310, 432 340, 432 430 L 480 512 L 32 512 Z" 
      fill="url(#shirtGradient)" 
      stroke="#451A03" 
      strokeWidth="12" 
      strokeLinejoin="round"
    />
    
    {/* Shirt Wrinkle Details */}
    <g stroke="#92400E" strokeWidth="6" fill="none" strokeLinecap="round" opacity="0.8">
      <path d="M160 390 Q 200 420 240 400" />
      <path d="M280 425 Q 330 445 380 420" />
      <path d="M210 480 Q 256 500 302 480" />
    </g>

    {/* Messy Loose Collar */}
    <path 
      d="M185 325 L 130 380 L 245 365 L 267 365 L 382 380 L 327 325 Z" 
      fill="#FBBF24" 
      stroke="#451A03" 
      strokeWidth="12"
      strokeLinejoin="round"
    />

    {/* Head Shape */}
    <circle cx="256" cy="210" r="145" fill="#FFEDD5" stroke="#451A03" strokeWidth="12"/>
    
    {/* Messy silhouette of hair */}
    <path 
      d="M120 180 Q 70 120 130 90 Q 150 10 230 50 Q 256 0 330 50 Q 420 30 420 130 Q 480 180 392 240" 
      fill="#451A03" 
      stroke="#1C0A00" 
      strokeWidth="12" 
      strokeLinejoin="round"
    />
    
    {/* Stray Hair Strands */}
    <g stroke="#1C0A00" strokeWidth="10" strokeLinecap="round">
      <path d="M150 70 L 130 20" />
      <path d="M280 30 L 300 0" />
      <path d="M370 60 L 410 20" />
      <path d="M110 160 L 70 140" />
    </g>

    {/* Stubble / 5 o'clock shadow Area */}
    <path 
      d="M130 240 Q 150 360 256 365 Q 362 360 382 240 L 340 210 Q 256 245 172 210 Z" 
      fill="#78350F" 
      fillOpacity="0.25"
    />
    {/* Stubble Dots Texture */}
    <g fill="#451A03">
      <circle cx="170" cy="285" r="4" />
      <circle cx="210" cy="325" r="4" />
      <circle cx="256" cy="340" r="4" />
      <circle cx="302" cy="325" r="4" />
      <circle cx="342" cy="285" r="4" />
      <circle cx="190" cy="310" r="3" />
      <circle cx="320" cy="310" r="3" />
    </g>

    {/* Eyes: Fixated, Hungry, Dazed */}
    <g>
      <circle cx="190" cy="205" r="35" fill="white" stroke="#451A03" strokeWidth="10"/>
      <circle cx="322" cy="205" r="35" fill="white" stroke="#451A03" strokeWidth="10"/>
      {/* Pupils focus down-sideways */}
      <circle cx="205" cy="225" r="16" fill="#451A03" />
      <circle cx="307" cy="225" r="16" fill="#451A03" />
      {/* Eye Shimmers */}
      <circle cx="195" cy="215" r="6" fill="white" />
      <circle cx="317" cy="215" r="6" fill="white" />
    </g>

    {/* Mouth - Hungry Smirk */}
    <path d="M200 285 Q 256 320 312 285" stroke="#451A03" strokeWidth="12" fill="none" strokeLinecap="round"/>
    
    {/* Blue Drool - Corner of the mouth signature */}
    <g>
      <path 
        d="M308 295 Q 335 335 308 380 Q 281 335 308 295 Z" 
        fill="#38BDF8" 
        stroke="#0369A1" 
        strokeWidth="8"
      />
      {/* High-contrast shine on drool */}
      <circle cx="302" cy="335" r="5" fill="white" fillOpacity="0.6"/>
    </g>
  </svg>
);

export default AbaoAvatar;
