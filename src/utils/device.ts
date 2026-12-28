let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  try {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return null;
    if (!audioCtx) audioCtx = new Ctx();
    if (audioCtx.state === 'suspended') {
      void audioCtx.resume();
    }
    return audioCtx;
  } catch {
    return null;
  }
}

/** Pre-unlocks Web Audio on user interaction so timer end chimes play reliably on mobile */
export function unlockAudioContext(): void {
  getAudioContext();
}

export function playTimerDoneSound(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const notes = [880, 1174.66, 1318.51]; // A5 -> D6 -> E6 crisp chime
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.13);

      gain.gain.setValueAtTime(0.001, now + idx * 0.13);
      gain.gain.exponentialRampToValueAtTime(0.18, now + idx * 0.13 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.13 + 0.24);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.13);
      osc.stop(now + idx * 0.13 + 0.26);
    });
  } catch {
    // Ignore audio errors
  }
}

export function triggerVibration(pattern: number | number[] = [180, 90, 180]): void {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(pattern);
    }
  } catch {
    // Ignore unsupported platforms
  }
}

export function formatDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  const mm = String(mins).padStart(2, '0');
  const ss = String(secs).padStart(2, '0');
  if (hours > 0) {
    return `${String(hours).padStart(2, '0')}:${mm}:${ss}`;
  }
  return `${mm}:${ss}`;
}

export function formatNumberTR(value: number, maxDecimals = 1): string {
  return new Intl.NumberFormat('tr-TR', {
    maximumFractionDigits: maxDecimals,
  }).format(value);
}

export interface WakeLockController {
  acquire: () => Promise<boolean>;
  release: () => Promise<void>;
  isSupported: () => boolean;
}

export function createWakeLockController(): WakeLockController {
  let sentinel: WakeLockSentinel | null = null;

  const isSupported = () =>
    typeof navigator !== 'undefined' && 'wakeLock' in navigator && typeof navigator.wakeLock?.request === 'function';

  const acquire = async (): Promise<boolean> => {
    if (!isSupported()) return false;
    try {
      if (sentinel && !sentinel.released) return true;
      sentinel = await navigator.wakeLock.request('screen');
      sentinel.addEventListener('release', () => {
        sentinel = null;
      });
      return true;
    } catch {
      return false;
    }
  };

  const release = async (): Promise<void> => {
    try {
      if (sentinel && !sentinel.released) {
        await sentinel.release();
      }
      sentinel = null;
    } catch {
      sentinel = null;
    }
  };

  return { acquire, release, isSupported };
}
