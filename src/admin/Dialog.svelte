<script lang="ts">
  import type { Snippet } from 'svelte';
  import Icon from '../components/Icon.svelte';

  // Natives <dialog>: Fokus bleibt im Fenster, Esc schließt, Hintergrund ist gesperrt.
  let {
    open = $bindable(false),
    title,
    children,
  }: { open?: boolean; title: string; children: Snippet } = $props();

  let el: HTMLDialogElement;
  const titleId = `dlg-${Math.random().toString(36).slice(2, 8)}`;

  $effect(() => {
    if (open && !el.open) {
      el.showModal();
      // Fokus auf die Überschrift: Screenreader lesen sie vor, auf dem Handy springt keine Tastatur auf
      el.querySelector<HTMLElement>('h2')?.focus();
    }
    else if (!open && el.open) el.close();
  });
</script>

<dialog
  bind:this={el}
  aria-labelledby={titleId}
  onclose={() => (open = false)}
  onclick={(e) => e.target === el && (open = false)}
>
  {#if open}
    <div class="box">
      <div class="head">
        <h2 id={titleId} class="title-m" tabindex="-1">{title}</h2>
        <button type="button" class="btn-icon" aria-label="Schließen" onclick={() => (open = false)}>
          <Icon name="close" />
        </button>
      </div>
      {@render children()}
    </div>
  {/if}
</dialog>

<style>
  dialog {
    width: min(calc(100vw - 32px), 440px);
    max-height: calc(100dvh - 32px);
    padding: 0;
    border: 0;
    border-radius: var(--r-panel);
    background: var(--c-surface);
    color: var(--c-text);
    box-shadow: 0 12px 40px rgb(var(--shadow) / 0.25);
  }
  dialog::backdrop {
    background: rgb(var(--shadow) / 0.45);
  }
  .box {
    display: flex;
    flex-direction: column;
    gap: 16px;
    padding: 18px;
  }
  h2:focus {
    outline: none;
  }
  .head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin: -6px -10px -4px 0;
  }
</style>
