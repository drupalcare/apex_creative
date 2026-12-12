/**
 * @file
 * APEX Creative: "Show the grid", a 12-column overlay of the layout grid.
 *
 * Adds a toggle button to the copyright band (#copyright-inner). Pressing it
 * sets apex-creative-grid-on on <html>, which shows a fixed, aria-hidden,
 * pointer-events:none overlay of 12 columns. The overlay is placed over the
 * content box of the main region's inner box (.apex-main__inner), measured in
 * the browser, so it follows the site width apex_width injects on
 * .apex-container__inner and the region side padding. Column gaps are the
 * APEX gutter, --apex-grid-gap. The choice is not stored. Without JavaScript
 * there is no button and no overlay.
 *
 * @requires core/drupal
 * @requires core/once
 */

(function (Drupal, once) {
  const ON_CLASS = 'apex-creative-grid-on';
  const COLUMNS = 12;

  /**
   * Builds the overlay element: 12 empty columns, hidden from assistive tech.
   *
   * @return {HTMLElement}
   *   The overlay.
   */
  function buildOverlay() {
    const overlay = document.createElement('div');
    overlay.className = 'apex-creative-grid';
    overlay.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < COLUMNS; i += 1) {
      const column = document.createElement('span');
      column.className = 'apex-creative-grid__col';
      overlay.appendChild(column);
    }
    return overlay;
  }

  /**
   * Places the overlay over the content box of the reference element.
   *
   * @param {HTMLElement} overlay
   *   The overlay.
   * @param {HTMLElement} reference
   *   The container inner box whose content box the grid covers.
   */
  function place(overlay, reference) {
    const rect = reference.getBoundingClientRect();
    const style = window.getComputedStyle(reference);
    const start =
      rect.left +
      (parseFloat(style.borderLeftWidth) || 0) +
      (parseFloat(style.paddingLeft) || 0);
    const width =
      reference.clientWidth -
      (parseFloat(style.paddingLeft) || 0) -
      (parseFloat(style.paddingRight) || 0);
    overlay.style.left = `${Math.round(start)}px`;
    overlay.style.width = `${Math.max(0, Math.round(width))}px`;
  }

  /**
   * Adds the "Show the grid" toggle to the copyright band.
   *
   * @type {Drupal~behavior}
   *
   * @prop {Drupal~behaviorAttach} attach
   *   Appends the button once to #copyright-inner.
   */
  Drupal.behaviors.apexCreativeGridOverlay = {
    attach(context) {
      once('apex-grid', '#copyright-inner', context).forEach((inner) => {
        const root = document.documentElement;
        const host = inner.closest('.apex-page') || document.body;
        const reference = document.querySelector('.apex-main__inner') || inner;
        let overlay = null;
        let frame = 0;
        let observer = null;

        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'apex-creative-grid-toggle';
        button.setAttribute('aria-pressed', 'false');

        const label = document.createElement('span');
        label.className = 'apex-creative-grid-toggle__label';
        label.textContent = Drupal.t('Show the grid');

        // The state as visible text, so it is not carried by color alone.
        // Hidden from assistive tech, which reads aria-pressed instead.
        const state = document.createElement('span');
        state.className = 'apex-creative-grid-toggle__state';
        state.setAttribute('aria-hidden', 'true');
        state.textContent = Drupal.t('Off');

        button.append(label, state);

        const schedule = () => {
          if (frame) {
            return;
          }
          frame = window.requestAnimationFrame(() => {
            frame = 0;
            place(overlay, reference);
          });
        };

        const turnOn = () => {
          if (!overlay) {
            overlay = buildOverlay();
            host.appendChild(overlay);
          }
          place(overlay, reference);
          window.addEventListener('resize', schedule);
          if ('ResizeObserver' in window) {
            observer = new ResizeObserver(schedule);
            observer.observe(reference);
          }
          root.classList.add(ON_CLASS);
          button.setAttribute('aria-pressed', 'true');
          state.textContent = Drupal.t('On');
        };

        const turnOff = () => {
          root.classList.remove(ON_CLASS);
          window.removeEventListener('resize', schedule);
          if (observer) {
            observer.disconnect();
            observer = null;
          }
          if (frame) {
            window.cancelAnimationFrame(frame);
            frame = 0;
          }
          button.setAttribute('aria-pressed', 'false');
          state.textContent = Drupal.t('Off');
        };

        button.addEventListener('click', () => {
          if (button.getAttribute('aria-pressed') === 'true') {
            turnOff();
          } else {
            turnOn();
          }
        });

        inner.appendChild(button);
      });
    },
  };
})(Drupal, once);
