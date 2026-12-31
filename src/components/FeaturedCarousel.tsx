import { useEffect, useRef, useState, type CSSProperties, type TouchEvent } from 'react'
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react'
import type { Perfume } from '../data/perfumes'
import PerfumeArtwork from './PerfumeArtwork'
import type { Promotion } from './AdminPanel'

type VideoSlide = {
  key: string
  match: RegExp
  pc: string
  mobile: string
  posterPc: string
  posterMobile: string
  image: string
  theme: { base: string; glow: string; accent: string }
}

const videoSlides: VideoSlide[] = [
  {
    key: '9pm',
    match: /9pm\s*night\s*out/i,
    pc: '/videos/9pm-night-out-pc.mp4?v=2',
    mobile: '/videos/9pm-night-out-mobile.mp4?v=2',
    posterPc: '/videos/posters/9pm-night-out-pc.webp',
    posterMobile: '/videos/posters/9pm-night-out-mobile.webp',
    image: '/catalogo/9pm%20Night%20Out.avif',
    theme: { base: '#090907', glow: '#786037', accent: '#d3b66d' },
  },
  {
    key: 'valentino',
    match: /born\s*in\s*roma\s*intense/i,
    pc: '/videos/valentino-born-in-roma-pc.mp4?v=2',
    mobile: '/videos/valentino-born-in-roma-mobile.mp4?v=2',
    posterPc: '/videos/posters/valentino-born-in-roma-pc.webp',
    posterMobile: '/videos/posters/valentino-born-in-roma-mobile.webp',
    image: '/catalogo/Valentino%20Uomo%20Born%20In%20Roma%20Intense.webp',
    theme: { base: '#0b090c', glow: '#5e4668', accent: '#d3b66d' },
  },
  {
    key: 'khamrah',
    match: /khamrah/i,
    pc: '/videos/khamrah-pc.mp4?v=2',
    mobile: '/videos/khamrah-mobile.mp4?v=2',
    posterPc: '/videos/posters/khamrah-pc.webp',
    posterMobile: '/videos/posters/khamrah-mobile.webp',
    image: '/catalogo/Khamrah.webp',
    theme: { base: '#0d0907', glow: '#7a5632', accent: '#d3b66d' },
  },
  {
    key: 'rebel',
    match: /9pm\s*rebel/i,
    pc: '/videos/9pm-rebel-pc.mp4?v=2',
    mobile: '/videos/9pm-rebel-mobile.mp4?v=2',
    posterPc: '/videos/posters/9pm-rebel-pc.webp',
    posterMobile: '/videos/posters/9pm-rebel-mobile.webp',
    image: '/catalogo/9pm%20Rebel.webp',
    theme: { base: '#080a0d', glow: '#3d5866', accent: '#d3b66d' },
  },
  {
    key: 'aqua',
    match: /aqua\s*odyssey/i,
    pc: '/videos/odyssey-aqua-pc.mp4?v=2',
    mobile: '/videos/odyssey-aqua-pc.mp4?v=2',
    posterPc: '/videos/posters/odyssey-aqua-pc.webp',
    posterMobile: '/videos/posters/odyssey-aqua-pc.webp',
    image: '/catalogo/Odyssey%20Aqua.avif',
    theme: { base: '#071014', glow: '#2c6a6f', accent: '#d3b66d' },
  },
]

export default function FeaturedCarousel({ onSelect, promotion, catalog }: { onSelect: (perfume: Perfume) => void; promotion: Promotion | null; catalog: Perfume[] }) {
  const featured = [
    catalog.find((item) => /9pm\s*night\s*out/i.test(item.name)),
    catalog.find((item) => /born\s*in\s*roma\s*intense/i.test(item.name)),
    catalog.find((item) => /khamrah/i.test(item.name)),
    catalog.find((item) => /9pm\s*rebel/i.test(item.name)),
    catalog.find((item) => /aqua\s*odyssey/i.test(item.name)),
  ].filter((item): item is Perfume => Boolean(item))
  const fallback = catalog.filter((item) => !/odyssey\s*ba\s*ha\s*mas/i.test(item.name) && !featured.includes(item))
  const carouselProducts = [...featured, ...fallback.slice(0, Math.max(0, 3 - featured.length))]
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const [touching, setTouching] = useState(false)
  const touchStart = useRef<{ x: number; y: number } | null>(null)
  const [reducedMotion, setReducedMotion] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [compactViewport, setCompactViewport] = useState(() => window.matchMedia('(max-width: 700px)').matches)
  const [slideDirection, setSlideDirection] = useState<'next' | 'prev'>('next')

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const updatePreference = (event: MediaQueryListEvent) => setReducedMotion(event.matches)
    preference.addEventListener('change', updatePreference)
    const viewport = window.matchMedia('(max-width: 700px)')
    const updateViewport = (event: MediaQueryListEvent) => setCompactViewport(event.matches)
    viewport.addEventListener('change', updateViewport)
    return () => {
      preference.removeEventListener('change', updatePreference)
      viewport.removeEventListener('change', updateViewport)
    }
  }, [])

  useEffect(() => {
    if (!carouselProducts.length || paused || hovered || focused || touching || reducedMotion) return
    const timer = window.setInterval(() => {
      setSlideDirection('next')
      setIndex((current) => (current + 1) % carouselProducts.length)
    }, 7200)
    return () => window.clearInterval(timer)
  }, [carouselProducts.length, focused, hovered, index, paused, reducedMotion, touching])

  const active = carouselProducts[index % (carouselProducts.length || 1)]
  if (!active) return null

  const videoSlide = videoSlides.find((slide) => slide.match.test(active.name))
  const heroPhoto = Boolean(videoSlide)
  const heroImage = videoSlide ? (active.imagePath || videoSlide.image) : ''
  const heroVideo = videoSlide ? (compactViewport ? videoSlide.mobile : videoSlide.pc) : null
  const heroPoster = videoSlide ? (compactViewport ? videoSlide.posterMobile : videoSlide.posterPc) : undefined
  const theme = videoSlide ? videoSlide.theme : { base: '#0d0a08', glow: active.color, accent: '#d3b66d' }
  const slideClass = videoSlide ? `slide-${videoSlide.key}` : 'slide-custom'
  const style = { '--scene-base': theme.base, '--scene-glow': theme.glow, '--scene-accent': theme.accent } as CSSProperties

  const goTo = (nextIndex: number, direction: 'next' | 'prev') => {
    if (nextIndex === index) return
    setSlideDirection(direction)
    setIndex(nextIndex)
  }
  const previous = () => goTo((index - 1 + carouselProducts.length) % carouselProducts.length, 'prev')
  const next = () => goTo((index + 1) % carouselProducts.length, 'next')

  const handleTouchStart = (event: TouchEvent<HTMLElement>) => {
    const touch = event.touches[0]
    if (!touch) return
    touchStart.current = { x: touch.clientX, y: touch.clientY }
    setTouching(true)
  }
  const handleTouchEnd = (event: TouchEvent<HTMLElement>) => {
    const start = touchStart.current
    touchStart.current = null
    setTouching(false)
    if (!start) return
    const touch = event.changedTouches[0]
    if (!touch) return
    const deltaX = touch.clientX - start.x
    const deltaY = touch.clientY - start.y
    if (Math.abs(deltaX) < 45 || Math.abs(deltaX) <= Math.abs(deltaY) * 1.2) return
    if (deltaX < 0) next()
    else previous()
  }
  const handleTouchCancel = () => {
    touchStart.current = null
    setTouching(false)
  }

  return <section
    id="inicio"
    className={`hero hero-carousel ${slideClass}`}
    style={style}
    aria-label="Perfumes destacados"
    aria-roledescription="carrusel"
    onPointerEnter={() => setHovered(true)}
    onPointerLeave={() => setHovered(false)}
    onFocusCapture={() => setFocused(true)}
    onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocused(false) }}
    onKeyDown={(event) => { if (event.key === 'ArrowLeft') previous(); if (event.key === 'ArrowRight') next() }}
    onTouchStart={handleTouchStart}
    onTouchEnd={handleTouchEnd}
    onTouchCancel={handleTouchCancel}
  >
    {heroVideo && <div className="carousel-video-layer" aria-hidden="true">
      <video key={heroVideo} poster={heroPoster} autoPlay={!reducedMotion} loop muted playsInline preload="metadata">
        <source src={heroVideo} type="video/mp4" />
      </video>
    </div>}
    <div className="carousel-atmosphere" aria-hidden="true"><i /><i /><i /><b /></div>
    <div className={`hero-copy slide-${slideDirection}`} key={`copy-${active.id}`}>
      <p className="hero-brand">{active.brand} <span>·</span> PERFUME DESTACADO</p>
      <h1>{active.name}</h1>
      <p className="hero-meta">{active.tone} <span>·</span> {active.volume} ml</p>
      <p className="hero-description">{active.description}</p>
      <div className="hero-price-row"><strong className={promotion?.productIds.includes(active.id) ? 'hero-sale-price' : ''}>{(promotion?.productIds.includes(active.id) ? Math.round(active.price * (1 - promotion.discount / 100)) : active.price).toLocaleString('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 })}</strong>{promotion?.productIds.includes(active.id) && <s>{active.price.toLocaleString('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 })}</s>}</div>
      <div className="hero-actions"><button className="hero-cta" onClick={() => onSelect(active)}>Conocer fragancia <ArrowRight size={16} /></button><a className="hero-secondary" href="#catalogo">Explorar catálogo</a></div>
    </div>
    <div className="hero-art-wrap">
      <div className="hero-orbit orbit-one" /><div className="hero-orbit orbit-two" />
      <div className="hero-art">
        <div className={`hero-product-slide slide-${slideDirection}`} key={`art-${active.id}`}>
          {heroPhoto
            ? <img
                className="hero-bottle-cutout"
                src={heroImage}
                alt={`Frasco de ${active.name} de ${active.brand}`}
                onError={(event) => {
                  const fallbackImage = videoSlide?.image
                  if (fallbackImage && event.currentTarget.getAttribute('src') !== fallbackImage) event.currentTarget.src = fallbackImage
                }}
              />
            : <PerfumeArtwork perfume={active} large />}
        </div>
      </div>
      <span className="hero-side-note">{active.name.toLocaleUpperCase('es')}<br />{active.brand.toLocaleUpperCase('es')}</span>
    </div>
    <div className="hero-bottom carousel-footer">
      <span>FRAGANCIAS QUE DEJAN HUELLA</span>
      <div className="carousel-controls">
        <span className="carousel-count">0{index + 1}<i />0{carouselProducts.length}</span>
        <div className="carousel-dots" aria-label="Elegir perfume destacado">{carouselProducts.map((perfume, itemIndex) => <button key={perfume.id} className={itemIndex === index ? 'active' : ''} aria-label={`Mostrar ${perfume.name}`} aria-current={itemIndex === index ? 'true' : undefined} onClick={() => goTo(itemIndex, itemIndex > index ? 'next' : 'prev')} />)}</div>
        <button className="carousel-arrow" aria-label="Perfume anterior" onClick={previous}><ChevronLeft size={17} /></button>
        <button className="carousel-arrow" aria-label="Siguiente perfume" onClick={next}><ChevronRight size={17} /></button>
        <button className="carousel-pause" aria-label={paused ? 'Reanudar carrusel' : 'Pausar carrusel'} onClick={() => setPaused((current) => !current)}>{paused ? <Play size={13} /> : <Pause size={13} />}</button>
      </div>
    </div>
  </section>
}
