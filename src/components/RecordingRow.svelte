<script lang="ts">
  import Icon from './Icon.svelte';
  import { href } from '../lib/router.svelte';
  import { formatMinutes } from '../lib/format';
  import type { Recording } from '../lib/types';

  let {
    recording,
    offline = false,
    ondownload,
  }: { recording: Recording; offline?: boolean; ondownload?: (r: Recording) => void } = $props();
</script>

<!-- Zeile = Link zum Player; der Download-Button liegt daneben (kein Button im Link) -->
<div class="row card">
  <a class="main" href={href.player(recording.id)}>
    <span class="icon-circle"><Icon name="play" size={14} /></span>
    <span class="t">
      {recording.title}
      <span class="m">
        {formatMinutes(recording.durationSec)}{#if offline}<span aria-hidden="true">{' · '}</span><span class="sr-only">, </span
          >Offline gespeichert{/if}
      </span>
    </span>
  </a>
  {#if !offline && ondownload}
    <button class="btn-icon" aria-label="„{recording.title}“ offline speichern" onclick={() => ondownload(recording)}>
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
</style>
