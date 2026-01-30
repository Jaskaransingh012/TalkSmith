'use client';

import React from 'react';

export default function InfiniteSlider() {
  const texts = [
    'BUSINESS VALUE',
    'PURPOSEFUL DESIGNS',
    'STRATEGIC EXPERIENCES',
    'REMARKABLE RESULTS'
  ];

  return (
    <div className="relative w-full overflow-hidden bg-black py-8">
      {/* Left blur gradient */}
      <div className="absolute left-0 top-0 bottom-0 w-32 bg-gradient-to-r from-black to-transparent z-10 pointer-events-none" />
      
      {/* Right blur gradient */}
      <div className="absolute right-0 top-0 bottom-0 w-32 bg-gradient-to-l from-black to-transparent z-10 pointer-events-none" />
      
      <div className="flex animate-slide">
        {/* Repeat the content multiple times for truly seamless loop */}
        {[...Array(3)].map((_, setIndex) => (
          <div key={setIndex} className="flex shrink-0">
            {texts.map((text, index) => (
              <div
                key={`${setIndex}-${index}`}
                className="flex items-center px-8"
              >
                <span className="text-4xl font-bold text-white whitespace-nowrap">
                  / {text}
                </span>
              </div>
            ))}
          </div>
        ))}
      </div>

      <style jsx>{`
        @keyframes slide {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-33.333%);
          }
        }

        .animate-slide {
          animation: slide 30s linear infinite;
          width: max-content;
        }

        .slider:hover .animate-slide {
          animation-play-state: paused;
        }
      `}</style>
    </div>
  );
}