import React from 'react';
import { MessageSquare, Plus, Trash2 } from 'lucide-react';
import { PageShell } from '../components/PageShell';
import { useFoodwise } from '../context/FoodwiseContext';

export const HistoryPage: React.FC = () => {
  const { state, t, startNewChatSession, selectChatSession, deleteChatSession, setVoiceOpen } = useFoodwise();

  return (
    <PageShell title={t.history.title} subtitle={t.history.subtitle}>
      <div className="mb-5">
        <button
          type="button"
          onClick={() => {
            startNewChatSession();
            setVoiceOpen(true);
          }}
          className="inline-flex items-center gap-2 rounded-full bg-[#16A34A] px-5 py-2.5 text-sm font-extrabold text-white shadow-sm hover:bg-[#15803D] cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>{t.history.newChat}</span>
        </button>
      </div>

      {state.chatSessions.length === 0 ? (
        <div className="fw-card p-8 text-center text-sm text-[#64748B]">{t.history.noHistory}</div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {state.chatSessions.map((session) => (
            <div key={session.id} className="fw-card p-5 flex flex-col justify-between gap-3">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-extrabold text-[#1E293B] flex items-center gap-2">
                    <MessageSquare className="h-4 w-4 text-[#16A34A]" />
                    <span>{session.title}</span>
                  </h3>
                  <span className="rounded-full bg-[#FEF3C7] px-2.5 py-0.5 text-[11px] font-bold text-[#92400E]">
                    {session.messages.length} {t.history.messagesCount}
                  </span>
                </div>
                <p className="text-[11px] text-[#64748B] mt-1">{session.updatedAt.slice(0, 16).replace('T', ' ')}</p>
                {session.messages.length > 0 && (
                  <p className="mt-2 text-xs text-[#475569] line-clamp-2">
                    {session.messages[session.messages.length - 1].content}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#F1E8D8]">
                <button
                  type="button"
                  onClick={() => {
                    selectChatSession(session.id);
                    setVoiceOpen(true);
                  }}
                  className="rounded-full bg-[#DCFCE7] px-4 py-1.5 text-xs font-extrabold text-[#166534] cursor-pointer"
                >
                  {t.history.continueChat}
                </button>
                <button
                  type="button"
                  onClick={() => deleteChatSession(session.id)}
                  className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-[#DC2626] border border-[#E2E8F0] cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>{t.common.delete}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </PageShell>
  );
};
