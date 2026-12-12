'use client';

import React, { useEffect, useState } from 'react';
import { EVENT_CONFIG } from '@/lib/config';

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isExpired: boolean;
}

export default function CountdownTimer() {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    isExpired: false,
  });

  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);

    const calculateTimeLeft = (): TimeLeft => {
      const targetDate = new Date(EVENT_CONFIG.eventDate).getTime();
      const now = new Date().getTime();
      const difference = targetDate - now;

      if (difference <= 0) {
        return { days: 0, hours: 0, minutes: 0, seconds: 0, isExpired: true };
      }

      const days = Math.floor(difference / (1000 * 60 * 60 * 24));
      const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((difference % (1000 * 60)) / 1000);

      return { days, hours, minutes, seconds, isExpired: false };
    };

    // Initial calculation
    setTimeLeft(calculateTimeLeft());

    // Update every 1000ms
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const padZero = (num: number): string => {
    return num.toString().padStart(2, '0');
  };

  if (!mounted) {
    return (
      <div className="w-full max-w-4xl mx-auto py-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
          {['DAYS', 'HOURS', 'MINUTES', 'SECONDS'].map((unit) => (
            <div
              key={unit}
              className="relative p-6 rounded-2xl bg-[#031426]/60 border border-[#F5B84B]/30 backdrop-blur-xl text-center"
            >
              <div className="text-4xl sm:text-6xl font-black font-mono text-[#FFFFFF]">00</div>
              <div className="text-[10px] sm:text-xs font-bold tracking-[0.3em] text-[#F5B84B]/80 mt-2 uppercase">{unit}</div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (timeLeft.isExpired) {
    return (
      <div className="w-full max-w-3xl mx-auto my-8 p-8 rounded-2xl bg-gradient-to-r from-[#031426]/90 via-[#061B2D]/90 to-[#031426]/90 border border-[#F5B84B]/60 backdrop-blur-2xl text-center shadow-[0_0_50px_rgba(245,184,75,0.3)] animate-pulse">
        <div className="text-3xl sm:text-5xl md:text-6xl font-black tracking-widest text-[#FFF1B8] font-mono uppercase glow-gold">
          {EVENT_CONFIG.name} IS LIVE
        </div>
        <p className="text-sm sm:text-base font-semibold text-[#39D9FF] tracking-widest uppercase mt-3">
          BIOHEALTH & DIGITAL INNOVATION HACKATHON IN PROGRESS
        </p>
      </div>
    );
  }

  const timeUnits = [
    { label: 'DAYS', value: padZero(timeLeft.days) },
    { label: 'HOURS', value: padZero(timeLeft.hours) },
    { label: 'MINUTES', value: padZero(timeLeft.minutes) },
    { label: 'SECONDS', value: padZero(timeLeft.seconds) },
  ];

  return (
    <div className="w-full max-w-4xl mx-auto py-4">
      {/* 4 Glass/Machined-metal Countdown Cards Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
        {timeUnits.map((item) => (
          <div
            key={item.label}
            className="group relative rounded-2xl transition-all duration-300 transform hover:-translate-y-1"
          >
            {/* Outer Blue/Gold Atmospheric Aura */}
            <div className="absolute -inset-0.5 rounded-2xl bg-gradient-to-b from-[#00A8FF]/40 via-[#F5B84B]/20 to-[#008CFF]/10 opacity-60 blur-sm group-hover:opacity-100 transition duration-500" />

            {/* Inner Glass Card Surface */}
            <div className="relative flex flex-col items-center justify-center p-5 sm:p-7 rounded-2xl bg-[#031426]/80 backdrop-blur-2xl border border-[#F5B84B]/40 shadow-[0_10px_30px_rgba(0,0,0,0.8),inset_0_1px_1px_rgba(255,255,255,0.2)] overflow-hidden">
              {/* Subtle top inner lens highlight */}
              <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#FFF1B8]/60 to-transparent" />
              
              {/* Background ambient mesh grid */}
              <div className="absolute inset-0 bg-[radial-gradient(#00A8FF_1px,transparent_1px)] [background-size:16px_16px] opacity-10 pointer-events-none" />

              {/* Number display */}
              <div className="relative z-10 text-4xl sm:text-6xl md:text-7xl font-black font-mono tracking-tight text-transparent bg-clip-text bg-gradient-to-b from-[#FFFFFF] via-[#E6F4FF] to-[#99D6FF] drop-shadow-[0_2px_12px_rgba(0,168,255,0.4)]">
                {item.value}
              </div>

              {/* Unit label with gold accent */}
              <div className="relative z-10 text-[10px] sm:text-xs font-extrabold tracking-[0.25em] text-[#F5B84B] mt-2 uppercase flex items-center gap-1.5">
                <span className="w-1 h-1 rounded-full bg-[#00A8FF] animate-ping" />
                {item.label}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
