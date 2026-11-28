import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Check,
  Mic,
  MicOff,
  RotateCcw,
  Send,
  Square,
  Volume2,
  VolumeX,
  X,
  Sparkles,
  History as HistoryIcon,
} from 'lucide-react';
import { useFoodwise } from '../context/FoodwiseContext';
import { sendAiChat } from '../services/api';
import {
  isSpeechMuted,
  replayLastSpeech,
  setSpeechMuted,
  speakText,
  startSpeechRecognition,
  stopSpeaking,
  subscribeSpeechState,
  type RecognitionController,
  type SpeechPlaybackState,
} from './speechEngine';
import { LanguageSelector } from '../components/PageShell';
import { addDaysIsoDate, todayIsoDate } from '../utils/expiry';
import type { ChatMessage, FoodCategory, LabelType, StorageLocation, UnitType } from '../types';

export const FloatingVoiceAssistant: React.FC = () => {
  const {
    state,
    language,
    t,
    voiceOpen,
    setVoiceOpen,
    activeChatSession,
    appendChatMessage,
    markChatActionConfirmed,
    addInventoryItems,
    addCropListing,
    startNewChatSession,
  } = useFoodwise();

  const navigate = useNavigate();
  const location = useLocation();

  const [inputText, setInputText] = useState('');
  const [interimText, setInterimText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [playbackState, setPlaybackState] = useState<SpeechPlaybackState>('idle');
  const [muted, setMuted] = useState(() => isSpeechMuted());
  const [micError, setMicError] = useState<string | null>(null);

  const recRef = useRef<RecognitionController | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const unsub = subscribeSpeechState(setPlaybackState);
    return unsub;
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [activeChatSession?.messages.length, voiceOpen, isThinking]);

  const handleSendMessage = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || isThinking) return;

    setInputText('');
    setInterimText('');
    setMicError(null);
    stopSpeaking();

    appendChatMessage({ role: 'user', content: trimmed });
    setIsThinking(true);

    try {
      const historyPayload = (activeChatSession?.messages || []).slice(-8).map((m) => ({
        role: m.role,
        content: m.content,
        recipes: m.recipes,
      }));

      const res = await sendAiChat({
        message: trimmed,
        language,
        history: historyPayload,
        context: {
          profile: state.profile,
          inventory: state.inventory,
          cropListings: state.cropListings,
          donations: state.surplusListings,
          communityRequests: state.communityRequests,
          currentRoute: location.pathname,
        },
      });

      appendChatMessage({
        role: 'assistant',
        content: res.reply,
        action: res.action || null,
        recipes: res.recipes,
      });

      if (res.action?.type === 'navigate' && res.action.route) {
        navigate(res.action.route);
      }

      if (!muted) {
        speakText(res.reply, language);
      }
    } catch {
      const errMsg =
        language === 'kn'
          ? 'ಕ್ಷಮಿಸಿ, ಸಂಪರ್ಕದಲ್ಲಿ ತೊಂದರೆಯಾಗಿದೆ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.'
          : language === 'hi'
            ? 'क्षमा करें, अभी संपर्क करने में समस्या हुई। कृपया पुनः प्रयास करें।'
            : 'Sorry, I could not process that right now. Please try again.';
      appendChatMessage({ role: 'assistant', content: errMsg });
    } finally {
      setIsThinking(false);
    }
  };

  const toggleMic = () => {
    if (isListening) {
      recRef.current?.stop();
      setIsListening(false);
      return;
    }
    setMicError(null);
    stopSpeaking(); // Interruption support!
    setIsListening(true);

    const ctrl = startSpeechRecognition({
      language,
      onResult: (transcript, isFinal) => {
        if (isFinal) {
          setIsListening(false);
          setInterimText('');
          handleSendMessage(transcript);
        } else {
          setInterimText(transcript);
        }
      },
      onError: (reason) => {
        setIsListening(false);
        setInterimText('');
        if (reason === 'denied') setMicError(t.voice.micDenied);
        else if (reason === 'unsupported') setMicError(t.voice.micUnsupported);
      },
      onEnd: () => {
        setIsListening(false);
      },
    });
    recRef.current = ctrl;
  };

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    setSpeechMuted(next);
  };

  const handleConfirmAction = (msg: ChatMessage) => {
    if (!msg.action || msg.actionConfirmed) return;
    const draft = msg.action.draft || {};
    if (msg.action.type === 'prepare_inventory_add') {
      addInventoryItems([
        {
          name: String(draft.name || 'Food Item'),
          category: (draft.category as FoodCategory) || 'vegetables',
          quantity: Number(draft.quantity || 1),
          unit: (draft.unit as UnitType) || 'kg',
          purchaseDate: todayIsoDate(),
          expiryDate: addDaysIsoDate(5),
          labelType: (draft.labelType as LabelType) || 'Best Before',
          storageLocation: (draft.storageLocation as StorageLocation) || 'Fridge',
          notes: 'Added via Voice Assistant',
        },
      ]);
      markChatActionConfirmed(msg.id);
      appendChatMessage({ role: 'assistant', content: t.voice.savedDone });
      if (!muted) speakText(t.voice.savedDone, language);
    } else if (msg.action.type === 'prepare_crop_listing') {
      addCropListing({
        cropName: String(draft.cropName || 'Tomato'),
        quantity: Number(draft.quantity || 10),
        unit: (draft.unit as UnitType) || 'kg',
        expectedPrice: Number(draft.expectedPrice || 25),
        village: String(draft.village || state.profile?.village || 'Local Village'),
        district: String(draft.district || state.profile?.district || 'Local District'),
        availableDate: String(draft.availableDate || todayIsoDate()),
        farmerName: state.profile?.name || 'Farmer',
      });
      markChatActionConfirmed(msg.id);
      appendChatMessage({ role: 'assistant', content: t.voice.savedDone });
      if (!muted) speakText(t.voice.savedDone, language);
    }
  };

  const messages = activeChatSession?.messages || [];

  return (
    <>
      {/* Persistent Floating Voice Button */}
      <div className="fixed bottom-5 right-5 z-40 flex items-center gap-2">
        {playbackState === 'speaking' && !voiceOpen && (
          <button
            type="button"
            onClick={stopSpeaking}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#FCE7F3] px-3 py-2 text-xs font-bold text-[#9D174D] shadow-lg border border-[#F9A8D4] cursor-pointer"
          >
            <Square className="h-3.5 w-3.5 fill-current" />
            <span>{t.common.stop}</span>
          </button>
        )}
        <button
          type="button"
          onClick={() => setVoiceOpen(!voiceOpen)}
          className="group relative flex h-14 items-center gap-2.5 rounded-full bg-gradient-to-r from-[#22C55E] to-[#16A34A] px-5 text-white shadow-xl hover:shadow-2xl hover:scale-[1.02] transition cursor-pointer"
          aria-label={t.voice.assistantTitle}
        >
          {(isListening || playbackState === 'speaking') && (
            <span className="absolute -inset-1 rounded-full border-2 border-[#86EFAC] animate-ping opacity-60" />
          )}
          <Mic className="h-5 w-5" />
          <span className="font-bold text-sm hidden sm:inline">{t.voice.assistantTitle}</span>
        </button>
      </div>

      {/* Voice Companion Panel */}
      {voiceOpen && (
        <div className="fixed bottom-24 right-4 left-4 sm:left-auto sm:right-5 z-50 flex max-h-[80vh] sm:w-[420px] flex-col rounded-3xl bg-[#FFFBF2] border border-[#E2E8F0] shadow-2xl overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between bg-gradient-to-r from-[#DCFCE7] via-[#FEF3C7] to-[#DBEAFE] px-4 py-3 border-b border-[#E2E8F0]">
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white shadow-xs">
                <Sparkles className="h-4 w-4 text-[#16A34A]" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-[#1E293B]">{t.voice.assistantTitle}</h3>
                <p className="text-[11px] font-medium text-[#475569]">
                  {isListening
                    ? t.voice.listening
                    : isThinking
                      ? t.voice.thinking
                      : playbackState === 'speaking'
                        ? t.voice.speaking
                        : t.voice.ready}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  setVoiceOpen(false);
                  navigate('/history');
                }}
                className="rounded-full p-1.5 text-[#475569] hover:bg-white/70 cursor-pointer"
                title={t.nav.history}
              >
                <HistoryIcon className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setVoiceOpen(false)}
                className="rounded-full p-1.5 text-[#475569] hover:bg-white/70 cursor-pointer"
                aria-label={t.common.close}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Language & Voice Controls Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 bg-white px-3 py-2 border-b border-[#F1E8D8]">
            <LanguageSelector compact />
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={stopSpeaking}
                disabled={playbackState === 'idle'}
                className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold bg-[#FCE7F3] text-[#9D174D] disabled:opacity-40 cursor-pointer"
                title={t.common.stop}
              >
                <Square className="h-3 w-3 fill-current" />
                <span>{t.common.stop}</span>
              </button>
              <button
                type="button"
                onClick={replayLastSpeech}
                className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold bg-[#DBEAFE] text-[#1E40AF] cursor-pointer"
                title={t.common.replay}
              >
                <RotateCcw className="h-3 w-3" />
                <span>{t.common.replay}</span>
              </button>
              <button
                type="button"
                onClick={toggleMute}
                className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold bg-[#F1F5F9] text-[#334155] cursor-pointer"
                title={muted ? t.common.unmute : t.common.mute}
              >
                {muted ? <VolumeX className="h-3.5 w-3.5 text-[#EF4444]" /> : <Volume2 className="h-3.5 w-3.5 text-[#16A34A]" />}
              </button>
            </div>
          </div>

          {/* Live Voice Animation Banner */}
          {(isListening || isThinking || playbackState === 'speaking') && (
            <div className="flex items-center justify-center gap-2 bg-[#FEF3C7]/70 px-4 py-2 text-xs font-bold text-[#92400E]">
              {isListening && (
                <>
                  <span className="h-2.5 w-2.5 rounded-full bg-[#EF4444] animate-ping" />
                  <span>{interimText || t.voice.listening}</span>
                </>
              )}
              {isThinking && (
                <>
                  <span className="h-2 w-2 rounded-full bg-[#2563EB] animate-bounce" />
                  <span className="h-2 w-2 rounded-full bg-[#2563EB] animate-bounce [animation-delay:0.15s]" />
                  <span>{t.voice.thinking}</span>
                </>
              )}
              {playbackState === 'speaking' && !isListening && !isThinking && (
                <div className="flex items-center gap-2">
                  <div className="flex items-end gap-0.5 h-4">
                    <span className="w-1 h-full bg-[#16A34A] rounded-full animate-wave-1" />
                    <span className="w-1 h-full bg-[#16A34A] rounded-full animate-wave-2" />
                    <span className="w-1 h-full bg-[#16A34A] rounded-full animate-wave-3" />
                  </div>
                  <span>{t.voice.speaking}</span>
                </div>
              )}
            </div>
          )}

          {/* Conversation Messages */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-3 space-y-3 min-h-[220px] max-h-[340px]">
            {messages.length === 0 && (
              <div className="space-y-3 py-2">
                <p className="text-xs text-[#475569] text-center">{t.voice.ready}</p>
                <div className="flex flex-wrap gap-1.5 justify-center">
                  {t.voice.quickPrompts.map((qp) => (
                    <button
                      key={qp}
                      type="button"
                      onClick={() => handleSendMessage(qp)}
                      className="rounded-full bg-white border border-[#E2E8F0] px-3 py-1.5 text-xs font-semibold text-[#334155] hover:bg-[#DCFCE7] transition cursor-pointer"
                    >
                      {qp}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((m) => (
              <div key={m.id} className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}>
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm shadow-xs ${
                    m.role === 'user'
                      ? 'bg-[#DBEAFE] text-[#1E3A8A] rounded-br-xs'
                      : 'bg-white text-[#1E293B] border border-[#F1E8D8] rounded-bl-xs'
                  }`}
                >
                  <p className="whitespace-pre-wrap leading-relaxed">{m.content}</p>

                  {/* Replay individual assistant bubble */}
                  {m.role === 'assistant' && (
                    <div className="mt-1.5 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => speakText(m.content, language)}
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-[#16A34A] hover:underline cursor-pointer"
                      >
                        <Volume2 className="h-3 w-3" />
                        <span>{t.common.listen}</span>
                      </button>
                    </div>
                  )}

                  {/* Interactive Confirmation Card for Inventory Add or Farmer Crop Listing */}
                  {m.action && (m.action.type === 'prepare_inventory_add' || m.action.type === 'prepare_crop_listing') && (
                    <div className="mt-2.5 rounded-xl bg-[#FEF3C7] p-2.5 border border-[#FDE68A] text-xs">
                      <div className="font-bold text-[#92400E] mb-1">
                        {m.action.type === 'prepare_inventory_add'
                          ? `${String(m.action.draft?.name || '')} — ${String(m.action.draft?.quantity || 1)} ${String(m.action.draft?.unit || 'kg')}`
                          : `${String(m.action.draft?.cropName || '')} — ${String(m.action.draft?.quantity || 1)} ${String(m.action.draft?.unit || 'kg')}`}
                      </div>
                      {m.actionConfirmed ? (
                        <span className="inline-flex items-center gap-1 text-[#166534] font-bold">
                          <Check className="h-3.5 w-3.5" /> {t.voice.savedDone}
                        </span>
                      ) : (
                        <div className="flex gap-2 mt-1.5">
                          <button
                            type="button"
                            onClick={() => handleConfirmAction(m)}
                            className="rounded-lg bg-[#16A34A] px-2.5 py-1 font-bold text-white hover:bg-[#15803D] cursor-pointer"
                          >
                            {m.action.type === 'prepare_inventory_add'
                              ? t.voice.confirmSaveItem
                              : t.voice.confirmPublishCrop}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              markChatActionConfirmed(m.id);
                              appendChatMessage({ role: 'assistant', content: t.voice.cancelled });
                            }}
                            className="rounded-lg bg-white px-2.5 py-1 font-semibold text-[#475569] border border-[#E2E8F0] cursor-pointer"
                          >
                            {t.common.cancel}
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {micError && (
            <div className="bg-[#FCE7F3] px-3 py-1.5 text-xs font-medium text-[#9D174D]">{micError}</div>
          )}

          {/* Input & Mic Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage(inputText);
            }}
            className="flex items-center gap-2 bg-white p-2.5 border-t border-[#F1E8D8]"
          >
            <button
              type="button"
              onClick={toggleMic}
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition cursor-pointer ${
                isListening
                  ? 'bg-[#EF4444] text-white animate-pulse'
                  : 'bg-[#DCFCE7] text-[#166534] hover:bg-[#BBF7D0]'
              }`}
              aria-label={isListening ? t.common.stop : t.onboarding.speakAnswer}
            >
              {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
            </button>
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={t.voice.inputPlaceholder}
              className="flex-1 rounded-full bg-[#FFFBF2] px-3.5 py-2 text-sm border border-[#E2E8F0] focus:outline-none focus:border-[#22C55E]"
            />
            <button
              type="submit"
              disabled={!inputText.trim() || isThinking}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#16A34A] text-white disabled:opacity-40 hover:bg-[#15803D] cursor-pointer"
              aria-label={t.common.send}
            >
              <Send className="h-4 w-4" />
            </button>
            {messages.length > 0 && (
              <button
                type="button"
                onClick={startNewChatSession}
                className="text-[11px] font-bold text-[#64748B] hover:text-[#1E293B] px-1 cursor-pointer"
                title={t.history.newChat}
              >
                +
              </button>
            )}
          </form>
        </div>
      )}
    </>
  );
};
