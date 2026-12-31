import type { ChildNode } from 'postcss'
import stylusScript from 'stylus-lang-bundle/dist/stylus-renderer.min.js?url'

type StylusRenderer = new (input: string) => { render(): string }
declare global { interface Window { StylusRenderer?: StylusRenderer } }
let stylusReady: Promise<void> | undefined
function loadStylus() {
  if (!stylusReady) stylusReady = new Promise<void>((resolve, reject) => {
    if (window.StylusRenderer) { resolve(); return }
    const script = document.createElement('script')
    script.src = stylusScript
    script.onload = () => window.StylusRenderer ? resolve() : reject(new Error('Stylus compiler did not load.'))
    script.onerror = () => reject(new Error('Could not load the Stylus compiler.'))
    document.head.appendChild(script)
  }).catch(error => { stylusReady = undefined; throw error })
  return stylusReady
}

async function compile(input: string, from: string): Promise<string> {
  if (from === 'CSS') return input
  // Imports can fetch or execute external code; these tools operate only on supplied text.
  if (/@(?:import|use|forward|require|plugin)\b/i.test(input)) throw new Error('Imports, plugins, and external files are not supported. Paste a self-contained stylesheet.')
  if (from === 'SCSS' || from === 'SASS') {
    const sass = await import('sass')
    return sass.compileString(input, { syntax: from === 'SASS' ? 'indented' : 'scss', style: 'expanded', logger: sass.Logger.silent }).css
  }
  if (from === 'LESS') {
    const less = await import('less')
    return (await less.default.render(input, { javascriptEnabled: false })).css
  }
  await loadStylus()
  if (!window.StylusRenderer) throw new Error('Stylus compiler is unavailable.')
  return new window.StylusRenderer(input).render()
}
function indentCss(nodes: ChildNode[], depth = 0): string {
  const pad = '  '.repeat(depth)
  return nodes.map(node => {
    if (node.type === 'comment') return `${pad}/* ${node.text} */`
    if (node.type === 'decl') return `${pad}${node.prop}: ${node.value}${node.important ? ' !important' : ''}`
    if (node.type === 'rule') return `${pad}${node.selector.replace(/\n/g, `\n${pad}`)}\n${indentCss(node.nodes, depth + 1)}`
    const head = `${pad}@${node.name}${node.params ? ` ${node.params}` : ''}`
    return node.nodes ? `${head}\n${indentCss(node.nodes, depth + 1)}` : `${head};`
  }).join('\n')
}
export async function convertStyles(input: string, from: string, to: string): Promise<string> {
  const css = await compile(input, from)
  const postcss = await import('postcss')
  const parsed = postcss.parse(css)
  if (to === 'SASS' || to === 'Stylus') return indentCss(parsed.nodes) + '\n'
  // CSS is a valid subset of both SCSS and Less.
  return parsed.toString()
}
export async function minifyCss(input: string): Promise<string> {
  const { default: postcss } = await import('postcss')
  const root = postcss.parse(input)
  root.walk(node => {
    if (node.type === 'comment' && !node.text.startsWith('!')) { node.remove(); return }
    node.raws.before = ''
    if (node.type === 'decl') node.raws.between = ':'
    if (node.type === 'rule' || node.type === 'atrule') { node.raws.between = ''; node.raws.semicolon = false; node.raws.after = '' }
  })
  root.raws.after = ''
  return root.toString()
}
