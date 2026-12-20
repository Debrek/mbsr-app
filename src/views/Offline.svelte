<script lang="ts">
  import PageHeader from '../components/PageHeader.svelte';
  import Notice from '../components/Notice.svelte';
  import RecordingRow from '../components/RecordingRow.svelte';
  import { formatBytes } from '../lib/format';
  import { offline, savedBytes } from '../lib/offline.svelte';
  import type { Catalog } from '../lib/types';

  let { catalog }: { catalog: Catalog } = $props();

  // Gespeicherte und gerade ladende Übungen, in der Reihenfolge der Kursleitung
  let items = $derived(
    catalog.recordings
      .filter((r) => offline.saved[r.id] || offline.downloads[r.id])
      .sort((a, b) => a.sort - b.sort),
  );
  let used = $derived(savedBytes());

  // Als App vom Home-Bildschirm gestartet? Dann löscht iOS gespeicherte Daten nicht von selbst.
  const standalone =
    window.matchMedia('(display-mode: standalone)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true;
</script>

<div class="page">
  <PageHeader
    eyebrow="Offline"
    title="Gespeicherte Übungen"
    subtitle="Diese Aufnahmen kannst du auch ohne Internet anhören."
  />

  {#if !offline.supported}
    <div class="block">
      <Notice icon="info" title="Speichern geht hier leider nicht" text="Dein Browser unterstützt das Offline-Speichern nicht. Probier es mit Safari oder Chrome." />
    </div>
  {:else}
    <div class="storage panel" aria-live="polite">
      <div>
        <span class="label-s">Belegt</span>
        <span class="value">{used > 0 ? formatBytes(used) : '0 MB'}</span>
      </div>
      {#if offline.free != null}
        <div>
          <span class="label-s">Noch frei</span>
          <span class="value">ca. {formatBytes(offline.free)}</span>
        </div>
      {/if}
    </div>

    {#if items.length}
      <ul role="list" class="block">
        {#each items as recording (recording.id)}
          <li><RecordingRow {recording} mode="offline" /></li>
        {/each}
      </ul>
    {:else}
      <div class="block">
        <Notice
          icon="download"
          title="Noch nichts gespeichert"
          text="Tippe in der Übungsliste auf den Pfeil neben einer Übung, um sie auf dein Gerät zu laden."
        />
      </div>
    {/if}

    {#if !standalone && !offline.persisted}
      <div class="block">
        <Notice
          icon="info"
          title="Tipp: Leg die App auf deinen Home-Bildschirm"
          text="Sonst kann dein Browser gespeicherte Übungen nach einiger Zeit ohne Nutzung von selbst löschen."
        />
      </div>
    {/if}
  {/if}
</div>

<style>
  .block {
    margin-top: 24px;
  }
  .storage {
    margin-top: 28px;
    display: flex;
    gap: 32px;
  }
  .storage div {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  .label-s {
    font: 500 13px/1.3 var(--font-sans);
    color: var(--c-text-muted);
  }
  .value {
    font: 600 18px/1.2 var(--font-sans);
  }
  ul {
    list-style: none;
    margin: 24px 0 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
</style>
