<script lang="ts" module>
  export type IconName =
    | 'play'
    | 'pause'
    | 'download'
    | 'check'
    | 'back'
    | 'rewind'
    | 'forward'
    | 'music'
    | 'info'
    | 'grip'
    | 'upload'
    | 'close'
    | 'trash'
    | 'share'
    | 'plus-square';
</script>

<script lang="ts">
  // Alle Symbole stammen aus den Entwürfen in design-referenz/.
  // Sie sind immer aria-hidden – die Beschriftung gehört an den Button.
  let { name, size = 20 }: { name: IconName; size?: number } = $props();
</script>

{#if name === 'play'}
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4l13 8-13 8z" fill="currentColor" /></svg>
{:else if name === 'pause'}
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true"
    ><rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor" /><rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor" /></svg
  >
{:else if name === 'grip'}
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"
    ><circle cx="9" cy="6" r="1.6" /><circle cx="15" cy="6" r="1.6" /><circle cx="9" cy="12" r="1.6" /><circle
      cx="15"
      cy="12"
      r="1.6"
    /><circle cx="9" cy="18" r="1.6" /><circle cx="15" cy="18" r="1.6" /></svg
  >
{:else}
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width={name === 'check' ? 2.2 : name === 'back' ? 2 : name === 'rewind' || name === 'forward' ? 1.7 : 1.8}
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    {#if name === 'download'}
      <path d="M12 4v11M7 10l5 5 5-5M5 20h14" />
    {:else if name === 'upload'}
      <path d="M12 16V5M7 10l5-5 5 5M5 20h14" />
    {:else if name === 'check'}
      <path d="M5 12l5 5 9-10" />
    {:else if name === 'back'}
      <path d="M15 5l-7 7 7 7" />
    {:else if name === 'rewind'}
      <path d="M4 12a8 8 0 1 0 2.5-5.8M4 4v4h4" />
    {:else if name === 'forward'}
      <path d="M20 12a8 8 0 1 1-2.5-5.8M20 4v4h-4" />
    {:else if name === 'music'}
      <path d="M9 18V6l11-2v12" /><circle cx="6" cy="18" r="3" /><circle cx="17" cy="16" r="3" />
    {:else if name === 'trash'}
      <path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-12M9 7V4h6v3" />
    {:else if name === 'close'}
      <path d="M6 6l12 12M18 6L6 18" />
    {:else if name === 'share'}
      <path d="M12 3v12M8 7l4-4 4 4M8 10H6a1 1 0 0 0-1 1v9a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-9a1 1 0 0 0-1-1h-2" />
    {:else if name === 'plus-square'}
      <rect x="4" y="4" width="16" height="16" rx="3" /><path d="M12 8v8M8 12h8" />
    {:else if name === 'info'}
      <circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" />
    {/if}
  </svg>
{/if}

<style>
  svg {
    display: block;
    flex: none;
  }
</style>
