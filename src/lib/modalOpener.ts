/**
 * The element that opened the entity panel, so the panel can give focus
 * back to it when it closes. The panel opens through the URL (`?entity=`),
 * so the opener is kept here between the click and the panel mount.
 */
let opener: HTMLElement | null = null;

export function rememberOpener(element: HTMLElement | null) {
  opener = element;
}

/** Returns the opener once and forgets it. Falls back to the focused
 * element (for example when the click did not give focus, as in Safari). */
export function takeOpener(): HTMLElement | null {
  const element =
    opener ??
    (document.activeElement instanceof HTMLElement &&
    document.activeElement !== document.body
      ? document.activeElement
      : null);
  opener = null;
  return element;
}
