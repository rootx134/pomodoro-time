"use client";
import { useRef, useEffect, useCallback, useState } from "react";
import { createPortal } from "react-dom";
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
import { PipOverlay } from "@/components/pip/PipOverlay";
import { DEFAULT_BG, getBgStyle } from "@/lib/backgrounds";
import { StatsPopover } from "@/components/stats/StatsPopover";
import { SettingsPanel } from "@/components/settings/SettingsPanel";

export function PomodoroApp() {
  const [settings, setSettings] = useLocalStorage<TimerSettings>("pomo_settings", DEFAULT_SETTINGS);
  const [dimLevel, setDimLevel] = useLocalStorage<number>("pomo_dim", 40);
  const [displayMode, setDisplayMode] = useLocalStorage<DisplayMode>("pomo_display", "pomodoro");
  const [bgId, setBgId] = useLocalStorage<string>("pomo_bg", DEFAULT_BG);
  const [bgSource, setBgSource] = useLocalStorage<"video" | "image">("pomo_bg_source", "video");
  const [showUnmute, setShowUnmute] = useState(false);
  const [clockTick, setClockTick] = useState(0);

  // slot that holds the player host node (YouTube stays in the main background)
  const mainSlotRef = useRef<HTMLDivElement | null>(null);

  const { requestPermission, notify } = useNotification();
  const { play: playBell } = useBellSound();
  const { isFullscreen, toggle: toggleFullscreen } = useFullscreen();

  const handleComplete = useCallback((mode: TimerMode) => {
    playBell();
    notify(mode);
    if (mode === "pomodoro") recordPomodoro();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const timer = useTimer(settings, handleComplete);
  const { todayStats, weekStats, recordPomodoro } = useStats(Math.round(settings.pomodoro / 60));
  const queue = useYouTubeQueue();

  const onVideoEnded = useCallback(() => {
    const next = queue.playNext();
    if (next) ytPlayer.controls.loadVideo(next.id);
    else ytPlayer.controls.seekTo(0);
  }, [queue]); // eslint-disable-line react-hooks/exhaustive-deps

  const onVideoError = useCallback(() => {
    if (queue.currentVideo) queue.removeVideo(queue.currentVideo.id);
    const next = queue.playNext();
    if (next) ytPlayer.controls.loadVideo(next.id);
  }, [queue]); // eslint-disable-line react-hooks/exhaustive-deps

  const ytPlayer = useYouTubePlayer(queue.currentVideo?.id ?? null, mainSlotRef, {
    onEnded: onVideoEnded,
    onError: onVideoError,
    onReady: () => setShowUnmute(true),
  });

  const pip = usePip();

  // sync timer status → youtube
  useEffect(() => {
    if (!ytPlayer.ready) return;
    if (timer.status === "running") ytPlayer.controls.play();
    else ytPlayer.controls.pause();
  }, [timer.status, ytPlayer.ready]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { requestPermission(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // re-render each second when in clock mode so the ring + time update
  useEffect(() => {
    if (displayMode !== "clock") return;
    const id = setInterval(() => setClockTick((t) => t + 1), 1000);
    return () => clearInterval(id);
  }, [displayMode]);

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

  const togglePip = useCallback(() => { pip.isActive ? pip.exit() : pip.enter(); }, [pip]);

  useKeyboardShortcuts({
    onPlayPause: handlePlayPause,
    onReset: timer.reset,
    onSkip: timer.skip,
    onFullscreen: toggleFullscreen,
    onPip: togglePip,
    onMute: handleToggleMute,
    onAdjustUp: () => timer.adjustTime(60),
    onAdjustDown: () => timer.adjustTime(-60),
  });

  const progress = timer.remaining / timer.totalSeconds;
  const clockProgress = (new Date().getSeconds()) / 60;
  void clockTick; // dependency for clock re-render

  return (
    <>
      {/* YouTube background — main slot lives here (stays in main window) */}
      <YouTubeBackground
        dimLevel={dimLevel}
        showPlaceholder={false}
        slotRef={mainSlotRef}
        imageStyle={bgSource === "image" ? getBgStyle(bgId) : null}
      />

      {/* True Document PiP — float a clock + image background above all windows */}
      {pip.isActive && pip.pipWindow &&
        createPortal(
          <div className="absolute inset-0" style={getBgStyle(bgId)}>
            <PipOverlay
              remaining={timer.remaining}
              totalSeconds={timer.totalSeconds}
              isRunning={timer.status === "running"}
              onPlayPause={handlePlayPause}
              onExit={pip.exit}
            />
          </div>,
          pip.pipWindow.document.body
        )}

      <UnmutePrompt
        show={showUnmute && !!queue.currentVideo}
        onUnmute={() => { ytPlayer.controls.unmute(); setShowUnmute(false); }}
      />

      <main className="relative z-10 flex min-h-screen items-center justify-center text-white">
        <div className="absolute top-5 left-5 right-5 flex items-center justify-between">
          <StatsPopover
            todayCount={todayStats.count}
            todayMinutes={todayStats.minutes}
            weekCount={weekStats.count}
            weekMinutes={weekStats.minutes}
          />
          <SettingsPanel
            settings={settings}
            dimLevel={dimLevel}
            bgId={bgId}
            bgSource={bgSource}
            onSelectBg={setBgId}
            onSelectBgSource={setBgSource}
            onSave={handleSaveSettings}
          />
        </div>

        {/* ring enclosing the control cluster — smaller & dimmer in clock mode */}
        <div
          className="relative flex items-center justify-center transition-all duration-500"
          style={{
            width: displayMode === "clock" ? "min(70vmin, 420px)" : "min(92vmin, 560px)",
            height: displayMode === "clock" ? "min(70vmin, 420px)" : "min(92vmin, 560px)",
          }}
        >
          <CircleProgress
            progress={displayMode === "clock" ? clockProgress : progress}
            className="absolute inset-0 drop-shadow-[0_2px_24px_rgba(0,0,0,0.35)] transition-opacity duration-500"
            style={{ opacity: displayMode === "clock" ? 0.4 : 0.6 }}
          />

          <div className="relative z-10 flex flex-col items-center gap-3 sm:gap-4 px-6 sm:px-12">
            <ModeToggle
              mode={displayMode}
              onChange={setDisplayMode}
              onPip={togglePip}
              onFullscreen={toggleFullscreen}
              isPipActive={pip.isActive}
              isFullscreen={isFullscreen}
            />

            {displayMode === "pomodoro" && (
              <p className="text-base font-semibold tracking-[0.3em] text-white/30 uppercase -mb-2">
                {MODE_LABELS[timer.mode]}
              </p>
            )}

            <div className="drop-shadow-[0_2px_20px_rgba(0,0,0,0.45)]">
              <TimerDisplay
                remaining={timer.remaining}
                isRunning={timer.status === "running"}
                isClockMode={displayMode === "clock"}
              />
            </div>

            {displayMode === "pomodoro" && <TimeAdjuster onAdjust={timer.adjustTime} />}
            {displayMode === "pomodoro" && (
              <TimerControls status={timer.status} onReset={timer.reset} onPlayPause={handlePlayPause} onSkip={timer.skip} />
            )}
            {displayMode === "pomodoro" && <SessionDots count={timer.sessionCount} interval={settings.longBreakInterval} />}
          </div>
        </div>
      </main>

      <YouTubeQueue
        videos={queue.videos}
        currentIndex={queue.currentIndex}
        shuffleMode={queue.shuffleMode}
        volume={ytPlayer.volume}
        muted={ytPlayer.muted}
        videoCurrent={ytPlayer.videoProgress.current}
        videoDuration={ytPlayer.videoProgress.duration}
        onSeek={ytPlayer.controls.seekTo}
        onAdd={queue.addVideos}
        onRemove={queue.removeVideo}
        onReorder={queue.reorder}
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
