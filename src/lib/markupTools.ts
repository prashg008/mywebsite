import spreadsheetScript from 'xlsx-populate/browser/xlsx-populate-no-encryption.min.js?url'

type Workbook = { sheets(): Array<{ name(): string; usedRange(): { value(): unknown[][] } | undefined }> }
declare global {
  interface Window {
    XlsxPopulate?: { fromDataAsync(data: File): Promise<Workbook> }
  }
}
const scriptLoads = new Map<string, Promise<void>>()
function loadScript(url: string) {
  let pending = scriptLoads.get(url)
  if (!pending) {
    pending = new Promise<void>((resolve, reject) => {
      const script = document.createElement('script')
      script.src = url
      script.onload = () => resolve()
      script.onerror = () => reject(new Error('Unable to load the local converter.'))
      document.head.appendChild(script)
    }).catch(error => { scriptLoads.delete(url); throw error })
    scriptLoads.set(url, pending)
  }
  return pending
}
export async function minifyHtml(input: string) {
  const tools = await import('./sandboxTools')
  return tools.minifyHtml(input)
}
export async function convertTemplate(input: string, to: 'HTML' | 'Jade') {
  const tools = await import('./sandboxTools')
  return tools.convertTemplate(input, to)
}
export async function validateHtml(input: string) {
  const { HtmlValidate } = await import('html-validate/browser')
  const report = await new HtmlValidate().validateString(input)
  if (report.valid) return 'Valid HTML.'
  return report.results.flatMap(result => result.messages.map(message => `Line ${message.line}, column ${message.column}: ${message.message} (${message.ruleId ?? 'parser'})`)).join('\n')
}
export async function spreadsheetRows(file: File): Promise<unknown[][]> {
  await loadScript(spreadsheetScript)
  if (!window.XlsxPopulate) throw new Error('Spreadsheet reader is unavailable.')
  const book = await window.XlsxPopulate.fromDataAsync(file)
  const sheet = book.sheets()[0]
  if (!sheet) throw new Error('The workbook has no worksheets.')
  return sheet.usedRange()?.value() ?? []
}
