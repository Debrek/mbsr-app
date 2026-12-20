<script lang="ts">
  import { formatMinutes } from '../lib/format';
  import { showToast } from '../lib/toast.svelte';
  import Dialog from './Dialog.svelte';
  import SortableList from './SortableList.svelte';
  import Switch from './Switch.svelte';
  import {
    admin,
    deleteRecording,
    previewUrl,
    recordingsIn,
    reorderRecordings,
    setVisible,
    updateRecording,
    type AdminRecording,
  } from './admin.svelte';

  // Gruppen wie bei den Teilnehmenden: nach Kategorie, in der festgelegten Reihenfolge
  let groups = $derived.by(() => {
    const list = [...admin.categories]
      .sort((a, b) => a.sort - b.sort)
      .map((c) => ({ id: c.id as string | null, name: c.name, items: recordingsIn(c.id) }));
    const orphans = admin.recordings.filter((r) => !admin.categories.some((c) => c.id === r.category_id));
    if (orphans.length) list.push({ id: null, name: 'Ohne Kategorie (für Teilnehmende unsichtbar)', items: orphans });
    return list;
  });

  // ---------- Bearbeiten ----------
  let editing = $state<AdminRecording | null>(null);
  let editOpen = $state(false);
  let confirmDelete = $state(false);
  let form = $state({ title: '', categoryId: '', description: '', minutes: '' });
  let formError = $state('');
  let busy = $state(false);
  let audioSrc = $state<string | null>(null);

  function open(rec: AdminRecording) {
    editing = rec;
    form = {
      title: rec.title,
      categoryId: rec.category_id ?? admin.categories[0]?.id ?? '',
      description: rec.description ?? '',
      minutes: rec.duration_sec ? String(Math.round((rec.duration_sec / 60) * 10) / 10).replace('.', ',') : '',
    };
    formError = '';
    confirmDelete = false;
    audioSrc = null;
    editOpen = true;
    previewUrl(rec).then((url) => {
      if (editing === rec) audioSrc = url;
    });
  }

  async function save(e: SubmitEvent) {
    e.preventDefault();
    if (!editing || busy) return;
    const title = form.title.trim();
    if (!title) return (formError = 'Bitte gib einen Titel ein.');
    const minutes = Number(form.minutes.replace(',', '.'));
    if (form.minutes && !(minutes > 0)) return (formError = 'Bitte gib die Dauer als Zahl in Minuten ein, z. B. 45.');
    // Dauer nur übernehmen, wenn sie wirklich geändert wurde (sonst bleiben die genauen Sekunden)
    const shown = editing.duration_sec ? Math.round((editing.duration_sec / 60) * 10) / 10 : 0;
    const duration_sec = form.minutes && minutes !== shown ? Math.round(minutes * 60) : editing.duration_sec;
    busy = true;
    const ok = await updateRecording(editing, {
      title,
      category_id: form.categoryId || null,
      description: form.description.trim() || null,
      duration_sec,
    });
    busy = false;
    if (ok) {
      editOpen = false;
      showToast('Gespeichert.');
    }
  }

  async function remove() {
    if (!editing || busy) return;
    const title = editing.title;
    busy = true;
    const ok = await deleteRecording(editing);
    busy = false;
    if (ok) {
      editOpen = false;
      showToast(`„${title}“ wurde gelöscht.`);
    }
  }

  $effect(() => {
    if (!editOpen) {
      editing = null;
      audioSrc = null;
    }
  });
</script>

<section class="recs" aria-labelledby="recs-title">
  <div class="head">
    <h2 id="recs-title" class="title-m">Aktuelle Aufnahmen</h2>
    <span class="muted small" aria-hidden="true">sichtbar</span>
  </div>

  {#if !admin.recordings.length}
    <p class="muted empty">Noch keine Aufnahmen. Lade oben die erste hoch.</p>
  {/if}

  {#each groups as group (group.id ?? 'none')}
    {#if group.items.length}
      <h3 class="section-title">{group.name}</h3>
      <SortableList items={group.items} label={(r) => r.title} onreorder={(ids) => reorderRecordings(group.id, ids)}>
        {#snippet row(rec)}
          <button type="button" class={{ title: true, hidden: !rec.visible }} onclick={() => open(rec)}>
            <span class="t">{rec.title}</span>
            <span class="sub">
              {rec.duration_sec ? formatMinutes(rec.duration_sec) : 'Dauer unbekannt'}{#if !rec.visible}{' · '}ausgeblendet{/if}
            </span>
          </button>
          <Switch
            checked={rec.visible}
            label="{rec.title} sichtbar"
            onchange={async (v) => {
              if (await setVisible(rec, v)) showToast(v ? `„${rec.title}“ ist wieder sichtbar.` : `„${rec.title}“ ist jetzt ausgeblendet.`);
            }}
          />
        {/snippet}
      </SortableList>
    {/if}
  {/each}

  {#if admin.recordings.length}
    <p class="muted hint">Zum Bearbeiten oder Löschen auf den Titel tippen. Zum Sortieren am Griff links ziehen.</p>
  {/if}
</section>

<Dialog bind:open={editOpen} title={confirmDelete ? 'Aufnahme löschen?' : 'Aufnahme bearbeiten'}>
  {#if editing && confirmDelete}
    <p>„{editing.title}“ wird gelöscht und verschwindet für alle Teilnehmenden. Das lässt sich nicht rückgängig machen.</p>
    <div class="actions">
      <button type="button" class="btn danger" onclick={remove} disabled={busy}>{busy ? 'Wird gelöscht …' : 'Ja, löschen'}</button>
      <button type="button" class="btn btn-secondary outline" onclick={() => (confirmDelete = false)}>Abbrechen</button>
    </div>
  {:else if editing}
    <form class="edit" onsubmit={save} novalidate>
      {#if audioSrc}
        <!-- svelte-ignore a11y_media_has_caption -->
        <audio controls preload="none" src={audioSrc}></audio>
      {/if}
      <div>
        <label class="label" for="ed-title">Titel</label>
        <input id="ed-title" class="input" bind:value={form.title} maxlength="120" autocomplete="off" />
      </div>
      <div>
        <label class="label" for="ed-cat">Kategorie</label>
        <select id="ed-cat" class="input" bind:value={form.categoryId}>
          {#each admin.categories as c (c.id)}
            <option value={c.id}>{c.name}</option>
          {/each}
        </select>
      </div>
      <div>
        <label class="label" for="ed-desc">Kurze Beschreibung <span class="opt">(freiwillig)</span></label>
        <textarea id="ed-desc" class="input" rows="2" maxlength="1000" bind:value={form.description}></textarea>
      </div>
      <div>
        <label class="label" for="ed-min">Dauer in Minuten</label>
        <input id="ed-min" class="input short" inputmode="decimal" bind:value={form.minutes} />
      </div>
      {#if formError}<p class="msg" role="alert">{formError}</p>{/if}
      <div class="actions">
        <button class="btn btn-primary" type="submit" disabled={busy}>{busy ? 'Wird gespeichert …' : 'Speichern'}</button>
        <button type="button" class="btn btn-secondary outline" onclick={() => (editOpen = false)}>Abbrechen</button>
      </div>
      <button type="button" class="delete" onclick={() => (confirmDelete = true)}>Aufnahme löschen …</button>
    </form>
  {/if}
</Dialog>

<style>
  .recs {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .head {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    margin-bottom: 4px;
  }
  .small {
    font: 400 13px/1 var(--font-sans);
    margin-right: 4px;
  }
  .section-title {
    margin: 14px 0 4px;
  }
  .title {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 2px;
    min-height: 48px;
    justify-content: center;
    padding: 6px 4px;
    border: 0;
    background: none;
    text-align: left;
    font: inherit;
  }
  .t {
    overflow-wrap: anywhere;
  }
  .sub {
    font: 400 13px/1.2 var(--font-sans);
    color: var(--c-text-muted);
  }
  .title.hidden .t {
    color: var(--c-text-muted);
  }
  .empty,
  .hint {
    font: 400 14px/1.45 var(--font-sans);
  }
  .hint {
    margin-top: 8px;
  }
  .edit {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }
  audio {
    width: 100%;
  }
  .opt {
    font-weight: 400;
    color: var(--c-text-muted);
  }
  .short {
    max-width: 140px;
  }
  .msg {
    font: 500 14px/1.4 var(--font-sans);
    color: var(--c-error);
  }
  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
  }
  .actions .btn {
    flex: 1 1 auto;
  }
  .outline {
    border: 1px solid var(--c-line-strong);
    min-height: 48px;
  }
  .danger {
    background: var(--c-danger);
    color: var(--c-on-danger);
  }
  .danger:hover {
    background: var(--c-danger-hover);
    color: var(--c-on-danger);
  }
  .delete {
    align-self: flex-start;
    min-height: var(--touch);
    padding: 0;
    border: 0;
    background: none;
    color: var(--c-error);
    font: 600 14px/1 var(--font-sans);
    text-decoration: underline;
    text-underline-offset: 3px;
  }
</style>
