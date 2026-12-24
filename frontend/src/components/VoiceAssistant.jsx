import React, { useCallback, useEffect, useRef, useState } from 'react';

const SPEECH_RECOGNITION =
  typeof window !== 'undefined'
    ? window.SpeechRecognition || window.webkitSpeechRecognition || null
    : null;

const pickVoice = (voices, lang) => {
  if (!voices || !voices.length) return null;
  if (lang === 'ta') {
    return (
      voices.find((v) => v.lang.toLowerCase() === 'ta-in') ||
      voices.find((v) => v.lang.toLowerCase().startsWith('ta')) ||
      null
    );
  }
  return (
    voices.find((v) => v.lang.toLowerCase() === 'en-in') ||
    voices.find((v) => v.lang.toLowerCase() === 'en-us') ||
    voices.find((v) => v.lang.toLowerCase().startsWith('en')) ||
    voices[0] ||
    null
  );
};

const parseStepNumber = (text) => {
  const numMatch = text.match(/\b(?:step|படி|number|எண்)?\s*([1-9][0-9]?)\b/i);
  if (numMatch) return parseInt(numMatch[1], 10);

  const wordMap = {
    one: 1, first: 1, ஒன்று: 1, முதல்: 1,
    two: 2, second: 2, இரண்டு: 2, இரண்டாம்: 2,
    three: 3, third: 3, மூன்று: 3, மூன்றாம்: 3,
    four: 4, fourth: 4, நான்கு: 4, நான்காம்: 4,
    five: 5, fifth: 5, ஐந்து: 5, ஐந்தாம்: 5,
    six: 6, sixth: 6, ஆறு: 6,
    seven: 7, seventh: 7, ஏழு: 7,
    eight: 8, eighth: 8, எட்டு: 8,
    nine: 9, ninth: 9, ஒன்பது: 9,
    ten: 10, tenth: 10, பத்து: 10,
  };
  const lower = text.toLowerCase();
  for (const [word, num] of Object.entries(wordMap)) {
    if (lower.includes(word)) return num;
  }
  return null;
};

export default function VoiceAssistant({
  title,
  description,
  ingredients,
  steps,
  activeStep,
  onStepChange,
  externalTrigger,
  lang,
  t,
}) {
  const [status, setStatus] = useState('idle'); // idle | speaking | paused
  const [listening, setListening] = useState(false);
  const [autoAdvance, setAutoAdvance] = useState(true);
  const [rate, setRate] = useState(1);
  const [voices, setVoices] = useState([]);
  const [spokenText, setSpokenText] = useState('');
  const [heardText, setHeardText] = useState('');
  const [micError, setMicError] = useState('');

  const recognitionRef = useRef(null);
  const shouldListenRef = useRef(false);
  const autoAdvanceRef = useRef(autoAdvance);
  const rateRef = useRef(rate);
  const stepRef = useRef(activeStep);
  const stepsRef = useRef(steps);
  const langRef = useRef(lang);
  const voicesRef = useRef(voices);
  const advanceTimerRef = useRef(null);
  const lastTriggerRef = useRef(0);

  autoAdvanceRef.current = autoAdvance;
  rateRef.current = rate;
  stepRef.current = activeStep;
  stepsRef.current = steps;
  langRef.current = lang;
  voicesRef.current = voices;

  const hasTTS = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const hasSTT = Boolean(SPEECH_RECOGNITION);

  useEffect(() => {
    if (!hasTTS) return undefined;
    const loadVoices = () => setVoices(window.speechSynthesis.getVoices() || []);
    loadVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', loadVoices);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', loadVoices);
    };
  }, [hasTTS]);

  const clearAdvanceTimer = () => {
    if (advanceTimerRef.current) {
      clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
  };

  const stopSpeech = useCallback(() => {
    clearAdvanceTimer();
    if (hasTTS) {
      try {
        window.speechSynthesis.cancel();
      } catch {}
    }
    setStatus('idle');
  }, [hasTTS]);

  const speakText = useCallback(
    (text, onEnd) => {
      if (!hasTTS || !text) return;
      clearAdvanceTimer();
      try {
        window.speechSynthesis.cancel();
      } catch {}

      const currentLang = langRef.current;
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = currentLang === 'ta' ? 'ta-IN' : 'en-IN';
      const voice = pickVoice(voicesRef.current, currentLang);
      if (voice) {
        utter.voice = voice;
        utter.lang = voice.lang;
      }
      utter.rate = rateRef.current;
      utter.pitch = 1;

      utter.onstart = () => {
        setStatus('speaking');
        setSpokenText(text);
      };
      utter.onpause = () => setStatus('paused');
      utter.onresume = () => setStatus('speaking');
      utter.onerror = () => setStatus('idle');
      utter.onend = () => {
        setStatus('idle');
        if (onEnd) onEnd();
      };

      setSpokenText(text);
      setStatus('speaking');
      window.speechSynthesis.speak(utter);
    },
    [hasTTS]
  );

  const speakStep = useCallback(
    (idx) => {
      const list = stepsRef.current || [];
      if (!list.length) return;
      const clamped = Math.max(0, Math.min(idx, list.length - 1));
      onStepChange(clamped);
      const label =
        langRef.current === 'ta'
          ? `படி ${clamped + 1}. ${list[clamped]}`
          : `Step ${clamped + 1}. ${list[clamped]}`;

      speakText(label, () => {
        if (autoAdvanceRef.current && clamped < list.length - 1) {
          advanceTimerRef.current = setTimeout(() => {
            speakStep(clamped + 1);
          }, 700);
        } else if (clamped === list.length - 1 && autoAdvanceRef.current) {
          const doneLine =
            langRef.current === 'ta'
              ? 'சமையல் முடிந்தது! சுவையாக பரிமாறுங்கள்.'
              : 'All steps complete! Enjoy your royal dish.';
          advanceTimerRef.current = setTimeout(() => {
            speakText(doneLine);
          }, 600);
        }
      });
    },
    [onStepChange, speakText]
  );

  const speakIntro = useCallback(() => {
    const intro =
      langRef.current === 'ta'
        ? `${title}. ${description}`
        : `${title}. ${description}`;
    speakText(intro);
  }, [title, description, speakText]);

  const speakIngredients = useCallback(() => {
    if (!ingredients || !ingredients.length) return;
    const prefix =
      langRef.current === 'ta' ? 'தேவையான பொருட்கள்: ' : 'Ingredients: ';
    speakText(prefix + ingredients.join('. '));
  }, [ingredients, speakText]);

  const handlePrimaryToggle = useCallback(() => {
    if (!hasTTS) return;
    if (status === 'speaking') {
      try {
        window.speechSynthesis.pause();
        setStatus('paused');
      } catch {
        stopSpeech();
      }
      return;
    }
    if (status === 'paused') {
      try {
        window.speechSynthesis.resume();
        setStatus('speaking');
      } catch {
        speakStep(stepRef.current >= 0 ? stepRef.current : 0);
      }
      return;
    }
    speakStep(stepRef.current >= 0 ? stepRef.current : 0);
  }, [hasTTS, status, speakStep, stopSpeech]);

  const handlePrev = useCallback(() => {
    const target = stepRef.current > 0 ? stepRef.current - 1 : 0;
    speakStep(target);
  }, [speakStep]);

  const handleNext = useCallback(() => {
    const max = (stepsRef.current?.length || 1) - 1;
    const target = stepRef.current < 0 ? 0 : Math.min(stepRef.current + 1, max);
    speakStep(target);
  }, [speakStep]);

  const handleRepeat = useCallback(() => {
    const target = stepRef.current >= 0 ? stepRef.current : 0;
    speakStep(target);
  }, [speakStep]);

  const processVoiceCommand = useCallback(
    (transcript) => {
      const cmd = transcript.toLowerCase().trim();
      setHeardText(transcript);
      if (!cmd) return;

      const hasAny = (words) => words.some((w) => cmd.includes(w));

      if (hasAny(['stop', 'quiet', 'mute', 'cancel', 'முடி', 'போதும்', 'அமைதி'])) {
        stopSpeech();
      } else if (hasAny(['pause', 'wait', 'hold', 'கொஞ்சம்', 'காத்திரு', 'நிறுத்து'])) {
        if (hasTTS && window.speechSynthesis.speaking) {
          window.speechSynthesis.pause();
          setStatus('paused');
        }
      } else if (hasAny(['ingredient', 'பொருட்கள்', 'தேவையான'])) {
        speakIngredients();
      } else if (hasAny(['intro', 'describe', 'about', 'விவரம்', 'அறிமுகம்'])) {
        speakIntro();
      } else if (hasAny(['next', 'forward', 'adutha', 'அடுத்த', 'அடுத்து', 'முன்னே'])) {
        handleNext();
      } else if (hasAny(['previous', 'prev', 'back', 'munthaiya', 'முந்தைய', 'பின்னே'])) {
        handlePrev();
      } else if (hasAny(['repeat', 'again', 'thirumba', 'மீண்டும்', 'திரும்ப', 'மறுபடி'])) {
        handleRepeat();
      } else if (hasAny(['start', 'play', 'read', 'continue', 'resume', 'ஆரம்பி', 'படி', 'தொடரு', 'சொல்லு'])) {
        const jump = parseStepNumber(cmd);
        if (jump && jump >= 1 && jump <= (stepsRef.current?.length || 0)) {
          speakStep(jump - 1);
        } else {
          handlePrimaryToggle();
        }
      } else {
        const jump = parseStepNumber(cmd);
        if (jump && jump >= 1 && jump <= (stepsRef.current?.length || 0)) {
          speakStep(jump - 1);
        }
      }
    },
    [
      handleNext,
      handlePrev,
      handlePrimaryToggle,
      handleRepeat,
      hasTTS,
      speakIngredients,
      speakIntro,
      speakStep,
      stopSpeech,
    ]
  );

  const stopListening = useCallback(() => {
    shouldListenRef.current = false;
    setListening(false);
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {}
      recognitionRef.current = null;
    }
  }, []);

  const startListening = useCallback(() => {
    if (!hasSTT) {
      setMicError(t('voiceMicUnsupported'));
      return;
    }
    setMicError('');
    try {
      const rec = new SPEECH_RECOGNITION();
      rec.lang = langRef.current === 'ta' ? 'ta-IN' : 'en-IN';
      rec.continuous = true;
      rec.interimResults = false;
      rec.maxAlternatives = 1;

      rec.onresult = (event) => {
        const last = event.results[event.results.length - 1];
        if (last && last[0]?.transcript) {
          processVoiceCommand(last[0].transcript);
        }
      };

      rec.onerror = (event) => {
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setMicError(t('voiceMicDenied'));
          shouldListenRef.current = false;
          setListening(false);
        }
      };

      rec.onend = () => {
        if (shouldListenRef.current) {
          try {
            rec.start();
          } catch {
            shouldListenRef.current = false;
            setListening(false);
          }
        } else {
          setListening(false);
        }
      };

      recognitionRef.current = rec;
      shouldListenRef.current = true;
      rec.start();
      setListening(true);
    } catch {
      setMicError(t('voiceMicDenied'));
      shouldListenRef.current = false;
      setListening(false);
    }
  }, [hasSTT, processVoiceCommand, t]);

  const toggleListening = () => {
    if (listening) {
      stopListening();
    } else {
      startListening();
    }
  };

  // Triggered when the user clicks a step row in RecipeDetail
  useEffect(() => {
    if (
      externalTrigger &&
      externalTrigger.nonce !== lastTriggerRef.current &&
      typeof externalTrigger.index === 'number'
    ) {
      lastTriggerRef.current = externalTrigger.nonce;
      speakStep(externalTrigger.index);
    }
  }, [externalTrigger, speakStep]);

  // Stop speech when language or recipe changes so voice matches new language
  useEffect(() => {
    stopSpeech();
    if (shouldListenRef.current) {
      stopListening();
    }
    setSpokenText('');
    setHeardText('');
  }, [lang, title, stopSpeech, stopListening]);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      stopSpeech();
      stopListening();
    };
  }, [stopSpeech, stopListening]);

  if (!hasTTS) {
    return null;
  }

  const totalSteps = steps?.length || 0;
  const hasTamilVoice =
    lang !== 'ta' ||
    !voices.length ||
    voices.some((v) => v.lang.toLowerCase().startsWith('ta'));

  const statusLabel = listening
    ? t('voiceListening')
    : status === 'speaking'
    ? t('voiceSpeaking')
    : status === 'paused'
    ? t('voicePaused')
    : t('voiceReady');

  return (
    <section className={`voice-assistant ${status === 'speaking' || listening ? 'is-active' : ''}`}>
      <div className="voice-assistant__top">
        <div className="voice-assistant__brand">
          <span className={`voice-orb ${status === 'speaking' || listening ? 'pulse' : ''}`} aria-hidden="true">
            {listening ? '🎤' : '🔊'}
          </span>
          <div>
            <h2 className="voice-assistant__title">{t('voiceTitle')}</h2>
            <span className="voice-assistant__status">
              <span className={`status-dot ${listening ? 'mic' : status}`} />
              {statusLabel}
              {activeStep >= 0 && totalSteps > 0 ? ` · ${t('voiceStepOf')(activeStep + 1, totalSteps)}` : ''}
            </span>
          </div>
        </div>

        <div className="voice-assistant__options">
          <label className="voice-speed">
            <span>{t('voiceSpeed')}</span>
            <select
              value={rate}
              onChange={(e) => setRate(Number(e.target.value))}
              aria-label={t('voiceSpeed')}
            >
              <option value={0.8}>0.8×</option>
              <option value={1}>1×</option>
              <option value={1.25}>1.25×</option>
            </select>
          </label>
          <label className="voice-toggle">
            <input
              type="checkbox"
              checked={autoAdvance}
              onChange={(e) => setAutoAdvance(e.target.checked)}
            />
            <span>{t('voiceAutoNext')}</span>
          </label>
        </div>
      </div>

      <div className="voice-assistant__controls">
        <button type="button" className="voice-btn" onClick={handlePrev} disabled={totalSteps === 0}>
          ⏮ {t('voicePrev')}
        </button>
        <button type="button" className="voice-btn voice-btn--primary" onClick={handlePrimaryToggle}>
          {status === 'speaking'
            ? `⏸ ${t('voicePause')}`
            : status === 'paused'
            ? `▶ ${t('voiceResume')}`
            : `▶ ${t('voiceStart')}`}
        </button>
        <button type="button" className="voice-btn" onClick={handleRepeat} disabled={totalSteps === 0}>
          🔁 {t('voiceRepeat')}
        </button>
        <button type="button" className="voice-btn" onClick={handleNext} disabled={totalSteps === 0}>
          ⏭ {t('voiceNext')}
        </button>
        <button type="button" className="voice-btn" onClick={speakIngredients}>
          🧂 {t('voiceIngredients')}
        </button>
        <button type="button" className="voice-btn" onClick={speakIntro}>
          📖 {t('voiceIntro')}
        </button>
        <button type="button" className="voice-btn" onClick={stopSpeech} disabled={status === 'idle'}>
          ⏹ {t('voiceStop')}
        </button>
        <button
          type="button"
          className={`voice-btn voice-btn--mic ${listening ? 'is-listening' : ''}`}
          onClick={toggleListening}
        >
          🎤 {listening ? t('voiceStopMic') : t('voiceMic')}
        </button>
      </div>

      {(spokenText || heardText) && (
        <div className="voice-assistant__caption">
          {spokenText && <p className="voice-caption__spoken">{spokenText}</p>}
          {heardText && (
            <p className="voice-caption__heard">
              {t('voiceHeard')}: “{heardText}”
            </p>
          )}
        </div>
      )}

      {micError && <p className="voice-assistant__note">{micError}</p>}
      {!hasTamilVoice && <p className="voice-assistant__note">{t('voiceTaFallback')}</p>}

      <div className="voice-assistant__hints">
        <span className="voice-hints__label">{t('voiceTrySaying')}</span>
        {(lang === 'ta'
          ? ['"அடுத்த"', '"முந்தைய"', '"மீண்டும்"', '"பொருட்கள்"', '"படி 3"', '"நிறுத்து"']
          : ['"Next"', '"Previous"', '"Repeat"', '"Ingredients"', '"Step 3"', '"Stop"']
        ).map((cmd) => (
          <span key={cmd} className="voice-hint-chip">
            {cmd}
          </span>
        ))}
      </div>
    </section>
  );
}
