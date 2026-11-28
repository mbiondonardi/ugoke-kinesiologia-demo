import React, { useState, useRef, useEffect } from 'react';
import { Play, Square, Volume2 } from 'lucide-react';
import { audioScripts, moduleAudioTracks } from '../../data/modulesData';

export default function AudioGuideBanner({ tabId, tabTitle, tabSubtitle, speech }) {
  const { speak, stop: stopSpeech, isSpeaking, currentTab } = speech;
  const scriptText = audioScripts[tabId];
  const audioSrc = moduleAudioTracks[tabId];

  const [audioFailed, setAudioFailed] = useState(false);
  const [isPlayingAudioFile, setIsPlayingAudioFile] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const audioRef = useRef(null);

  // Podcast grabado detectado al compilar; si no se puede cargar, se usa la voz sintetizada
  const hasCustomAudio = Boolean(audioSrc) && !audioFailed;

  useEffect(() => {
    const audio = audioRef.current;
    return () => audio?.pause();
  }, []);

  const handlePlay = () => {
    stopSpeech();
    if (hasCustomAudio && audioRef.current) {
      audioRef.current.play().catch(() => {
        // Si el navegador no deja reproducir el archivo, se usa la voz sintetizada
        speak(scriptText, tabId);
      });
    } else {
      speak(scriptText, tabId);
    }
  };

  const handleStop = () => {
    if (audioRef.current && isPlayingAudioFile) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    stopSpeech();
  };

  const isPlayingThisTab = (isSpeaking && currentTab === tabId) || isPlayingAudioFile;

  const formatTime = (timeInSeconds) => {
    if (!Number.isFinite(timeInSeconds) || timeInSeconds <= 0) return '0:00';
    const m = Math.floor(timeInSeconds / 60);
    const s = Math.floor(timeInSeconds % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className="no-print flex items-center gap-4 px-1">
      {hasCustomAudio && (
        <audio
          ref={audioRef}
          src={audioSrc}
          preload="metadata"
          onPlay={() => setIsPlayingAudioFile(true)}
          onPause={() => setIsPlayingAudioFile(false)}
          onEnded={() => {
            setIsPlayingAudioFile(false);
            setCurrentTime(0);
          }}
          onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
          onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
          onError={() => setAudioFailed(true)}
        />
      )}

      <button
        type="button"
        onClick={isPlayingThisTab ? handleStop : handlePlay}
        aria-label={isPlayingThisTab ? 'Detener el audio' : `Escuchar: ${tabSubtitle || tabTitle || 'este módulo'}`}
        className={`w-14 h-14 shrink-0 rounded-full flex items-center justify-center transition active:scale-95 ${
          isPlayingThisTab
            ? 'bg-rose-600 hover:bg-rose-700 text-white'
            : 'bg-ugoke-600 hover:bg-ugoke-700 text-white dark:bg-ugoke-200 dark:hover:bg-ugoke-100 dark:text-ugoke-950'
        }`}
      >
        {isPlayingThisTab
          ? <Square className="w-5 h-5" aria-hidden="true" />
          : <Play className="w-6 h-6 ml-0.5" aria-hidden="true" />}
      </button>

      <div>
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-bold text-sm text-slate-900 dark:text-white">
            {tabTitle || 'Escuchá este módulo'}
          </span>

          {isPlayingThisTab && (
            <div className="flex items-center gap-0.5 h-4 ml-1" aria-hidden="true">
              <span className="w-1 bg-ugoke-400 rounded-full animate-bounce h-3"></span>
              <span className="w-1 bg-ugoke-600 rounded-full animate-bounce h-4" style={{ animationDelay: '150ms' }}></span>
              <span className="w-1 bg-ugoke-300 rounded-full animate-bounce h-2" style={{ animationDelay: '300ms' }}></span>
            </div>
          )}
        </div>

        {tabSubtitle && (
          <p className="text-xs text-slate-800 dark:text-slate-200">{tabSubtitle}</p>
        )}

        {isPlayingAudioFile && duration > 0 && (
          <div className="flex items-center gap-2 mt-1 text-2xs font-semibold text-ugoke-700 dark:text-ugoke-200">
            <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{formatTime(currentTime)} / {formatTime(duration)}</span>
          </div>
        )}
      </div>
    </div>
  );
}
