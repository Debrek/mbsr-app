<script lang="ts">
  import { toast } from '../lib/toast.svelte';
</script>

<!-- role=status: Screenreader lesen die Meldung vor, ohne den Fokus zu verschieben -->
<div class="wrap" role="status" aria-live="polite">
  {#if toast.message}
    {#key toast.id}
      <p class="toast">{toast.message}</p>
    {/key}
  {/if}
</div>

<style>
  .wrap {
    position: fixed;
    left: 0;
    right: 0;
    bottom: calc(var(--tabbar-h) + var(--dock, 0px) + 16px + env(safe-area-inset-bottom, 0px));
    z-index: 20;
    display: flex;
    justify-content: center;
    padding: 0 var(--page-x);
    pointer-events: none;
  }
  .toast {
    max-width: calc(var(--page-max) - 2 * var(--page-x));
    padding: 12px 16px;
    border-radius: var(--r-input);
    background: var(--c-text);
    color: var(--c-surface);
    font: 500 14px/1.35 var(--font-sans);
    box-shadow: 0 6px 24px rgb(var(--shadow) / 0.18);
    animation: rise 0.25s var(--ease);
  }
  @keyframes rise {
    from {
      opacity: 0;
      transform: translateY(8px);
    }
  }
</style>
