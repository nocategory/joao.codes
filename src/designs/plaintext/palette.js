// Each pair holds the paper and night colours for one step around the spectrum.
const accents = [
  ['#b52f3f', '#ff867c'], ['#955308', '#ffbf69'], ['#007267', '#6bdfbf'],
  ['#145ac0', '#71c5ff'], ['#693dc2', '#baa0ff'], ['#ad287b', '#ff8ecd'],
]

const stars = [
  ['#bd324b', '#ff7f86'], ['#c44123', '#ffa16c'], ['#aa6006', '#ffd06a'],
  ['#897007', '#d7eb75'], ['#428331', '#90e897'], ['#038370', '#56e4c4'],
  ['#007e9f', '#64d9ff'], ['#1561cc', '#7cb5ff'], ['#5949cb', '#9996ff'],
  ['#873dc4', '#c594ff'], ['#ad318d', '#f092ea'], ['#c02c65', '#ff87b5'],
]

export function setPalette(root) {
  // Both rings start at the same hue for the lifetime of the page.
  const offset = Math.floor(Math.random() * accents.length)
  function rotate(name, pairs, shift) {
    for (let i = 0; i < pairs.length; i++) {
      const [light, dark] = pairs[(i + shift) % pairs.length]
      root.style.setProperty(`--${name}-${i}`, `light-dark(${light}, ${dark})`)
    }
  }
  rotate('accent', accents, offset)
  rotate('star', stars, offset * 2)
}
