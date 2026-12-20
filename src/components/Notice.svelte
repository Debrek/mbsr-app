<script lang="ts">
  import Icon, { type IconName } from './Icon.svelte';

  // Hinweisfläche wie „Offline gespeichert“ im Player-Entwurf
  let { icon = 'check', title, text }: { icon?: IconName; title: string; text?: string } = $props();
</script>

<div class="notice">
  <span class="circle"><Icon name={icon} size={16} /></span>
  <span class="body">
    {title}
    {#if text}<span class="text">{text}</span>{/if}
  </span>
</div>

<style>
  .notice {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 14px 16px;
    border-radius: var(--r-card);
    background: var(--c-surface);
  }
  .circle {
    flex: none;
    width: 32px;
    height: 32px;
    border-radius: 50%;
    background: var(--c-accent-soft);
    color: var(--c-accent);
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .body {
    flex: 1;
    font: 500 14px/1.35 var(--font-sans);
  }
  .text {
    display: block;
    font-weight: 400;
    color: var(--c-text-muted);
  }
</style>
