<script lang="ts">
  import Icon from '../components/Icon.svelte';
  import { showToast } from '../lib/toast.svelte';
  import { THEMES } from '../lib/theme';
  import { admin, saveTheme } from './admin.svelte';

  let busy = $state(false);
  let active = $derived(admin.settings?.theme ?? 'salbei');

  async function choose(id: string, name: string) {
    if (busy || id === active) return;
    busy = true;
    if (await saveTheme(id)) showToast(`Design „${name}“ gewählt. Teilnehmende sehen es beim nächsten Öffnen.`);
    busy = false;
  }
</script>

<section class="themes" aria-labelledby="themes-title">
  <h2 id="themes-title" class="title-m">Aussehen</h2>
  <p class="muted hint">Gilt für alle Teilnehmenden. Antippen, um es auszuwählen – du siehst es sofort.</p>

  <div class="grid">
    {#each THEMES as t (t.id)}
      <button type="button" class="tile" data-theme={t.id} aria-pressed={t.id === active} disabled={busy} onclick={() => choose(t.id, t.name)}>
        <span class="mock" aria-hidden="true">
          <span class="mock-card">
            <span class="mock-title serif">Body Scan</span>
            <span class="mock-row"><span class="mock-dot"></span><span class="mock-line"></span></span>
          </span>
          <span class="mock-hero"><span class="mock-play"></span><span class="mock-bar"></span></span>
        </span>
        <span class="name">
          {t.name}
          {#if t.id === active}<span class="badge"><Icon name="check" size={14} /> aktiv</span>{/if}
        </span>
        <span class="note">{t.note}</span>
      </button>
    {/each}
  </div>
</section>

<style>
  .themes {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .hint {
    font: 400 14px/1.45 var(--font-sans);
    margin-bottom: 6px;
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
  }
  /* Jede Kachel trägt ihr eigenes Design (data-theme) */
  .tile {
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding: 8px 8px 12px;
    border: 2px solid var(--c-line);
    border-radius: var(--r-card);
    background: var(--c-surface);
    color: var(--c-text);
    text-align: left;
    font: inherit;
  }
  .tile[aria-pressed='true'] {
    border-color: var(--c-accent);
  }
  .tile:disabled {
    cursor: default;
  }
  .mock {
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding: 8px;
    border-radius: calc(var(--r-card) - 6px);
    background: var(--c-bg);
  }
  .mock-card {
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding: 8px;
    border-radius: var(--r-input);
    background: var(--c-surface);
  }
  .mock-title {
    font: var(--title-weight) 15px/1.1 var(--font-serif);
    color: var(--c-text);
  }
  .mock-row {
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .mock-dot {
    width: 14px;
    height: 14px;
    border-radius: 50%;
    background: var(--c-accent-soft);
    box-shadow: inset 0 0 0 4px var(--c-accent-soft), inset 0 0 0 7px var(--c-accent);
  }
  .mock-line {
    flex: 1;
    height: 5px;
    border-radius: 3px;
    background: var(--c-track);
  }
  .mock-hero {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 6px 8px;
    border-radius: var(--r-input);
    background: var(--c-accent);
  }
  .mock-play {
    width: 14px;
    height: 14px;
    border-radius: 50%;
    background: var(--c-accent-contrast);
  }
  .mock-bar {
    flex: 1;
    height: 4px;
    border-radius: 2px;
    background: var(--c-accent-track);
  }
  .name {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 6px;
    padding: 0 4px;
    font: 600 15px/1.2 var(--font-sans);
  }
  .badge {
    display: inline-flex;
    align-items: center;
    gap: 2px;
    padding: 3px 7px 3px 5px;
    border-radius: 10px;
    background: var(--c-accent);
    color: var(--c-on-accent);
    font: 600 12px/1 var(--font-sans);
  }
  .note {
    padding: 0 4px;
    font: 400 13px/1.35 var(--font-sans);
    color: var(--c-text-muted);
  }
</style>
