let activeOverlay: symbol | null = null
let previousOverflow = ''

export function acquireOverlay(owner: symbol): boolean {
    if (activeOverlay && activeOverlay !== owner) return false

    if (!activeOverlay) {
        activeOverlay = owner
        previousOverflow = document.body.style.overflow
        document.body.style.overflow = 'hidden'
    }

    return true
}

export function releaseOverlay(owner: symbol) {
    if (activeOverlay !== owner) return

    document.body.style.overflow = previousOverflow
    activeOverlay = null
}

export function restoreOverlayFocus(target: HTMLElement | null) {
    if (target?.isConnected) {
        target.focus()
        return
    }

    const fallback =
        document.querySelector<HTMLElement>('[data-overlay-focus-fallback]') ??
        document.querySelector<HTMLElement>('main') ??
        document.body
    const hadTabindex = fallback.hasAttribute('tabindex')

    if (!hadTabindex) fallback.setAttribute('tabindex', '-1')
    fallback.focus()
    if (!hadTabindex) fallback.removeAttribute('tabindex')
}
