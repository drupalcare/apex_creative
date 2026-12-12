/**
 * @file
 * APEX Creative: the Index typographic preview (feature CR2).
 *
 * In the full-screen Index (templates/navigation/menu--main.html.twig), when
 * the pointer or keyboard focus is on a section, its name and page count are
 * shown in large type in the preview box that follows the list, like a wall
 * label in a gallery. The box is aria-hidden: link names are unchanged and
 * screen readers read the Index as before. Wide screens only (the APEX "l"
 * breakpoint, 62rem); on narrow screens and without JavaScript the box stays
 * empty and hidden. The fade uses --apex-duration-normal, which APEX sets to
 * 0ms for reduced motion.
 *
 * @requires core/drupal
 * @requires core/once
 */

(function (Drupal, once) {
  const WIDE = '(min-width: 62rem)';
  const READY_CLASS = 'apex-creative-index__preview--ready';
  const SHOWN_CLASS = 'apex-creative-index__preview--shown';

  /**
   * Returns the visible name of a section from its own link.
   *
   * @param {HTMLElement} section
   *   A top-level .apex-creative-index__section item.
   *
   * @return {string}
   *   The section name, or an empty string.
   */
  function sectionName(section) {
    const link = section.querySelector(':scope > .apex-creative-index__link');
    return link ? link.textContent.replace(/\s+/g, ' ').trim() : '';
  }

  /**
   * Shows the section's name and page count in the preview on wide screens.
   *
   * @type {Drupal~behavior}
   *
   * @prop {Drupal~behaviorAttach} attach
   *   Binds the preview once to each .apex-creative-index list.
   */
  Drupal.behaviors.apexCreativeIndexPreview = {
    attach(context) {
      once('apex-index-preview', '.apex-creative-index', context).forEach(
        (list) => {
          const preview = list.nextElementSibling;
          if (
            !preview ||
            !preview.classList.contains('apex-creative-index__preview')
          ) {
            return;
          }
          const sections = list.querySelectorAll(
            ':scope > .apex-creative-index__section',
          );
          if (!sections.length) {
            return;
          }

          const media = window.matchMedia(WIDE);
          let current = null;

          const title = document.createElement('span');
          title.className = 'apex-creative-index__preview-title';
          const count = document.createElement('span');
          count.className = 'apex-creative-index__preview-count';

          const clear = () => {
            current = null;
            preview.classList.remove(SHOWN_CLASS);
          };

          const show = (section) => {
            if (!media.matches || !section || section === current) {
              return;
            }
            const name = sectionName(section);
            if (!name) {
              clear();
              return;
            }
            current = section;
            title.textContent = name;
            const pages =
              parseInt(section.getAttribute('data-index-count'), 10) || 0;
            count.textContent =
              pages > 0
                ? Drupal.formatPlural(pages, '1 page', '@count pages')
                : '';
            count.hidden = pages === 0;
            preview.classList.add(SHOWN_CLASS);
          };

          const sectionOf = (target) =>
            target instanceof Element
              ? target.closest('.apex-creative-index__section')
              : null;

          const sync = () => {
            if (media.matches) {
              preview.classList.add(READY_CLASS);
            } else {
              preview.classList.remove(READY_CLASS);
              clear();
            }
          };

          preview.append(title, count);

          sections.forEach((section) => {
            section.addEventListener('pointerenter', () => show(section));
          });

          // Leaving the list returns to the focused section, if any.
          list.addEventListener('pointerleave', () => {
            const focused = sectionOf(document.activeElement);
            if (focused && list.contains(focused)) {
              current = null;
              show(focused);
            } else {
              clear();
            }
          });

          list.addEventListener('focusin', (event) => {
            show(sectionOf(event.target));
          });

          list.addEventListener('focusout', (event) => {
            if (!list.contains(event.relatedTarget)) {
              clear();
            }
          });

          // Escape hides the preview. The event is not stopped, so whatever
          // closes the Index on Escape still gets it.
          list.addEventListener('keydown', (event) => {
            if (event.key === 'Escape') {
              clear();
            }
          });

          if (typeof media.addEventListener === 'function') {
            media.addEventListener('change', sync);
          }
          sync();
        },
      );
    },
  };
})(Drupal, once);
