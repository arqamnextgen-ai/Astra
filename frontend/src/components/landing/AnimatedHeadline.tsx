'use client';

import React, { useEffect, useRef, useState } from 'react';

interface AnimatedHeadlineProps {
  line1: string;
  line2: string;
  className?: string;
  line2ClassName?: string;
}

/** Splits text into words and animates each word in with a stagger */
export const AnimatedHeadline: React.FC<AnimatedHeadlineProps> = ({
  line1,
  line2,
  className = '',
  line2ClassName = '',
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setVisible(true); obs.disconnect(); } },
      { threshold: 0.3 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const words1 = line1.split(' ');
  const words2 = line2.split(' ');

  return (
    <div ref={ref} className={`overflow-visible ${className}`}>
      {/* Line 1 */}
      <div className="block pb-1">
        {words1.map((word, i) => (
          <span
            key={`l1-${i}`}
            className="inline-block mr-[0.25em] transition-all duration-700 ease-out"
            style={{
              opacity: visible ? 1 : 0,
              transform: visible ? 'translateY(0) rotateX(0deg)' : 'translateY(40px) rotateX(18deg)',
              transitionDelay: `${i * 80}ms`,
              transformOrigin: 'top center',
            }}
          >
            {word}
          </span>
        ))}
      </div>
      {/* Line 2 */}
      <div className="block pb-2 sm:pb-3">
        {words2.map((word, i) => (
          <span
            key={`l2-${i}`}
            className={`inline-block mr-[0.25em] pb-1 transition-all duration-700 ease-out ${line2ClassName}`}
            style={{
              opacity: visible ? 1 : 0,
              transform: visible ? 'translateY(0) rotateX(0deg)' : 'translateY(40px) rotateX(18deg)',
              transitionDelay: `${(words1.length + i) * 80 + 60}ms`,
              transformOrigin: 'top center',
            }}
          >
            {word}
          </span>
        ))}
      </div>
    </div>
  );
};
