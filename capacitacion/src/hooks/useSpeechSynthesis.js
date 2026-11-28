import { useState, useEffect, useCallback, useRef } from 'react';

const isSupported = () => typeof window !== 'undefined' && 'speechSynthesis' in window;

// Chrome corta las locuciones largas (~15 s) con algunas voces: se lee oración por oración
function splitIntoSentences(text) {
  const sentences = (text.match(/[^.!?]+[.!?]*/g) || []).map(s => s.trim()).filter(Boolean);
  return sentences.length ? sentences : [text];
}

// Prioriza una voz rioplatense, luego latinoamericana y, por último, cualquier voz en español
function pickSpanishVoice() {
  const spanish = window.speechSynthesis.getVoices().filter(v => /^es([-_]|$)/i.test(v.lang));
  return spanish.find(v => /^es[-_]AR$/i.test(v.lang))
    || spanish.find(v => !/^es[-_]ES$/i.test(v.lang))
    || spanish[0]
    || null;
}

export function useSpeechSynthesis() {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [currentTab, setCurrentTab] = useState(null);
  // Cada lectura tiene un número propio: los eventos de lecturas ya canceladas no pisan el estado actual
  const sessionRef = useRef(0);

  const stop = useCallback(() => {
    sessionRef.current += 1;
    if (isSupported()) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
    setCurrentTab(null);
  }, []);

  const speak = useCallback((text, tabId) => {
    if (!isSupported()) {
      alert('Tu navegador no cuenta con soporte para lectura en voz alta.');
      return;
    }

    const synth = window.speechSynthesis;
    synth.cancel();
    const session = ++sessionRef.current;
    const isCurrent = () => sessionRef.current === session;
    const voice = pickSpanishVoice();
    const sentences = splitIntoSentences(text);

    synth.resume();
    sentences.forEach((sentence, idx) => {
      const utterance = new SpeechSynthesisUtterance(sentence);
      utterance.lang = voice ? voice.lang : 'es-AR';
      if (voice) utterance.voice = voice;
      utterance.rate = 0.92; // Clear and accessible pace for older adults
      utterance.onerror = () => {
        if (isCurrent()) stop();
      };
      if (idx === sentences.length - 1) {
        utterance.onend = () => {
          if (!isCurrent()) return;
          setIsSpeaking(false);
          setCurrentTab(null);
        };
      }
      synth.speak(utterance);
    });

    setIsSpeaking(true);
    setCurrentTab(tabId);
  }, [stop]);

  useEffect(() => {
    if (!isSupported()) return undefined;
    const synth = window.speechSynthesis;
    // Chrome carga la lista de voces de forma asíncrona: se solicita antes del primer uso
    const loadVoices = () => synth.getVoices();
    loadVoices();
    synth.addEventListener?.('voiceschanged', loadVoices);
    return () => {
      synth.removeEventListener?.('voiceschanged', loadVoices);
      synth.cancel();
    };
  }, []);

  return { speak, stop, isSpeaking, currentTab };
}
