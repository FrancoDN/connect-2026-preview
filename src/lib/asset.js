// Resolve a public asset path against the deploy base.
// Works both at a domain root (Hostinger) and under a subpath (GitHub Pages).
// Pass paths WITHOUT a leading slash: asset('assets/hero/hero-main.jpg')
export const asset = (p) => import.meta.env.BASE_URL + p
