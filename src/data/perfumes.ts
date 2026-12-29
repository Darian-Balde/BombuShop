export type PerfumeState = 'Disponible' | 'Sin stock' | 'En camino' | 'Próximamente'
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
  sourceUrl?: string
  featuredPosition?: number | null
  accords?: { name: string; intensity: number; color: string }[]
}

// Productos ficticios para que el prototipo pueda presentarse antes de recibir el catálogo real.
export const perfumes: Perfume[] = [
  { id: 9, name: 'Odyssey BA HA MAS', brand: 'Armaf', volume: 100, tone: 'Marino', state: 'Disponible', price: 89900, notes: 'Marino · Acuático · Frutado · Dulce', description: 'Una salida marina y luminosa que se abre hacia acordes tropicales frutados y un fondo cálido, suave y ambarado.', color: '#93b8b6', accent: '#27494a', bottle: 'square', imagePath: '/products/odyssey-ba-hamas.svg', audience: 'Unisex · Tropical Collection', accords: [
    { name: 'Marino', intensity: 100, color: '#174f8c' },
    { name: 'Acuático', intensity: 91, color: '#42b8c7' },
    { name: 'Frutado', intensity: 77, color: '#ef694a' },
    { name: 'Dulce', intensity: 66, color: '#e85d72' },
    { name: 'Fresco', intensity: 57, color: '#91d6d4' },
    { name: 'Salado', intensity: 47, color: '#9db8b4' },
    { name: 'Ozónico', intensity: 39, color: '#91a5a3' },
    { name: 'Aromático', intensity: 31, color: '#82a077' },
    { name: 'Ámbar', intensity: 23, color: '#c77d58' },
  ] },
  { id: 10, name: 'Sauvage', brand: 'Dior', volume: 100, tone: 'Fresco', state: 'Disponible', price: 119000, notes: 'Bergamota · Pimienta · Ambrox', description: 'Una fragancia fresca y especiada, con una presencia profunda inspirada en el contraste entre cielo nocturno y aire abierto.', color: '#789ab9', accent: '#192e4a', bottle: 'square', imagePath: '/products/sauvage-feature.svg' },
  { id: 11, name: 'La Bomba', brand: 'Carolina Herrera', volume: 80, tone: 'Floral', state: 'Disponible', price: 134000, notes: 'Pitahaya · Peonía · Vainilla', description: 'Un perfil floral y frutado de carácter vibrante, envuelto en una estela dulce y luminosa.', color: '#e4a2ae', accent: '#9e385b', bottle: 'round', imagePath: '/products/la-bomba-feature.svg' },
  { id: 1, name: 'Santal 33', brand: 'Maison Louis Marie', volume: 100, tone: 'Amaderado', state: 'Disponible', price: 89500, notes: 'Sándalo · Cedro · Cardamomo', description: 'Una composición cálida y envolvente, inspirada en paisajes abiertos y maderas suaves.', color: '#d6b98d', accent: '#876749', bottle: 'square' },
  { id: 2, name: 'Neroli Portofino', brand: 'Tom Ford', volume: 50, tone: 'Cítrico', state: 'Disponible', price: 128000, notes: 'Neroli · Bergamota · Ámbar', description: 'Una fragancia luminosa con cítricos frescos y un corazón floral de neroli.', color: '#c4d0bd', accent: '#778a70', bottle: 'tall' },
  { id: 3, name: 'Good Girl', brand: 'Carolina Herrera', volume: 80, tone: 'Dulce', state: 'En camino', price: 112000, notes: 'Almendra · Jazmín · Cacao', description: 'Contrastes dulces y florales en una fragancia intensa, moderna y con mucha personalidad.', color: '#c5a6a2', accent: '#805a58', bottle: 'round' },
  { id: 4, name: 'Chloé Signature', brand: 'Chloé', volume: 75, tone: 'Floral', state: 'Disponible', price: 97500, notes: 'Peonía · Rosa · Cedro', description: 'Un bouquet delicado y fresco que celebra la rosa en todas sus facetas.', color: '#e2c5b7', accent: '#a67463', bottle: 'tall' },
  { id: 5, name: 'Spicebomb', brand: 'Viktor & Rolf', volume: 90, tone: 'Especiado', state: 'Sin stock', price: 108000, notes: 'Pimienta · Canela · Tabaco', description: 'Una mezcla especiada y vibrante, con carácter y una estela inolvidable.', color: '#bd8b72', accent: '#7b4f3f', bottle: 'round' },
  { id: 6, name: 'Light Blue', brand: 'Dolce & Gabbana', volume: 100, tone: 'Fresco', state: 'Disponible', price: 84500, notes: 'Limón · Manzana · Cedro', description: 'Frescura mediterránea con notas cítricas y frutales, ideal para todos los días.', color: '#b8c9c9', accent: '#66868a', bottle: 'square' },
  { id: 7, name: 'Oud Wood', brand: 'Tom Ford', volume: 50, tone: 'Oriental', state: 'Próximamente', price: 142000, notes: 'Oud · Sándalo · Vetiver', description: 'Maderas exóticas y especias suaves en un perfume profundo y sofisticado.', color: '#b49a83', accent: '#645341', bottle: 'square' },
  { id: 8, name: 'Idôle', brand: 'Lancôme', volume: 75, tone: 'Floral', state: 'Disponible', price: 99000, notes: 'Rosa · Jazmín · Almizcle blanco', description: 'Una rosa limpia y radiante se encuentra con un fondo suave y delicado.', color: '#dfc0b9', accent: '#a57269', bottle: 'tall' },
]

export const tones = ['Todos', 'Marino', 'Amaderado', 'Cítrico', 'Dulce', 'Floral', 'Especiado', 'Fresco', 'Oriental']
