<script lang="ts">
  import { showToast } from '../lib/toast.svelte';
  import Dialog from './Dialog.svelte';
  import SortableList from './SortableList.svelte';
  import {
    addCategory,
    admin,
    deleteCategory,
    recordingsIn,
    renameCategory,
    reorderCategories,
    type AdminCategory,
  } from './admin.svelte';

  let sorted = $derived([...admin.categories].sort((a, b) => a.sort - b.sort));

  let newName = $state('');
  let addError = $state('');
  let adding = $state(false);

  let editing = $state<AdminCategory | null>(null);
  let editOpen = $state(false);
  let editName = $state('');
  let editError = $state('');
  let busy = $state(false);
  let editCount = $derived(editing ? recordingsIn(editing.id).length : 0);

  function countText(n: number) {
    return n === 0 ? 'leer' : n === 1 ? '1 Aufnahme' : `${n} Aufnahmen`;
  }

  function nameProblem(name: string, except?: string): string {
    if (!name) return 'Bitte gib einen Namen ein.';
    if (admin.categories.some((c) => c.id !== except && c.name.toLowerCase() === name.toLowerCase()))
      return 'Diese Kategorie gibt es schon.';
    return '';
  }

  async function add(e: SubmitEvent) {
    e.preventDefault();
    const name = newName.trim();
    addError = nameProblem(name);
    if (addError || adding) return;
    adding = true;
    if (await addCategory(name)) {
      newName = '';
      showToast(`Kategorie „${name}“ angelegt.`);
    }
    adding = false;
  }

  function open(cat: AdminCategory) {
    editing = cat;
    editName = cat.name;
    editError = '';
    editOpen = true;
  }

  async function save(e: SubmitEvent) {
    e.preventDefault();
    if (!editing || busy) return;
    const name = editName.trim();
    editError = nameProblem(name, editing.id);
    if (editError) return;
    busy = true;
    const ok = name === editing.name || (await renameCategory(editing, name));
    busy = false;
    if (ok) editOpen = false;
  }

  async function remove() {
    if (!editing || busy || editCount) return;
    const name = editing.name;
    busy = true;
    const ok = await deleteCategory(editing);
    busy = false;
    if (ok) {
      editOpen = false;
      showToast(`Kategorie „${name}“ gelöscht.`);
    }
  }
</script>

<section class="cats" aria-labelledby="cats-title">
  <h2 id="cats-title" class="title-m">Kategorien</h2>
  <p class="muted hint">In dieser Reihenfolge sehen die Teilnehmenden die Abschnitte. Leere Kategorien werden ihnen nicht angezeigt.</p>

  <SortableList items={sorted} label={(c) => c.name} onreorder={reorderCategories}>
    {#snippet row(cat)}
      <button type="button" class="name" onclick={() => open(cat)}>
        <span>{cat.name}</span>
        <span class="count">{countText(recordingsIn(cat.id).length)}</span>
      </button>
    {/snippet}
  </SortableList>

  <form class="add" onsubmit={add} novalidate>
    <label class="label" for="new-cat">Neue Kategorie</label>
    <div class="add-row">
      <input
        id="new-cat"
        class="input"
        bind:value={newName}
        maxlength="80"
        autocomplete="off"
        aria-invalid={addError ? 'true' : undefined}
        aria-describedby={addError ? 'new-cat-msg' : undefined}
      />
      <button class="btn btn-primary" type="submit" disabled={adding}>Anlegen</button>
    </div>
    {#if addError}<p id="new-cat-msg" class="msg" role="alert">{addError}</p>{/if}
  </form>
</section>

<Dialog bind:open={editOpen} title="Kategorie bearbeiten">
  {#if editing}
    <form class="edit" onsubmit={save} novalidate>
      <div>
        <label class="label" for="cat-name">Name</label>
        <input id="cat-name" class="input" bind:value={editName} maxlength="80" autocomplete="off" />
        {#if editError}<p class="msg" role="alert">{editError}</p>{/if}
      </div>
      <div class="actions">
        <button class="btn btn-primary" type="submit" disabled={busy}>Speichern</button>
        <button type="button" class="btn btn-secondary outline" onclick={() => (editOpen = false)}>Abbrechen</button>
      </div>
      {#if editCount}
        <p class="muted hint">
          Löschen geht erst, wenn die Kategorie leer ist. Sie enthält noch {countText(editCount)} – verschieb oder lösch sie zuerst.
        </p>
      {:else}
        <button type="button" class="delete" onclick={remove} disabled={busy}>Kategorie löschen</button>
      {/if}
    </form>
  {/if}
</Dialog>

<style>
  .cats {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .hint {
    font: 400 14px/1.45 var(--font-sans);
    margin-bottom: 6px;
  }
  .name {
    flex: 1;
    min-width: 0;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    min-height: 48px;
    padding: 0 12px 0 4px;
    border: 0;
    background: none;
    text-align: left;
    font: inherit;
  }
  .count {
    flex: none;
    font: 400 13px/1 var(--font-sans);
    color: var(--c-text-muted);
  }
  .add {
    margin-top: 14px;
  }
  .add-row {
    display: flex;
    gap: 8px;
  }
  .add-row .btn {
    flex: none;
    min-height: var(--touch);
    border-radius: var(--r-input);
  }
  .msg {
    margin-top: 8px;
    font: 500 14px/1.4 var(--font-sans);
    color: var(--c-error);
  }
  .edit {
    display: flex;
    flex-direction: column;
    gap: 16px;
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
