import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, Mic, MicOff, ArrowRight, Info, Volume2 } from 'lucide-react';

interface VoiceEmergencyProps {
  onBack: () => void;
  onAnalyze: (text: string) => void;
}

const EXAMPLE_PHRASES = [
  "There is a severe car crash on the highway, driver is bleeding",
  "My friend is choking on food and cannot breathe",
  "Someone fell from the stairs and broke their leg",
  "I am feeling extremely dizzy and experiencing heat stroke symptoms"
];

export default function VoiceEmergency({ onBack, onAnalyze }: VoiceEmergencyProps) {
  const [isListening, setIsListening] = useState(false);
  const [typedText, setTypedText] = useState('');
  const [spokenText, setSpokenText] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isSupported, setIsSupported] = useState(true);
  
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    // Check if browser supports Web Speech API
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setIsSupported(false);
    }

    return () => {
      // Clean up recognition instance on unmount
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }
    };
  }, []);

  const startSpeechRecognition = () => {
    setErrorMessage('');
    setSpokenText('');
    
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setIsSupported(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onresult = (event: any) => {
        let currentTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          currentTranscript += event.results[i][0].transcript;
        }
        setSpokenText(currentTranscript);
      };

      recognition.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        if (event.error === 'not-allowed') {
          setErrorMessage('Microphone access denied. Please verify browser permissions.');
        } else {
          setErrorMessage(`Audio capture warning: ${event.error}`);
        }
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err) {
      console.error('Failed to initialize speech recognition:', err);
      setErrorMessage('Failed to initialize microphone stream.');
      setIsListening(false);
    }
  };

  const stopSpeechRecognition = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      
      // Submit the text if we successfully captured something
      setTimeout(() => {
        if (spokenText.trim()) {
          onAnalyze(spokenText.trim());
        }
      }, 500);
    }
  };

  const handleMicClick = () => {
    if (isListening) {
      stopSpeechRecognition();
    } else {
      startSpeechRecognition();
    }
  };

  const handlePhraseClick = (phrase: string) => {
    setTypedText(phrase);
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (typedText.trim()) {
      onAnalyze(typedText.trim());
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#07090e] text-slate-100 justify-between pb-8 font-sans cyber-grid scanline-effect">
      
      {/* Header */}
      <header className="flex items-center justify-between p-6 border-b border-white/[0.05] bg-[#07090e]/80 backdrop-blur-md sticky top-0 z-10">
        <button 
          onClick={onBack}
          className="bg-white/[0.02] border border-white/[0.08] p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/[0.05] transition-all cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <h1 className="text-sm font-black tracking-wider uppercase font-mono-telemetry text-white">Voice Emergency</h1>
        <button className="bg-white/[0.02] border border-white/[0.08] p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/[0.05] transition-all">
          <Info className="w-5 h-5 text-cyan-400" />
        </button>
      </header>

      {/* Main Area */}
      <main className="p-6 flex-1 flex flex-col items-center justify-center max-w-lg mx-auto w-full space-y-8">
        
        {/* Glow Concentric Mic Grid */}
        <div className="flex flex-col items-center text-center justify-center py-4 w-full">
          
          <div className="flex items-center justify-center gap-6 w-full mb-8">
            
            {/* Left Wave Bars */}
            <div className="flex items-end gap-1.5 h-12 w-14 justify-end">
              {[0.4, 0.9, 0.6, 0.8, 0.5, 0.7].map((h, i) => (
                <motion.div
                  key={i}
                  animate={isListening ? { height: [`${h * 20}%`, `${h * 100}%`, `${h * 20}%`] } : { height: '15%' }}
                  transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.1 }}
                  className={`w-1 rounded-full ${isListening ? 'bg-cyan-500 glow-cyan-sm' : 'bg-slate-800'}`}
                />
              ))}
            </div>

            {/* Glowing Microphone Central Button */}
            <div className="relative flex items-center justify-center">
              {/* Pulsing Concentric Rings */}
              {isListening && (
                <>
                  <div className="absolute inset-0 bg-cyan-500/10 rounded-full scale-150 animate-pulse" />
                  <div className="absolute inset-0 bg-cyan-500/10 rounded-full scale-125 animate-ping" />
                </>
              )}
              <div className="absolute inset-0 bg-red-500/5 rounded-full scale-110" />
              
              <button
                onClick={handleMicClick}
                disabled={!isSupported}
                className={`relative z-10 w-28 h-28 rounded-full flex items-center justify-center shadow-lg transition-all border cursor-pointer ${
                  isListening 
                    ? 'bg-cyan-650 border-cyan-500 text-white scale-105 glow-cyan' 
                    : !isSupported
                      ? 'bg-slate-900 border-slate-800 text-slate-605 cursor-not-allowed'
                      : 'bg-white/[0.02] border-white/[0.1] text-slate-350 hover:border-red-500/30 hover:text-red-500 hover:bg-white/[0.04] glow-red-sm'
                }`}
              >
                {isListening ? (
                  <Mic className="w-12 h-12 stroke-[1.5] animate-pulse" />
                ) : !isSupported ? (
                  <MicOff className="w-12 h-12 stroke-[1.5]" />
                ) : (
                  <Mic className="w-12 h-12 stroke-[1.5]" />
                )}
              </button>
            </div>

            {/* Right Wave Bars */}
            <div className="flex items-end gap-1.5 h-12 w-14 justify-start">
              {[0.7, 0.5, 0.8, 0.6, 0.9, 0.4].map((h, i) => (
                <motion.div
                  key={i}
                  animate={isListening ? { height: [`${h * 20}%`, `${h * 100}%`, `${h * 20}%`] } : { height: '15%' }}
                  transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.1 }}
                  className={`w-1 rounded-full ${isListening ? 'bg-cyan-500 glow-cyan-sm' : 'bg-slate-800'}`}
                />
              ))}
            </div>

          </div>

          <h3 className="font-extrabold text-xl text-white uppercase tracking-wide">
            {isListening ? 'Listening...' : 'Press to Record'}
          </h3>
          <p className="text-[11px] text-slate-455 mt-1.5 max-w-[280px] leading-relaxed uppercase font-mono-telemetry tracking-wide">
            {isListening 
              ? 'Tapping again stops & runs triage analysis...' 
              : isSupported
                ? 'Speak emergency details to launch local triage analysis.'
                : 'Microphone speech recognition is not supported in this browser. Please type below.'
            }
          </p>

          {/* Subtitles card appearing when listening */}
          {isListening && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-[#0b0e14] border border-cyan-500/20 p-5 rounded-2xl mt-6 max-w-sm w-full shadow-lg min-h-[4.5rem] flex flex-col items-center justify-center text-center text-xs text-cyan-400 font-mono-telemetry"
            >
              <span className="text-[8px] text-slate-500 uppercase tracking-widest block mb-1">Live Feed Transcript</span>
              <p className="italic">"{spokenText || 'Start speaking now...'}"</p>
            </motion.div>
          )}

          {/* Error alerts */}
          {errorMessage && (
            <div className="mt-6 bg-red-950/45 border border-red-500/20 text-red-400 p-3 rounded-xl text-[10px] uppercase font-mono-telemetry tracking-wider">
              {errorMessage}
            </div>
          )}
        </div>

        {/* Example Phrases Bullet Card Layout */}
        {!isListening && (
          <div className="w-full space-y-3">
            <h4 className="text-[10px] font-black text-slate-500 font-mono-telemetry tracking-widest uppercase">Select Scenario Pre-set</h4>
            <div className="bg-white/[0.02] border border-white/[0.05] rounded-3xl p-5 space-y-3.5 shadow-sm">
              {EXAMPLE_PHRASES.map((phrase, i) => (
                <button
                  key={i}
                  onClick={() => handlePhraseClick(phrase)}
                  className="w-full text-left py-2 px-1 text-xs text-slate-300 hover:text-red-400 font-semibold flex items-center gap-2.5 transition-all cursor-pointer group"
                >
                  <span className="w-1.5 h-1.5 bg-red-500 group-hover:bg-red-400 rounded-full shrink-0" />
                  <span className="leading-relaxed">{phrase}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Text alternative */}
        {!isListening && (
          <div className="w-full space-y-3">
            <h4 className="text-[10px] font-black text-slate-500 font-mono-telemetry tracking-widest uppercase">Telemetry Manual Input</h4>
            <form onSubmit={handleManualSubmit} className="flex gap-2.5 w-full">
              <input
                type="text"
                value={typedText}
                onChange={(e) => setTypedText(e.target.value)}
                placeholder="Type emergency description (e.g. car accident, burns, etc.)"
                className="flex-1 glass-input px-4 py-3.5 text-xs outline-none font-semibold"
              />
              <button
                type="submit"
                disabled={!typedText.trim()}
                className="bg-red-650 hover:bg-red-750 disabled:opacity-50 text-white p-3.5 rounded-2xl flex items-center justify-center transition-colors shadow-md cursor-pointer glow-red-sm"
              >
                <ArrowRight className="w-4 h-4 stroke-[2.5]" />
              </button>
            </form>
          </div>
        )}

      </main>

      {/* Listening State Status Bar at Bottom */}
      {isListening && (
        <div className="mx-6 p-4 bg-cyan-950/40 border border-cyan-500/25 rounded-2xl flex items-center justify-between shadow-md glow-cyan-sm font-mono-telemetry">
          <div className="flex items-center gap-2.5">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500"></span>
            </span>
            <span className="text-[10px] text-cyan-400 font-extrabold uppercase tracking-widest">Listening Live Feed</span>
          </div>
          <Volume2 className="w-4 h-4 text-cyan-400 animate-pulse" />
        </div>
      )}

    </div>
  );
}
