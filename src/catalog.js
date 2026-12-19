// Sample catalogue. Prices are in whole Indian rupees and notes run from top to base.
export const products = [
  {
    id: 'noor', name: 'Noor', family: 'Floral', price: 1499,
    notes: ['Neroli', 'Indian jasmine', 'Amber'],
    description: 'A bright breath of neroli opens into fresh jasmine. Golden amber lingers on the skin, warm as the last light of the day.',
  },
  {
    id: 'gul', name: 'Gul', family: 'Floral', price: 1499,
    notes: ['Lychee', 'Rose', 'White musk'],
    description: 'The scent of a garden rose just after rain. A hint of juicy lychee gives way to soft petals and a clean musk finish.',
  },
  {
    id: 'vana', name: 'Vana', family: 'Fresh', price: 1399,
    notes: ['Bergamot', 'Green tea', 'Vetiver'],
    description: 'Sharp green bergamot and cool tea leaves settle into earthy vetiver. A little like walking barefoot on wet grass.',
  },
  {
    id: 'shaam', name: 'Shaam', family: 'Woody', price: 1699,
    notes: ['Cardamom', 'Sandalwood', 'Amber'],
    description: 'Crushed cardamom warms into creamy sandalwood. A quiet thread of amber stays with you into the evening.',
  },
  {
    id: 'sahar', name: 'Sahar', family: 'Fresh', price: 1399,
    notes: ['Lemon', 'Orange blossom', 'Cedar'],
    description: 'Freshly peeled lemon and orange blossom give a bright start to the day. The soft, dry scent of cedar comes through as the citrus fades.',
  },
  {
    id: 'raat', name: 'Raat', family: 'Woody', price: 1799,
    notes: ['Star anise', 'Cedarwood', 'Oud'],
    description: 'A trace of star anise cuts through the deep, smoky warmth of oud. Dry cedarwood ties the two together.',
  },
  {
    id: 'meher', name: 'Meher', family: 'Warm', price: 1599,
    notes: ['Almond', 'Vanilla orchid', 'Tonka bean'],
    description: 'Soft almond gives way to vanilla orchid and a touch of toasted tonka bean. A gentle sweetness that sits close to your skin.',
  },
  {
    id: 'neel', name: 'Neel', family: 'Fresh', price: 1499,
    notes: ['Sea salt', 'Iris', 'Skin musk'],
    description: 'Cool salt air meets the powdery softness of iris. A sheer musk finish recalls clean cotton drying in the breeze.',
  },
]

export const productById = Object.fromEntries(products.map(item => [item.id, item]))
export const families = ['All', ...new Set(products.map(item => item.family))]
export const formatPrice = value => '₹' + value.toLocaleString('en-IN')

export function searchProducts(term) {
  const words = term.toLowerCase().trim().split(/\s+/)
  return products.filter(({ name, family, notes }) => {
    const text = [name, family, ...notes].join(' ').toLowerCase()
    return words.every(word => text.includes(word))
  })
}

export const moods = [
  { mood: 'Bright and energised', choices: ['sahar', 'vana'] },
  { mood: 'Soft and at ease', choices: ['gul', 'neel'] },
  { mood: 'Warm and comforted', choices: ['meher', 'noor'] },
  { mood: 'Calm and grounded', choices: ['shaam', 'raat'] },
]
