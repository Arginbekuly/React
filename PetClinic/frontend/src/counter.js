export function setupCounter(element) {
  let counter = 0

  function renderCounter() {
    element.textContent = `count is ${counter}`
  }

  element.addEventListener('click', () => {
    counter += 1
    renderCounter()
  })

  renderCounter()
}
