import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Delete, Lock, Unlock } from 'lucide-react';
import { vibrate, playTapSound, playUnlockSound } from '../../../utils/haptics';

interface SafePinPadProps {
  cipherCode: string;
  onUnlockSuccess: () => void;
}

interface KeypadDigit {
  value: string;
  letters?: string;
}

const DIGIT_ROWS: readonly (readonly KeypadDigit[])[] = [
  [
    { value: '1', letters: '' },
    { value: '2', letters: 'ABC' },
    { value: '3', letters: 'DEF' },
  ],
  [
    { value: '4', letters: 'GHI' },
    { value: '5', letters: 'JKL' },
    { value: '6', letters: 'MNO' },
  ],
  [
    { value: '7', letters: 'PQRS' },
    { value: '8', letters: 'TUV' },
    { value: '9', letters: 'WXYZ' },
  ],
];

export const SafePinPad: React.FC<SafePinPadProps> = ({ cipherCode, onUnlockSuccess }) => {
  const [pin, setPin] = useState('');
  const [status, setStatus] = useState<'idle' | 'error' | 'unlocking'>('idle');
  const statusRef = useRef<'idle' | 'error' | 'unlocking'>('idle');
  const pinRef = useRef('');
  const timersRef = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());

  const updateStatus = useCallback((next: 'idle' | 'error' | 'unlocking') => {
    statusRef.current = next;
    setStatus(next);
  }, []);

  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = setTimeout(() => {
      timersRef.current.delete(id);
      fn();
    }, ms);
    timersRef.current.add(id);
  }, []);

  useEffect(() => {
    const clearAll = () => {
      timersRef.current.forEach(clearTimeout);
      timersRef.current.clear();
    };
    const onReset = () => {
      clearAll();
      pinRef.current = '';
      setPin('');
      updateStatus('idle');
    };
    window.addEventListener('ios18_quest_reset', onReset);
    return () => {
      window.removeEventListener('ios18_quest_reset', onReset);
      clearAll();
    };
  }, [updateStatus]);

  const handleKeyPress = useCallback(
    (num: string) => {
      if (statusRef.current !== 'idle') return;
      if (pinRef.current.length >= 4) return;

      const nextPin = pinRef.current + num;
      pinRef.current = nextPin;
      setPin(nextPin);

      vibrate(18);
      playTapSound(520 + (nextPin.length - 1) * 65, 0.038);

      if (nextPin.length === 4) {
        if (nextPin === '2427' || nextPin === '2027') {
          updateStatus('unlocking');
          schedule(() => {
            vibrate([45, 70, 140]);
            playUnlockSound();
            onUnlockSuccess();
          }, 340);
        } else {
          updateStatus('error');
          schedule(() => {
            vibrate([70, 55, 70]);
          }, 80);
          schedule(() => {
            pinRef.current = '';
            setPin('');
            updateStatus('idle');
          }, 760);
        }
      }
    },
    [onUnlockSuccess, schedule, updateStatus]
  );

  const handleDelete = useCallback(() => {
    if (statusRef.current !== 'idle' || pinRef.current.length === 0) return;
    vibrate(12);
    playTapSound(340, 0.032);
    const nextPin = pinRef.current.slice(0, -1);
    pinRef.current = nextPin;
    setPin(nextPin);
  }, []);

  const handleClear = useCallback(() => {
    if (statusRef.current !== 'idle' || pinRef.current.length === 0) return;
    vibrate(14);
    playTapSound(300, 0.032);
    pinRef.current = '';
    setPin('');
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') {
        handleKeyPress(e.key);
      } else if (e.key === 'Backspace') {
        handleDelete();
      } else if (e.key === 'Escape') {
        handleClear();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleClear, handleDelete, handleKeyPress]);

  const isError = status === 'error';
  const isUnlocking = status === 'unlocking';
  const isBusy = status !== 'idle';

  return (
    <div
      data-testid="safe-pin-pad"
      className="w-full max-w-[308px] flex flex-col items-center -mt-4"
    >
      {/* Titanium Lock Medallion & PIN Status */}
      <motion.div
        animate={isError ? { x: [-10, 10, -7, 7, -3, 3, 0] } : { x: 0 }}
        transition={{ duration: 0.38, ease: 'easeOut' }}
        className="flex flex-col items-center mb-7"
      >
        <div
          className={`relative w-14 h-14 rounded-full flex items-center justify-center mb-3.5 transition-colors duration-200 ${
            isError
              ? 'bg-rose-500/15 text-rose-400'
              : isUnlocking
              ? 'bg-[#e6c88a]/15 text-[#f0d8a2]'
              : 'bg-white/[0.06] text-[#e6c88a]'
          }`}
          style={{
            boxShadow: isError
              ? 'inset 0 1px 0 rgba(251,113,133,0.45), 0 10px 26px rgba(225,29,72,0.22)'
              : isUnlocking
              ? 'inset 0 1px 0 rgba(240,216,162,0.55), 0 10px 28px rgba(230,200,138,0.24)'
              : 'inset 0 1px 0 rgba(255,255,255,0.22), inset 0 -1px 0 rgba(0,0,0,0.6), 0 12px 28px rgba(0,0,0,0.65)',
          }}
        >
          {isUnlocking ? (
            <Unlock className="w-6 h-6 stroke-[1.9]" />
          ) : (
            <Lock className="w-6 h-6 stroke-[1.9]" />
          )}
        </div>

        <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-white">
          {isError ? 'Неверный код' : isUnlocking ? 'Доступ разрешён' : 'Код доступа'}
        </h2>

        {/* Crisp Readable Cipher Pill */}
        <div className="mt-2 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.06] border border-white/10 text-[12px] text-zinc-300">
          <span>Шифр</span>
          <span className="inline-flex items-center gap-1 font-mono tabular-nums tracking-[0.16em] text-[12px]">
            {cipherCode.split('').map((ch, i) => (
              <span
                key={i}
                className={
                  ch === '?' ? 'text-zinc-400 font-semibold' : 'text-[#f3dda9] font-bold'
                }
              >
                {ch}
              </span>
            ))}
          </span>
        </div>

        {/* 4 Refined PIN Indicator Dots */}
        <div
          className="flex items-center gap-4 mt-5"
          aria-label={`Введено цифр: ${pin.length} из 4`}
        >
          {[0, 1, 2, 3].map((idx) => {
            const filled = pin.length > idx;
            return (
              <motion.div
                key={idx}
                animate={filled ? { scale: [1, 1.28, 1] } : { scale: 1 }}
                transition={{ duration: 0.18, ease: 'easeOut' }}
                className={`w-3.5 h-3.5 rounded-full border transition-colors duration-150 ${
                  isError
                    ? 'border-rose-400 bg-rose-500 shadow-[0_0_12px_rgba(244,63,94,0.65)]'
                    : isUnlocking
                    ? 'border-[#f3dca6] bg-[#e6c88a] shadow-[0_0_14px_rgba(230,200,138,0.75)]'
                    : filled
                    ? 'border-[#e6c88a] bg-[#e6c88a] shadow-[0_0_10px_rgba(230,200,138,0.5)]'
                    : 'border-white/30 bg-white/[0.04]'
                }`}
              />
            );
          })}
        </div>
      </motion.div>

      {/* Luxury Circular Titanium Keypad */}
      <div className="grid grid-cols-3 gap-x-5 gap-y-3.5 place-items-center w-full">
        {DIGIT_ROWS.flat().map(({ value, letters }) => (
          <motion.button
            key={value}
            type="button"
            disabled={isBusy}
            whileTap={isBusy ? undefined : { scale: 0.91 }}
            onClick={() => handleKeyPress(value)}
            style={{
              backgroundImage:
                'linear-gradient(180deg, rgba(255,255,255,0.12) 0%, rgba(255,255,255,0.04) 100%)',
              boxShadow:
                'inset 0 1px 0 rgba(255,255,255,0.22), inset 0 -1px 0 rgba(0,0,0,0.45), 0 8px 18px rgba(0,0,0,0.45)',
            }}
            className="w-[72px] h-[72px] rounded-full flex flex-col items-center justify-center text-white transition-colors duration-150 hover:bg-white/[0.08] active:bg-white/[0.22] disabled:opacity-55 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e6c88a]/70"
          >
            <span className="text-[26px] font-normal leading-none tracking-tight tabular-nums">
              {value}
            </span>
            {letters ? (
              <span className="text-[9px] font-semibold tracking-[0.16em] text-zinc-400 mt-1 leading-none">
                {letters}
              </span>
            ) : (
              <span className="h-[10px]" aria-hidden="true" />
            )}
          </motion.button>
        ))}

        {/* Bottom Row: Clear | 0 | Delete */}
        <button
          type="button"
          disabled={isBusy || pin.length === 0}
          onClick={handleClear}
          className={`w-[72px] h-[72px] rounded-full flex items-center justify-center text-[13px] font-medium tracking-tight transition-colors duration-150 active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e6c88a]/70 ${
            pin.length > 0 && !isBusy
              ? 'text-zinc-200 hover:text-white hover:bg-white/[0.07]'
              : 'text-zinc-500 pointer-events-none'
          }`}
        >
          Сброс
        </button>

        <motion.button
          type="button"
          disabled={isBusy}
          whileTap={isBusy ? undefined : { scale: 0.91 }}
          onClick={() => handleKeyPress('0')}
          style={{
            backgroundImage:
              'linear-gradient(180deg, rgba(255,255,255,0.12) 0%, rgba(255,255,255,0.04) 100%)',
            boxShadow:
              'inset 0 1px 0 rgba(255,255,255,0.22), inset 0 -1px 0 rgba(0,0,0,0.45), 0 8px 18px rgba(0,0,0,0.45)',
          }}
          className="w-[72px] h-[72px] rounded-full flex flex-col items-center justify-center text-white transition-colors duration-150 hover:bg-white/[0.08] active:bg-white/[0.22] disabled:opacity-55 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e6c88a]/70"
        >
          <span className="text-[26px] font-normal leading-none tracking-tight tabular-nums">
            0
          </span>
        </motion.button>

        <button
          type="button"
          disabled={isBusy || pin.length === 0}
          onClick={handleDelete}
          aria-label="Удалить цифру"
          className={`w-[72px] h-[72px] rounded-full flex items-center justify-center transition-colors duration-150 active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e6c88a]/70 ${
            pin.length > 0 && !isBusy
              ? 'text-zinc-200 hover:text-white hover:bg-white/[0.07]'
              : 'text-zinc-500 pointer-events-none'
          }`}
        >
          <Delete className="w-6 h-6 stroke-[1.75]" />
        </button>
      </div>
    </div>
  );
};
