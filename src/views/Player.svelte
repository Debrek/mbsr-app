<script lang="ts">
  import Icon from '../components/Icon.svelte';
  import Notice from '../components/Notice.svelte';
  import Seekbar from '../components/Seekbar.svelte';
  import { config } from '../config';
  import { formatTime } from '../lib/format';
  import { player, load, toggle, seek, SKIP_SEC } from '../lib/player.svelte';
  import { progress, setPosition } from '../lib/progress.svelte';
  import { href } from '../lib/router.svelte';
  import { offline } from '../lib/offline.svelte';
  import type { Catalog } from '../lib/types';

  let { catalog, id }: { catalog: Catalog; id: string } = $props();

  let recording = $derived(catalog.recordings.find((r) => r.id === id && r.visible));
  let category = $derived(catalog.categories.find((c) => c.id === recording?.categoryId));

  // Läuft gerade diese Aufnahme – oder eine andere (dann zeigen wir die gespeicherte Position)?
  let isCurrent = $derived(player.current?.id === id);
  let duration = $derived(isCurrent && player.duration ? player.duration : (recording?.durationSec ?? 0));
  let position = $derived(isCurrent ? player.position : Math.min(progress.positions[id] ?? 0, duration));
  let playing = $derived(isCurrent && player.playing);
  let loading = $derived(isCurrent && player.loading);
  let error = $derived(isCurrent ? player.error : '');
  let hasAudio = $derived(!!recording?.audioUrl);

  let dragValue = $state<number | null>(null);
  let shown = $derived(dragValue ?? position);

  $effect(() => {
    if (recording) document.title = recording.title;
  });

  function onPlay() {
    if (!recording) return;
    if (!isCurrent) load(recording);
    toggle(); // direkt im Tipp-Ereignis – wichtig für iOS
  }

  function seekTo(sec: number) {
    const t = Math.min(Math.max(0, sec), duration);
    if (isCurrent) seek(t);
    else setPosition(id, t, true);
  }
</script>

<div class="player">
  <a class="back" href={href.list}><Icon name="back" />Übungen</a>

  {#if recording}
    <div class="breath" aria-hidden="true">
      <div class={['ring', { paused: !playing }]}>
        <div class="ring-2"><div class="ring-3"></div></div>
      </div>
    </div>

    <p class="eyebrow">{category?.name}</p>
    <h1 class="title-l" tabindex="-1">{recording.title}</h1>
    <p class="by">Angeleitet von {config.leaderName}</p>
    {#if recording.description}<p class="desc">{recording.description}</p>{/if}

    <div class="progress">
      <Seekbar value={shown} max={duration} disabled={!hasAudio} oninput={(v) => (dragValue = v)} onchange={seekTo} />
      <div class="times" aria-hidden="true">
        <span>{formatTime(shown)}</span><span>−{formatTime(duration - shown)}</span>
      </div>
    </div>

    <div class="controls">
      <button class="skip" aria-label="{SKIP_SEC} Sekunden zurück" disabled={!hasAudio} onclick={() => seekTo(shown - SKIP_SEC)}>
        <Icon name="rewind" size={32} /><span class="skip-n" aria-hidden="true">{SKIP_SEC}</span>
      </button>
      <button
        class={['main', { loading }]}
        aria-label={playing ? 'Pause' : 'Abspielen'}
        aria-busy={loading}
        disabled={!hasAudio}
        onclick={onPlay}
      >
        <Icon name={playing ? 'pause' : 'play'} size={30} />
      </button>
      <button class="skip" aria-label="{SKIP_SEC} Sekunden vor" disabled={!hasAudio} onclick={() => seekTo(shown + SKIP_SEC)}>
        <Icon name="forward" size={32} /><span class="skip-n" aria-hidden="true">{SKIP_SEC}</span>
      </button>
    </div>

    <p class="status" role="status">
      {#if !hasAudio}
        Für diese Übung gibt es noch keine Aufnahme.
      {:else if error}
        {error}
      {:else if loading}
        Einen Moment, die Aufnahme lädt …
      {/if}
    </p>

    <div class="spacer"></div>
    {#if offline.saved[id]}
      <Notice icon="check" title="Offline gespeichert" text="Läuft auch ohne Internet und bei gesperrtem Bildschirm" />
    {:else}
      <Notice
        icon="check"
        title="Du kannst den Bildschirm sperren"
        text="Die Übung läuft weiter. Pause und Spulen gehen auch auf dem Sperrbildschirm."
      />
    {/if}
  {:else}
    <h1 class="title-l missing" tabindex="-1">Diese Übung gibt es nicht mehr</h1>
    <p class="muted">Vielleicht wurde sie von der Kursleitung ausgeblendet. Geh zurück zur Übersicht.</p>
  {/if}
</div>

<style>
  .player {
    flex: 1;
    display: flex;
    flex-direction: column;
  }
  .back {
    align-self: flex-start;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: var(--touch);
    margin-left: -6px;
    padding-right: 8px;
    font: 500 15px/1 var(--font-sans);
  }

  /* Atem-Kreis: pulsiert langsam, solange die Übung läuft */
  .breath {
    display: flex;
    justify-content: center;
    margin-top: 28px;
  }
  .ring {
    --size: min(260px, 64vw, 32dvh);
    width: var(--size);
    height: var(--size);
    border-radius: 50%;
    background: var(--c-accent-soft);
    display: flex;
    align-items: center;
    justify-content: center;
    animation: breathe 5s ease-in-out infinite alternate;
  }
  .ring.paused {
    animation-play-state: paused;
  }
  .ring-2 {
    width: 73%;
    height: 73%;
    border-radius: 50%;
    background: var(--c-accent-soft-2);
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .ring-3 {
    width: 63%;
    height: 63%;
    border-radius: 50%;
    background: var(--c-accent-soft-3);
  }
  @keyframes breathe {
    from {
      transform: scale(0.92);
    }
    to {
      transform: scale(1);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .ring {
      animation: none;
    }
  }

  .eyebrow {
    margin-top: 36px;
    text-align: center;
  }
  h1 {
    margin-top: 8px;
    text-align: center;
  }
  h1:focus {
    outline: none;
  }
  .by {
    margin-top: 8px;
    font: 400 15px/1.4 var(--font-sans);
    color: var(--c-text-muted);
    text-align: center;
  }

  .desc {
    margin-top: 12px;
    font: 400 15px/1.5 var(--font-sans);
    text-align: center;
    white-space: pre-line;
  }

  .progress {
    margin-top: 22px; /* 44-px-Tippfläche: Balken sitzt optisch bei 32 px wie im Entwurf */
  }
  .times {
    display: flex;
    justify-content: space-between;
    margin-top: -6px;
    font: 500 13px/1 var(--font-sans);
    color: var(--c-text-muted);
    font-variant-numeric: tabular-nums;
  }

  .controls {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 36px;
    margin-top: 22px;
  }
  .controls button {
    border: 0;
    padding: 0;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .controls button:disabled {
    opacity: 0.4;
    cursor: default;
  }
  .skip {
    position: relative;
    width: 56px;
    height: 56px;
    border-radius: 50%;
    background: none;
    color: var(--c-text);
  }
  .skip:hover:not(:disabled) {
    color: var(--c-accent);
  }
  .skip-n {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    padding-top: 1px;
    font: 600 9px/1 var(--font-sans);
  }
  .main {
    position: relative;
    width: 84px;
    height: 84px;
    border-radius: 50%;
    background: var(--c-accent);
    color: var(--c-on-accent);
    transition: background-color 0.15s var(--ease);
  }
  .main:hover:not(:disabled) {
    background: var(--c-accent-hover);
  }
  /* Ladering um den Play-Button */
  .main.loading::after {
    content: '';
    position: absolute;
    inset: -6px;
    border-radius: 50%;
    border: 3px solid transparent;
    border-top-color: var(--c-accent);
    animation: spin 1s linear infinite;
  }
  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }

  .status {
    min-height: 1.4em;
    margin-top: 14px;
    font: 400 14px/1.4 var(--font-sans);
    color: var(--c-text-muted);
    text-align: center;
  }
  .spacer {
    flex: 1;
    min-height: 16px;
  }
  .missing {
    margin-top: 36px;
    text-align: left;
    margin-bottom: 8px;
  }
</style>
