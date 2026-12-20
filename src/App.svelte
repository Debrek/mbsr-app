<script lang="ts">
  import { tick } from 'svelte';
  import TabBar from './components/TabBar.svelte';
  import Toast from './components/Toast.svelte';
  import MiniPlayer from './components/MiniPlayer.svelte';
  import ExerciseList from './views/ExerciseList.svelte';
  import Player from './views/Player.svelte';
  import Offline from './views/Offline.svelte';
  import CourseInfo from './views/CourseInfo.svelte';
  import Privacy from './views/Privacy.svelte';
  import { router } from './lib/router.svelte';
  import { player } from './lib/player.svelte';
  import { course, retry } from './lib/course.svelte';
  import CodeEntry from './views/CodeEntry.svelte';
  import Notice from './components/Notice.svelte';
  import { config } from './config';

  // Verwaltungsbereich: eigener Teil ohne Kurs-Code, wird erst bei Bedarf geladen
  let onAdmin = $derived(router.route.name === 'admin');
  // Datenschutz: auch ohne Kurs-Code lesbar
  let onPrivacy = $derived(router.route.name === 'privacy');
  const loadAdmin = () => import('./admin/AdminApp.svelte');

  let ready = $derived(course.status === 'ready' && !!course.catalog && !onAdmin && !onPrivacy);
  let onPlayer = $derived(ready && router.route.name === 'player');
  let showMini = $derived(ready && !!player.current && !onPlayer);

  // Beim Seitenwechsel: nach oben scrollen, Fokus auf die Überschrift, Tab-Titel setzen
  let firstRender = true;
  $effect(() => {
    const name = router.route.name;
    if (name !== 'player') {
      document.title =
        name === 'offline'
          ? `Offline – ${config.appName}`
          : name === 'info'
            ? `Kursinfo – ${config.appName}`
            : name === 'admin'
              ? `Kursleitung – ${config.appName}`
              : name === 'privacy'
                ? `Datenschutz – ${config.appName}`
                : 'Deine Übungen';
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
  <main class={{ full: onPlayer, bare: !ready }}>
    {#if onPrivacy}
      <Privacy />
    {:else if onAdmin}
      {#await loadAdmin()}
        <p class="muted loading">Einen Moment …</p>
      {:then { default: AdminApp }}
        <AdminApp />
      {:catch}
        <div class="error">
          <Notice icon="info" title="Gerade keine Verbindung" text="Der Bereich für die Kursleitung konnte nicht geladen werden." />
          <button class="btn btn-primary" onclick={() => location.reload()}>Noch einmal versuchen</button>
        </div>
      {/await}
    {:else if course.status === 'loading'}
      <p class="muted loading">Einen Moment …</p>
    {:else if course.status === 'need-code'}
      <CodeEntry />
    {:else if course.status === 'error' || !course.catalog}
      <div class="error">
        <Notice icon="info" title="Gerade keine Verbindung" text="Die Übungen konnten nicht geladen werden. Bitte prüf dein Internet." />
        <button class="btn btn-primary" onclick={retry}>Noch einmal versuchen</button>
      </div>
    {:else}
      {#if router.route.name === 'player'}
        <Player catalog={course.catalog} id={router.route.id} />
      {:else if router.route.name === 'offline'}
        <Offline catalog={course.catalog} />
      {:else if router.route.name === 'info'}
        <CourseInfo catalog={course.catalog} />
      {:else}
        <ExerciseList catalog={course.catalog} />
      {/if}
    {/if}
  </main>

  <Toast />
  {#if ready && !onPlayer}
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
  /* Ohne Tab-Leiste unten weniger Abstand */
  main.bare {
    padding-bottom: calc(48px + env(safe-area-inset-bottom, 0px));
  }
  /* Player: ganze Bildschirmhöhe, keine Tabs (wie im Entwurf) */
  main.full {
    min-height: 100dvh;
    display: flex;
    flex-direction: column;
    padding-top: calc(env(safe-area-inset-top, 0px) + 28px);
    padding-bottom: calc(env(safe-area-inset-bottom, 0px) + 28px);
  }
  .error {
    display: flex;
    flex-direction: column;
    gap: 16px;
    padding-top: 40px;
  }
  .loading {
    padding-top: 40px;
    text-align: center;
  }
</style>
