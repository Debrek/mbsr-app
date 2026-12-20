<script lang="ts">
  import PageHeader from '../components/PageHeader.svelte';
  import { config } from '../config';
  import type { Catalog } from '../lib/types';
  import InstallHint from '../components/InstallHint.svelte';
  import LegalLinks from '../components/LegalLinks.svelte';
  import { install } from '../lib/install.svelte';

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
  article p {
    font: 400 16px/1.55 var(--font-sans);
    white-space: pre-line; /* einfache Zeilenumbrüche (z. B. Gruß) bleiben erhalten */
  }
</style>
