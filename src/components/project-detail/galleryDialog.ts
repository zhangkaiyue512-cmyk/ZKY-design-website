/** Older Safari renders a dialog element but does not implement its modal methods. */
export const hasNativeGalleryDialog = typeof HTMLDialogElement !== 'undefined'
  && typeof HTMLDialogElement.prototype.showModal === 'function'

export function openGalleryDialog(node: HTMLDialogElement) {
  if (typeof node.showModal === 'function') {
    node.showModal()
    return
  }
  node.setAttribute('data-legacy-modal', '')
  node.setAttribute('role', 'dialog')
  node.setAttribute('aria-modal', 'true')
  node.setAttribute('open', '')
}

export function closeGalleryDialog(node?: HTMLDialogElement | null) {
  if (!node) return
  if (typeof node.close === 'function') node.close()
  else if (node.hasAttribute('open')) {
    node.removeAttribute('open')
    node.dispatchEvent(new Event('close'))
  }
}
