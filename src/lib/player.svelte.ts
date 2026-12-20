/**
 * Der eine Audio-Player der App.
 *
 * - Genau ein <audio>-Element für die ganze App (iOS mag keine wechselnden Elemente).
 * - Media Session: Titel, Kursname und Steuerung auf dem Sperrbildschirm.
 * - Die Position wird pro Aufnahme lokal gespeichert (progress.svelte.ts).
 *
 * Wichtig für iOS: play() muss direkt im Tipp-Ereignis aufgerufen werden,
 * ohne vorheriges await. Deshalb steht die Audio-Adresse schon im Katalog.
 */
import { config } from '../config';
import { flushProgress, getPosition, markFinished, setPosition } from './progress.svelte';
import type { Recording } from './types';

export const SKIP_SEC = 15;

export const player = $state({
  current: null as Recording | null,
  playing: false,
  /** Wartet auf Daten (Start, Spulen, schlechtes Netz) */
  loading: false,
  position: 0,
  duration: 0,
  error: '',
});

let audio: HTMLAudioElement | null = null;
/** Gewünschte Startposition, bis das Audio bereit ist (iOS ignoriert frühes Spulen gern) */
let pendingSeek: number | null = null;

const ms = typeof navigator !== 'undefined' && 'mediaSession' in navigator ? navigator.mediaSession : null;

function el(): HTMLAudioElement {
  if (audio) return audio;
  const a = document.createElement('audio');
  a.preload = 'metadata';
  a.setAttribute('x-webkit-airplay', 'allow');
  document.body.appendChild(a); // ohne „controls“ unsichtbar
  audio = a;

  a.addEventListener('loadedmetadata', () => {
    updateDuration();
    if (pendingSeek !== null) a.currentTime = pendingSeek;
    updatePositionState();
  });
  a.addEventListener('durationchange', updateDuration);
  a.addEventListener('timeupdate', () => {
    if (!player.current) return;
    if (pendingSeek !== null) {
      // Erst übernehmen, wenn das Spulen zur gespeicherten Stelle wirklich geklappt hat
      if (Math.abs(a.currentTime - pendingSeek) > 2) return;
      pendingSeek = null;
    }
    player.position = a.currentTime;
    setPosition(player.current.id, a.currentTime);
  });
  a.addEventListener('play', () => {
    player.playing = true;
    player.error = '';
    if (ms) ms.playbackState = 'playing';
  });
  a.addEventListener('playing', () => {
    player.loading = false;
    // iOS setzt beim ersten Start manchmal auf 0 zurück – nochmal spulen
    if (pendingSeek !== null && Math.abs(a.currentTime - pendingSeek) > 2) a.currentTime = pendingSeek;
    updatePositionState();
  });
  a.addEventListener('pause', () => {
    player.playing = false;
    player.loading = false;
    if (ms) ms.playbackState = 'paused';
    save();
    updatePositionState();
  });
  a.addEventListener('waiting', () => (player.loading = true));
  a.addEventListener('canplay', () => {
    if (a.paused) player.loading = false;
  });
  a.addEventListener('seeked', () => {
    save();
    updatePositionState();
  });
  a.addEventListener('ended', () => {
    player.playing = false;
    player.position = player.duration;
    if (player.current) markFinished(player.current.id);
    if (ms) ms.playbackState = 'paused';
  });
  a.addEventListener('error', () => {
    if (!a.getAttribute('src')) return; // nach close()
    player.playing = false;
    player.loading = false;
    player.error = errorText(a.error);
  });

  setupMediaSession();
  // Beim Wegwechseln / Schließen sofort speichern
  document.addEventListener('visibilitychange', () => document.visibilityState === 'hidden' && save());
  window.addEventListener('pagehide', save);
  return a;
}

function errorText(err: MediaError | null): string {
  if (err?.code === MediaError.MEDIA_ERR_NETWORK)
    return 'Die Aufnahme konnte nicht geladen werden. Bitte prüf deine Internetverbindung und versuch es noch einmal.';
  if (err?.code === MediaError.MEDIA_ERR_SRC_NOT_SUPPORTED)
    return 'Diese Aufnahme ist gerade nicht erreichbar. Bitte versuch es später noch einmal.';
  return 'Beim Abspielen ist etwas schiefgegangen. Bitte versuch es noch einmal.';
}

function updateDuration() {
  const d = audio?.duration;
  if (d && Number.isFinite(d)) player.duration = d;
}

function save() {
  // Nach dem Ende nicht die Schlussposition speichern – markFinished hat schon zurückgesetzt
  if (player.current && audio && pendingSeek === null && !audio.ended)
    setPosition(player.current.id, audio.currentTime, true);
  flushProgress();
}

function updatePositionState() {
  if (!ms || !audio || !('setPositionState' in ms)) return;
  const duration = player.duration;
  if (!duration || !Number.isFinite(duration)) return;
  try {
    ms.setPositionState({
      duration,
      playbackRate: audio.playbackRate || 1,
      position: Math.min(Math.max(0, pendingSeek ?? audio.currentTime), duration),
    });
  } catch {
    // ältere Browser: ohne Fortschrittsbalken auf dem Sperrbildschirm
  }
}

function setupMediaSession() {
  if (!ms) return;
  const handlers: [MediaSessionAction, MediaSessionActionHandler | null][] = [
    ['play', () => play()],
    ['pause', () => pause()],
    ['seekbackward', (d) => skip(-(d.seekOffset || SKIP_SEC))],
    ['seekforward', (d) => skip(d.seekOffset || SKIP_SEC)],
    ['seekto', (d) => d.seekTime != null && seek(d.seekTime)],
    // Kein „vorheriger/nächster Titel“ – so zeigt iOS die Spul-Tasten an
    ['previoustrack', null],
    ['nexttrack', null],
  ];
  for (const [action, handler] of handlers) {
    try {
      ms.setActionHandler(action, handler);
    } catch {
      // Aktion wird von diesem Browser nicht unterstützt
    }
  }
}

function setMetadata(rec: Recording) {
  if (!ms || typeof MediaMetadata === 'undefined') return;
  const art = (size: number) => ({
    src: new URL(`icons/icon-${size}.png`, document.baseURI).href,
    sizes: `${size}x${size}`,
    type: 'image/png',
  });
  ms.metadata = new MediaMetadata({
    title: rec.title,
    artist: config.leaderName,
    album: config.courseName,
    artwork: [art(192), art(512)],
  });
}

/** Aufnahme in den Player legen (spielt noch nicht). Gleiche Aufnahme → nichts tun. */
export function load(rec: Recording) {
  if (player.current?.id === rec.id) return;
  const a = el();
  save();

  player.current = rec;
  player.playing = false;
  player.loading = false;
  player.duration = rec.durationSec;
  player.error = '';

  let start = getPosition(rec.id);
  if (start > rec.durationSec - 10) start = 0; // fast am Ende → von vorne
  player.position = start;
  pendingSeek = start > 0 ? start : null;

  if (!rec.audioUrl) {
    player.error = 'Für diese Übung gibt es noch keine Aufnahme.';
    a.removeAttribute('src');
    a.load(); // eine evtl. laufende andere Aufnahme anhalten
    if (ms) ms.metadata = null;
    return;
  }
  a.src = rec.audioUrl;
  setMetadata(rec);
}

export function play() {
  const a = el();
  if (!player.current || !a.getAttribute('src')) return;
  player.loading = true;
  player.error = '';
  a.play().catch((err: DOMException) => {
    player.loading = false;
    if (err.name === 'AbortError') return; // durch neue Aufnahme/Pause abgelöst
    player.error =
      err.name === 'NotAllowedError'
        ? 'Tippe bitte noch einmal auf Abspielen.'
        : 'Die Aufnahme lässt sich gerade nicht abspielen. Bitte versuch es noch einmal.';
  });
}

export function pause() {
  audio?.pause();
}

export function toggle() {
  if (player.playing) pause();
  else play();
}

export function seek(sec: number) {
  if (!player.current) return;
  const t = Math.min(Math.max(0, sec), player.duration || player.current.durationSec);
  player.position = t;
  const a = el();
  if (a.readyState < HTMLMediaElement.HAVE_METADATA) {
    pendingSeek = t; // wird nach dem Laden angewendet
    setPosition(player.current.id, t, true);
    return;
  }
  pendingSeek = null;
  a.currentTime = t;
  updatePositionState();
}

export function skip(deltaSec: number) {
  seek((pendingSeek ?? audio?.currentTime ?? player.position) + deltaSec);
}

/** Übung beenden: anhalten, Position speichern, Mini-Player ausblenden */
export function close() {
  if (!audio) return;
  audio.pause();
  save();
  audio.removeAttribute('src');
  audio.load();
  pendingSeek = null;
  player.current = null;
  player.playing = false;
  player.loading = false;
  player.error = '';
  if (ms) {
    ms.metadata = null;
    ms.playbackState = 'none';
  }
}
