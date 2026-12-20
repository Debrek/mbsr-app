<script lang="ts">
  import Icon, { type IconName } from './Icon.svelte';
  import { router, href } from '../lib/router.svelte';

  const tabs: { label: string; icon: IconName; href: string; match: string[] }[] = [
    { label: 'Übungen', icon: 'music', href: href.list, match: ['list', 'player'] },
    { label: 'Offline', icon: 'download', href: href.offline, match: ['offline'] },
    { label: 'Kursinfo', icon: 'info', href: href.info, match: ['info'] },
  ];
</script>

<nav aria-label="Hauptnavigation">
  <div class="inner">
    {#each tabs as tab (tab.href)}
      {@const active = tab.match.includes(router.route.name)}
      <a href={tab.href} class={{ active }} aria-current={active ? 'page' : undefined}>
        <Icon name={tab.icon} size={22} />
        {tab.label}
      </a>
    {/each}
  </div>
</nav>

<style>
  nav {
    position: fixed;
    inset: auto 0 0 0;
    z-index: 10;
    background: var(--c-surface);
    border-top: 1px solid var(--c-line);
    padding: 10px 12px calc(10px + env(safe-area-inset-bottom, 0px));
  }
  .inner {
    max-width: var(--page-max);
    margin: 0 auto;
    display: flex;
    justify-content: space-around;
  }
  a {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 4px;
    min-width: 64px;
    min-height: var(--touch);
    font: 500 12px/1.2 var(--font-sans);
    color: var(--c-text-muted);
  }
  a:hover,
  a.active {
    color: var(--c-accent);
  }
  a.active {
    font-weight: 600;
  }
</style>
