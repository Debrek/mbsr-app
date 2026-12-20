<script lang="ts">
  import PageHeader from '../components/PageHeader.svelte';
  import { config } from '../config';
  import type { Catalog } from '../lib/types';
  import { href } from '../lib/router.svelte';

  let { catalog }: { catalog: Catalog } = $props();

  // Absätze aus dem Text der Kursleitung (Leerzeile = neuer Absatz)
  let paragraphs = $derived(
    catalog.courseInfo
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean),
  );
</script>

<div class="page">
  <PageHeader eyebrow="Kursinfo" title={config.courseName} subtitle="mit {config.leaderName}" />
  <article class="panel">
    {#each paragraphs as p, i (i)}
      <p>{p}</p>
    {/each}
  </article>
  <p class="admin-link"><a href={href.admin}>Für die Kursleitung</a></p>
</div>

<style>
  .panel {
    margin-top: 28px;
    display: flex;
    flex-direction: column;
    gap: 14px;
  }
  .admin-link {
    margin-top: 24px;
    text-align: center;
  }
  .admin-link a {
    display: inline-flex;
    align-items: center;
    min-height: var(--touch);
    padding: 0 8px;
    font: 500 14px/1 var(--font-sans);
    color: var(--c-text-muted);
    text-decoration: underline;
    text-underline-offset: 3px;
  }
  article p {
    font: 400 16px/1.55 var(--font-sans);
    white-space: pre-line; /* einfache Zeilenumbrüche (z. B. Gruß) bleiben erhalten */
  }
</style>
