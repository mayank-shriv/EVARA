import { createContext, useContext, useEffect, useReducer, useState } from 'react'
import { Heart } from 'lucide-react'
import { productById } from './catalog'
import { readShop, saveShop, updateShop } from './shop'

const Store = createContext(null)
export const useStore = () => useContext(Store)

function getStorage() {
  try { return window.localStorage } catch { return undefined }
}

export function StoreProvider({ children }) {
  const [shop, dispatch] = useReducer(updateShop, null, () => readShop(getStorage(), Object.keys(productById)))
  const [panel, setPanel] = useState(null)
  const [family, setFamily] = useState(null)

  useEffect(() => { saveShop(getStorage(), shop) }, [shop])

  const close = () => setPanel(null)
  const show = (view, id) => setPanel({ view, id })
  const details = id => setPanel({ view: 'product', id, from: panel })
  const back = () => setPanel(panel.from)
  const bagCount = shop.bag.reduce((count, line) => count + line.quantity, 0)
  const add = id => {
    dispatch({ type: 'add', id })
    show('bag')
  }

  function goTo(section, filter = null) {
    close()
    if (section === 'collection') setFamily(filter)
    if (section === 'top') setFamily(null)
    requestAnimationFrame(() => {
      const target = document.getElementById(section)
      target?.focus({ preventScroll: true })
      target?.scrollIntoView({ block: 'start' })
    })
  }

  return (
    <Store.Provider value={{
      ...shop, bagCount, dispatch, add, panel, close, show, details, back, goTo, family, setFamily,
    }}>
      {children}
    </Store.Provider>
  )
}

export function Favorite({ product }) {
  const { favorites, dispatch } = useStore()
  const saved = favorites.includes(product.id)
  return (
    <button
      className="icon favorite"
      aria-label={saved ? `Remove ${product.name} from favourites` : `Save ${product.name} to favourites`}
      aria-pressed={saved}
      onClick={() => dispatch({ type: 'toggleFavorite', id: product.id })}
    >
      <Heart fill={saved ? 'currentColor' : 'none'} />
    </button>
  )
}
