function card(coffee) {
  const {id, name, type, notes, size, image} = coffee
  const options = sizes.map(g =>
    `<option value="${g}" ${size === g ? 'selected' : ''}>${g === 1000 ? '1 კგ' : g + ' გ'}</option>`
  ).join('')

  return `<article data-id="${id}">
    <img src="assets/${image}.webp" alt="${name}">
    <small>${type}</small>
    <div class="row"><h3>${name}</h3><strong>${money(coffee.cost(size))}</strong></div>
    <p>${notes}</p>
    <div class="row">
      <select aria-label="${name} — შეფუთვა">${options}</select>
      <button class="btn add">კალათაში +</button>
    </div>
  </article>`
}

function renderProducts() {
  const query = $('#search').val().trim().toLowerCase()
  const type = $('#type').val()
  const price = $('#price').val()
  const list = coffees.filter(coffee => coffee.matches(query, type, price))
  $('#results').text(list.length + ' პროდუქტი')
  $('#products').html(list.map(card).join('') || '<p>ყავა ვერ მოიძებნა. შეცვალე ფილტრები.</p>')
}

$('.filters').on('input', '#search', renderProducts).on('change', 'select', renderProducts)
$('#reset').click(() => {
  $('.filters input, .filters select').val('')
  renderProducts()
})

$('#products').on('change', 'select', function() {
  const coffee = findCoffee($(this).closest('article').data('id'))
  coffee.size = Number(this.value)
  renderProducts()
  if (!coffee.matches('', '', $('#price').val())) notify('ახალი ფასი ფილტრის ფარგლებს სცდება')
})

$('#products').on('click', '.add', function() {
  addCoffee($(this).closest('article').data('id'))
})

function renderCart() {
  let html = ''
  for (const [index, item] of cart.entries()) {
    const {id, size, qty} = item
    const coffee = findCoffee(id)
    html += `<div class="item" data-index="${index}">
      <img src="assets/${coffee.image}.webp" alt="">
      <div>${coffee.name} · ${size} გ
        <div class="qty">
          <button data-step="-1" aria-label="შემცირება" ${qty === 1 ? 'disabled' : ''}>−</button>
          ${qty}
          <button data-step="1" aria-label="გაზრდა" ${qty === 99 ? 'disabled' : ''}>+</button>
          <button class="remove">წაშლა</button>
        </div>
      </div>
      <strong>${money(coffee.cost(size) * qty)}</strong>
    </div>`
  }
  const sum = subtotal()
  const discount = promo ? sum / 10 : 0
  $('#count').text(cart.reduce((n, item) => n + item.qty, 0))
  $('#items').html(html || '<p>კალათა ცარიელია</p>')
  $('#summary').toggle(cart.length > 0)
  $('#subtotal').text(money(sum))
  $('#discount').text(money(discount))
  $('.total').text(money(sum - discount))
  $('#code').val(promo ? 'MOKA10' : '').prop('disabled', promo)
  $('#coupon button').text(promo ? 'გაუქმება' : 'გამოყენება')
  $('#feedback').text(promo ? 'ფასდაკლება გააქტიურდა' : '')
}

function updateCart() {
  if (!cart.length) promo = false
  renderCart()
  saveCart()
}

$('#items').on('click', 'button', function() {
  const index = $(this).closest('.item').data('index')
  if ($(this).hasClass('remove')) cart.splice(index, 1)
  else cart[index].qty += $(this).data('step')
  updateCart()
})

$('#coupon').submit(event => {
  event.preventDefault()
  if (!promo && $('#code').val().trim().toUpperCase() !== 'MOKA10') {
    $('#feedback').text('პრომოკოდი არასწორია')
    return
  }
  promo = !promo
  updateCart()
})

async function loadProducts() {
  $('#open').prop('disabled', true)
  try {
    const response = await fetch('products.json')
    if (!response.ok) throw new Error()
    const data = await response.json()
    coffees = data.map(row => new Coffee(row))
    restoreCart()
    renderProducts()
    renderCart()
    $('#open').prop('disabled', false)
  } catch {
    $('#products').html('<p>კატალოგი ვერ ჩაიტვირთა. გამოიყენე Live Server. <button id="retry">თავიდან ცდა</button></p>')
    $('#retry').one('click', loadProducts)
  }
}

loadProducts()
