<script lang="ts">
  import { encode, renderSVG } from 'uqr';
  import Notice from '../components/Notice.svelte';
  import { config } from '../config';
  import { showToast } from '../lib/toast.svelte';
  import Dialog from './Dialog.svelte';
  import { admin, cleanCode, codeProblem, randomCode, saveCourseCode, shareLink } from './admin.svelte';

  let code = $derived(admin.settings?.course_code ?? '');
  let link = $derived(shareLink(code));
  // QR-Code wird hier im Browser erzeugt – keine Anfrage an fremde Dienste
  let qrSvg = $derived(renderSVG(link, { ecc: 'M', border: 2, blackColor: '#2B2B26', whiteColor: '#FFFFFF' }));

  let qrOpen = $state(false);
  let editOpen = $state(false);
  let newCode = $state('');
  let codeError = $state('');
  let saving = $state(false);

  async function copyLink(): Promise<boolean> {
    try {
      await navigator.clipboard.writeText(link);
      showToast('Link kopiert – du kannst ihn jetzt z. B. in eine E-Mail oder Nachricht einfügen.');
      return true;
    } catch {
      return false;
    }
  }

  async function share() {
    const text = `Hier findest du die Übungen aus unserem Kurs zum Nachhören. Falls nach einem Code gefragt wird: ${code}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: config.appName, text, url: link });
        return;
      } catch (err) {
        if ((err as DOMException)?.name === 'AbortError') return; // selbst abgebrochen
      }
    }
    if (!(await copyLink())) qrOpen = true; // dort steht der Link zum Abschreiben
  }

  /** QR-Code als Bild (PNG) speichern – z. B. für ein Handout */
  function downloadQr() {
    const { data, size } = encode(link, { ecc: 'M', border: 4 });
    const scale = 16;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size * scale;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#000000';
    data.forEach((line, y) => line.forEach((dark, x) => dark && ctx.fillRect(x * scale, y * scale, scale, scale)));
    canvas.toBlob((blob) => {
      if (!blob) return;
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'Kurs-QR-Code.png';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 10000);
    }, 'image/png');
  }

  function openEdit() {
    newCode = code;
    codeError = '';
    editOpen = true;
  }

  async function saveCode(e: SubmitEvent) {
    e.preventDefault();
    const cleaned = cleanCode(newCode);
    codeError = codeProblem(cleaned) ?? '';
    if (codeError) return;
    if (cleaned === code) {
      editOpen = false;
      return;
    }
    saving = true;
    const ok = await saveCourseCode(cleaned);
    saving = false;
    if (ok) {
      editOpen = false;
      showToast('Neuer Code gespeichert. Teile jetzt den neuen Link.');
    }
  }
</script>

<section class="access" aria-labelledby="access-title">
  <div class="row">
    <span class="text">
      <span id="access-title" class="label-small">Zugang für Teilnehmende</span>
      <span class="code">{code}</span>
    </span>
    <button type="button" class="btn btn-secondary" onclick={share}>Link teilen</button>
  </div>
  <div class="links">
    <button type="button" class="link" onclick={() => (qrOpen = true)}>QR-Code zeigen</button>
    <button type="button" class="link" onclick={openEdit}>Code ändern</button>
  </div>
</section>

<Dialog bind:open={qrOpen} title="QR-Code zum Kurs">
  <p class="muted small">Mit der Handy-Kamera scannen – die App öffnet sich mit dem Kurs-Code.</p>
  <div class="qr" role="img" aria-label="QR-Code für den Kurs-Link">{@html qrSvg}</div>
  <p class="linktext">{link}</p>
  <div class="actions">
    <button type="button" class="btn btn-primary" onclick={downloadQr}>Als Bild speichern</button>
    <button type="button" class="btn btn-secondary outline" onclick={copyLink}>Link kopieren</button>
  </div>
</Dialog>

<Dialog bind:open={editOpen} title="Kurs-Code ändern">
  <form class="edit" onsubmit={saveCode} novalidate>
    <div class="warn">
      <Notice
      icon="info"
      title="Alle müssen danach den neuen Code eingeben"
      text="Wer den alten Code hat, wird beim nächsten Öffnen der App nach dem neuen gefragt. Gut für einen neuen Kurs."
      />
    </div>
    <div>
      <label class="label" for="new-code">Neuer Code</label>
      <input
        id="new-code"
        class="input codefield"
        bind:value={newCode}
        oninput={() => (codeError = '')}
        autocomplete="off"
        autocapitalize="characters"
        spellcheck="false"
        maxlength="40"
        aria-invalid={codeError ? 'true' : undefined}
        aria-describedby={codeError ? 'new-code-msg' : undefined}
      />
      {#if codeError}<p id="new-code-msg" class="msg" role="alert">{codeError}</p>{/if}
      <button type="button" class="link suggest" onclick={() => {
          newCode = randomCode();
          codeError = '';
        }}>Zufälligen Code vorschlagen</button>
    </div>
    <div class="actions">
      <button class="btn btn-primary" type="submit" disabled={saving}>{saving ? 'Wird gespeichert …' : 'Speichern'}</button>
      <button type="button" class="btn btn-secondary outline" onclick={() => (editOpen = false)}>Abbrechen</button>
    </div>
  </form>
</Dialog>

<style>
  .access {
    padding: 16px 18px;
    border-radius: var(--r-panel);
    background: var(--c-accent-soft);
  }
  .row {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .text {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  .label-small {
    font: 500 13px/1.3 var(--font-sans);
    color: var(--c-on-soft);
  }
  .code {
    font: 600 18px/1.2 var(--font-sans);
    letter-spacing: 0.06em;
    overflow-wrap: anywhere;
  }
  .links {
    display: flex;
    gap: 20px;
    margin-top: 6px;
  }
  .link {
    min-height: var(--touch);
    padding: 0;
    border: 0;
    background: none;
    color: var(--c-accent);
    font: 600 14px/1 var(--font-sans);
    text-decoration: underline;
    text-underline-offset: 3px;
  }
  .qr {
    align-self: center;
    width: min(100%, 260px);
  }
  .qr :global(svg) {
    display: block;
    width: 100%;
    height: auto;
  }
  .small {
    font: 400 14px/1.45 var(--font-sans);
  }
  .linktext {
    font: 400 13px/1.4 var(--font-sans);
    color: var(--c-text-muted);
    overflow-wrap: anywhere;
    text-align: center;
    user-select: all;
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
  .edit {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }
  .warn :global(.notice) {
    background: var(--c-accent-soft);
  }
  .warn :global(.circle) {
    background: var(--c-surface);
  }
  .codefield {
    font-size: 18px;
    font-weight: 600;
    letter-spacing: 0.06em;
    text-transform: uppercase;
  }
  .msg {
    margin-top: 8px;
    font: 500 14px/1.4 var(--font-sans);
    color: var(--c-error);
  }
  .suggest {
    margin-top: 2px;
  }
</style>
