<script lang="ts">
  import Icon from './Icon.svelte';
  import { href } from '../lib/router.svelte';
  import { formatBytes, formatMinutes } from '../lib/format';
  import { offline, save, cancel, remove } from '../lib/offline.svelte';
  import type { Recording } from '../lib/types';

  // mode „list“: Download-Knopf · mode „offline“: Löschen-Knopf (Tab „Offline“)
  let { recording, mode = 'list' }: { recording: Recording; mode?: 'list' | 'offline' } = $props();

  let saved = $derived(offline.saved[recording.id]);
  let download = $derived(offline.downloads[recording.id]);
  let canSave = $derived(!!recording.audioUrl && offline.supported);

  // Ring um den Abbrechen-Knopf: Umfang des Kreises mit r=10
  const C = 2 * Math.PI * 10;
</script>

<!-- Zeile = Link zum Player; Knöpfe liegen daneben (kein Button im Link) -->
<div class="row card">
  <a class="main" href={href.player(recording.id)}>
    <span class="icon-circle"><Icon name="play" size={14} /></span>
    <span class="t">
      {recording.title}
      <span class="m">
        {formatMinutes(recording.durationSec)}{#if saved}<span aria-hidden="true">{' · '}</span><span class="sr-only">, </span
          >{mode === 'offline' ? formatBytes(saved.bytes) : 'Offline gespeichert'}{:else if download}<span aria-hidden="true"
            >{' · '}</span
          ><span class="sr-only">, </span>Wird gespeichert …{/if}
      </span>
    </span>
  </a>

  {#if download}
    <button
      class="btn-icon progress"
      aria-label="Speichern läuft{download.percent >= 0 ? `, ${download.percent} %` : ''}. Tippen zum Abbrechen."
      onclick={() => cancel(recording.id)}
    >
      <svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="10" fill="none" stroke="var(--c-accent-soft-2)" stroke-width="2.5" />
        <circle
          class={['arc', { spin: download.percent < 0 }]}
          cx="12"
          cy="12"
          r="10"
          fill="none"
          stroke="var(--c-accent)"
          stroke-width="2.5"
          stroke-linecap="round"
          stroke-dasharray={C}
          stroke-dashoffset={download.percent < 0 ? C * 0.75 : C * (1 - download.percent / 100)}
          transform="rotate(-90 12 12)"
        />
        <rect x="9" y="9" width="6" height="6" rx="1" fill="var(--c-accent)" />
      </svg>
    </button>
  {:else if mode === 'offline' && saved}
    <button class="btn-icon" aria-label="„{recording.title}“ vom Gerät löschen" onclick={() => remove(recording)}>
      <Icon name="trash" />
    </button>
  {:else if mode === 'list' && !saved && canSave}
    <button
      class="btn-icon"
      aria-label="„{recording.title}“ offline speichern"
      disabled={!offline.online}
      onclick={() => save(recording)}
    >
      <Icon name="download" />
    </button>
  {/if}
</div>

<style>
  .row {
    display: flex;
    align-items: center;
    padding: 8px 8px 8px 12px;
    min-height: var(--touch);
  }
  .main {
    flex: 1;
    display: flex;
    align-items: center;
    gap: 14px;
    min-height: var(--touch);
    color: var(--c-text);
  }
  .main:hover {
    color: var(--c-text);
  }
  .main:hover .icon-circle {
    background: var(--c-accent-soft-2);
  }
  .icon-circle {
    transition: background-color 0.15s var(--ease);
  }
  .t {
    flex: 1;
    font: 500 16px/1.3 var(--font-sans);
  }
  .m {
    display: block;
    margin-top: 2px;
    font: 400 13px/1.3 var(--font-sans);
    color: var(--c-text-muted);
  }
  .arc {
    transition: stroke-dashoffset 0.2s linear;
  }
  .arc.spin {
    transform-origin: 12px 12px;
    animation: spin 1s linear infinite;
  }
  @keyframes spin {
    from {
      transform: rotate(-90deg);
    }
    to {
      transform: rotate(270deg);
    }
  }
</style>
