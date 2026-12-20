<script lang="ts">
  import Icon from './Icon.svelte';
  import { href } from '../lib/router.svelte';
  import type { Recording } from '../lib/types';

  let { recording, positionSec }: { recording: Recording; positionSec: number } = $props();

  let percent = $derived(Math.min(100, Math.max(0, (positionSec / recording.durationSec) * 100)));
  let minutesHeard = $derived(Math.floor(positionSec / 60));
  let minutesTotal = $derived(Math.round(recording.durationSec / 60));
</script>

<a class="card-continue" href={href.player(recording.id)}>
  <span class="label">Weiterhören</span>
  <span class="head">
    <span class="play"><Icon name="play" size={18} /></span>
    <span class="title">{recording.title}</span>
  </span>
  <span class="track" aria-hidden="true"><span class="fill" style:width="{percent}%"></span></span>
  <span class="sr-only">{minutesHeard} von {minutesTotal} Minuten gehört</span>
</a>

<style>
  .card-continue {
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: 18px;
    border-radius: var(--r-hero);
    background: var(--c-accent);
    color: var(--c-on-accent);
    transition: background-color 0.15s var(--ease);
  }
  .card-continue:hover {
    background: var(--c-accent-hover);
    color: var(--c-on-accent);
  }
  .label {
    font: 500 13px/1.3 var(--font-sans);
    color: var(--c-on-accent-muted);
  }
  .head {
    display: flex;
    align-items: center;
    gap: 14px;
  }
  .play {
    flex: none;
    width: 48px;
    height: 48px;
    border-radius: 50%;
    background: var(--c-accent-contrast);
    color: var(--c-accent);
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .title {
    flex: 1;
    font: var(--title-weight) 20px/1.2 var(--font-serif);
    font-variation-settings: 'SOFT' var(--serif-soft);
  }
  .track {
    display: block;
    height: 4px;
    border-radius: 2px;
    background: var(--c-accent-track);
  }
  .fill {
    display: block;
    height: 4px;
    border-radius: 2px;
    background: var(--c-accent-contrast);
  }
</style>
