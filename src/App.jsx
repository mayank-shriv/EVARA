import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, ArrowUp, ChevronDown, Heart, Menu, Search, ShoppingBag } from 'lucide-react'
import { families, formatPrice, products } from './catalog'
import { Favorite, StoreProvider, useStore } from './store'
import Panels from './Panels'

function Wordmark() {
  const { goTo } = useStore()
  return <button className="wordmark" aria-label="Evara home" onClick={() => goTo('top')}>EVARA</button>
}

function ShopMenu() {
  const { goTo } = useStore()
  const [open, setOpen] = useState(false)
  const area = useRef(null)
  const toggle = useRef(null)
  useEffect(() => {
    if (!open) return
    function dismiss(event) {
      if (!area.current?.contains(event.target)) setOpen(false)
    }
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('focusin', dismiss)
    return () => {
      document.removeEventListener('pointerdown', dismiss)
      document.removeEventListener('focusin', dismiss)
    }
  }, [open])
  function escape(event) {
    if (event.key === 'Escape') {
      setOpen(false)
      toggle.current.focus()
    }
  }
  return (
    <div className="shop-menu" ref={area} onKeyDown={escape}>
      <button className="nav-link" aria-expanded={open} ref={toggle} onClick={() => setOpen(!open)}>
        Shop <ChevronDown size={15} />
      </button>
      {open && (
        <div className="shop-choices">
          {families.map(family => (
            <button key={family} onClick={() => { setOpen(false); goTo('collection', family) }}>
              {family === 'All' ? 'All fragrances' : family}
              <ArrowRight size={16} />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function Header() {
  const { goTo, show, bagCount, favorites } = useStore()
  return (
    <header className="header">
      <div className="header-row page-width">
        <nav className="main-nav" aria-label="Main navigation">
          <ShopMenu />
          <button className="nav-link" onClick={() => goTo('story')}>Our Story</button>
          <button className="nav-link" onClick={() => show('finder')}>Scent Finder</button>
        </nav>
        <div className="mobile-nav">
          <button className="icon" aria-label="Open menu" onClick={() => show('menu')}><Menu /></button>
          <button className="icon" aria-label="Search fragrances" onClick={() => show('search')}><Search /></button>
        </div>
        <Wordmark />
        <div className="utilities">
          <button className="icon desktop-search" aria-label="Search fragrances" onClick={() => show('search')}><Search /></button>
          <button className="icon" aria-label={`Favourites, ${favorites.length} saved`} onClick={() => show('favorites')}>
            <Heart />
            {favorites.length > 0 && <span className="count">{favorites.length}</span>}
          </button>
          <button className="icon" aria-label={`Shopping bag, ${bagCount} items`} onClick={() => show('bag')}>
            <ShoppingBag />
            {bagCount > 0 && <span className="count">{bagCount}</span>}
          </button>
        </div>
      </div>
    </header>
  )
}

const slides = [
  {
    id: 'noor', label: 'Kanpur, India', title: 'Not to attract.', accent: 'Just to feel good.',
    description: 'Fine fragrances for everyone.', button: 'Explore Collection',
    alt: 'Noor by Evara, amber perfume with white jasmine in the afternoon sun',
  },
  {
    id: 'gul', label: 'Gul  ·  Eau de parfum', title: 'A garden rose.', accent: 'Still wet with rain.',
    description: 'Fresh petals, lychee and soft white musk.', button: 'Discover Gul',
    alt: 'A bottle of Gul surrounded by soft pink roses',
  },
  {
    id: 'vana', label: 'Vana  ·  Eau de parfum', title: 'Green leaves.', accent: 'A deeper breath.',
    description: 'Bright bergamot, green tea and earthy vetiver.', button: 'Discover Vana',
    alt: 'Vana eau de parfum with fresh bergamot and leaves',
  },
]

function Hero() {
  const { goTo, details } = useStore()
  const [index, setIndex] = useState(0)
  const start = useRef(null)
  const slide = slides[index]
  const change = step => setIndex(i => (i + step + slides.length) % slides.length)

  function finishSwipe(event) {
    if (!start.current) return
    const { clientX, clientY } = event.changedTouches[0]
    const dx = clientX - start.current.clientX
    const dy = clientY - start.current.clientY
    if (Math.abs(dx) > 55 && Math.abs(dx) > 2 * Math.abs(dy)) change(dx > 0 ? -1 : 1)
    start.current = null
  }

  return (
    <section className="hero" aria-label="Featured fragrances" aria-roledescription="carousel"
      onTouchStart={event => { start.current = event.touches[0] }} onTouchEnd={finishSwipe}>
      {slides.map((item, i) => (
        <picture key={item.id} aria-hidden={index !== i} className={index === i ? 'scene active' : 'scene'}>
          <source media="(max-width: 569px), (max-width: 700px) and (min-height: 751px)" srcSet={`/images/mobile-${item.id}.webp`} />
          <img src={`/images/hero-${item.id}.webp`} alt={item.alt} fetchPriority={i === 0 ? 'high' : 'low'} />
        </picture>
      ))}
      <div className="hero-inner page-width">
        <div className="hero-copy" aria-live="polite" aria-atomic="true">
          <div key={slide.id} className="reveal">
            <p className="eyebrow location">{slide.label}</p>
            <h1>{slide.title}<em>{slide.accent}</em></h1>
            <p className="intro">{slide.description}</p>
          </div>
          <button className="primary" onClick={() => index === 0 ? goTo('collection', 'All') : details(slide.id)}>
            {slide.button} <ArrowRight size={20} />
          </button>
        </div>
        <div className="carousel-nav">
          <button className="round" aria-label="Previous fragrance" onClick={() => change(-1)}><ArrowLeft size={19} /></button>
          <button className="round" aria-label="Next fragrance" onClick={() => change(1)}><ArrowRight size={19} /></button>
          <div className="position" aria-label={`Slide ${index + 1} of ${slides.length}`}>
            <span>0{index + 1}</span>
            <div className="track"><i style={{ transform: `translateX(${100 * index}%)` }} /></div>
            <span>0{slides.length}</span>
          </div>
        </div>
      </div>
    </section>
  )
}

function Collection() {
  const { details, family, setFamily, goTo } = useStore()
  const items = family === null ? products.slice(0, 4)
    : products.filter(item => family === 'All' || item.family === family)
  return (
    <section id="collection" className="collection page-width" tabIndex={-1} aria-labelledby="collection-title">
      <div className="section-top">
        <h2 id="collection-title">{family ? 'All Fragrances' : 'Signature Scents'}</h2>
        {family
          ? <button className="text-link" onClick={() => goTo('collection')}>Show signatures <ArrowUp size={17} /></button>
          : <button className="text-link" onClick={() => goTo('collection', 'All')}>View all <ArrowRight size={19} /></button>}
      </div>
      {family && (
        <div className="filters" role="group" aria-label="Filter by scent family">
          {families.map(item => (
            <button key={item} aria-pressed={family === item} onClick={() => setFamily(item)}>{item}</button>
          ))}
        </div>
      )}
      <div className="product-grid" aria-live="polite">
        {items.map(product => (
          <article className="product" key={product.id}>
            <button className="card" onClick={() => details(product.id)}>
              <div className="photo">
                <img src={`/images/${product.id}.webp`} alt="" width="557" height="697" loading="lazy" />
                <span className="view-product">View fragrance <ArrowRight size={18} /></span>
              </div>
              <div className="card-info">
                <h3>{product.name}</h3>
                <span className="price">{formatPrice(product.price)}</span>
              </div>
              <p>{product.notes.join(' · ')}</p>
            </button>
            <Favorite product={product} />
          </article>
        ))}
      </div>
    </section>
  )
}

function Story() {
  const { show } = useStore()
  return (
    <section className="story" tabIndex={-1} id="story" aria-labelledby="story-title">
      <img src="/images/story.webp" alt="A perfumer measuring golden oil at a sunlit workbench with jasmine flowers" loading="lazy" />
      <div className="story-copy">
        <p className="eyebrow location">Our story</p>
        <h2 id="story-title">From Kanpur,<br /><em>for everyone.</em></h2>
        <p>In Kanpur, a strand of jasmine can fill a whole room. A little sandalwood on your wrist can take you back home.</p>
        <p>That’s what we love about perfume at Evara. A scent can change how you feel, even on a day you spend entirely on your own.</p>
        <button className="text-link" onClick={() => show('finder')}>Find your scent <ArrowRight size={18} /></button>
      </div>
    </section>
  )
}

function Footer() {
  const { goTo, show } = useStore()
  return (
    <footer>
      <div className="page-width">
        <div className="footer-row">
          <div><Wordmark /><div className="eyebrow">Kanpur, India</div></div>
          <nav aria-label="Explore Evara">
            <button onClick={() => goTo('collection', 'All')}>All Fragrances</button>
            <button onClick={() => goTo('story')}>Our Story</button>
            <button onClick={() => show('finder')}>Scent Finder</button>
            <button onClick={() => show('favorites')}>Favourites</button>
            <button onClick={() => show('bag')}>Shopping Bag</button>
          </nav>
          <button className="round" aria-label="Back to top" onClick={() => goTo('top')}><ArrowUp size={19} /></button>
        </div>
        <small>© {new Date().getFullYear()} Evara</small>
      </div>
    </footer>
  )
}

export default function App() {
  return (
    <StoreProvider>
      <div id="top" tabIndex={-1} />
      <Header />
      <main><Hero /><Collection /><Story /></main>
      <Footer />
      <Panels />
    </StoreProvider>
  )
}
