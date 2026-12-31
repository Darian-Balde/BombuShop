export type PerfumeState = 'Disponible' | 'Sin stock' | 'En camino' | 'Próximamente'
export type PerfumeGender = 'Hombre' | 'Mujer' | 'Unisex'
export type PerfumeSeason = 'Invierno' | 'Primavera' | 'Verano' | 'Otoño'
export type PerfumeMoment = 'Día' | 'Noche'
export type PerfumeOccasion = 'Diario' | 'Fiesta' | 'Cita' | 'Oficina'

export const PERFUME_GENDERS: PerfumeGender[] = ['Hombre', 'Mujer', 'Unisex']
export const PERFUME_SEASONS: PerfumeSeason[] = ['Invierno', 'Primavera', 'Verano', 'Otoño']
export const PERFUME_MOMENTS: PerfumeMoment[] = ['Día', 'Noche']
export const PERFUME_OCCASIONS: PerfumeOccasion[] = ['Diario', 'Fiesta', 'Cita', 'Oficina']
export type Promotion = {
  id?: number
  active: boolean
  discount: number
  minimum: number
  message: string
  productIds: number[]
}
export type Perfume = {
  id: number
  name: string
  brand: string
  volume: number
  tone: string
  state: PerfumeState
  price: number
  notes: string
  description: string
  color: string
  accent: string
  bottle: 'round' | 'square' | 'tall'
  imagePath?: string
  audience?: string
  gender?: PerfumeGender | null
  seasons?: PerfumeSeason[]
  moments?: PerfumeMoment[]
  occasions?: PerfumeOccasion[]
  sourceUrl?: string
  featuredPosition?: number | null
  accords?: { name: string; intensity: number; color: string }[]
}

// Destacado editorial de respaldo cuando el catálogo remoto no incluye Odyssey BA HA MAS.
export const editorialHeroPerfume: Perfume = {
  id: 9,
  name: 'Odyssey BA HA MAS',
  brand: 'Armaf',
  volume: 100,
  tone: 'Marino',
  state: 'Disponible',
  price: 89900,
  notes: 'Marino · Acuático · Frutado · Dulce',
  description: 'Una salida marina y luminosa que se abre hacia acordes tropicales frutados y un fondo cálido, suave y ambarado.',
  color: '#93b8b6',
  accent: '#27494a',
  bottle: 'square',
  imagePath: '/products/odyssey-ba-hamas.svg',
  audience: 'Unisex · Tropical Collection',
  accords: [
    { name: 'Marino', intensity: 100, color: '#174f8c' },
    { name: 'Acuático', intensity: 91, color: '#42b8c7' },
    { name: 'Frutado', intensity: 77, color: '#ef694a' },
    { name: 'Dulce', intensity: 66, color: '#e85d72' },
    { name: 'Fresco', intensity: 57, color: '#91d6d4' },
    { name: 'Salado', intensity: 47, color: '#9db8b4' },
    { name: 'Ozónico', intensity: 39, color: '#91a5a3' },
    { name: 'Aromático', intensity: 31, color: '#82a077' },
    { name: 'Ámbar', intensity: 23, color: '#c77d58' },
  ],
}
