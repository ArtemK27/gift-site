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
          className={`relative w-12 h-12 rounded-full flex items-center justify-center mb-3 transition-colors duration-200 ${
            isError
              ? 'bg-[#ff453a]/15 text-[#ff453a]'
              : isUnlocking
              ? 'bg-[#e6c88a]/15 text-[#f0d8a2]'
              : 'bg-white/[0.08] text-[#e6c88a]'
          }`}
        >
          {isUnlocking ? (
            <Unlock className="w-5 h-5 stroke-[1.9]" />
          ) : (
            <Lock className="w-5 h-5 stroke-[1.9]" />
          )}
        </div>

        <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-white">
          {isError ? 'Неверный код' : isUnlocking ? 'Доступ разрешён' : 'Введите код доступа'}
        </h2>

        {/* Clean Cipher Readout — zero pill borders */}
        <div className="mt-1.5 inline-flex items-center gap-2 text-[13px] text-white/45">
          <span>Шифр</span>
          <span className="inline-flex items-center gap-1 tabular-nums tracking-[0.18em] text-[13px]">
            {cipherCode.split('').map((ch, i) => (
              <span
                key={i}
                className={
                  ch === '?' ? 'text-white/35 font-medium' : 'text-[#f3dda9] font-semibold'
                }
              >
                {ch}
              </span>
            ))}
          </span>
        </div>

        {/* 4 Authentic iOS Passcode Dots */}
        <div
          className="flex items-center gap-4 mt-5"
          aria-label={`Введено цифр: ${pin.length} из 4`}
        >
          {[0, 1, 2, 3].map((idx) => {
            const filled = pin.length > idx;
            return (
              <motion.div
                key={idx}
                animate={filled ? { scale: [1, 1.22, 1] } : { scale: 1 }}
                transition={{ duration: 0.16, ease: 'easeOut' }}
                className={`w-3.5 h-3.5 rounded-full border-[1.5px] transition-colors duration-150 ${
                  isError
                    ? 'border-[#ff453a] bg-[#ff453a]'
                    : isUnlocking
                    ? 'border-[#e6c88a] bg-[#e6c88a]'
                    : filled
                    ? 'border-white bg-white'
                    : 'border-white/35 bg-transparent'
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
            whileTap={isBusy ? undefined : { scale: 0.92 }}
            onClick={() => handleKeyPress(value)}
            className="w-[72px] h-[72px] rounded-full bg-white/[0.11] hover:bg-white/[0.16] active:bg-white/[0.28] flex flex-col items-center justify-center text-white transition-colors duration-100 disabled:opacity-55 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e6c88a]/70 cursor-pointer"
          >
            <span className="text-[28px] font-normal leading-none tracking-tight tabular-nums">
              {value}
            </span>
            {letters ? (
              <span className="text-[9px] font-semibold tracking-[0.16em] text-white/55 mt-1 leading-none">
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
          whileTap={isBusy ? undefined : { scale: 0.92 }}
          onClick={() => handleKeyPress('0')}
          className="w-[72px] h-[72px] rounded-full bg-white/[0.11] hover:bg-white/[0.16] active:bg-white/[0.28] flex flex-col items-center justify-center text-white transition-colors duration-100 disabled:opacity-55 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e6c88a]/70 cursor-pointer"
        >
          <span className="text-[28px] font-normal leading-none tracking-tight tabular-nums">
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
