<script lang="ts">
  let {
    eyebrow,
    title,
    subtitle,
    size = 'xl',
  }: { eyebrow?: string; title: string; subtitle?: string; size?: 'xl' | 'l' } = $props();
</script>

<header>
  {#if eyebrow}<p class="eyebrow">{eyebrow}</p>{/if}
  <!-- tabindex=-1: beim Seitenwechsel springt der Fokus hierher (Screenreader) -->
  <h1 class={size === 'xl' ? 'title-xl' : 'title-l'} tabindex="-1">{title}</h1>
  {#if subtitle}<p class="subtitle muted">{subtitle}</p>{/if}
</header>

<style>
  header {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  h1:focus {
    outline: none;
  }
  .subtitle {
    font: 400 15px/1.4 var(--font-sans);
  }
</style>
