'use client';

import React, { useEffect, useRef, useState } from 'react';

interface CounterProps {
  target?: number;
  to?: number;
  suffix?: string;
  prefix?: string;
  duration?: number;
  decimals?: number;
  className?: string;
}

export const AnimatedCounter: React.FC<CounterProps> = ({
  target,
  to,
  suffix = '',
  prefix = '',
  duration = 1800,
  decimals = 0,
  className = '',
}) => {
  const numericTarget = Number(target ?? to ?? 0);
  const ref = useRef<HTMLSpanElement>(null);
  const [value, setValue] = useState(0);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) {
      setStarted(true);
      return;
    }
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started) {
          setStarted(true);
          obs.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [started]);

  useEffect(() => {
    if (!started) return;
    let startTime: number | null = null;
    const step = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(parseFloat((eased * numericTarget).toFixed(decimals)));
      if (progress < 1) requestAnimationFrame(step);
      else setValue(numericTarget);
    };
    requestAnimationFrame(step);
  }, [started, numericTarget, duration, decimals]);

  const displayVal = (typeof value === 'number' && !isNaN(value) ? value : numericTarget).toFixed(decimals);

  return (
    <span ref={ref} className={className}>
      {prefix}{displayVal}{suffix}
    </span>
  );
};

interface FadeInProps {
  children: React.ReactNode;
  delay?: number;
  direction?: 'up' | 'left' | 'right' | 'none';
  className?: string;
  threshold?: number;
}

/** Generic scroll-triggered fade-in with directional slide */
export const FadeInView: React.FC<FadeInProps> = ({
  children,
  delay = 0,
  direction = 'up',
  className = '',
  threshold = 0.15,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setVisible(true); obs.disconnect(); } },
      { threshold }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);

  const initial: Record<string, string | number> = {
    opacity: 0,
    transform:
      direction === 'up' ? 'translateY(32px)' :
      direction === 'left' ? 'translateX(-32px)' :
      direction === 'right' ? 'translateX(32px)' : 'none',
  };
  const final: Record<string, string | number> = { opacity: 1, transform: 'translate(0)' };

  return (
    <div
      ref={ref}
      className={className}
      style={{
        ...(visible ? final : initial),
        transition: `opacity 0.65s ease ${delay}ms, transform 0.65s cubic-bezier(0.16,1,0.3,1) ${delay}ms`,
      }}
    >
      {children}
    </div>
  );
};
