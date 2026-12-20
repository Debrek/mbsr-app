<script lang="ts">
  import { config } from '../config';
  import { href } from '../lib/router.svelte';

  // Impressum (Praxis-Homepage) und Datenschutz (eigene Seite der App) – von überall erreichbar
  let { admin = true }: { admin?: boolean } = $props();
</script>

<nav class="legal" aria-label="Rechtliches">
  <a href={config.impressumUrl} target="_blank" rel="noopener">Impressum</a>
  <a href={href.privacy}>Datenschutz</a>
  {#if admin}<a href={href.admin}>Für die Kursleitung</a>{/if}
</nav>

<style>
  .legal {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    column-gap: 18px;
    margin-top: 28px;
  }
  a {
    display: inline-flex;
    align-items: center;
    min-height: var(--touch);
    padding: 0 4px;
    font: 500 14px/1 var(--font-sans);
    color: var(--c-text-muted);
    text-decoration: underline;
    text-underline-offset: 3px;
  }
  a:hover {
    color: var(--c-accent);
  }
</style>
