import { FC, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useAudio } from "../audio/audio.hooks";
import { AUDIO_PATHS } from "../audio/audio.utils";
import Title from "../components/title.component";
import { Journey2026 } from "./journey/journey-2026.component";
import styles from "./App2026.module.css";

const createDistortionCurve = (amount: number) => {
  const samples = 44100;
  const curve = new Float32Array(samples);

  for (let i = 0; i < samples; i += 1) {
    const input = (i * 2) / samples - 1;
    curve[i] = ((1 + amount) * input) / (1 + amount * Math.abs(input));
  }

  return curve;
};

const App2026: FC = () => {
  const [introPhase, setIntroPhase] = useState<"title" | "static" | "story">(
    "title"
  );
  const [interactionLocked, setInteractionLocked] = useState(true);
  const { audioRefs, playSong } = useAudio(AUDIO_PATHS);
  const krampusSourceUrl = audioRefs.krampus.current.src;

  useEffect(() => {
    const christmasEveAudio = audioRefs["8bitChristmasEveSarajevo"].current;
    const krampus8BitAudio = audioRefs["8bitKrampus"].current;
    krampus8BitAudio.loop = true;
    
    const playKrampus8Bit = () => {
      void playSong(krampus8BitAudio, christmasEveAudio);
    };

    christmasEveAudio.addEventListener("ended", playKrampus8Bit);
    
    // Also try to play krampus when christmas eve finishes (backup in case event doesn't fire)
    let checkAudioPlayback: number | undefined;
    const startAudioCheck = () => {
      checkAudioPlayback = window.setInterval(() => {
        if (christmasEveAudio.currentTime > 0 && christmasEveAudio.ended) {
          playKrampus8Bit();
          if (checkAudioPlayback !== undefined) {
            clearInterval(checkAudioPlayback);
          }
        }
      }, 100);
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setIntroPhase("story");
      setInteractionLocked(false);
      void playSong(christmasEveAudio, audioRefs.krampus.current, false);
      startAudioCheck();
      return () => {
        christmasEveAudio.removeEventListener("ended", playKrampus8Bit);
        if (checkAudioPlayback !== undefined) {
          clearInterval(checkAudioPlayback);
        }
      };
    }

    const audioContext = new window.AudioContext();
    const krampusAudio = new Audio(krampusSourceUrl);
    krampusAudio.loop = true;

    const krampusSource = audioContext.createMediaElementSource(krampusAudio);
    const krampusFade = audioContext.createGain();
    krampusFade.gain.value = 1;

    const dryVolume = audioContext.createGain();
    dryVolume.gain.value = 0.7;

    const krampusVolume = audioContext.createGain();
    krampusVolume.gain.value = 0;

    const distortion = audioContext.createWaveShaper();
    distortion.curve = createDistortionCurve(12);
    distortion.oversample = "4x";

    const masterVolume = audioContext.createGain();
    masterVolume.gain.value = 0.7;

    krampusSource.connect(krampusFade);
    krampusFade.connect(dryVolume);
    dryVolume.connect(masterVolume);
    krampusFade.connect(krampusVolume);
    krampusVolume.connect(distortion);
    distortion.connect(masterVolume);

    const noiseBuffer = audioContext.createBuffer(
      1,
      audioContext.sampleRate,
      audioContext.sampleRate
    );
    const noiseData = noiseBuffer.getChannelData(0);

    for (let i = 0; i < noiseData.length; i += 1) {
      noiseData[i] = Math.random() * 2 - 1;
    }

    const noiseSource = audioContext.createBufferSource();
    noiseSource.buffer = noiseBuffer;
    noiseSource.loop = true;

    const staticFilter = audioContext.createBiquadFilter();
    staticFilter.type = "bandpass";
    staticFilter.frequency.value = 1800;
    staticFilter.Q.value = 0.6;

    const staticVolume = audioContext.createGain();
    staticVolume.gain.value = 0;

    const staticModulator = audioContext.createGain();
    staticModulator.gain.value = 0;

    noiseSource.connect(staticFilter);
    staticFilter.connect(staticVolume);
    staticVolume.connect(distortion);
    staticFilter.connect(staticModulator);
    staticModulator.connect(krampusVolume.gain);
    masterVolume.connect(audioContext.destination);

    void audioContext.resume().catch((error) => {
      console.debug("TV intro audio playback was blocked:", error);
    });
    void krampusAudio.play().catch((error) => {
      console.debug("Krampus intro audio playback was blocked:", error);
    });

    let soundStopTimer: number | undefined;
    let soundStopped = false;
    let noiseStarted = false;
    const stopIntroAudio = () => {
      if (soundStopped) {
        return;
      }

      soundStopped = true;
      krampusAudio.pause();
      krampusAudio.currentTime = 0;
      if (noiseStarted) {
        noiseSource.stop();
      }
      void audioContext.close().catch((error) => {
        console.debug("Failed to close TV intro audio:", error);
      });
    };

    const staticTimer = window.setTimeout(() => {
      setIntroPhase("static");
      noiseSource.start();
      noiseStarted = true;

      const transitionStart = audioContext.currentTime;
      const transitionEnd = transitionStart + 1.5;
      const krampusFadeStart = transitionEnd - 0.5;
      dryVolume.gain.setValueAtTime(dryVolume.gain.value, transitionStart);
      dryVolume.gain.linearRampToValueAtTime(0, transitionEnd);
      krampusVolume.gain.setValueAtTime(0, transitionStart);
      krampusVolume.gain.linearRampToValueAtTime(0.45, transitionEnd);
      krampusFade.gain.setValueAtTime(1, krampusFadeStart);
      krampusFade.gain.linearRampToValueAtTime(0, transitionEnd);
      staticVolume.gain.setValueAtTime(0, transitionStart);
      staticVolume.gain.linearRampToValueAtTime(0.055, transitionEnd);
      staticModulator.gain.setValueAtTime(0, transitionStart);
      staticModulator.gain.linearRampToValueAtTime(0.7, transitionEnd);
    }, 1500);

    const revealTimer = window.setTimeout(() => {
      setIntroPhase("story");
      masterVolume.gain.setTargetAtTime(0, audioContext.currentTime, 0.15);
      soundStopTimer = window.setTimeout(stopIntroAudio, 750);
    }, 3000);

    const soundtrackTimer = window.setTimeout(() => {
      void playSong(christmasEveAudio, audioRefs.krampus.current, false);
      startAudioCheck();
    }, 2750);

    return () => {
      window.clearTimeout(staticTimer);
      window.clearTimeout(revealTimer);
      window.clearTimeout(soundtrackTimer);
      if (soundStopTimer !== undefined) {
        window.clearTimeout(soundStopTimer);
      }
      if (checkAudioPlayback !== undefined) {
        clearInterval(checkAudioPlayback);
      }
      christmasEveAudio.removeEventListener("ended", playKrampus8Bit);
      stopIntroAudio();
    };
  }, [
    audioRefs["8bitChristmasEveSarajevo"],
    audioRefs["8bitKrampus"],
    audioRefs.krampus,
    krampusSourceUrl,
    playSong,
  ]);

  return (
    <>
      <main
        className={`${styles.app2026} ${
          introPhase === "title" ? styles.titlePhase : ""
        }`}
        aria-label="2026 story"
      >
        {introPhase !== "story" && (
          <div className={styles.introTitle}>
            <Title title="> Santa Lizzy." />
          </div>
        )}
        {introPhase !== "title" && (
          <>
            <div
              className={`${styles.story} ${
                introPhase === "story" ? styles.revealed : ""
              }`}
            >
              <Journey2026 audioRefs={audioRefs} playSong={playSong} />
            </div>
            <div
              className={`${styles.staticScreen} ${
                introPhase === "static" ? styles.staticScreenActive : ""
              } ${introPhase === "story" ? styles.staticScreenOff : ""}`}
              onAnimationEnd={() => setInteractionLocked(false)}
              aria-hidden="true"
            />
          </>
        )}
      </main>
      {interactionLocked &&
        createPortal(
          <div
            className={styles.interactionBlocker}
            aria-hidden="true"
          />,
          document.body
        )}
    </>
  );
};

export default App2026;
