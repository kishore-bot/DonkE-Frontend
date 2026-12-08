import { useEffect, useRef } from 'react';
import { getMixer } from '../../../shared/audio/engine';

/**
 * A live level for the player's own microphone, so they can see that they are
 * being picked up before blaming the connection. One analyser read per frame,
 * written straight to a CSS variable (no React render per frame).
 */
export function MicMeter({ stream, compact = false }: { stream?: MediaStream; compact?: boolean }) {
  const bar = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const mixer = getMixer();
    const node = bar.current;
    if (!stream || !mixer || !node || !stream.getAudioTracks().length) return;
    const { context } = mixer;
    void context.resume().catch(() => {});
    const source = context.createMediaStreamSource(stream);
    const analyser = context.createAnalyser();
    analyser.fftSize = 512;
    // Pulled through a silent gain, so the analyser runs without being heard.
    const sink = context.createGain();
    sink.gain.value = 0;
    source.connect(analyser).connect(sink).connect(context.destination);
    const samples = new Float32Array(analyser.fftSize);
    let frame = 0;
    const draw = () => {
      analyser.getFloatTimeDomainData(samples);
      let sum = 0;
      for (const value of samples) sum += value * value;
      // RMS to a 0–1 level; speech sits around 0.02–0.2 RMS.
      const level = Math.min(1, Math.sqrt(sum / samples.length) * 6);
      node.style.setProperty('--level', level.toFixed(2));
      node.dataset.speaking = String(level > 0.12);
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      source.disconnect();
      analyser.disconnect();
      sink.disconnect();
    };
  }, [stream]);
  return <span ref={bar} className={compact ? 'mic-meter mic-meter-compact' : 'mic-meter'} role="presentation" aria-hidden="true"><i /></span>;
}
