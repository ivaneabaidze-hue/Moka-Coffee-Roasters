class Product {
  constructor(data) {
    Object.assign(this, data)
  }

  cost(grams) {
    return this.price * grams / 250
  }
}

class Coffee extends Product {
  constructor(data) {
    super(data)
    this.size = 250
  }

  matches(query, type, range) {
    const price = this.cost(this.size)
    const group = price < 30 ? '1' : price <= 50 ? '2' : '3'
    const text = this.name + ' ' + this.notes
    return text.toLowerCase().includes(query) &&
      (!type || type === this.type) && (!range || range === group)
  }
}

function createNotifier() {
  let timer
  return message => {
    clearTimeout(timer)
    $('#toast').stop(true, true).text(message).fadeIn(150)
    timer = setTimeout(() => $('#toast').fadeOut(250), 2000)
  }
}

const notify = createNotifier()
const money = amount => Number(amount.toFixed(2)) + ' ₾'
const sizes = [250, 500, 1000]
let coffees = []
let cart = []
let promo = false

function findCoffee(id) {
  return coffees.find(coffee => coffee.id === id)
}

function saveCart() {
  try {
    localStorage.setItem('moka', JSON.stringify({cart, promo}))
  } catch {
    notify('კალათის შენახვა ვერ მოხერხდა')
  }
}

function restoreCart() {
  try {
    const saved = JSON.parse(localStorage.getItem('moka'))
    if (!saved) return
    cart = saved.cart.filter(item => findCoffee(item.id) && sizes.includes(item.size)
      && Number.isInteger(item.qty) && item.qty > 0 && item.qty <= 99)
    promo = saved.promo === true && cart.length > 0
  } catch {
    notify('შენახული კალათა ვერ ჩაიტვირთა')
  }
}

function addCoffee(id) {
  const {size, name} = findCoffee(id)
  const item = cart.find(row => row.id === id && row.size === size)
  if (item && item.qty >= 99) return notify('მაქსიმალური რაოდენობაა 99')
  if (item) item.qty++
  else cart.push({id, size, qty: 1})
  updateCart()
  notify(name + ' დაემატა კალათაში')
}

function subtotal() {
  return cart.reduce((sum, item) => sum + findCoffee(item.id).cost(item.size) * item.qty, 0)
}
