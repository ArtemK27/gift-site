import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCheck, Eye, Pause, Play, FileText, MapPin, Maximize2 } from 'lucide-react';
import { ChatMessage } from '../../../types';
import { CHARACTERS, CharacterId, ThreadId } from './storyData';
import { playTapSound, vibrate } from '../../../utils/haptics';
import { CharacterAvatar } from './CharacterAvatar';
import { ApartmentFloorplanSvg } from './ApartmentFloorplanSvg';

interface MessageBubbleProps {
  msg: ChatMessage;
  idx: number;
  threadId: ThreadId;
  isRevealed: boolean;
  reducedMotion: boolean;
  onReveal: (id: string) => void;
  onOpenLocationMap?: (msg: ChatMessage) => void;
}

const DEFAULT_WAVEFORM = [30, 62, 45, 88, 70, 95, 50, 82, 60, 92, 44, 78, 66, 85, 42, 32];

/** Subtle classic Telegram bottom-left / bottom-right SVG bubble tail */
const BubbleTail: React.FC<{ isMe: boolean }> = ({ isMe }) => (
  <svg
    aria-hidden="true"
    width="10"
    height="16"
    viewBox="0 0 10 16"
    className={`pointer-events-none absolute bottom-0 ${
      isMe ? '-right-[6px] text-[#2b5278]' : '-left-[6px] text-[#1d2633] -scale-x-100'
    }`}
  >
    <path d="M0 0 C0 8 3 13 10 16 L0 16 Z" fill="currentColor" />
  </svg>
);

const VoiceNoteContent: React.FC<{
  msg: ChatMessage;
  senderHeader?: React.ReactNode;
}> = ({ msg, senderHeader }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [showTranscript, setShowTranscript] = useState(true);
  const rafRef = useRef<number | null>(null);
  const bars = msg.voiceBars || DEFAULT_WAVEFORM;

  useEffect(() => {
    if (!isPlaying) {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      return;
    }

    const durationMs = 3400;
    const startTime = performance.now() - progress * durationMs;

    const tick = (now: number) => {
      const next = (now - startTime) / durationMs;
      if (next >= 1) {
        setProgress(0);
        setIsPlaying(false);
        return;
      }
      setProgress(next);
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [isPlaying]);

  const togglePlay = () => {
    vibrate(15);
    playTapSound(isPlaying ? 380 : 620, 0.05);
    setIsPlaying((prev) => !prev);
  };

  return (
    <div className="relative w-[252px] max-w-full rounded-[16px] rounded-bl-[4px] bg-[#1d2633] px-3 pt-2 pb-2 shadow-[0_1px_2px_rgba(0,0,0,0.35)]">
      <BubbleTail isMe={false} />
      {senderHeader}

      <div className="flex items-center gap-2.5 mt-0.5">
        <button
          type="button"
          onClick={togglePlay}
          aria-label={isPlaying ? 'Пауза голосового' : 'Воспроизвести голосовое'}
          className="w-9 h-9 rounded-full bg-gradient-to-tr from-[#3898ec] to-[#52b3ff] hover:brightness-110 active:scale-90 text-white flex items-center justify-center shrink-0 shadow-md transition-all"
        >
          {isPlaying ? (
            <Pause size={15} className="fill-current" />
          ) : (
            <Play size={15} className="fill-current ml-0.5" />
          )}
        </button>

        <div className="flex-1 min-w-0">
          <div className="flex items-end gap-[2.5px] h-6" aria-hidden="true">
            {bars.map((heightPct, i) => {
              const barPos = (i + 1) / bars.length;
              const isFilled = isPlaying ? barPos <= progress : false;
              return (
                <span
                  key={i}
                  style={{ height: `${Math.max(18, Math.min(100, heightPct))}%` }}
                  className={`flex-1 rounded-full transition-colors duration-100 ${
                    isFilled ? 'bg-[#52b3ff]' : 'bg-[#6c819b]/55'
                  }`}
                />
              );
            })}
          </div>
          <div className="flex items-center justify-between mt-1">
            <span className="text-[11px] font-mono text-[#7c94b0]">
              {msg.voiceDuration || '0:08'} · Голосовое
            </span>
            {msg.voiceTranscript && (
              <button
                type="button"
                onClick={() => {
                  vibrate(10);
                  playTapSound(480, 0.03);
                  setShowTranscript((prev) => !prev);
                }}
                className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-white/[0.08] hover:bg-white/15 text-[10px] font-semibold text-zinc-200 transition-colors"
              >
                <FileText size={10} />
                <span>{showTranscript ? 'Скрыть' : 'А→'}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {msg.voiceTranscript && showTranscript && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.18 }}
            className="overflow-hidden"
          >
            <div className="mt-2 pt-1.5 border-t border-white/[0.08] text-[12.5px] text-[#dbe5f1] leading-snug italic">
              «{msg.voiceTranscript}»
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex justify-end mt-1">
        <span className="text-[11px] leading-none text-[#7c8fa6] select-none">{msg.time}</span>
      </div>
    </div>
  );
};

export const MessageBubble: React.FC<MessageBubbleProps> = ({
  msg,
  idx,
  threadId,
  isRevealed,
  reducedMotion,
  onReveal,
  onOpenLocationMap,
}) => {
  const character =
    msg.senderId && msg.senderId in CHARACTERS
      ? CHARACTERS[msg.senderId as CharacterId]
      : undefined;

  const showSenderInside = threadId === 'committee' && !msg.isMe;
  const senderHeader = showSenderInside ? (
    <div
      className={`text-[13px] font-semibold leading-tight mb-0.5 truncate ${
        character?.nameColor || 'text-[#fbbf24]'
      }`}
    >
      {msg.sender}
    </div>
  ) : null;

  return (
    <motion.div
      initial={reducedMotion ? false : { opacity: 0, y: 8, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        type: 'spring',
        stiffness: 440,
        damping: 32,
        delay: Math.min(idx * 0.018, 0.09),
      }}
      className={`flex items-end gap-2 min-w-0 ${msg.isMe ? 'justify-end pr-1.5' : 'pl-0.5'}`}
    >
      {!msg.isMe && (
        <CharacterAvatar
          src={msg.avatar || character?.avatar}
          initials={character?.fallbackInitials || msg.sender.slice(0, 2).toUpperCase()}
          gradient={character?.accentGradient}
          alt={msg.sender}
          className="w-8 h-8 self-end mb-0.5 border border-white/10 shadow-sm"
          textClassName="text-[11px]"
        />
      )}

      <div
        className={`flex flex-col min-w-0 max-w-[min(83%,318px)] ${
          msg.isMe ? 'items-end' : 'items-start'
        }`}
      >
        {msg.isLocationMap ? (
          <div className="relative w-[262px] max-w-full p-1.5 rounded-[16px] rounded-bl-[4px] bg-[#1d2633] shadow-[0_2px_10px_rgba(0,0,0,0.45)]">
            <BubbleTail isMe={false} />
            {showSenderInside && <div className="px-1.5 pt-0.5 pb-1">{senderHeader}</div>}
            <button
              type="button"
              data-testid="location-map-bubble-btn"
              aria-label="Открыть интерактивную карту квартиры"
              onClick={() => {
                vibrate(20);
                playTapSound(580, 0.04);
                onOpenLocationMap?.(msg);
              }}
              className="group relative block w-full rounded-[12px] overflow-hidden bg-[#141517] text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#0a84ff] cursor-pointer"
            >
              <div className="relative w-full aspect-[5/4] overflow-hidden">
                <ApartmentFloorplanSvg
                  compact={true}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
                <div className="absolute top-2 right-2 w-6 h-6 rounded-full bg-[#1c1c1e]/85 backdrop-blur-md flex items-center justify-center text-white/85 group-hover:scale-105 transition-transform">
                  <Maximize2 size={11} />
                </div>
              </div>

              <div className="px-2.5 py-2 bg-[#161c26] flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-7 h-7 rounded-full bg-[#ff9f0a]/15 flex items-center justify-center shrink-0 text-[#ff9f0a]">
                    <MapPin size={14} />
                  </span>
                  <div className="min-w-0">
                    <div className="text-[12.5px] font-semibold text-white truncate">
                      {msg.locationTitle || 'Шкаф • Забирай'}
                    </div>
                    <div className="text-[11px] text-white/55 truncate">
                      {msg.locationSubtitle || 'Открыть карту квартиры'}
                    </div>
                  </div>
                </div>
              </div>
            </button>

            {msg.text ? (
              <div className="relative px-1.5 pt-1.5 pb-0.5 text-[13.5px] leading-[1.35] text-[#f1f5f9] break-words">
                <span>{msg.text}</span>
                <span className="inline-block w-[46px]" aria-hidden="true" />
                <span className="absolute right-1.5 bottom-0.5 text-[11px] leading-none text-[#7c8fa6] select-none">
                  {msg.time}
                </span>
              </div>
            ) : (
              <div className="flex justify-end px-1 pt-1">
                <span className="text-[11px] leading-none text-[#7c8fa6] select-none">
                  {msg.time}
                </span>
              </div>
            )}
          </div>
        ) : msg.isVoiceNote ? (
          <VoiceNoteContent msg={msg} senderHeader={senderHeader} />
        ) : msg.isSpoilerPhoto ? (
          <div className="relative max-w-full p-1.5 rounded-[16px] rounded-bl-[4px] bg-[#1d2633] shadow-[0_1px_2px_rgba(0,0,0,0.35)]">
            <BubbleTail isMe={false} />
            {showSenderInside && <div className="px-1.5 pt-0.5 pb-1">{senderHeader}</div>}
            <button
              type="button"
              aria-label={isRevealed ? 'Фото раскрыто' : 'Раскрыть фото в чате'}
              disabled={isRevealed}
              onClick={() => {
                vibrate(20);
                playTapSound(560, 0.04);
                onReveal(msg.id);
              }}
              className="relative block w-52 max-w-full aspect-[4/5] rounded-[12px] overflow-hidden focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-400"
            >
              <img
                src={msg.photoUrl}
                alt="Новогоднее фото"
                loading="lazy"
                decoding="async"
                className={`w-full h-full object-cover transition-all duration-500 ${
                  isRevealed ? 'scale-100' : 'blur-xl brightness-50 scale-105'
                }`}
              />
              {!isRevealed && (
                <span className="absolute inset-0 grid place-content-center justify-items-center gap-2 bg-black/35 backdrop-blur-[2px] text-sm font-semibold">
                  <Eye size={24} className="text-amber-300 animate-pulse" />
                  <span>Спойлер · открыть фото</span>
                </span>
              )}
            </button>
            {msg.text ? (
              <div className="relative px-1.5 pt-1.5 pb-0.5 text-[13.5px] leading-[1.35] text-[#f1f5f9] break-words">
                <span>{msg.text}</span>
                <span className="inline-block w-[46px]" aria-hidden="true" />
                <span className="absolute right-1.5 bottom-0.5 text-[11px] leading-none text-[#7c8fa6] select-none">
                  {msg.time}
                </span>
              </div>
            ) : (
              <div className="flex justify-end px-1 pt-1">
                <span className="text-[11px] leading-none text-[#7c8fa6] select-none">
                  {msg.time}
                </span>
              </div>
            )}
          </div>
        ) : msg.photoUrl && !msg.isSpoilerPhoto ? (
          <div className="relative max-w-full p-1.5 rounded-[16px] rounded-bl-[4px] bg-[#1d2633] shadow-[0_1px_2px_rgba(0,0,0,0.35)]">
            <BubbleTail isMe={false} />
            {showSenderInside && <div className="px-1.5 pt-0.5 pb-1">{senderHeader}</div>}
            <div className="relative block w-56 max-w-full aspect-[3/4] rounded-[12px] overflow-hidden bg-zinc-900">
              <img
                src={msg.photoUrl}
                alt={msg.text || 'Фото в чате'}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover"
              />
            </div>
            {msg.text ? (
              <div className="relative px-1.5 pt-1.5 pb-0.5 text-[14px] leading-[1.35] text-[#f1f5f9] break-words">
                <span>{msg.text}</span>
                <span className="inline-block w-[46px]" aria-hidden="true" />
                <span className="absolute right-1.5 bottom-0.5 text-[11px] leading-none text-[#7c8fa6] select-none">
                  {msg.time}
                </span>
              </div>
            ) : (
              <div className="flex justify-end px-1 pt-1">
                <span className="text-[11px] leading-none text-[#7c8fa6] select-none">
                  {msg.time}
                </span>
              </div>
            )}
          </div>
        ) : msg.isSticker ? (
          <motion.div
            initial={reducedMotion ? false : { scale: 0.85 }}
            animate={{ scale: 1 }}
            className="w-28 max-w-full flex flex-col items-end"
          >
            <img
              src={msg.stickerUrl}
              alt={msg.text}
              loading="lazy"
              decoding="async"
              className="w-28 h-28 object-contain drop-shadow-[0_6px_16px_rgba(0,0,0,0.5)]"
            />
            {msg.text && (
              <span className="text-xs text-zinc-400 break-words self-start">{msg.text}</span>
            )}
            <span className="mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/45 text-[11px] leading-none text-white/80 select-none">
              {msg.time}
              {msg.isMe && <CheckCheck size={12} className="text-[#8ab4e8]" />}
            </span>
          </motion.div>
        ) : (
          <div
            className={`relative max-w-full px-3 pt-1.5 pb-2 shadow-[0_1px_2px_rgba(0,0,0,0.35)] ${
              msg.isMe
                ? 'bg-[#2b5278] text-white rounded-[16px] rounded-br-[4px]'
                : 'bg-[#1d2633] text-[#f1f5f9] rounded-[16px] rounded-bl-[4px]'
            }`}
          >
            <BubbleTail isMe={Boolean(msg.isMe)} />
            {senderHeader}
            <div className="text-[14px] leading-[1.35] break-words">
              <span>{msg.text}</span>
              <span
                className={`inline-block ${msg.isMe ? 'w-[58px]' : 'w-[44px]'}`}
                aria-hidden="true"
              />
            </div>
            <span
              className={`absolute right-2.5 bottom-1.5 inline-flex items-center gap-1 text-[11px] leading-none select-none ${
                msg.isMe ? 'text-[#8ab4e8]' : 'text-[#7c8fa6]'
              }`}
            >
              <span>{msg.time}</span>
              {msg.isMe && <CheckCheck size={13} className="text-[#8ab4e8]" />}
            </span>
          </div>
        )}
      </div>
    </motion.div>
  );
};
