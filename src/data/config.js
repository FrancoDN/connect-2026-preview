// ---------------------------------------------------------------
// Config editable del evento — tocar acá y redeployar, nada más.
// ---------------------------------------------------------------
export const CONFIG = {
  // Fecha objetivo del countdown (inicio estimado del evento)
  EVENT_DATE: '2026-09-24T12:00:00-03:00',
  DATE_LABEL: '24 de septiembre 2026',
  CITY: 'Buenos Aires',
  VENUE: '', // pendiente de confirmación — si se completa, se muestra "· VENUE"

  // Formularios: si hay endpoint (Formspree u otro), se postea ahí.
  // Vacío → fallback mailto al equipo de brand.
  FORM_ENDPOINT: '',
  BRAND_EMAIL: 'brandpartnerships@billboard.ar',

  EXECUTIVES: ['Tomás Frontanilla', 'Evis Dovidenko', 'Melanie Lomas', 'Gianluca Cucciniello', 'Belu'],

  SOCIAL: {
    instagram: 'https://www.instagram.com/billboardar/',
    site: 'https://billboard.com.ar',
  },

  METRICS: [
    { value: 10, suffix: 'M+', label: 'Seguidores' },
    { value: 150, suffix: 'M+', label: 'Alcance mensual' },
    { value: 5, suffix: 'M+', label: 'Interacciones mensuales' },
    { value: 15, suffix: '+', label: 'Países · presencia internacional' },
  ],

  INDICATORS: [
    { value: 900, suffix: '', label: 'Asistentes esperados' },
    { value: 9, suffix: '', label: 'Paneles y conferencias' },
    { value: 1, suffix: '', label: 'Espacio de networking', display: 'Networking' },
    { value: 4, suffix: '+', label: 'Workshops especializados' },
  ],
}
