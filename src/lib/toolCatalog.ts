import * as YAML from 'yaml'
import JSON5 from 'json5'
import Papa from 'papaparse'
import { XMLBuilder, XMLParser, XMLValidator } from 'fast-xml-parser'

export type Tool = { id: string; name: string; category: string; description: string; input: string; output: string; action: 'convert' | 'format' | 'validate' | 'minify' | 'sort' | 'escape' | 'unescape' | 'compare' | 'view' | 'encode' | 'decode' | 'preview' | 'style' | 'template' | 'spreadsheet' | 'summary' }
const sample: Record<string, string> = { JSON: '{"name":"Ada","skills":["TypeScript","Go"]}', JSON5: "{name: 'Ada', active: true,}", XML: '<person><name>Ada</name><active>true</active></person>', RSS: '<rss version="2.0"><channel><title>News</title><item><title>Update</title></item></channel></rss>', YAML: 'name: Ada\nactive: true', CSV: 'name,role\nAda,engineer', TSV: 'name\trole\nAda\tengineer', Text: 'Hello, world!', HTML: '<main><h1>Hello</h1><p>Welcome.</p></main>', Jade: 'main\n  h1 Hello\n  p Welcome.', JavaScript: 'const greet=(name)=>{return `Hello ${name}`}', CSS: 'body{color:#333;margin:0}', SCSS: '$accent: #c96442;\nbody { color: $accent; }', SASS: '$accent: #c96442\nbody\n  color: $accent', LESS: '@accent: #c96442;\nbody { color: @accent; }', Stylus: 'accent = #c96442\nbody\n  color accent' }
const tool = (name: string, category: string, input: string, output: string, action: Tool['action'], description: string): Tool => ({ id: name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, ''), name, category, input, output, action, description })
export const tools: Tool[] = [
  ...(['JSON', 'JSON5', 'XML', 'YAML'] as const).flatMap(format => [
    tool(`${format} Formatter`, format, format, format, 'format', `Make ${format} easier to read.`),
    tool(`${format} Validator`, format, format, 'Text', 'validate', `Check ${format} syntax.`),
    tool(`${format} Viewer`, format, format, format, 'view', `Inspect ${format} as a tree.`),
    ...(format === 'JSON' || format === 'XML' ? [tool(`${format} Minify`, format, format, format, 'minify', `Compact ${format} data.`)] : []),
  ]),
  tool('JSON Compare', 'JSON', 'JSON', 'Text', 'compare', 'Compare two JSON values by path.'),
  tool('JSON Sorter', 'JSON', 'JSON', 'JSON', 'sort', 'Sort object keys recursively.'),
  tool('JSON Escape', 'JSON', 'Text', 'Text', 'escape', 'Encode text as a JSON string.'),
  tool('JSON Unescape', 'JSON', 'JSON', 'Text', 'unescape', 'Decode a JSON string.'),
  ...(['JSON', 'XML', 'YAML', 'CSV'] as const).flatMap(from => (['JSON', 'XML', 'YAML', 'CSV'] as const).filter(to => to !== from).map(to => tool(`${from} to ${to}`, 'Converters', from, to, 'convert', `Convert ${from} data to ${to}.`))),
  tool('JSON to TSV', 'Converters', 'JSON', 'TSV', 'convert', 'Convert JSON rows to tab-separated text.'),
  tool('CSV to HTML', 'Converters', 'CSV', 'HTML', 'convert', 'Create an HTML table from CSV rows.'),
  tool('XML to String', 'Converters', 'XML', 'JSON', 'escape', 'Encode XML text as a JSON string.'),
  tool('RSS to JSON', 'Converters', 'RSS', 'JSON', 'convert', 'Convert an RSS feed to a JSON object.'),
  tool('Excel to HTML', 'Converters', 'Spreadsheet', 'HTML', 'spreadsheet', 'Convert the first worksheet of an XLSX file to an HTML table.'),
  tool('Jade to HTML', 'Converters', 'Jade', 'HTML', 'template', 'Render a self-contained Jade or Pug template in isolation.'),
  tool('HTML to Jade', 'Converters', 'HTML', 'Jade', 'template', 'Convert HTML markup to Jade syntax.'),
  tool('URL Encode', 'Encoding', 'Text', 'Text', 'encode', 'Percent-encode text, including JSON, XML, and YAML.'),
  tool('URL Decode', 'Encoding', 'Text', 'Text', 'decode', 'Decode percent-encoded text.'),
  ...(['HTML', 'JavaScript', 'CSS'] as const).map(format => tool(`${format} Formatter`, 'Code', format, format, 'format', `Format ${format} source.`)),
  tool('HTML Validator', 'Code', 'HTML', 'Text', 'validate', 'Check HTML markup and report diagnostics.'),
  tool('HTML Minify', 'Code', 'HTML', 'HTML', 'minify', 'Minify HTML markup.'),
  tool('HTML Viewer', 'Code', 'HTML', 'HTML', 'preview', 'Preview markup in an isolated frame.'),
  tool('Minify CSS', 'Code', 'CSS', 'CSS', 'minify', 'Minify CSS using a parser.'),
  tool('String Utility', 'Text', 'Text', 'Text', 'summary', 'Count characters, words, and lines.'),
  ...(['CSS', 'LESS', 'SCSS', 'SASS', 'Stylus'] as const).flatMap(from => (['CSS', 'LESS', 'SCSS', 'SASS', 'Stylus'] as const).filter(to => to !== from).map(to => tool(`${from} to ${to}`, 'Stylesheets', from, to, 'style', from === 'CSS' ? `Translate CSS into ${to} syntax.` : `Compile ${from} to CSS, then emit ${to}. Variables and mixins are not retained.`))),
]
export function exampleFor(format: string) { return sample[format] || '' }
const xmlOptions = { ignoreAttributes: false, processEntities: true, parseTagValue: false, trimValues: false }
function parse(input: string, format: string): unknown {
  if (format === 'JSON') return JSON.parse(input)
  if (format === 'JSON5') return JSON5.parse(input)
  if (format === 'YAML') return YAML.parse(input)
  if (format === 'XML' || format === 'RSS') { const valid = XMLValidator.validate(input); if (valid !== true) throw new Error(`${valid.err.msg} (line ${valid.err.line})`); return new XMLParser(xmlOptions).parse(input) }
  if (format === 'CSV' || format === 'TSV') { const result = Papa.parse(input, { header: true, skipEmptyLines: true, delimiter: format === 'TSV' ? '\t' : ',' }); if (result.errors.length) throw new Error(result.errors[0].message); return result.data }
  return input
}
function escapeHtml(value: unknown): string { return String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] || c)) }
function serialize(value: unknown, format: string): string {
  if (format === 'JSON') return JSON.stringify(value, null, 2)
  if (format === 'JSON5') return JSON5.stringify(value, null, 2)
  if (format === 'YAML') return YAML.stringify(value)
  if (format === 'XML') { const object = Array.isArray(value) ? { root: { item: value } } : { root: value }; return new XMLBuilder({ ...xmlOptions, format: true, suppressEmptyNode: true }).build(object) }
  if (format === 'CSV' || format === 'TSV') {
    if (!Array.isArray(value) && (value === null || typeof value !== 'object')) throw new Error('CSV requires an object or an array of rows.')
    const rows = Array.isArray(value) ? value : [value]
    if (rows.some(row => !row || typeof row !== 'object' || Array.isArray(row))) throw new Error('CSV requires an object or an array of objects.')
    const cells = (rows as Record<string, unknown>[]).map(row => Object.fromEntries(Object.entries(row).map(([key, cell]) => [key, cell !== null && typeof cell === 'object' ? JSON.stringify(cell) : cell])))
    return Papa.unparse(cells, { delimiter: format === 'TSV' ? '\t' : ',' })
  }
  if (format === 'HTML') { if (!Array.isArray(value)) throw new Error('HTML table input must be rows.'); const rows = value as Record<string, unknown>[]; const cols = Array.from(new Set(rows.flatMap(row => Object.keys(row)))); return `<table>\n  <thead><tr>${cols.map(c => `<th>${escapeHtml(c)}</th>`).join('')}</tr></thead>\n  <tbody>\n${rows.map(row => `    <tr>${cols.map(c => `<td>${escapeHtml(row[c])}</td>`).join('')}</tr>`).join('\n')}\n  </tbody>\n</table>` }
  return String(value)
}
function sortKeys(value: unknown): unknown { if (Array.isArray(value)) return value.map(sortKeys); if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).sort(([a], [b]) => a.localeCompare(b)).map(([k, v]) => [k, sortKeys(v)])); return value }
function compare(a: unknown, b: unknown, path = '$'): string[] { if (Object.is(a, b)) return []; if (a && b && typeof a === 'object' && typeof b === 'object' && Array.isArray(a) === Array.isArray(b)) { const left = a as Record<string, unknown>, right = b as Record<string, unknown>; return [...new Set([...Object.keys(left), ...Object.keys(right)])].flatMap(k => !(k in left) ? [`${path}.${k}: added`] : !(k in right) ? [`${path}.${k}: removed`] : compare(left[k], right[k], `${path}.${k}`)) } return [`${path}: ${JSON.stringify(a)} → ${JSON.stringify(b)}`] }
export async function runTool(t: Tool, input: string, other: string, file?: File): Promise<string> {
  if (t.action === 'style') return (await import('./styleTools')).convertStyles(input, t.input, t.output)
  if (t.action === 'spreadsheet') { if (!file) throw new Error('Choose an XLSX file first.'); const rows = await (await import('./markupTools')).spreadsheetRows(file); if (!rows.length) return '<table></table>'; return `<table>\n${rows.map(row => `  <tr>${row.map(cell => `<td>${escapeHtml(cell ?? '')}</td>`).join('')}</tr>`).join('\n')}\n</table>` }
  if (t.action === 'template') return (await import('./markupTools')).convertTemplate(input, t.output as 'HTML' | 'Jade')
  if (t.action === 'preview') return input
  if (t.action === 'summary') return `Characters: ${Array.from(input).length}\nWords: ${(input.trim().match(/\S+/gu) ?? []).length}\nLines: ${input ? input.split(/\r\n|\r|\n/).length : 0}`
  if (t.action === 'compare') { const changes = compare(JSON.parse(input), JSON.parse(other)); return changes.length ? changes.join('\n') : 'No differences found.' }
  if (t.action === 'escape') return JSON.stringify(input)
  if (t.action === 'unescape') { const value = JSON.parse(input); if (typeof value !== 'string') throw new Error('Enter a JSON string, including its quotation marks.'); return value }
  if (t.category === 'Encoding') { if (t.name.includes('Base64')) { if (t.action === 'encode') { const bytes = new TextEncoder().encode(input); let binary = ''; bytes.forEach(byte => { binary += String.fromCharCode(byte) }); return btoa(binary) } return new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(atob(input.trim()), c => c.charCodeAt(0))) } return t.action === 'encode' ? encodeURIComponent(input) : decodeURIComponent(input) }
  if (t.category === 'Code') { if (t.action === 'validate') return (await import('./markupTools')).validateHtml(input); if (t.action === 'minify') return t.input === 'CSS' ? (await import('./styleTools')).minifyCss(input) : (await import('./markupTools')).minifyHtml(input); const prettier = await import('prettier/standalone'); if (t.input === 'HTML') { const plugin = await import('prettier/plugins/html'); return prettier.format(input, { parser: 'html', plugins: [plugin] }) } if (t.input === 'CSS') { const plugin = await import('prettier/plugins/postcss'); return prettier.format(input, { parser: 'css', plugins: [plugin] }) } const [babel, estree] = await Promise.all([import('prettier/plugins/babel'), import('prettier/plugins/estree')]); return prettier.format(input, { parser: 'babel', plugins: [babel, estree] }) }
  if (t.input === 'XML' && (t.action === 'format' || t.action === 'minify')) { const valid = XMLValidator.validate(input); if (valid !== true) throw new Error(`${valid.err.msg} (line ${valid.err.line})`); const options = { ...xmlOptions, preserveOrder: true, commentPropName: '#comment', cdataPropName: '#cdata' }; const value = new XMLParser(options).parse(input); return new XMLBuilder({ ...options, format: t.action === 'format', suppressEmptyNode: true }).build(value) }
  const value = parse(input, t.input)
  if (t.action === 'view') return JSON.stringify(value, null, 2)
  if (t.action === 'validate') return `Valid ${t.input}.`
  if (t.action === 'sort') return serialize(sortKeys(value), 'JSON')
  if (t.action === 'minify') { if (t.input === 'JSON') return JSON.stringify(value); return new XMLBuilder({ ...xmlOptions, format: false }).build(value) }
  return serialize(value, t.output)
}
