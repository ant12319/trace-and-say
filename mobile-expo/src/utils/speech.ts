import * as Speech from 'expo-speech';
import { LanguageMode, LearningItem } from '../types/learning';

let activeSpeechToken = 0;

const EN_PRAISE = ['Great job!', 'Awesome!', 'Way to go!', 'You did it!'];
const ES_PRAISE = ['¡Muy bien!', '¡Excelente!', '¡Bravo!', '¡Lo lograste!'];

function pickRandom(list: string[]): string {
  return list[Math.floor(Math.random() * list.length)];
}

/**
 * Stops any ongoing speech synthesis immediately.
 */
export function stopSpeaking(): void {
  activeSpeechToken++;
  try {
    Speech.stop();
  } catch {
    // Ignore on platforms where Speech.stop may throw if idle
  }
}

/**
 * Speaks a single phrase in English or Spanish.
 */
export function speakText(
  text: string,
  lang: 'en' | 'es',
  onDone?: () => void
): void {
  const token = ++activeSpeechToken;
  try {
    Speech.stop();
  } catch {
    // Ignore
  }

  Speech.speak(text, {
    language: lang === 'en' ? 'en-US' : 'es-ES',
    rate: 0.86,
    pitch: 1.08,
    onDone: () => {
      if (token === activeSpeechToken && onDone) {
        onDone();
      }
    },
    onError: () => {
      if (token === activeSpeechToken && onDone) {
        onDone();
      }
    },
  });
}

/**
 * Announces a letter or shape in the selected language mode.
 * In 'both' mode, speaks English first, pauses briefly, then speaks Spanish.
 */
export function speakItem(item: LearningItem, mode: LanguageMode): void {
  const token = ++activeSpeechToken;
  try {
    Speech.stop();
  } catch {
    // Ignore
  }

  if (mode === 'en') {
    Speech.speak(item.speakEn, {
      language: 'en-US',
      rate: 0.86,
      pitch: 1.08,
    });
    return;
  }

  if (mode === 'es') {
    Speech.speak(item.speakEs, {
      language: 'es-ES',
      rate: 0.86,
      pitch: 1.08,
    });
    return;
  }

  // Bilingual mode: English followed by Spanish
  Speech.speak(item.speakEn, {
    language: 'en-US',
    rate: 0.86,
    pitch: 1.08,
    onDone: () => {
      if (token !== activeSpeechToken) return;
      setTimeout(() => {
        if (token !== activeSpeechToken) return;
        Speech.speak(item.speakEs, {
          language: 'es-ES',
          rate: 0.86,
          pitch: 1.08,
        });
      }, 280);
    },
  });
}

/**
 * Speaks a celebratory bilingual message when the child finishes tracing.
 */
export function speakCelebration(item: LearningItem, mode: LanguageMode): void {
  const token = ++activeSpeechToken;
  try {
    Speech.stop();
  } catch {
    // Ignore
  }

  const enLine = `${pickRandom(EN_PRAISE)} ${item.speakEn}!`;
  const esLine = `${pickRandom(ES_PRAISE)} ¡${item.speakEs}!`;

  if (mode === 'en') {
    Speech.speak(enLine, { language: 'en-US', rate: 0.9, pitch: 1.12 });
    return;
  }

  if (mode === 'es') {
    Speech.speak(esLine, { language: 'es-ES', rate: 0.9, pitch: 1.12 });
    return;
  }

  Speech.speak(enLine, {
    language: 'en-US',
    rate: 0.9,
    pitch: 1.12,
    onDone: () => {
      if (token !== activeSpeechToken) return;
      setTimeout(() => {
        if (token !== activeSpeechToken) return;
        Speech.speak(esLine, {
          language: 'es-ES',
          rate: 0.9,
          pitch: 1.12,
        });
      }, 300);
    },
  });
}
