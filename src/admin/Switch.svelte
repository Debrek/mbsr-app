<script lang="ts">
  // Schalter „sichtbar“ wie im Entwurf (44 × 26). Für Screenreader ein echter Schalter.
  let {
    checked,
    label,
    onchange,
  }: { checked: boolean; label: string; onchange: (value: boolean) => void } = $props();
</script>

<button type="button" class="sw" role="switch" aria-checked={checked} aria-label={label} onclick={() => onchange(!checked)}>
  <span></span>
</button>

<style>
  /* Touch-Fläche 44 × 44, sichtbarer Schalter 44 × 26 */
  .sw {
    flex: none;
    position: relative;
    width: 44px;
    height: 44px;
    padding: 0;
    border: 0;
    background: none;
  }
  .sw::before {
    content: '';
    position: absolute;
    inset: 9px 0;
    border-radius: 13px;
    background: var(--c-icon-muted); /* aus: 3:1 auf heller Fläche */
    transition: background-color 0.2s var(--ease);
  }
  .sw[aria-checked='true']::before {
    background: var(--c-accent);
  }
  span {
    position: absolute;
    top: 12px;
    left: 3px;
    width: 20px;
    height: 20px;
    border-radius: 50%;
    background: var(--c-accent-contrast);
    transition: transform 0.2s var(--ease);
  }
  .sw[aria-checked='true'] span {
    transform: translateX(18px);
  }
</style>
