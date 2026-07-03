import { useState, useMemo, useRef, useEffect } from 'react';
import { analyzePoemLine, AnalysisResult } from './utils/aruz';
import { SyllableBreakdown } from './components/SyllableBreakdown';
import { 
  Info, 
  RotateCcw, 
  ChevronRight, 
  ChevronDown,
  Activity, 
  Sparkles, 
  CheckCircle2, 
  BarChart3,
  FileText,
  Sun,
  Moon
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { TRANSLATIONS, PRESETS_BY_LANG, BEHR_LANG_MAP, Language } from './utils/translations';

const getBehrName = (behrRaw: string, lang: Language): string => {
  const clean = behrRaw.toLowerCase().trim();
  const langMap = BEHR_LANG_MAP[lang] || BEHR_LANG_MAP.az;
  return langMap[clean] || (clean.charAt(0).toUpperCase() + clean.slice(1));
};

export default function App() {
  const [lang, setLang] = useState<Language>(() => {
    const stored = localStorage.getItem('bahrmetr_lang');
    if (stored === 'tr' || stored === 'en' || stored === 'az') {
      return stored as Language;
    }
    return 'az';
  });

  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    const stored = localStorage.getItem('bahrmetr_theme');
    if (stored) return stored === 'dark';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  const t = useMemo(() => TRANSLATIONS[lang], [lang]);
  const currentPresets = useMemo(() => PRESETS_BY_LANG[lang], [lang]);

  const [poemText, setPoemText] = useState(() => {
    return PRESETS_BY_LANG[lang][0]?.text || "";
  });
  
  // Track which lines in the results accordion are expanded
  const [expandedLines, setExpandedLines] = useState<Record<number, boolean>>({ 0: true });
  
  // Track if Information modal is open
  const [isInfoOpen, setIsInfoOpen] = useState(false);
  
  // Ref for auto-resizing textarea
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Sync language with local storage
  useEffect(() => {
    localStorage.setItem('bahrmetr_lang', lang);
  }, [lang]);

  // Sync dark mode class and storage
  useEffect(() => {
    localStorage.setItem('bahrmetr_theme', isDarkMode ? 'dark' : 'light');
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  // Auto-resize textarea with a smart maximum height and custom scrollbar
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      const scrollHeight = textareaRef.current.scrollHeight;
      const maxHeight = window.innerWidth < 768 ? 200 : 280;
      if (scrollHeight > maxHeight) {
        textareaRef.current.style.height = `${maxHeight}px`;
        textareaRef.current.style.overflowY = 'auto';
      } else {
        textareaRef.current.style.height = `${scrollHeight}px`;
        textareaRef.current.style.overflowY = 'hidden';
      }
    }
  }, [poemText]);

  // Clear inputs and results
  const handleClear = () => {
    setPoemText('');
    setExpandedLines({ 0: true });
  };

  const handleLoadPreset = (presetText: string) => {
    setPoemText(presetText);
    setExpandedLines({ 0: true });
  };

  const toggleLine = (idx: number) => {
    setExpandedLines(prev => ({
      ...prev,
      [idx]: !prev[idx]
    }));
  };

  // Perform real-time (live responsive) analysis whenever poemText changes
  const analysisResults = useMemo(() => {
    const lines = poemText
      .split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0);

    if (lines.length === 0) return null;

    return lines
      .map(line => analyzePoemLine(line))
      .filter(Boolean) as AnalysisResult[];
  }, [poemText]);

  // Compute bahr statistics dynamically based on line-by-line analyses
  const bahrStats = useMemo(() => {
    if (!analysisResults || analysisResults.length === 0) return null;
    
    const stats: Record<string, { count: number; totalScore: number; exactCount: number; qelibFrequency: Record<string, number> }> = {};
    
    analysisResults.forEach((res) => {
      const isExact = !!res.exactMatch;
      const bahrNameRaw = res.exactMatch?.behr || res.topQelibMatches[0]?.qelib.behr || 'Naməlum';
      const bahrName = getBehrName(bahrNameRaw, lang);
      let score = isExact ? 100 : (res.topQelibMatches[0]?.score || 0);
      
      // Strict weighting system for non-exact matches with lower similarity
      if (!isExact && score < 85) {
        score = Math.round(score * 0.9);
      }

      const qelibFormula = (lang === 'tr' || lang === 'en')
        ? (res.exactMatch?.trqalib || res.topQelibMatches[0]?.qelib.trqelib || '')
        : (res.exactMatch?.qalib || res.topQelibMatches[0]?.qelib.qelib || '');

      if (!stats[bahrName]) {
        stats[bahrName] = { count: 0, totalScore: 0, exactCount: 0, qelibFrequency: {} };
      }
      stats[bahrName].count += 1;
      stats[bahrName].totalScore += score;
      if (isExact) {
        stats[bahrName].exactCount += 1;
      }
      if (qelibFormula) {
        stats[bahrName].qelibFrequency[qelibFormula] = (stats[bahrName].qelibFrequency[qelibFormula] || 0) + 1;
      }
    });

    const totalLines = analysisResults.length;
    
    const statsArray = Object.entries(stats).map(([bahrName, data]) => {
      const percentage = Math.round((data.count / totalLines) * 100);
      const avgScore = Math.round(data.totalScore / data.count);
      
      // Composite Index balances coverage percentage (60% weight) and average matching quality (40% weight).
      // This allows bahr candidates with fewer lines but very high match quality to rank fairly.
      const compositeScore = Math.round((avgScore * 0.4) + (percentage * 0.6));
      
      // Find the top/most frequent meter template (qelib) for this bahr
      let topQelib = '';
      let maxFreq = 0;
      Object.entries(data.qelibFrequency).forEach(([qelib, freq]) => {
        if (freq > maxFreq) {
          maxFreq = freq;
          topQelib = qelib;
        }
      });

      return {
        bahrName,
        percentage,
        count: data.count,
        avgScore,
        exactCount: data.exactCount,
        qelibs: Object.keys(data.qelibFrequency),
        topQelib,
        compositeScore
      };
    });

    // Sort by composite score descending, fallback to line count and average score
    statsArray.sort((a, b) => b.compositeScore - a.compositeScore || b.count - a.count || b.avgScore - a.avgScore);

    const dominant = statsArray[0] || null;
    
    // Find a highly precise candidate that might have fewer lines but higher average score than the dominant one
    const runnerUp = statsArray.slice(1).find(
      stat => stat.avgScore > (dominant?.avgScore || 0) && stat.count > 0
    ) || null;

    return {
      statsList: statsArray,
      dominant,
      runnerUp,
      totalLines
    };
  }, [analysisResults, lang]);

  return (
    <div id="app-root" className={`min-h-screen transition-colors duration-300 selection:bg-teal-100 selection:text-teal-900 pb-16 ${isDarkMode ? 'dark bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-800'}`}>
      
      {/* Decorative atmospheric backgrounds */}
      <div className="absolute top-0 left-0 w-full h-[340px] bg-gradient-to-b from-teal-50/70 dark:from-teal-950/20 to-transparent pointer-events-none" />
      <div className="absolute top-[100px] right-[5%] w-[400px] h-[400px] bg-amber-100/30 dark:bg-amber-950/5 rounded-full filter blur-3xl pointer-events-none" />
      <div className="absolute top-[260px] left-[2%] w-[350px] h-[350px] bg-teal-100/25 dark:bg-teal-950/5 rounded-full filter blur-3xl pointer-events-none" />

      {/* Main Container */}
      <div className="relative max-w-5xl mx-auto px-4 sm:px-6 pt-6 sm:pt-10">
        
        {/* Navigation Bar */}
        <nav className="flex justify-between items-center mb-10 pb-4 border-b border-slate-200/50 dark:border-slate-800/80">
          <div className="flex items-center gap-3">
            <div className="p-1.5 bg-teal-50 dark:bg-teal-950/40 rounded-2xl border border-teal-100/50 dark:border-teal-900/40 w-14 h-14 flex items-center justify-center overflow-hidden shadow-xs">
              <img src="/icon.svg" className="w-11 h-11 object-contain animate-pulse-slow" alt="Bahrmetr Icon" referrerPolicy="no-referrer" />
            </div>
            <span className="font-sans font-black text-2xl tracking-tight text-slate-900 dark:text-white">
              {t.appName}
            </span>
          </div>

          <div className="flex items-center gap-3">
            {/* Language Segmented Control */}
            <div className="flex items-center bg-slate-200/60 dark:bg-slate-900 p-1 rounded-xl border border-slate-300/30 dark:border-slate-800">
              {(['az', 'tr', 'en'] as Language[]).map((l) => (
                <button
                  key={l}
                  onClick={() => {
                    setLang(l);
                    setPoemText(PRESETS_BY_LANG[l][0]?.text || "");
                  }}
                  className={`px-2.5 py-1 text-xs font-bold rounded-lg uppercase tracking-wider transition-all cursor-pointer ${
                    lang === l
                      ? 'bg-white dark:bg-slate-800 text-teal-700 dark:text-teal-400 shadow-xs'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  {l}
                </button>
              ))}
            </div>

            {/* Dark Mode Toggle */}
            <button
              onClick={() => setIsDarkMode(!isDarkMode)}
              className="p-2 rounded-xl bg-slate-200/60 dark:bg-slate-900 border border-slate-300/30 dark:border-slate-800 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 transition-all cursor-pointer"
              title={isDarkMode ? "Light Mode" : "Dark Mode"}
            >
              {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
            </button>

            {/* Info Button */}
            <button
              onClick={() => setIsInfoOpen(true)}
              className="p-2 rounded-xl bg-slate-200/60 dark:bg-slate-900 border border-slate-300/30 dark:border-slate-800 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 transition-all cursor-pointer flex items-center gap-1"
              title={t.infoButton}
            >
              <Info className="w-4 h-4 text-teal-600 dark:text-teal-400" />
              <span className="hidden sm:inline text-xs font-bold px-0.5">{t.infoButton}</span>
            </button>
          </div>
        </nav>

        {/* Header Section */}
        <header className="text-center mb-10">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-teal-50 dark:bg-teal-950/40 text-teal-800 dark:text-teal-300 border border-teal-100/60 dark:border-teal-900/30 text-xs font-semibold mb-4 tracking-wide"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-500 animate-pulse" />
            {t.badge}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.05 }}
            className="flex justify-center mb-6"
          >
            <div className="p-3 bg-teal-50 dark:bg-teal-950/20 rounded-3xl border border-teal-100/50 dark:border-teal-900/30 w-36 h-36 flex items-center justify-center overflow-hidden shadow-md">
              <img src="/icon.svg" className="w-28 h-28 object-contain" alt="Bahrmetr Icon" referrerPolicy="no-referrer" />
            </div>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl md:text-5xl font-serif italic font-medium text-teal-700 dark:text-teal-400 tracking-tight mb-3"
          >
            {t.title2}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-sm md:text-base text-slate-500 dark:text-slate-400 max-w-2xl mx-auto leading-relaxed"
          >
            {t.subtitle}
          </motion.p>
        </header>

        {/* Input Form & Preset Selection Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800/80 shadow-xl p-4 sm:p-6 md:p-8 mb-6 sm:mb-8"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-100 dark:border-slate-800/80">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-amber-50 dark:bg-amber-950/20 rounded-xl border border-amber-100 dark:border-amber-900/30">
                <FileText className="w-5 h-5 text-amber-600 dark:text-amber-400" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100 leading-tight">{t.poemInputHeader}</h2>
                <p className="text-xs text-slate-400 dark:text-slate-500">{t.poemInputSub}</p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-50 dark:bg-teal-950/30 text-teal-800 dark:text-teal-300 text-xs font-bold border border-teal-100/50 dark:border-teal-900/20">
              <Activity className="w-4 h-4 text-teal-600 dark:text-teal-400 animate-pulse" />
              {t.liveAnalysisActive}
            </div>
          </div>

          {/* Quick Presets Selector */}
          <div className="mb-5">
            <span className="block text-[11px] font-black uppercase text-slate-400 dark:text-slate-500 tracking-wider mb-2.5">
              {t.presetsTitle}
            </span>
            <div className="flex flex-wrap gap-2">
              {currentPresets.map((p, pIdx) => (
                <button
                  key={pIdx}
                  onClick={() => handleLoadPreset(p.text)}
                  className="px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-teal-700 dark:hover:text-teal-400 bg-slate-50 hover:bg-teal-50/50 dark:bg-slate-800/50 dark:hover:bg-slate-800/80 border border-slate-200/60 dark:border-slate-700/60 rounded-lg transition-all cursor-pointer"
                >
                  {p.title}
                </button>
              ))}
            </div>
          </div>

          {/* Single Poem Text Area (Auto-resizing dynamic input with max-height and custom scrollbar) */}
          <div className="relative mb-6">
            <label className="absolute left-4 top-2.5 text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-wider">
              {t.textareaPlaceholder}
            </label>
            <textarea
              ref={textareaRef}
              id="poem-text-input"
              value={poemText}
              onChange={(e) => setPoemText(e.target.value)}
              placeholder={t.textareaPlaceholder}
              className="w-full pl-4 pr-4 pt-7 pb-4 text-base font-semibold text-slate-800 dark:text-slate-100 bg-white dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800/80 focus:outline-hidden focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 dark:focus:border-teal-500/80 transition-all font-sans leading-relaxed resize-y overflow-y-auto min-h-[140px] max-h-[200px] md:max-h-[280px]"
            />
            {poemText.split('\n').filter(l => l.trim()).length > 6 && (
              <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1.5 flex items-center gap-1 font-medium pl-1">
                <Info className="w-3 h-3 text-teal-600 dark:text-teal-400" />
                {t.textareaHelper}
              </p>
            )}
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-3 items-center justify-between border-t border-slate-100 dark:border-slate-800/60 pt-5">
            <div className="text-xs text-slate-400 dark:text-slate-500 font-semibold">
              {t.lineCount} <span className="text-slate-700 dark:text-slate-300 font-bold">{poemText.split('\n').filter(l => l.trim()).length}</span>
            </div>
            <div className="flex gap-2 w-full sm:w-auto justify-end">
              {poemText.trim() && (
                <button
                  onClick={handleClear}
                  className="w-full sm:w-auto px-5 py-2.5 text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-rose-600 dark:hover:text-rose-400 border border-slate-200 dark:border-slate-800/80 rounded-xl hover:bg-rose-50/50 dark:hover:bg-rose-950/20 flex items-center justify-center gap-2 transition-all cursor-pointer"
                  title={t.clearTooltip}
                >
                  <RotateCcw className="w-4 h-4" />
                  {t.resetButton}
                </button>
              )}
            </div>
          </div>
        </motion.div>

        {/* Analysis Results Display */}
        <AnimatePresence mode="wait">
          {analysisResults && bahrStats ? (
            <motion.div
              key="results"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-8"
            >
              
              {/* SECTION: STATS & OVERALL POEM ACCURACY DASHBOARD */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                
                {/* 1. Dominant Bahr Summary */}
                <div className="md:col-span-7 bg-gradient-to-br from-teal-50/50 to-emerald-50/30 dark:from-slate-900 dark:to-teal-950/30 rounded-2xl border border-teal-100/80 dark:border-slate-800/80 p-5 sm:p-6 text-slate-800 dark:text-slate-100 shadow-md flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-teal-700 dark:text-teal-300 font-bold text-xs tracking-wider uppercase mb-2">
                      <Sparkles className="w-4 h-4 text-amber-500" />
                      {t.dominantBahrHeader}
                    </div>
                    {bahrStats.dominant ? (
                      <>
                        <h3 className="text-3xl font-black text-slate-900 dark:text-white leading-tight font-sans tracking-tight mb-2">
                          {bahrStats.dominant.bahrName}{t.dominantBahrNameSuffix}
                        </h3>
                        
                        <div className="flex flex-wrap gap-2 mb-3.5">
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-teal-50 dark:bg-slate-950/60 text-teal-800 dark:text-teal-200 text-xs font-bold border border-teal-100 dark:border-slate-850">
                            {t.compositeIndex}: <strong className="text-amber-600 dark:text-amber-300 font-bold">{bahrStats.dominant.compositeScore} xal</strong>
                          </span>
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-teal-50 dark:bg-slate-950/60 text-teal-800 dark:text-teal-200 text-xs font-bold border border-teal-100 dark:border-slate-850">
                            {t.avgAccuracy}: <strong className="text-slate-900 dark:text-white">{bahrStats.dominant.avgScore}%</strong>
                          </span>
                        </div>

                        <p className="text-sm text-slate-600 dark:text-teal-100/90 leading-relaxed mb-4 font-medium">
                          {t.dominantBahrDescription
                            .replace('{percentage}', String(bahrStats.dominant.percentage))
                            .replace('{count}', String(bahrStats.dominant.count))
                            .replace('{totalLines}', String(bahrStats.totalLines))
                          }
                        </p>
                        
                        {/* Qelibs inside dominant bahr */}
                        {bahrStats.dominant.topQelib && (
                          <div className="bg-teal-50/50 dark:bg-slate-950/40 rounded-xl p-3 border border-teal-100 dark:border-slate-800 mt-2">
                            <span className="block text-[10px] font-bold text-teal-600 dark:text-teal-300 uppercase tracking-wider mb-1.5">
                              {t.identifiedClassicalMeterTemplates}
                            </span>
                            <div className="text-xs font-mono font-medium text-amber-700 dark:text-amber-200">
                              • {bahrStats.dominant.topQelib}
                            </div>
                          </div>
                        )}
                      </>
                    ) : (
                      <p className="text-sm text-slate-500 dark:text-slate-300">Təhlil edilə bilən bəhr aşkar edilmədi.</p>
                    )}
                  </div>

                  {/* Runner up with high precision highlight */}
                  {bahrStats.runnerUp && (
                    <div className="bg-amber-50/50 dark:bg-amber-950/20 rounded-xl p-3.5 border border-amber-100 dark:border-amber-900/20 mt-4">
                      <div className="flex items-center gap-1.5 text-amber-750 dark:text-amber-400 font-bold text-[11px] tracking-wider uppercase mb-1">
                        <Info className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                        {t.alternativeHighPrecisionMeter}
                      </div>
                      <p className="text-xs text-slate-600 dark:text-amber-100/90 leading-relaxed font-medium">
                        {t.alternativeHighPrecisionDescription
                          .replace('{bahrName}', bahrStats.runnerUp.bahrName)
                          .replace('{score}', String(bahrStats.runnerUp.avgScore))
                        }
                      </p>
                    </div>
                  )}

                  <div className="mt-6 pt-4 border-t border-slate-200/60 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-teal-200/80">
                    <div>
                      {t.totalLinesCount} <span className="text-slate-800 dark:text-white font-bold">{bahrStats.totalLines}</span>
                    </div>
                    <div>
                      {t.avgSimilarityWeight} <span className="text-slate-800 dark:text-white font-bold">{bahrStats.dominant?.avgScore}%</span>
                    </div>
                  </div>
                </div>

                {/* 2. Visual Distribution Chart of Bahrs */}
                <div className="md:col-span-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800/80 p-5 sm:p-6 shadow-md">
                  <div className="flex items-center gap-2 mb-4 pb-2 border-b border-slate-50 dark:border-slate-800">
                    <BarChart3 className="w-4.5 h-4.5 text-teal-700 dark:text-teal-400" />
                    <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">{t.bahrDistributionTitle}</h3>
                  </div>

                  <div className="space-y-4">
                    {bahrStats.statsList.map((stat, sIdx) => (
                      <div key={sIdx} className="group">
                        <div className="flex items-center justify-between text-xs mb-1">
                          <span className="font-bold text-slate-700 dark:text-slate-300 group-hover:text-teal-700 dark:group-hover:text-teal-400 transition-colors">
                            {stat.bahrName}
                          </span>
                          <span className="font-semibold text-slate-500 dark:text-slate-400 text-[11px]">
                            {stat.count} {t.lineCount.toLowerCase().replace(':', '')} ({stat.percentage}%)
                          </span>
                        </div>
                        
                        {/* Horizontal Bar */}
                        <div className="w-full bg-slate-100 dark:bg-slate-950 h-2.5 rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${stat.percentage}%` }}
                            transition={{ duration: 0.8, ease: "easeOut" }}
                            className={`h-full rounded-full ${
                              sIdx === 0
                                ? 'bg-gradient-to-r from-teal-600 to-emerald-500 dark:from-teal-500 dark:to-emerald-400'
                                : 'bg-gradient-to-r from-slate-400 to-slate-500 dark:from-slate-700 dark:to-slate-800'
                            }`}
                          />
                        </div>

                        {/* Extra minor badge */}
                        <div className="flex justify-end mt-0.5">
                          <span className="text-[10px] text-slate-400 dark:text-slate-500">
                            {t.averageSimilarityPct.replace('{score}', String(stat.avgScore))}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>

              {/* SECTION: DETAILED ACCORDION OF ALL POEM LINES */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 px-1">
                  <FileText className="w-5 h-5 text-teal-700 dark:text-teal-400" />
                  <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">{t.detailedAnalysisTitle}</h3>
                </div>

                <div className="space-y-3">
                  {analysisResults.map((result, idx) => {
                    const isExpanded = !!expandedLines[idx];
                    
                    // Identify this line's specific bahr match
                    const exactBahr = result.exactMatch?.behr;
                    const topMatch = result.topQelibMatches[0];
                    const bahrNameRaw = exactBahr || topMatch?.qelib.behr || 'Naməlum';
                    const azBahrName = getBehrName(bahrNameRaw, lang);
                    const lineScore = exactBahr ? 100 : (topMatch?.score || 0);

                    return (
                      <div
                        key={idx}
                        className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800/80 shadow-sm overflow-hidden hover:border-teal-100 dark:hover:border-teal-900 transition-all"
                      >
                        {/* Accordion Trigger Header */}
                        <button
                          onClick={() => toggleLine(idx)}
                          className="w-full text-left px-4 sm:px-6 py-3.5 sm:py-4 bg-slate-50/70 hover:bg-slate-50/100 dark:bg-slate-900/60 dark:hover:bg-slate-900/90 border-b border-slate-100/60 dark:border-slate-800/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors cursor-pointer"
                        >
                          <div className="space-y-1">
                            <span className="text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 tracking-wider">
                              {t.lineLabel.replace('{idx}', String(idx + 1))}
                            </span>
                            <h4 className="text-base font-bold text-slate-800 dark:text-slate-100 leading-tight italic font-serif">
                              "{result.lineText}"
                            </h4>
                          </div>

                          <div className="flex items-center gap-3 self-end sm:self-auto">
                            {/* Summary Match Badge */}
                            <span className={`px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 ${
                              lineScore >= 85 
                                ? 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-800 dark:text-emerald-300 border border-emerald-100 dark:border-emerald-900/20'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200/50 dark:border-slate-700/50'
                            }`}>
                              {azBahrName} ({lineScore}%)
                            </span>
                            
                            {/* Chevron Toggle Icon */}
                            {isExpanded ? (
                              <ChevronDown className="w-4.5 h-4.5 text-slate-400 dark:text-slate-500" />
                            ) : (
                              <ChevronRight className="w-4.5 h-4.5 text-slate-400 dark:text-slate-500" />
                            )}
                          </div>
                        </button>

                        {/* Accordion Content Body */}
                        <AnimatePresence initial={false}>
                          {isExpanded && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              className="overflow-hidden"
                            >
                              <div className="p-4 sm:p-6 space-y-5 sm:space-y-6">
                                
                                {/* 1. Syllable Breakdown Row */}
                                <div>
                                  <div className="flex items-center justify-between mb-3">
                                    <h5 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                                      {t.syllablesClassification}
                                    </h5>
                                    <span className="text-xs font-bold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-950 px-2.5 py-0.5 rounded-full border border-slate-200/40 dark:border-slate-800">
                                      {t.syllablesCountSuffix.replace('{count}', String(result.syllableCount))}
                                    </span>
                                  </div>
                                  <SyllableBreakdown 
                                    syllables={result.syllables} 
                                    openLabel={t.openSyllableLabel} 
                                    closedLabel={t.closedSyllableLabel} 
                                  />
                                </div>

                                {/* 2. Closest Classical Qelibs Templates List */}
                                <div className="space-y-4 pt-2">
                                    <h5 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-3">
                                      {t.closestClassicalTemplatesTitle}
                                    </h5>

                                    <div className="space-y-3">
                                      {result.topQelibMatches.map((match, mIdx) => {
                                        const isHighest = mIdx === 0;
                                        return (
                                          <div
                                            key={mIdx}
                                            className={`border rounded-xl p-3 sm:p-3.5 transition-all ${
                                              isHighest
                                                ? 'bg-teal-50/40 dark:bg-teal-950/20 border-teal-200/85 dark:border-teal-900/50'
                                                : 'border-slate-100 dark:border-slate-800 hover:border-slate-200 dark:hover:border-slate-700 bg-white dark:bg-slate-900/40'
                                            }`}
                                          >
                                            <div className="flex items-center justify-between gap-2 mb-1.5">
                                              <span className="text-[10px] font-bold text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-950 px-2 py-0.5 rounded-sm border border-slate-200/40 dark:border-slate-800">
                                                {getBehrName(match.qelib.behr, lang)}{t.dominantBahrNameSuffix}
                                              </span>
                                              <span className={`text-xs font-black ${
                                                match.score >= 80 ? 'text-teal-700 dark:text-teal-400' : 'text-slate-500'
                                              }`}>
                                                {t.matchPercentageSuffix.replace('{score}', String(match.score))}
                                              </span>
                                            </div>

                                            <h6 className="text-xs font-bold text-slate-800 dark:text-slate-200 leading-relaxed mb-2 font-serif">
                                              {(lang === 'tr' || lang === 'en') ? (match.qelib.trqelib || match.qelib.qelib) : match.qelib.qelib}
                                            </h6>

                                            {/* Rhythmic visual layout representation comparing Template with User line */}
                                            <div className="mt-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800/60 p-2.5 rounded-lg overflow-x-auto scrollbar-none">
                                              <div className="flex flex-col gap-1.5 min-w-max">
                                                <div className="flex items-center gap-2">
                                                  <span className="text-[9px] font-mono font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider w-14 flex-shrink-0">
                                                    {t.templateLabel}
                                                  </span>
                                                  <div className="flex gap-0.5">
                                                    {Array.from(match.alignedTemplate).map((bit, bIdx) => (
                                                      <span
                                                        key={bIdx}
                                                        className={`w-3.5 h-1.5 rounded-xs flex-shrink-0 ${
                                                          bit === '1' ? 'bg-amber-400' : 'bg-slate-400 dark:bg-slate-600'
                                                        }`}
                                                        title={bit === '1' ? t.openSyllableLabel : t.closedSyllableLabel}
                                                      />
                                                    ))}
                                                  </div>
                                                </div>
                                                
                                                <div className="flex items-center gap-2">
                                                  <span className="text-[9px] font-mono font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider w-14 flex-shrink-0">
                                                    {t.yourLineLabel}
                                                  </span>
                                                  <div className="flex gap-0.5">
                                                    {Array.from(match.alignedUser).map((bit, bIdx) => {
                                                      const matchesTemplate = bit === match.alignedTemplate[bIdx];
                                                      return (
                                                        <span
                                                          key={bIdx}
                                                          className={`w-3.5 h-1.5 rounded-xs flex-shrink-0 transition-colors ${
                                                            matchesTemplate
                                                              ? bit === '1' ? 'bg-amber-500' : 'bg-slate-700 dark:bg-slate-350'
                                                              : 'bg-rose-400 border border-rose-500/20'
                                                          }`}
                                                          title={matchesTemplate ? (bit === '1' ? t.openSyllableLabel : t.closedSyllableLabel) : t.differenceLabel}
                                                        />
                                                      );
                                                    })}
                                                  </div>
                                                </div>
                                              </div>
                                            </div>

                                          </div>
                                        );
                                      })}
                                    </div>
                                  </div>

                                </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })}
                </div>
              </div>

            </motion.div>
          ) : (
            <motion.div
              key="empty-state"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center max-w-lg mx-auto shadow-sm"
            >
              <img src="/icon.svg" className="w-12 h-12 opacity-30 dark:opacity-20 mx-auto mb-4 grayscale" alt="No poem icon" referrerPolicy="no-referrer" />
              <h3 className="text-lg font-bold text-slate-700 dark:text-slate-300 mb-1">{t.noPoemTitle}</h3>
              <p className="text-sm text-slate-400 dark:text-slate-500 leading-relaxed">
                {t.noPoemDesc}
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Footer with credits */}
        <footer className="mt-16 pb-8 border-t border-slate-200/50 dark:border-slate-800/80 pt-6 text-center text-xs text-slate-400 dark:text-slate-500 font-sans">
          <p>
            © {new Date().getFullYear()} Bahrmetr. Developed by{' '}
            <a 
              href="https://az.linkedin.com/in/elshad-guliyev" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-teal-600 dark:text-teal-400 hover:underline font-semibold"
            >
              Elshad Guliyev
            </a>
          </p>
        </footer>

      </div>

      {/* Information Modal */}
      <AnimatePresence>
        {isInfoOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsInfoOpen(false)}
              className="absolute inset-0 bg-slate-950/40 backdrop-blur-xs"
            />
            
            {/* Modal Body */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ type: 'spring', duration: 0.4 }}
              className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-2xl p-6 overflow-hidden"
            >
              <div className="flex items-center gap-3 mb-4 pb-3 border-b border-slate-100 dark:border-slate-800">
                <div className="p-2 bg-teal-50 dark:bg-teal-950/40 rounded-xl border border-teal-100/50 dark:border-teal-900/40">
                  <Info className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white font-serif">
                  {t.infoTitle}
                </h3>
              </div>
              
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-6 font-sans">
                {t.infoText}
              </p>
              
              <div className="flex justify-end">
                <button
                  onClick={() => setIsInfoOpen(false)}
                  className="px-4 py-2 bg-teal-700 hover:bg-teal-850 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-teal-700/10 cursor-pointer"
                >
                  {t.closeButton}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
