'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { SiteSettings } from '@/types/invitation';

export function ComingSoonView({ settings }: { settings: SiteSettings }) {
  const [timeLeft, setTimeLeft] = useState<{ d: number; h: number; m: number; s: number } | null>(null);

  useEffect(() => {
    if (!settings.coming_soon_date) return;
    const target = new Date(settings.coming_soon_date).getTime();
    const tick = () => {
      const diff = Math.max(0, target - Date.now());
      setTimeLeft({
        d: Math.floor(diff / 86400000),
        h: Math.floor((diff % 86400000) / 3600000),
        m: Math.floor((diff % 3600000) / 60000),
        s: Math.floor((diff % 60000) / 1000),
      });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [settings.coming_soon_date]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0F1E36] text-[#FDFBF7] px-4 py-12 relative overflow-hidden">
      <div className="absolute inset-0 opacity-10 pointer-events-none bg-[radial-gradient(#C5A059_1px,transparent_1px)] [background-size:24px_24px]" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="max-w-md w-full text-center border border-[#C5A059]/40 rounded-3xl p-8 sm:p-10 bg-[#0F1E36]/90 shadow-2xl backdrop-blur"
      >
        <div className="w-16 h-16 mx-auto mb-6 rounded-full border-2 border-[#C5A059] flex items-center justify-center bg-[#C5A059]/10">
          <span className="font-serif text-2xl text-[#C5A059] font-semibold">S</span>
        </div>

        <p className="font-urdu text-xl text-[#C5A059] mb-4">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</p>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-white leading-tight">
          {settings.coming_soon_title}
        </h1>
        <p className="text-sm text-slate-300 mt-4 leading-relaxed">{settings.coming_soon_message}</p>

        {timeLeft && (
          <div className="grid grid-cols-4 gap-2 mt-8">
            {[
              ['Days', timeLeft.d],
              ['Hours', timeLeft.h],
              ['Mins', timeLeft.m],
              ['Secs', timeLeft.s],
            ].map(([label, val]) => (
              <div key={String(label)} className="border border-[#C5A059]/30 rounded-xl py-2.5 bg-white/5">
                <div className="font-serif text-xl text-[#C5A059] font-semibold">{val}</div>
                <div className="text-[10px] uppercase tracking-widest text-slate-300">{label}</div>
              </div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
}
