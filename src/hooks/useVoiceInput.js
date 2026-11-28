import { useState, useRef, useEffect, useCallback } from 'react';

const LANG_MAP = {
  en: 'en-IN',
  hi: 'hi-IN',
  kn: 'kn-IN'
};

export const VOICE_LANG_OPTIONS = [
  { code: 'en-IN', label: 'English (en-IN)' },
  { code: 'hi-IN', label: 'Hindi (hi-IN)' },
  { code: 'kn-IN', label: 'Kannada (kn-IN)' }
];

export function useVoiceInput({ appLanguage = 'en', onTranscript, onCancelRestore }) {
  const SpeechRecognition =
    typeof window !== 'undefined'
      ? window.SpeechRecognition || window.webkitSpeechRecognition
      : null;

  const isSupported = Boolean(SpeechRecognition);

  const [speechLang, setSpeechLang] = useState(() => LANG_MAP[appLanguage] || 'en-IN');
  const [isListening, setIsListening] = useState(false);
  const [interimText, setInterimText] = useState('');
  const [errorCode, setErrorCode] = useState('');

  const recognitionRef = useRef(null);
  const cancelledRef = useRef(false);
  const finalBufferRef = useRef('');

  // Sync default speech language when global app language changes
  useEffect(() => {
    setSpeechLang(LANG_MAP[appLanguage] || 'en-IN');
  }, [appLanguage]);

  const cleanupRecognition = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.onresult = null;
        recognitionRef.current.onerror = null;
        recognitionRef.current.onend = null;
        recognitionRef.current.abort();
      } catch {}
      recognitionRef.current = null;
    }
  }, []);

  // Stop microphone access when component unmounts / user leaves page
  useEffect(() => {
    return () => {
      cleanupRecognition();
    };
  }, [cleanupRecognition]);

  const startListening = useCallback(() => {
    setErrorCode('');
    setInterimText('');
    cancelledRef.current = false;
    finalBufferRef.current = '';

    if (!SpeechRecognition) {
      setErrorCode('not-supported');
      return;
    }

    cleanupRecognition();

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = speechLang;
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        setIsListening(true);
        setErrorCode('');
      };

      recognition.onresult = (event) => {
        if (cancelledRef.current) return;
        let interim = '';
        let newlyFinalized = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0]?.transcript || '';
          if (event.results[i].isFinal) {
            newlyFinalized += transcript;
          } else {
            interim += transcript;
          }
        }

        if (newlyFinalized) {
          finalBufferRef.current = `${finalBufferRef.current} ${newlyFinalized}`.trim();
          onTranscript?.(finalBufferRef.current, true);
        }
        setInterimText(interim.trim());
      };

      recognition.onerror = (event) => {
        if (cancelledRef.current) return;
        const err = event.error || 'unknown';
        if (err === 'not-allowed' || err === 'service-not-allowed') {
          setErrorCode('permission-denied');
        } else if (err === 'audio-capture') {
          setErrorCode('mic-unavailable');
        } else if (err === 'no-speech') {
          setErrorCode('no-speech');
        } else if (err !== 'aborted') {
          setErrorCode('failed');
        }
        setIsListening(false);
        setInterimText('');
      };

      recognition.onend = () => {
        setIsListening(false);
        setInterimText('');
        recognitionRef.current = null;
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      setErrorCode('failed');
      setIsListening(false);
    }
  }, [SpeechRecognition, speechLang, cleanupRecognition, onTranscript]);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        cleanupRecognition();
      }
    }
    setIsListening(false);
    setInterimText('');
  }, [cleanupRecognition]);

  const cancelListening = useCallback(() => {
    cancelledRef.current = true;
    cleanupRecognition();
    setIsListening(false);
    setInterimText('');
    setErrorCode('');
    onCancelRestore?.();
  }, [cleanupRecognition, onCancelRestore]);

  const retryListening = useCallback(() => {
    setErrorCode('');
    startListening();
  }, [startListening]);

  return {
    isSupported,
    isListening,
    interimText,
    errorCode,
    speechLang,
    setSpeechLang,
    startListening,
    stopListening,
    cancelListening,
    retryListening
  };
}
