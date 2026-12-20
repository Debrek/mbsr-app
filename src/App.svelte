<script lang="ts">
  import { tick } from 'svelte';
  import TabBar from './components/TabBar.svelte';
  import Toast from './components/Toast.svelte';
  import MiniPlayer from './components/MiniPlayer.svelte';
  import ExerciseList from './views/ExerciseList.svelte';
  import Player from './views/Player.svelte';
  import Offline from './views/Offline.svelte';
  import CourseInfo from './views/CourseInfo.svelte';
  import { router } from './lib/router.svelte';
  import { player } from './lib/player.svelte';
  import { loadCatalog } from './lib/catalog';
  import { config } from './config';

  const catalogPromise = loadCatalog();

  let onPlayer = $derived(router.route.name === 'player');
  let showMini = $derived(!!player.current && !onPlayer);

  // Beim Seitenwechsel: nach oben scrollen, Fokus auf die Überschrift, Tab-Titel setzen
  let firstRender = true;
  $effect(() => {
    const name = router.route.name;
    if (name !== 'player') {
      document.title =
        name === 'offline' ? `Offline – ${config.appName}` : name === 'info' ? `Kursinfo – ${config.appName}` : 'Deine Übungen';
    }
    if (firstRender) {
      firstRender = false;
      return;
    }
    window.scrollTo(0, 0);
    tick().then(() => document.querySelector<HTMLElement>('main h1')?.focus({ preventScroll: true }));
  });
</script>

<!-- --dock: Platz für den Mini-Player über den Tabs -->
<div class="shell" style:--dock={showMini ? '72px' : '0px'}>
  <main class={{ full: onPlayer }}>
    {#await catalogPromise}
      <p class="muted loading">Einen Moment …</p>
    {:then catalog}
      {#if router.route.name === 'player'}
        <Player {catalog} id={router.route.id} />
      {:else if router.route.name === 'offline'}
        <Offline {catalog} />
      {:else if router.route.name === 'info'}
        <CourseInfo {catalog} />
      {:else}
        <ExerciseList {catalog} />
      {/if}
    {:catch}
      <p class="loading">Die Übungen konnten gerade nicht geladen werden. Bitte versuch es gleich noch einmal.</p>
    {/await}
  </main>

  <Toast />
  {#if !onPlayer}
    {#if showMini}<MiniPlayer />{/if}
    <TabBar />
  {/if}
</div>

<style>
  main {
    max-width: var(--page-max);
    margin: 0 auto;
    padding: calc(env(safe-area-inset-top, 0px) + 40px) var(--page-x)
      calc(var(--tabbar-h) + var(--dock) + 32px + env(safe-area-inset-bottom, 0px));
  }
  /* Player: ganze Bildschirmhöhe, keine Tabs (wie im Entwurf) */
  main.full {
    min-height: 100dvh;
    display: flex;
    flex-direction: column;
    padding-top: calc(env(safe-area-inset-top, 0px) + 28px);
    padding-bottom: calc(env(safe-area-inset-bottom, 0px) + 28px);
  }
  .loading {
    padding-top: 40px;
    text-align: center;
  }
</style>
