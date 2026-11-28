import React, { useEffect, useState } from 'react';
import { BookOpen, Pause, Play, RotateCcw, Square, Volume2 } from 'lucide-react';
import { PageShell } from '../components/PageShell';
import { useFoodwise } from '../context/FoodwiseContext';
import {
  pauseSpeaking,
  resumeSpeaking,
  speakText,
  stopSpeaking,
  subscribeSpeechState,
  type SpeechPlaybackState,
} from '../voice/speechEngine';

export const AwarenessPage: React.FC = () => {
  const { language, t } = useFoodwise();
  const [activeCardId, setActiveCardId] = useState<string | null>(null);
  const [speechState, setSpeechState] = useState<SpeechPlaybackState>('idle');

  useEffect(() => {
    const unsub = subscribeSpeechState((st) => {
      setSpeechState(st);
      if (st === 'idle') setActiveCardId(null);
    });
    return unsub;
  }, []);

  const listenCard = (id: string, title: string, advice: string) => {
    setActiveCardId(id);
    speakText(`${title}. ${advice}`, language);
  };

  const cardTints = [
    'bg-[#FEF3C7]/45 border-[#FDE68A]',
    'bg-[#DCFCE7]/45 border-[#86EFAC]',
    'bg-[#DBEAFE]/45 border-[#93C5FD]',
    'bg-[#FCE7F3]/45 border-[#F9A8D4]',
  ];

  return (
    <PageShell title={t.awareness.title} subtitle={t.awareness.subtitle}>
      <div className="grid gap-4 md:grid-cols-2">
        {t.awareness.sections.map((sec, idx) => {
          const isActive = activeCardId === sec.id;
          return (
            <div key={sec.id} className={`fw-card p-5 flex flex-col justify-between gap-4 border ${cardTints[idx % cardTints.length]}`}>
              <div className="space-y-2">
                <h2 className="text-base sm:text-lg font-extrabold text-[#1E293B] flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-[#16A34A] shrink-0" />
                  <span>{sec.title}</span>
                </h2>
                <p className="text-sm text-[#334155] leading-relaxed">{sec.advice}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200/60">
                <button
                  type="button"
                  onClick={() => listenCard(sec.id, sec.title, sec.advice)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-1.5 text-xs font-extrabold text-[#166534] border border-[#86EFAC] shadow-xs hover:bg-[#DCFCE7] cursor-pointer"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  <span>{t.common.listen}</span>
                </button>

                {isActive && speechState === 'speaking' && (
                  <button
                    type="button"
                    onClick={pauseSpeaking}
                    className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-[#334155] border border-[#E2E8F0] cursor-pointer"
                  >
                    <Pause className="h-3.5 w-3.5" />
                    <span>{t.common.pause}</span>
                  </button>
                )}

                {isActive && speechState === 'paused' && (
                  <button
                    type="button"
                    onClick={resumeSpeaking}
                    className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-[#1E40AF] border border-[#93C5FD] cursor-pointer"
                  >
                    <Play className="h-3.5 w-3.5" />
                    <span>{t.common.resume}</span>
                  </button>
                )}

                {isActive && (
                  <>
                    <button
                      type="button"
                      onClick={() => listenCard(sec.id, sec.title, sec.advice)}
                      className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-[#1E40AF] border border-[#E2E8F0] cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>{t.common.replay}</span>
                    </button>
                    <button
                      type="button"
                      onClick={stopSpeaking}
                      className="inline-flex items-center gap-1 rounded-full bg-[#FCE7F3] px-3 py-1.5 text-xs font-bold text-[#9D174D] cursor-pointer"
                    >
                      <Square className="h-3.5 w-3.5" />
                      <span>{t.common.stop}</span>
                    </button>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </PageShell>
  );
};
