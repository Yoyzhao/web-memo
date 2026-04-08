import { MemoWithImages } from '../types';
import { api } from './api';

let checkInterval: ReturnType<typeof setInterval> | null = null;
let onReminderCallback: ((memo: MemoWithImages) => void) | null = null;

const playReminderSound = (soundType: string = '默认提示音', repeatCount: number = 3) => {
  if (soundType === '静音') return;

  const playCustomAudio = (count: number) => {
    const customAudioData = localStorage.getItem('custom_reminder_audio');
    if (!customAudioData) return false;

    const audio = new Audio(customAudioData);
    const playSequence = (index: number) => {
      if (index >= count) return;
      audio.currentTime = 0;
      audio.play().catch(() => {});
      audio.onended = () => playSequence(index + 1);
    };
    playSequence(0);
    return true;
  };

  if (soundType === '自定义铃声') {
    playCustomAudio(repeatCount);
    return;
  }

  try {
    const audioContext = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();

    const playBeep = (startTime: number, duration: number) => {
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);

      const freqMap: Record<string, number> = {
        '默认提示音': 880,
        '柔和铃声': 440,
        '清脆铃声': 1200,
      };

      oscillator.frequency.value = freqMap[soundType] || 880;
      oscillator.type = 'sine';
      gainNode.gain.setValueAtTime(0.3, startTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + duration);

      oscillator.start(startTime);
      oscillator.stop(startTime + duration);
    };

    const interval = 1.5;
    for (let i = 0; i < repeatCount; i++) {
      playBeep(audioContext.currentTime + i * interval, 1);
    }
  } catch (error) {
    console.warn('Could not play reminder sound:', error);
  }
};

const showBrowserNotification = (memo: MemoWithImages) => {
  if ('Notification' in window && Notification.permission === 'granted') {
    new Notification('备忘录提醒', {
      body: memo.title || '您有一个备忘录提醒',
      icon: '/memo.svg',
      badge: '/memo.svg'
    });
  }
};

export const startReminderService = (
  onReminder: (memo: MemoWithImages) => void,
  soundType: string = '默认提示音',
  repeatCount: number = 3
) => {
  onReminderCallback = onReminder;

  if (checkInterval) {
    clearInterval(checkInterval);
  }

  checkInterval = setInterval(async () => {
    try {
      const memos = await api.memos.getReminders();
      const now = new Date();

      for (const memo of memos) {
        if (memo.reminder_time) {
          const reminderTime = new Date(memo.reminder_time);
          const timeDiff = now.getTime() - reminderTime.getTime();

          if (timeDiff >= 0 && timeDiff < 60000) {
            playReminderSound(soundType, repeatCount);
            showBrowserNotification(memo);

            if (onReminderCallback) {
              onReminderCallback(memo);
            }
            break;
          }
        }
      }
    } catch (error) {
      console.error('Error checking reminders:', error);
    }
  }, 30000);

  if ('Notification' in window && Notification.permission === 'default') {
    Notification.requestPermission();
  }
};

export const stopReminderService = () => {
  if (checkInterval) {
    clearInterval(checkInterval);
    checkInterval = null;
  }
  onReminderCallback = null;
};

export const restartReminderService = (
  onReminder: (memo: MemoWithImages) => void,
  soundType: string,
  repeatCount: number
) => {
  stopReminderService();
  startReminderService(onReminder, soundType, repeatCount);
};

export const requestNotificationPermission = async () => {
  if ('Notification' in window && Notification.permission === 'default') {
    return await Notification.requestPermission();
  }
  return Notification.permission;
};