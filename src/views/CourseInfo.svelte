<script lang="ts">
  import PageHeader from '../components/PageHeader.svelte';
  import { config } from '../config';
  import type { Catalog } from '../lib/types';
  import InstallHint from '../components/InstallHint.svelte';
  import LegalLinks from '../components/LegalLinks.svelte';
  import { install } from '../lib/install.svelte';
  import { leaderSignedIn } from '../lib/leader';
  import Notice from '../components/Notice.svelte';

  let { catalog }: { catalog: Catalog } = $props();

  // Absätze aus dem Text der Kursleitung (Leerzeile = neuer Absatz)
  let paragraphs = $derived(
    catalog.courseInfo
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean),
  );

  // Kursleitung angemeldet? Dann lässt sich der Text hier direkt bearbeiten.
  const leader = leaderSignedIn();
  let editing = $state(false);
  // Bearbeiten-Teil (mit Supabase) erst laden, wenn er gebraucht wird
  const loadEditor = () => import('../admin/CourseInfoEditor.svelte');
</script>

<div class="page">
  <PageHeader eyebrow="Kursinfo" title={config.courseName} subtitle="mit {config.leaderName}" />
  {#if editing}
    <div class="edit">
      {#await loadEditor()}
        <p class="muted">Einen Moment …</p>
      {:then { default: Editor }}
        <Editor initial={catalog.courseInfo} onclose={() => (editing = false)} />
      {:catch}
        <Notice icon="info" title="Gerade keine Verbindung" text="Zum Bearbeiten brauchst du Internet." />
      {/await}
    </div>
  {:else}
    <article class="panel">
      {#each paragraphs as p, i (i)}
        <p>{p}</p>
      {/each}
      {#if !paragraphs.length}<p class="muted">Hier steht bald ein Gruß von {config.leaderName}.</p>{/if}
    </article>
    {#if leader}
      <button type="button" class="btn btn-secondary outline edit-btn" onclick={() => (editing = true)}>Text bearbeiten</button>
    {/if}
  {/if}
  {#if !install.installed}
    <div class="install"><InstallHint variant="section" /></div>
  {/if}
  <LegalLinks />
</div>

<style>
  .panel {
    margin-top: 28px;
    display: flex;
    flex-direction: column;
    gap: 14px;
  }
  .install {
    margin-top: 16px;
  }
  .edit {
    margin-top: 28px;
  }
  .edit-btn {
    margin-top: 12px;
    width: 100%;
    min-height: 48px;
    border: 1px solid var(--c-line-strong);
  }
  article p {
    font: 400 16px/1.55 var(--font-sans);
    white-space: pre-line; /* einfache Zeilenumbrüche (z. B. Gruß) bleiben erhalten */
  }
</style>
