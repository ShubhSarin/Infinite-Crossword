import { Capacitor } from '@capacitor/core';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';

const isNative = () => Capacitor.isNativePlatform();

function webVibrate(pattern: number | number[]) {
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    try {
      navigator.vibrate(pattern);
    } catch {
      // ignore unsupported vibration
    }
  }
}

export async function hapticCellSelect(): Promise<void> {
  if (isNative()) {
    await Haptics.selectionChanged().catch(() => {});
  } else {
    webVibrate(8);
  }
}

export async function hapticKeyTap(): Promise<void> {
  if (isNative()) {
    await Haptics.impact({ style: ImpactStyle.Light }).catch(() => {});
  } else {
    webVibrate(10);
  }
}

export async function hapticHintRevealed(): Promise<void> {
  if (isNative()) {
    await Haptics.impact({ style: ImpactStyle.Medium }).catch(() => {});
  } else {
    webVibrate(20);
  }
}

export async function hapticWordSolved(): Promise<void> {
  if (isNative()) {
    await Haptics.notification({ type: NotificationType.Success }).catch(() => {});
  } else {
    webVibrate([20, 40, 30]);
  }
}

export async function hapticWordError(): Promise<void> {
  if (isNative()) {
    await Haptics.notification({ type: NotificationType.Warning }).catch(() => {});
  } else {
    webVibrate([15, 30, 15]);
  }
}

export async function hapticStarExpand(): Promise<void> {
  if (isNative()) {
    await Haptics.impact({ style: ImpactStyle.Heavy }).catch(() => {});
    setTimeout(() => {
      Haptics.notification({ type: NotificationType.Success }).catch(() => {});
    }, 110);
  } else {
    webVibrate([30, 50, 40, 50, 60]);
  }
}
