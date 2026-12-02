/* One sound at a time across the whole app. Components read which key is playing via usePlayingKey(). */
import { useSyncExternalStore } from 'react';

let ctx = null;
let current = null;
let playingKey = null;
const listeners = new Set();
const emit = () => listeners.forEach((l) => l());

export function audioContext() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function stop() {
  if (!current) return;
  const entry = current;
  current = null;
  playingKey = null;
  entry.src.onended = null;
  try { entry.src.stop(); } catch { /* already stopped */ }
  emit();
  entry.onEnd?.();
}

function play(key, buffer, onEnd) {
  stop();
  const c = audioContext();
  const src = c.createBufferSource();
  src.buffer = buffer;
  src.connect(c.destination);
  const entry = { src, onEnd };
  src.onended = () => {
    if (current !== entry) return;
    current = null;
    playingKey = null;
    emit();
    onEnd?.();
  };
  src.start();
  current = entry;
  playingKey = key;
  emit();
}

/* Starts `key` (stopping anything else), or stops it if it is already playing. Returns true when it started. */
export async function toggle(key, load, onEnd) {
  if (playingKey === key) { stop(); return false; }
  audioContext(); /* unlock audio inside the click, before the await */
  const buffer = await load();
  play(key, buffer, onEnd);
  return true;
}

const subscribe = (l) => { listeners.add(l); return () => listeners.delete(l); };
export const usePlayingKey = () => useSyncExternalStore(subscribe, () => playingKey);
