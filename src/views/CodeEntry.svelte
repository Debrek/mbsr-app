<script lang="ts">
  import PageHeader from '../components/PageHeader.svelte';
  import { config } from '../config';
  import { course, submitCode } from '../lib/course.svelte';
  import { href } from '../lib/router.svelte';

  let code = $state('');
  let busy = $state(false);

  async function onsubmit(e: SubmitEvent) {
    e.preventDefault();
    if (busy) return;
    busy = true;
    await submitCode(code);
    busy = false;
  }
</script>

<div class="page">
  <PageHeader
    eyebrow={config.appEyebrow}
    title="Willkommen"
    subtitle="Gib hier den Kurs-Code ein, den du von {config.leaderName} bekommen hast. Das musst du nur einmal machen."
  />

  <form class="panel" {onsubmit} novalidate>
    <label class="label" for="code">Kurs-Code</label>
    <input
      id="code"
      class="input code"
      bind:value={code}
      autocomplete="off"
      autocapitalize="characters"
      autocorrect="off"
      spellcheck="false"
      enterkeyhint="go"
      aria-invalid={course.codeMessage ? 'true' : undefined}
      aria-describedby={course.codeMessage ? 'code-msg' : undefined}
    />
    {#if course.codeMessage}
      <p id="code-msg" class="msg" role="alert">{course.codeMessage}</p>
    {/if}
    <button class="btn btn-primary" type="submit" disabled={busy} aria-busy={busy}>
      {busy ? 'Einen Moment …' : 'Weiter'}
    </button>
  </form>

  <p class="hint muted">Du hast einen Link bekommen? Dann öffne ihn einfach – der Code wird automatisch übernommen.</p>
  <p class="admin-link"><a href={href.admin}>Für die Kursleitung</a></p>
</div>

<style>
  form {
    margin-top: 28px;
    display: flex;
    flex-direction: column;
  }
  .code {
    font-size: 18px;
    font-weight: 600;
    letter-spacing: 0.06em;
    text-transform: uppercase;
  }
  .code[aria-invalid='true'] {
    border-color: #a5493b;
  }
  .msg {
    margin-top: 8px;
    font: 500 14px/1.4 var(--font-sans);
    color: #8f3b2e; /* 6,9:1 auf Kartenfläche */
  }
  .btn {
    margin-top: 16px;
  }
  .admin-link {
    margin-top: 32px;
    text-align: center;
  }
  .admin-link a {
    display: inline-flex;
    align-items: center;
    min-height: var(--touch);
    padding: 0 8px;
    font: 500 14px/1 var(--font-sans);
    color: var(--c-text-muted);
    text-decoration: underline;
    text-underline-offset: 3px;
  }
  .hint {
    margin-top: 20px;
    font: 400 14px/1.45 var(--font-sans);
  }
</style>
