import React from 'react';
import { motion } from 'motion/react';

interface SyllableBreakdownProps {
  syllables: { text: string; pattern: string }[];
  openLabel?: string;
  closedLabel?: string;
}

export const SyllableBreakdown: React.FC<SyllableBreakdownProps> = ({ 
  syllables,
  openLabel = "Açıq",
  closedLabel = "Qapalı"
}) => {
  return (
    <div className="flex flex-wrap gap-2 md:gap-3 justify-center items-center py-4 bg-slate-50/50 dark:bg-slate-950/30 rounded-xl border border-slate-100/80 dark:border-slate-800/50 p-4">
      {syllables.map((syl, index) => {
        const isClosed = syl.pattern === "0";
        const isOpen = syl.pattern === "1";

        return (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: index * 0.04 }}
            className="flex flex-col items-center min-w-[3.5rem] bg-white dark:bg-slate-900 rounded-lg border border-slate-200/80 dark:border-slate-800 p-2 shadow-xs hover:shadow-sm hover:border-amber-200 dark:hover:border-amber-500/50 transition-all"
          >
            {/* Syllable Text */}
            <span className="text-base font-semibold text-slate-800 dark:text-slate-100 tracking-wide font-serif mb-1.5">
              {syl.text}
            </span>

            {/* Syllable Type Indicator */}
            <div className="flex flex-col items-center">
              {isOpen && (
                <div className="flex flex-col items-center gap-0.5">
                  <span className="w-2 h-2 rounded-full bg-amber-500 shadow-sm" title={openLabel} />
                  <span className="text-[10px] font-mono font-medium text-amber-600 dark:text-amber-400 tracking-wider">
                    {openLabel} / .
                  </span>
                </div>
              )}
              {isClosed && (
                <div className="flex flex-col items-center gap-1">
                  <span className="w-5 h-1.5 rounded-full bg-slate-700 dark:bg-slate-350 shadow-xs" title={closedLabel} />
                  <span className="text-[10px] font-mono font-medium text-slate-500 dark:text-slate-400 tracking-wider">
                    {closedLabel} / -
                  </span>
                </div>
              )}
            </div>
          </motion.div>
        );
      })}
    </div>
  );
};
