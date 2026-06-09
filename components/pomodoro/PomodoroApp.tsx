"use client";
import { useRef, useEffect, useCallback } from "react";
import { useTimer, TimerSettings, DEFAULT_SETTINGS } from "@/hooks/useTimer";
import { useYouTubePlayer } from "@/hooks/useYouTubePlayer";
import { useYouTubeQueue } from "@/hooks/useYouTubeQueue";
import { usePip } from "@/hooks/usePip";
import { useFullscreen } from "@/hooks/useFullscreen";
import { useBellSound } from "@/hooks/useBellSound";
import { useNotification } from "@/hooks/useNotification";
import { useKeyboardShortcuts } from "@/hooks/useKeyboardShortcuts";
import { useStats } from "@/hooks/useStats";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { TimerMode, MODE_LABELS } from "@/lib/timer";

import { CircleProgress } from "./CircleProgress";
import { TimerDisplay } from "./TimerDisplay";
import { ModeToggle, DisplayMode } from "./ModeToggle";
import { TimeAdjuster } from "./TimeAdjuster";
import { TimerControls } from "./TimerControls";
import { SessionDots } from "./SessionDots";
import { YouTubeBackground } from "@/components/youtube/YouTubeBackground";
import { YouTubeQueue } from "@/components/youtube/YouTubeQueue";
import { UnmutePrompt } from "@/components/youtube/UnmutePrompt";
import { PipFloating } from "@/components/pip/PipFloating";
import { StatsPopover } from "@/components/stats/StatsPopover";
import { SettingsPanel } from "@/components/settings/SettingsPanel";

export function PomodoroApp() {
  const [settings, setSettings] = useLocalStorage<TimerSettings>("pomo_settings", DEFAULT_SETTINGS);
  const [dimLevel, setDimLevel] = useLocalStorage<number>("pomo_dim", 40);
  const [displayMode, setDisplayMode] = useLocalStorage<DisplayMode>("pomo_display", "pomodoro");
  const [showUnmute, setShowUnmute] = useLocalStorage<boolean>("pomo_muted_prompt", false);

  const playerContainerRef = useRef<HTMLDivElement>(null);

  const { requestPermission, notify } = useNotification();
  const { play: playBell } = useBellSound();
  const { isFullscreen, toggle: toggleFullscreen } = useFullscreen();
  const pip = usePip();

  const handleComplete = useCallback((mode: TimerMode) => {
    playBell();
    notify(mode);
    if (mode === "pomodoro") recordPomodoro();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const timer = useTimer(settings, handleComplete);

  const { todayStats, weekStats, recordPomodoro } = useStats(
    Math.round(settings.pomodoro / 60)
  );

  const queue = useYouTubeQueue();

  const onVideoEnded = useCallback(() => {
    const next = queue.playNext();
    if (next) ytPlayer.controls.loadVideo(next.id);
    else ytPlayer.controls.seekTo(0); // replay if only 1
  }, [queue]); // eslint-disable-line react-hooks/exhaustive-deps

  const onVideoError = useCallback(() => {
    if (queue.currentVideo) queue.removeVideo(queue.currentVideo.id);
    const next = queue.playNext();
    if (next) ytPlayer.controls.loadVideo(next.id);
  }, [queue]); // eslint-disable-line react-hooks/exhaustive-deps

  const ytPlayer = useYouTubePlayer(
    playerContainerRef,
    queue.currentVideo?.id ?? null,
    {
      onEnded: onVideoEnded,
      onError: onVideoError,
      onReady: () => setShowUnmute(true),
    }
  );

  // sync timer status → youtube
  useEffect(() => {
    if (!ytPlayer.ready) return;
    if (timer.status === "running") ytPlayer.controls.play();
    else ytPlayer.controls.pause();
  }, [timer.status, ytPlayer.ready]); // eslint-disable-line react-hooks/exhaustive-deps

  // request notification permission on first interaction
  useEffect(() => { requestPermission(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handlePlayPause = useCallback(() => {
    if (timer.status === "running") timer.pause();
    else timer.start();
  }, [timer]);

  const handleToggleMute = useCallback(() => {
    if (ytPlayer.muted) ytPlayer.controls.unmute();
    else ytPlayer.controls.mute();
  }, [ytPlayer]);

  const handleSaveSettings = useCallback((s: TimerSettings, dim: number) => {
    setSettings(s);
    setDimLevel(dim);
    timer.switchMode(timer.mode);
  }, [timer, setSettings, setDimLevel]); // eslint-disable-line react-hooks/exhaustive-deps

  useKeyboardShortcuts({
    onPlayPause: handlePlayPause,
    onReset: timer.reset,
    onSkip: timer.skip,
    onFullscreen: toggleFullscreen,
    onPip: () => pip.isActive ? pip.exit() : pip.enter(),
    onMute: handleToggleMute,
    onAdjustUp: () => timer.adjustTime(60),
    onAdjustDown: () => timer.adjustTime(-60),
  });

  const progress = timer.remaining / timer.totalSeconds;

  return (
    <>
      {/* YouTube background */}
      <YouTubeBackground dimLevel={dimLevel} isPipActive={pip.isActive && !pip.isCssMode}>
        <div
          ref={playerContainerRef}
          className="absolute inset-0 w-full h-full pointer-events-none"
        />
      </YouTubeBackground>

      {/* CSS PiP floating */}
      {pip.isActive && pip.isCssMode && (
        <PipFloating
          remaining={timer.remaining}
          totalSeconds={timer.totalSeconds}
          isRunning={timer.status === "running"}
          onPlayPause={handlePlayPause}
          onExit={pip.exit}
        >
          <div ref={playerContainerRef} className="absolute inset-0 w-full h-full pointer-events-none" />
        </PipFloating>
      )}

      {/* Unmute prompt */}
      <UnmutePrompt
        show={showUnmute && !!queue.currentVideo}
        onUnmute={() => { ytPlayer.controls.unmute(); setShowUnmute(false); }}
      />

      {/* Main UI */}
      <main className="relative z-10 flex min-h-screen flex-col items-center justify-center gap-6 text-white">
        {/* top bar */}
        <div className="absolute top-5 left-5 right-5 flex items-center justify-between">
          <StatsPopover
            todayCount={todayStats.count}
            todayMinutes={todayStats.minutes}
            weekCount={weekStats.count}
            weekMinutes={weekStats.minutes}
          />
          <SettingsPanel settings={settings} dimLevel={dimLevel} onSave={handleSaveSettings} />
        </div>

        {/* mode toggle */}
        <ModeToggle
          mode={displayMode}
          onChange={setDisplayMode}
          onPip={() => pip.isActive ? pip.exit() : pip.enter()}
          onFullscreen={toggleFullscreen}
          isPipActive={pip.isActive}
          isFullscreen={isFullscreen}
          isPipSupported={pip.isSupported || true} // always show (css fallback)
        />

        {/* mode label */}
        {displayMode === "pomodoro" && (
          <p className="text-xs font-semibold tracking-[0.2em] text-white/50 uppercase -mb-4">
            {MODE_LABELS[timer.mode]}
          </p>
        )}

        {/* ring + timer */}
        <div className="relative flex items-center justify-center">
          <CircleProgress progress={displayMode === "clock" ? (new Date().getSeconds() / 60) : progress} size={340} />
          <div className="absolute inset-0 flex items-center justify-center">
            <TimerDisplay
              remaining={timer.remaining}
              isRunning={timer.status === "running"}
              isClockMode={displayMode === "clock"}
            />
          </div>
        </div>

        {/* adjuster */}
        {displayMode === "pomodoro" && (
          <TimeAdjuster onAdjust={timer.adjustTime} />
        )}

        {/* controls */}
        {displayMode === "pomodoro" && (
          <TimerControls
            status={timer.status}
            onReset={timer.reset}
            onPlayPause={handlePlayPause}
            onSkip={timer.skip}
          />
        )}

        {/* session dots */}
        {displayMode === "pomodoro" && (
          <SessionDots count={timer.sessionCount} interval={settings.longBreakInterval} />
        )}
      </main>

      {/* YouTube queue panel */}
      <YouTubeQueue
        videos={queue.videos}
        currentIndex={queue.currentIndex}
        shuffleMode={queue.shuffleMode}
        volume={ytPlayer.volume}
        muted={ytPlayer.muted}
        onAdd={queue.addVideos}
        onRemove={queue.removeVideo}
        onPlay={(i) => {
          queue.playAt(i);
          if (queue.videos[i]) ytPlayer.controls.loadVideo(queue.videos[i].id);
        }}
        onToggleShuffle={queue.toggleShuffle}
        onVolumeChange={ytPlayer.controls.setVolume}
        onToggleMute={handleToggleMute}
      />
    </>
  );
}
