import { useLayoutEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Check, ChevronRight, Heart, Minus, Plus, Search, ShoppingBag, X } from 'lucide-react'
import { formatPrice, moods, productById, products, searchProducts } from './catalog'
import { bagTotal } from './shop'
import { Favorite, useStore } from './store'

function Empty({ icon, title, text }) {
  const { goTo } = useStore()
  return (
    <div className="empty">
      {icon}
      <h3>{title}</h3>
      <p>{text}</p>
      <button className="primary" onClick={() => goTo('collection', 'All')}>Explore collection <ArrowRight size={18} /></button>
    </div>
  )
}

function ProductList({ items, saved = false }) {
  const { details } = useStore()
  return items.map(product => (
    <div className="list-item" key={product.id}>
      <button className="result" onClick={() => details(product.id)}>
        <img src={`/images/${product.id}.webp`} alt="" />
        <div>
          <h3>{product.name}</h3>
          <p>{product.notes.join(' · ')}</p>
          <span>{formatPrice(product.price)}</span>
        </div>
        {!saved && <ChevronRight size={19} />}
      </button>
      {saved && <Favorite product={product} />}
    </div>
  ))
}

function SearchPanel() {
  const [term, setTerm] = useState('')
  const matches = searchProducts(term)
  return (
    <div className="pad">
      <label className="search-field">
        <Search size={21} />
        <input aria-label="Search by name or note" type="search" placeholder="Try jasmine, woody or Noor"
          value={term} onChange={event => setTerm(event.target.value)} />
      </label>
      <p role="status" className="eyebrow">
        {term.trim() ? `${matches.length} ${matches.length === 1 ? 'match' : 'matches'}` : 'All fragrances'}
      </p>
      {matches.length
        ? <ProductList items={matches} />
        : <div className="no-results">
            <p>We couldn’t find that scent. Try another name or note.</p>
            <button className="text-link" onClick={() => setTerm('')}>Clear search <X size={16} /></button>
          </div>}
    </div>
  )
}

function Favorites() {
  const { favorites } = useStore()
  if (!favorites.length) {
    return <Empty icon={<Heart />} title="No favourites yet" text="Tap the heart on a fragrance to save it here." />
  }
  return <div className="pad"><ProductList items={favorites.map(id => productById[id])} saved /></div>
}

function ProductDetail({ id }) {
  const { add, bag, show } = useStore()
  const product = productById[id]
  const atLimit = bag.some(line => line.id === id && line.quantity >= 10)
  return (
    <div className="detail">
      <img className="detail-image" src={`/images/${id}.webp`} alt={`Evara ${product.name} perfume`} />
      <div className="detail-copy">
        <p className="eyebrow">{product.family} · Eau de parfum</p>
        <h2 id="panel-title">{product.name}</h2>
        <div className="size-price">{formatPrice(product.price)} <span>50 ml</span></div>
        <p>{product.description}</p>
        <dl>
          {['Top note', 'Heart note', 'Base note'].map((label, i) => (
            <div key={label}><dt>{label}</dt><dd>{product.notes[i]}</dd></div>
          ))}
        </dl>
        {atLimit && <p role="status">Your bag has the maximum of 10 bottles of {product.name}.</p>}
        <div className="detail-actions">
          <button className="primary" onClick={() => atLimit ? show('bag') : add(id)}>
            {atLimit ? 'View bag' : 'Add to bag'} <ShoppingBag size={18} />
          </button>
          <Favorite product={product} />
        </div>
      </div>
    </div>
  )
}

function Bag({ checkout }) {
  const { bag, bagCount, dispatch, details, show, close } = useStore()
  if (!bagCount) return <Empty icon={<ShoppingBag />} title="Your bag is empty" text="Find a scent that feels like you." />
  const setQuantity = (id, quantity) => dispatch({ type: 'setQuantity', id, quantity })

  return (
    <div className="bag pad">
      <div>
        {checkout && <p className="demo-note">This is a checkout preview. No payment will be taken and no order will be sent.</p>}
        {bag.map(({ id, quantity }) => {
          const product = productById[id]
          return (
            <div key={id} className="bag-item">
              <button aria-label={`View ${product.name}`} onClick={() => details(id)}>
                <img src={`/images/${id}.webp`} alt="" />
              </button>
              <div>
                <h3>{product.name}</h3>
                <p>Eau de parfum · 50 ml</p>
                {checkout ? <p>Quantity {quantity}</p> : (
                  <div className="quantity">
                    <button aria-label={`Decrease ${product.name} quantity`} disabled={quantity === 1} onClick={() => setQuantity(id, quantity - 1)}><Minus size={14} /></button>
                    <span>{quantity}</span>
                    <button aria-label={`Increase ${product.name} quantity`} disabled={quantity === 10} onClick={() => setQuantity(id, quantity + 1)}><Plus size={14} /></button>
                  </div>
                )}
              </div>
              <div className="item-total">
                <span>{formatPrice(product.price * quantity)}</span>
                {!checkout && <button aria-label={`Remove ${product.name} from bag`} onClick={() => setQuantity(id, 0)}>Remove</button>}
              </div>
            </div>
          )
        })}
      </div>
      <div className="bag-end">
        <div aria-live="polite"><span>Subtotal ({bagCount})</span><span>{formatPrice(bagTotal(bag, products))}</span></div>
        {checkout ? (
          <>
            <button className="primary" onClick={() => { dispatch({ type: 'clearBag' }); show('complete') }}>
              Finish demo order <Check size={19} />
            </button>
            <button className="underlined" onClick={() => show('bag')}>Back to bag</button>
          </>
        ) : (
          <>
            <button className="primary" onClick={() => show('checkout')}>Checkout <ArrowRight size={19} /></button>
            <button className="underlined" onClick={close}>Continue shopping</button>
          </>
        )}
      </div>
    </div>
  )
}

function ScentFinder() {
  const { details } = useStore()
  const [mood, setMood] = useState(null)
  const [match, setMatch] = useState(null)
  return (
    <div className="finder pad" aria-live="polite">
      {match ? (
        <>
          <p className="eyebrow">Your match</p>
          <img src={`/images/${match.id}.webp`} alt="" />
          <h3>{match.name}</h3>
          <p>{match.description}</p>
          <button className="primary" onClick={() => details(match.id)}>Discover {match.name} <ArrowRight size={19} /></button>
          <button className="underlined" onClick={() => { setMood(null); setMatch(null) }}>Start again</button>
        </>
      ) : (
        <>
          <p className="eyebrow">Question {mood ? '02' : '01'} of 02</p>
          <h3>{mood ? 'Which notes draw you in?' : 'How do you want to feel?'}</h3>
          {mood ? mood.choices.map(id => (
            <button key={id} className="option" onClick={() => setMatch(productById[id])}>
              {productById[id].notes.join(' · ')} <ArrowRight size={18} />
            </button>
          )) : moods.map(option => (
            <button key={option.mood} className="option" onClick={() => setMood(option)}>
              {option.mood} <ArrowRight size={18} />
            </button>
          ))}
          {mood && <button className="underlined" onClick={() => setMood(null)}>Previous question</button>}
        </>
      )}
    </div>
  )
}

function MobileMenu() {
  const { show, goTo } = useStore()
  return (
    <nav className="pad menu-choices" aria-label="Mobile navigation">
      <button className="option" onClick={() => goTo('collection', 'All')}>Shop all fragrances <ArrowRight /></button>
      <button className="option" onClick={() => goTo('story')}>Our Story <ArrowRight /></button>
      <button className="option" onClick={() => show('finder')}>Scent Finder <ArrowRight /></button>
    </nav>
  )
}

const views = {
  search: ['Search', <SearchPanel />],
  favorites: ['Favourites', <Favorites />],
  bag: ['Shopping Bag', <Bag />],
  checkout: ['Checkout', <Bag checkout />],
  complete: ['Checkout', <Empty icon={<Check />} title="Demo complete" text="No order was placed or payment taken. Your demo bag has been cleared." />],
  finder: ['Scent Finder', <ScentFinder />],
  menu: ['Evara', <MobileMenu />],
}

export default function Panels() {
  const { panel, close, back } = useStore()
  const dialog = useRef(null)
  const view = panel?.view
  const current = panel?.from?.view || view
  const isDetail = view === 'product'

  useLayoutEffect(() => {
    const element = dialog.current
    if (!view) {
      element.close()
      return
    }
    if (!element.open) element.showModal()
    const focusTarget = element.querySelector('input:not([hidden] *)') || element.querySelector('.close')
    focusTarget.focus({ preventScroll: true })
    element.scrollTop = 0
  }, [view])

  return (
    <dialog ref={dialog} className={isDetail ? 'product-modal' : 'drawer'} aria-labelledby="panel-title"
      onCancel={close} onClick={event => { if (event.target === event.currentTarget) close() }}>
      {panel && (
        <div className="panel-frame">
          <div className="panel-head">
            {panel.from && <button className="icon go-back" aria-label="Go back" onClick={back}><ArrowLeft /></button>}
            {!isDetail && <h2 id="panel-title">{views[view][0]}</h2>}
            <button className="icon close" aria-label="Close" onClick={close}><X /></button>
          </div>
          {views[current] && <div key={current} className="panel-body" hidden={isDetail}>{views[current][1]}</div>}
          {isDetail && <ProductDetail id={panel.id} />}
        </div>
      )}
    </dialog>
  )
}
