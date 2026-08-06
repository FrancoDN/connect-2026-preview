// Mobile nav: burger toggle + full-screen panel.
// Closes on link click, Escape, or when resizing back to desktop.
export function initMenu() {
  const burger = document.getElementById('nav-burger')
  const panel = document.getElementById('nav-panel')
  if (!burger || !panel) return

  let open = false

  const setOpen = (next) => {
    if (next === open) return
    open = next

    if (open) {
      panel.hidden = false
      // flush styles so the transition runs from the hidden state. A reflow
      // read is synchronous — rAF would stall in a backgrounded/occluded tab.
      void panel.offsetHeight
      panel.classList.add('is-open')
    } else {
      panel.classList.remove('is-open')
      const done = () => {
        if (!open) panel.hidden = true
        panel.removeEventListener('transitionend', done)
      }
      panel.addEventListener('transitionend', done)
      setTimeout(done, 420) // fallback if transitionend never fires
    }

    burger.setAttribute('aria-expanded', String(open))
    burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú')
    document.body.classList.toggle('menu-open', open)
  }

  burger.addEventListener('click', () => setOpen(!open))

  // anchor links: let the browser jump, then close
  panel.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', () => setOpen(false))
  })

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && open) setOpen(false)
  })

  // if the viewport grows past the mobile breakpoint, drop the panel
  window.addEventListener('resize', () => {
    if (open && window.innerWidth > 860) setOpen(false)
  })

  return { setOpen, isOpen: () => open }
}
