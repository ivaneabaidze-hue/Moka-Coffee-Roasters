const dialog = document.querySelector('dialog')

function showCart() {
  $('#order, #success').hide()
  $('#title').text('კალათა')
  $('#cart').show()
}

$('#open').click(() => {
  showCart()
  dialog.showModal()
})
$('#close').click(() => dialog.close())
$('#back').click(showCart)
$('#next').click(() => {
  $('#cart').hide()
  $('#title').text('შეკვეთა')
  $('#order').slideDown(220, () => $('#order input').first().focus())
})

$.validator.addMethod('person', value => /^\p{L}+(?:[ -]\p{L}+)+$/u.test(value),
  'მიუთითე სახელი და გვარი')
$.validator.addMethod('mobile', value => /^(\+995)?5\d{8}$/.test(value.replace(/[ -]/g, '')),
  'მაგალითად, 555 123 456')

$('#order').validate({
  normalizer: value => value.trim(),
  errorElement: 'span',
  rules: {
    fullName: {required: true, person: true},
    email: {required: true, email: true},
    phone: {required: true, mobile: true},
    address: {required: true, minlength: 6}
  },
  messages: {
    fullName: {required: 'ჩაწერე სახელი და გვარი'},
    email: {required: 'ჩაწერე ელფოსტა', email: 'ელფოსტა არასწორია'},
    phone: {required: 'ჩაწერე ტელეფონის ნომერი'},
    address: {required: 'ჩაწერე მისამართი', minlength: 'მიუთითე მინიმუმ 6 სიმბოლო'}
  },
  submitHandler(form) {
    if (!cart.length) return false
    const total = $('#order .total').text()
    $('#order').hide()
    $('#title').text('გმადლობთ!')
    $('#success').text('დემო შეკვეთა გაფორმდა. ჯამი — ' + total).fadeIn(250)
    form.reset()
    cart = []
    updateCart()
    return false
  }
})
