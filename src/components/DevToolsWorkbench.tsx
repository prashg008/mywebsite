import { useMemo, useRef, useState } from 'react'
import JsonTree from './JsonTree'
import { exampleFor, runTool, tools, type Tool } from '../lib/toolCatalog'

function JsonTool() {
  const [input, setInput] = useState('{"name":"mywebsite","env":"prod","ports":[5173,4173]}')
  const [output, setOutput] = useState('')
  const [error, setError] = useState('')

  const formatJson = () => {
    try {
      const parsed = JSON.parse(input)
      setOutput(JSON.stringify(parsed, null, 2))
      setError('')
    } catch {
      setError('Invalid JSON')
    }
  }

  const minifyJson = () => {
    try {
      const parsed = JSON.parse(input)
      setOutput(JSON.stringify(parsed))
      setError('')
    } catch {
      setError('Invalid JSON')
    }
  }

  return (
    <article className="tool-card">
      <h3 className="tool-title">JSON Formatter</h3>
      <p className="tool-sub">Format, minify, and validate payloads quickly.</p>
      <textarea className="tool-area" value={input} onChange={(e) => setInput(e.target.value)} spellCheck={false} />
      <div className="tool-actions">
        <button className="btn btn-sand" onClick={formatJson}>Format</button>
        <button className="btn btn-sand" onClick={minifyJson}>Minify</button>
      </div>
      {error ? <p className="tool-error">{error}</p> : <pre className="tool-output">{output || 'Output appears here'}</pre>}
    </article>
  )
}

function decodeBase64Utf8(value: string) {
  const normalized = value.replace(/-/g, '+').replace(/_/g, '/')
  const padded = normalized + '==='.slice((normalized.length + 3) % 4)
  const raw = atob(padded)
  const bytes = Uint8Array.from(raw, (c) => c.charCodeAt(0))
  return new TextDecoder().decode(bytes)
}

function JwtTool() {
  const [token, setToken] = useState('')

  const decoded = useMemo(() => {
    if (!token.trim()) return { header: '', payload: '', error: '' }
    try {
      const [header, payload] = token.trim().split('.')
      if (!header || !payload) return { header: '', payload: '', error: 'Token is incomplete.' }
      return {
        header: JSON.stringify(JSON.parse(decodeBase64Utf8(header)), null, 2),
        payload: JSON.stringify(JSON.parse(decodeBase64Utf8(payload)), null, 2),
        error: '',
      }
    } catch {
      return { header: '', payload: '', error: 'Unable to decode token.' }
    }
  }, [token])

  return (
    <article className="tool-card">
      <h3 className="tool-title">JWT Decoder</h3>
      <p className="tool-sub">Inspect header and payload locally in the browser.</p>
      <textarea
        className="tool-area"
        placeholder="Paste JWT token"
        value={token}
        onChange={(e) => setToken(e.target.value)}
        spellCheck={false}
      />
      {decoded.error ? (
        <p className="tool-error">{decoded.error}</p>
      ) : (
        <div className="tool-dual">
          <pre className="tool-output">{decoded.header || 'Header'}</pre>
          <pre className="tool-output">{decoded.payload || 'Payload'}</pre>
        </div>
      )}
    </article>
  )
}

function UrlTool() {
  const [urlInput, setUrlInput] = useState('https://example.com/search?q=react&sort=desc&page=2')
  const [error, setError] = useState('')

  const parsed = useMemo(() => {
    try {
      const parsedUrl = new URL(urlInput)
      setError('')
      return {
        origin: parsedUrl.origin,
        path: parsedUrl.pathname,
        hash: parsedUrl.hash,
        params: Array.from(parsedUrl.searchParams.entries()),
      }
    } catch {
      setError('Invalid URL')
      return { origin: '', path: '', hash: '', params: [] as [string, string][] }
    }
  }, [urlInput])

  return (
    <article className="tool-card">
      <h3 className="tool-title">URL Inspector</h3>
      <p className="tool-sub">Break URL parts and query params into readable rows.</p>
      <input className="tool-input" value={urlInput} onChange={(e) => setUrlInput(e.target.value)} />
      {error ? (
        <p className="tool-error">{error}</p>
      ) : (
        <div className="tool-list">
          <div><strong>Origin:</strong> {parsed.origin}</div>
          <div><strong>Path:</strong> {parsed.path}</div>
          <div><strong>Hash:</strong> {parsed.hash || '-'}</div>
          <div><strong>Query params:</strong></div>
          {parsed.params.length === 0 ? <div>- none</div> : parsed.params.map(([k, v]) => <div key={`${k}-${v}`}>{k} = {v}</div>)}
        </div>
      )}
    </article>
  )
}

function Base64Tool() {
  const [plain, setPlain] = useState('hello@mywebsite.dev')
  const [encoded, setEncoded] = useState('')
  const [decoded, setDecoded] = useState('')
  const [error, setError] = useState('')

  const encode = () => {
    try {
      const bytes = new TextEncoder().encode(plain)
      const binary = String.fromCharCode(...bytes)
      setEncoded(btoa(binary))
      setError('')
    } catch {
      setError('Unable to encode')
    }
  }

  const decode = () => {
    try {
      setDecoded(decodeBase64Utf8(encoded))
      setError('')
    } catch {
      setError('Invalid Base64 string')
    }
  }

  return (
    <article className="tool-card">
      <h3 className="tool-title">Base64 Encode/Decode</h3>
      <p className="tool-sub">Quickly convert text for headers and tokens.</p>
      <input className="tool-input" value={plain} onChange={(e) => setPlain(e.target.value)} placeholder="Plain text" />
      <div className="tool-actions">
        <button className="btn btn-sand" onClick={encode}>Encode</button>
        <button className="btn btn-sand" onClick={decode}>Decode</button>
      </div>
      {error && <p className="tool-error">{error}</p>}
      <pre className="tool-output">{encoded || 'Encoded result'}</pre>
      <pre className="tool-output">{decoded || 'Decoded result'}</pre>
    </article>
  )
}

async function digest(text: string, algo: AlgorithmIdentifier) {
  const data = new TextEncoder().encode(text)
  const hash = await crypto.subtle.digest(algo, data)
  return Array.from(new Uint8Array(hash)).map((b) => b.toString(16).padStart(2, '0')).join('')
}

function HashTool() {
  const [text, setText] = useState('hash me')
  const [algo, setAlgo] = useState<'SHA-256' | 'SHA-1' | 'SHA-384' | 'SHA-512'>('SHA-256')
  const [result, setResult] = useState('')

  const runHash = async () => {
    setResult(await digest(text, algo))
  }

  return (
    <article className="tool-card">
      <h3 className="tool-title">Hash Generator</h3>
      <p className="tool-sub">Generate deterministic checksums for quick verification.</p>
      <input className="tool-input" value={text} onChange={(e) => setText(e.target.value)} />
      <div className="tool-actions">
        <select className="tool-select" value={algo} onChange={(e) => setAlgo(e.target.value as typeof algo)}>
          <option>SHA-256</option>
          <option>SHA-1</option>
          <option>SHA-384</option>
          <option>SHA-512</option>
        </select>
        <button className="btn btn-sand" onClick={runHash}>Generate</button>
      </div>
      <pre className="tool-output">{result || 'Hash output'}</pre>
    </article>
  )
}

function EpochTool() {
  const [epoch, setEpoch] = useState(`${Math.floor(Date.now() / 1000)}`)
  const [iso, setIso] = useState(new Date().toISOString())

  const epochToIso = () => {
    const value = Number(epoch)
    if (!Number.isFinite(value)) return
    const ms = value > 9999999999 ? value : value * 1000
    setIso(new Date(ms).toISOString())
  }

  const isoToEpoch = () => {
    const ms = Date.parse(iso)
    if (Number.isNaN(ms)) return
    setEpoch(`${Math.floor(ms / 1000)}`)
  }

  return (
    <article className="tool-card">
      <h3 className="tool-title">Epoch Converter</h3>
      <p className="tool-sub">Switch between Unix time and ISO timestamp instantly.</p>
      <input className="tool-input" value={epoch} onChange={(e) => setEpoch(e.target.value)} placeholder="Unix epoch (s/ms)" />
      <input className="tool-input" value={iso} onChange={(e) => setIso(e.target.value)} placeholder="ISO datetime" />
      <div className="tool-actions">
        <button className="btn btn-sand" onClick={epochToIso}>Epoch → ISO</button>
        <button className="btn btn-sand" onClick={isoToEpoch}>ISO → Epoch</button>
      </div>
    </article>
  )
}

const existing = [
  { id: 'jwt', name: 'JWT Decoder', category: 'Security', Component: JwtTool },
  { id: 'url-inspector', name: 'URL Inspector', category: 'Encoding', Component: UrlTool },
  { id: 'base64', name: 'Base64 Encode/Decode', category: 'Encoding', Component: Base64Tool },
  { id: 'hash', name: 'Hash Generator', category: 'Security', Component: HashTool },
  { id: 'epoch', name: 'Epoch Converter', category: 'Time', Component: EpochTool },
]

function Editor({ selected }: { selected: Tool }) {
  const [input, setInput] = useState(() => exampleFor(selected.input))
  const [other, setOther] = useState('{"name":"Ada","skills":["TypeScript"]}')
  const [output, setOutput] = useState('')
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)
  const [file, setFile] = useState<File>()
  const [view, setView] = useState<'split' | 'input' | 'result'>('split')
  const [wrap, setWrap] = useState(false)
  const [treeRevision, setTreeRevision] = useState(0)
  const fileRef = useRef<HTMLInputElement>(null)
  const run = async () => {
    try { setOutput(await runTool(selected, input, other, file)); setTreeRevision(n => n + 1); setError(''); setCopied(false) }
    catch (err) { setOutput(''); setError(err instanceof Error ? err.message : 'Unable to process this input.') }
  }
  const copy = async () => { try { await navigator.clipboard.writeText(output); setCopied(true) } catch { setError('Could not copy. Select the output and copy it manually.') } }
  const tree: unknown = useMemo(() => {
    if (selected.action === 'view' && output) { try { return JSON.parse(output) } catch { /* Keep text output available. */ } }
    return null
  }, [selected.action, output])
  return <section className={`workbench-editor ${wrap ? 'is-wrapped' : ''}`} data-view={view} aria-labelledby="selected-tool-title">
    <div className="workbench-editor-heading"><div><p className="workbench-kicker">{selected.category}</p><h2 id="selected-tool-title">{selected.name}</h2><p>{selected.description}</p></div><span className="workbench-local">Runs in your browser</span></div>
    <div className="editor-toolbar">
      <button type="button" className="btn btn-brand" onClick={run}>{selected.action === 'validate' ? 'Validate' : selected.action === 'compare' ? 'Compare' : selected.action === 'view' ? 'Open tree' : selected.action === 'preview' ? 'Preview' : 'Run tool'}</button>
      <div className="editor-view-controls" role="group" aria-label="Editor layout">{(['split', 'input', 'result'] as const).map(layout => <button type="button" key={layout} aria-pressed={view === layout} onClick={() => setView(layout)}>{layout === 'split' ? 'Split view' : layout === 'input' ? 'Input only' : 'Result only'}</button>)}</div>
      <div className="editor-display-controls"><label><input type="checkbox" checked={wrap} onChange={e => setWrap(e.target.checked)} /> Wrap lines</label>{selected.action === 'view' && output && <button type="button" onClick={() => setTreeRevision(n => n + 1)}>Collapse branches</button>}</div>
    </div>
    <div className={`workbench-panels ${selected.action === 'compare' ? 'workbench-panels--compare' : ''}`}>
      <div className="workbench-panel workbench-panel--source"><div className="workbench-panel-title"><label htmlFor="tool-source">{selected.action === 'spreadsheet' ? 'XLSX workbook' : selected.action === 'compare' ? 'First JSON' : `${selected.input} input`}</label><button type="button" onClick={() => { setInput(''); setOutput(''); setError(''); setFile(undefined); if (fileRef.current) fileRef.current.value = '' }}>Clear</button></div>{selected.action === 'spreadsheet' ? <div className="workbench-file"><input ref={fileRef} id="tool-source" type="file" accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" onChange={e => { const selectedFile = e.target.files?.[0]; setFile(selectedFile); setOutput(''); setError('') }} /><p>The first worksheet is converted. XLSX files only.</p></div> : <textarea id="tool-source" wrap={wrap ? 'soft' : 'off'} value={input} onChange={e => { setInput(e.target.value); setOutput(''); setError('') }} spellCheck={false} />}</div>
      {selected.action === 'compare' && <div className="workbench-panel workbench-panel--source"><div className="workbench-panel-title"><label htmlFor="tool-other">Second JSON</label></div><textarea id="tool-other" wrap={wrap ? 'soft' : 'off'} value={other} onChange={e => { setOther(e.target.value); setOutput(''); setError('') }} spellCheck={false} /></div>}
      <div className="workbench-panel workbench-panel--result"><div className="workbench-panel-title"><label htmlFor="tool-result">Result</label><button type="button" disabled={!output} onClick={copy}>{copied ? 'Copied' : 'Copy'}</button></div>{selected.action === 'view' && output && tree !== null ? <div className="workbench-tree" id="tool-result" role="region" aria-label="Result tree" tabIndex={0}><JsonTree key={treeRevision} value={tree} /></div> : <textarea id="tool-result" wrap={wrap ? 'soft' : 'off'} value={output} readOnly placeholder="Your result will appear here" spellCheck={false} />}</div>
    </div>
    {selected.action === 'preview' && output && <div className="workbench-preview"><h3>Preview</h3><iframe title="HTML preview" sandbox="" srcDoc={`<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; form-action 'none'">${output}`} /></div>}
    <div className="workbench-run"><span role="status">{output ? `${output.split('\n').length.toLocaleString()} lines · ${output.length.toLocaleString()} characters` : 'Processing stays on this device.'}</span></div>
    {error && <p className="tool-error" role="alert">{error}</p>}
  </section>
}

const DevToolsWorkbench = () => {
  const [catalogOpen, setCatalogOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [active, setActive] = useState('json-formatter')
  const categories = ['All', 'JSON', 'JSON5', 'XML', 'YAML', 'Converters', 'Encoding', 'Security', 'Time', 'Code', 'Stylesheets', 'Text']
  const entries = [...tools, ...existing]
  const filtered = entries.filter(t => (category === 'All' || t.category === category) && t.name.toLowerCase().includes(search.toLowerCase().trim()))
  const selected = tools.find(t => t.id === active)
  const legacy = existing.find(t => t.id === active)
  return <div className={`workbench tools-workbench workspace-workbench ${catalogOpen ? 'catalog-open' : ''}`}>
    <div className="workspace-bar"><button type="button" className="catalog-toggle" aria-expanded={catalogOpen} aria-controls="tools-catalog" onClick={() => setCatalogOpen(open => !open)}>{catalogOpen ? 'Hide tools' : 'Browse tools'}</button><span>{selected?.name ?? legacy?.name ?? 'JSON Formatter'}</span></div>
    <aside className="workbench-sidebar" id="tools-catalog" aria-label="Tool catalog">
      <div className="workbench-sidebar-heading"><div><p className="workbench-kicker">THE TOOLBOX</p><h2>Find a tool</h2></div><span>{entries.length}</span></div>
      <label className="workbench-search-label" htmlFor="tool-search">Search tools</label><input id="tool-search" className="workbench-search" placeholder="Search tools…" value={search} onChange={e => setSearch(e.target.value)} />
      <div className="workbench-categories" role="group" aria-label="Filter tools by category">{categories.map(c => <button key={c} type="button" className={category === c ? 'is-active' : ''} onClick={() => setCategory(c)} aria-pressed={category === c}>{c}</button>)}</div>
      <p className="workbench-results">{filtered.length} {filtered.length === 1 ? 'tool' : 'tools'}</p>
      <div className="workbench-list">{filtered.map(t => <button type="button" key={t.id} className={active === t.id ? 'is-active' : ''} onClick={() => { setActive(t.id); setCatalogOpen(false) }} aria-current={active === t.id ? 'true' : undefined}><span>{t.name}</span><span aria-hidden="true">↗</span></button>)}{filtered.length === 0 && <p className="workbench-empty">No tools match “{search}”. Try a different search.</p>}</div>
    </aside>
    <div className="workbench-main">{selected ? <Editor key={selected.id} selected={selected} /> : legacy ? <legacy.Component /> : <JsonTool />}</div>
  </div>
}

export default DevToolsWorkbench
