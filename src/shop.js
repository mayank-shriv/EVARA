const storageKey = 'evara.shop.v1'
const maxQuantity = 10

export function emptyShop() {
  return { bag: [], favorites: [] }
}

export function updateShop(shop, action) {
  const { type, id } = action
  const { bag, favorites } = shop

  if (type === 'clearBag') return { ...shop, bag: [] }
  if (typeof id !== 'string' || !id) return shop
  if (type === 'toggleFavorite') {
    return {
      ...shop,
      favorites: favorites.includes(id)
        ? favorites.filter(item => item !== id)
        : [...favorites, id],
    }
  }

  if (type !== 'add' && type !== 'setQuantity') return shop
  const current = bag.find(line => line.id === id)
  const amount = type === 'add' && action.quantity === undefined ? 1 : action.quantity
  if (!Number.isInteger(amount) || amount < 0) return shop
  if (type === 'setQuantity' && !current) return shop
  if (amount === 0) {
    return type === 'add' ? shop : { ...shop, bag: bag.filter(line => line.id !== id) }
  }

  const base = type === 'add' ? (current?.quantity ?? 0) : 0
  const next = { id, quantity: Math.min(base + amount, maxQuantity) }
  return {
    ...shop,
    bag: current ? bag.map(line => line.id === id ? next : line) : [...bag, next],
  }
}

export function readShop(storage, productIds) {
  try {
    const data = JSON.parse(storage?.getItem(storageKey) ?? 'null')
    const ids = new Set(productIds)
    let shop = emptyShop()
    if (Array.isArray(data?.favorites)) {
      shop.favorites = [...new Set(data.favorites.filter(id => ids.has(id)))]
    }
    if (Array.isArray(data?.bag)) {
      for (const line of data.bag) {
        if (ids.has(line?.id) && Number.isInteger(line.quantity)) {
          shop = updateShop(shop, { type: 'add', id: line.id, quantity: line.quantity })
        }
      }
    }
    return shop
  } catch {
    return emptyShop()
  }
}

export function saveShop(storage, shop) {
  try {
    storage?.setItem(storageKey, JSON.stringify(shop))
  } catch {
    // Keep shopping in memory when browser storage is unavailable or full.
  }
}

export function bagTotal(bag, products) {
  return bag.reduce((total, { id, quantity }) => {
    const product = products.find(item => item.id === id)
    return total + (product?.price ?? 0) * quantity
  }, 0)
}
