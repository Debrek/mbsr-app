<script lang="ts">
  import PageHeader from '../components/PageHeader.svelte';
  import ContinueCard from '../components/ContinueCard.svelte';
  import RecordingRow from '../components/RecordingRow.svelte';
  import { config } from '../config';
  import { groupByCategory } from '../lib/catalog';
  import { progress } from '../lib/progress.svelte';
  import { player } from '../lib/player.svelte';
  import { offline } from '../lib/offline.svelte';
  import Notice from '../components/Notice.svelte';
  import InstallHint from '../components/InstallHint.svelte';
  import { showInstallCard } from '../lib/install.svelte';
  import type { Catalog } from '../lib/types';

  let { catalog }: { catalog: Catalog } = $props();

  let groups = $derived(groupByCategory(catalog));
  // „Weiterhören“: zuletzt gehörte Aufnahme, sofern schon ein Stück gehört.
  // Liegt sie gerade im Mini-Player, entfällt die Karte (sonst doppelt).
  let last = $derived.by(() => {
    if (player.current && player.current.id === progress.lastId) return null;
    const r = catalog.recordings.find((x) => x.id === progress.lastId && x.visible);
    const positionSec = r ? (progress.positions[r.id] ?? 0) : 0;
    return r && positionSec > 0 ? { recording: r, positionSec } : null;
  });
</script>

<div class="page">
  <PageHeader
    eyebrow={config.appEyebrow}
    title="Deine Übungen"
    subtitle="Angeleitete Aufnahmen von {config.leaderName}"
  />

  {#if !offline.online}
    <div class="offline-note">
      <Notice icon="info" title="Du bist gerade offline" text="Gespeicherte Übungen kannst du trotzdem anhören." />
    </div>
  {/if}

  {#if showInstallCard()}
    <div class="install-card"><InstallHint /></div>
  {/if}

  {#if last}
    <div class="continue">
      <ContinueCard recording={last.recording} positionSec={last.positionSec} />
    </div>
  {/if}

  <div class="groups">
    {#each groups as group (group.category.id)}
      <section aria-labelledby="cat-{group.category.id}">
        <h2 class="section-title" id="cat-{group.category.id}">{group.category.name}</h2>
        <ul role="list">
          {#each group.recordings as recording (recording.id)}
            <li>
              <RecordingRow {recording} />
            </li>
          {/each}
        </ul>
      </section>
    {:else}
      <p class="muted">Hier erscheinen bald die Übungen aus deinem Kurs.</p>
    {/each}
  </div>
</div>

<style>
  .continue,
  .install-card,
  .offline-note {
    margin-top: 24px;
  }
  .groups {
    display: flex;
    flex-direction: column;
    gap: 24px;
    margin-top: 28px;
  }
  section {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  ul {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
</style>
