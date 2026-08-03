import { CONFIG } from '../data/config.js'

// Endpoint configurable; sin endpoint → fallback mailto al equipo de brand.
export function wireForm(form, msgEl, { subject, to = CONFIG.BRAND_EMAIL } = {}) {
  if (!form) return
  form.addEventListener('submit', async (e) => {
    e.preventDefault()
    const data = Object.fromEntries(new FormData(form).entries())

    if (!form.checkValidity()) {
      msgEl.textContent = 'Completá los campos requeridos.'
      return
    }

    if (CONFIG.FORM_ENDPOINT) {
      msgEl.textContent = 'Enviando…'
      try {
        const res = await fetch(CONFIG.FORM_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ _subject: subject, ...data }),
        })
        if (!res.ok) throw new Error(res.status)
        msgEl.textContent = '¡Gracias! Te contactamos a la brevedad.'
        form.reset()
      } catch {
        msgEl.textContent = 'No pudimos enviar el formulario. Escribinos a ' + to
      }
      return
    }

    // mailto fallback
    const body = Object.entries(data)
      .map(([k, v]) => `${k}: ${v}`)
      .join('\n')
    window.location.href = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
    msgEl.textContent = 'Se abrió tu correo para completar el envío.'
  })
}
