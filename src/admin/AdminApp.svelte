<script lang="ts">
  import { onMount } from 'svelte';
  import Notice from '../components/Notice.svelte';
  import PageHeader from '../components/PageHeader.svelte';
  import { href } from '../lib/router.svelte';
  import AccessCard from './AccessCard.svelte';
  import AdminLogin from './AdminLogin.svelte';
  import CategoryList from './CategoryList.svelte';
  import ThemePicker from './ThemePicker.svelte';
  import RecordingList from './RecordingList.svelte';
  import UploadForm from './UploadForm.svelte';
  import { admin, initAdmin, loadAll, reload, signOut } from './admin.svelte';

  // Verwaltungsbereich (#/kursleitung). Wird erst beim Öffnen geladen.
  onMount(() => {
    if (admin.phase === 'checking') initAdmin();
    else if (admin.phase === 'ready') loadAll().catch(() => {}); // beim Zurückkommen still auffrischen
  });
</script>

{#if admin.phase === 'checking'}
  <p class="muted loading">Einen Moment …</p>
{:else if admin.phase === 'login'}
  <AdminLogin />
{:else if admin.phase === 'not-admin'}
  <div class="page stack">
    <PageHeader eyebrow="Kursleitung" title="Kein Zugang" size="l" />
    <Notice icon="info" title="Dieses Konto ist nicht als Kursleitung eingetragen." />
    <button class="btn btn-primary" onclick={signOut}>Abmelden</button>
  </div>
{:else if admin.phase === 'error'}
  <div class="page stack">
    <PageHeader eyebrow="Kursleitung" title="Aufnahmen verwalten" size="l" />
    <Notice icon="info" title="Gerade keine Verbindung" text="Die Daten konnten nicht geladen werden. Bitte prüf dein Internet." />
    <button class="btn btn-primary" onclick={reload}>Noch einmal versuchen</button>
  </div>
{:else}
  <div class="page admin">
    <PageHeader eyebrow="Kursleitung" title="Aufnahmen verwalten" size="l" />
    <UploadForm />
    <AccessCard />
    <RecordingList />
    <CategoryList />
    <ThemePicker />
    <section class="info" aria-labelledby="info-title">
      <h2 id="info-title" class="title-m">Kursinfo</h2>
      <p class="muted small">Den Begrüßungs- und Kontakttext bearbeitest du direkt auf der Kursinfo-Seite – so, wie ihn die Teilnehmenden sehen.</p>
      <a class="btn btn-secondary outline" href={href.info}>Kursinfo öffnen und bearbeiten</a>
    </section>
    <div class="foot">
      <a class="btn btn-secondary outline" href={href.list}>Teilnehmer-Ansicht öffnen</a>
      <button class="btn btn-secondary outline" onclick={signOut}>Abmelden</button>
    </div>
  </div>
{/if}

<style>
  .loading {
    padding-top: 40px;
    text-align: center;
  }
  .stack {
    display: flex;
    flex-direction: column;
    gap: 20px;
  }
  .admin {
    display: flex;
    flex-direction: column;
    gap: 24px;
  }
  .info {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .small {
    font: 400 14px/1.45 var(--font-sans);
  }
  .foot {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    padding-top: 8px;
    border-top: 1px solid var(--c-line);
    padding-top: 20px;
  }
  .foot .btn {
    flex: 1 1 auto;
  }
  .outline {
    border: 1px solid var(--c-line-strong);
    min-height: 48px;
  }
</style>
