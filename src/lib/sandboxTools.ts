export async function minifyHtml(input: string) {
  const { default: minifierBundle } = await import('html-minifier-browser/dist/htmlminifier.min.js?raw')
  return runSandbox(input, minifierBundle, "require('html-minifier').minify(e.data.input,{removeComments:true,collapseWhitespace:true,conservativeCollapse:true})")
}
// Template code runs in an opaque-origin iframe with no network or parent access.
export async function convertTemplate(input: string, to: 'HTML' | 'Jade'): Promise<string> {
  const { default: bundle } = to === 'HTML'
    ? await import('@plotdb/pug-browser/pug.full.min.js?raw')
    : await import('@plotdb/pug-browser/html2pug.min.js?raw')
  return runSandbox(input, bundle, to === 'HTML' ? "require('pug').render(e.data.input,{filename:'input.pug'})" : "require('html2pug')(e.data.input,{fragment:true})")
}
function runSandbox(input: string, source: string, expression: string): Promise<string> {
  const bundle = source.replace(/<\/script/gi, '<\\/script')
  return new Promise((resolve, reject) => {
    const frame = document.createElement('iframe')
    frame.hidden = true
    frame.setAttribute('sandbox', 'allow-scripts')
    const timer = window.setTimeout(() => done(new Error('The converter took too long.')), 10000)
    const done = (error?: Error, value?: string) => {
      clearTimeout(timer)
      window.removeEventListener('message', receive)
      frame.remove()
      if (error) reject(error); else resolve(value ?? '')
    }
    const receive = (event: MessageEvent) => {
      if (event.source !== frame.contentWindow || !event.data || event.data.kind !== 'tool-result') return
      if (typeof event.data.error === 'string') done(new Error(event.data.error))
      else if (typeof event.data.value === 'string') done(undefined, event.data.value)
    }
    window.addEventListener('message', receive)
    frame.srcdoc = `<!doctype html><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval'; connect-src 'none'; form-action 'none';"><script>${bundle}</script><script>addEventListener('message',function(e){try{var value=${expression};parent.postMessage({kind:'tool-result',value:String(value)},'*')}catch(err){parent.postMessage({kind:'tool-result',error:String(err.message||err)},'*')}});</script>`
    frame.onload = () => frame.contentWindow?.postMessage({ input }, '*')
    document.body.appendChild(frame)
  })
}
