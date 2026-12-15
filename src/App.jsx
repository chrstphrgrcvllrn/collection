import { useEffect, useRef, useState } from 'react'
import { Toaster } from 'sonner'
import Dog from './Dog'
import Icon from './Icon'
import Shot from './Shot'
import MarkdownPage from './MarkdownPage'
import ScriptsPage from './ScriptsPage'
import { apps } from './apps'
import { tools } from './tools'

const tabs = [
  { id: 'tools', label: 'Tools' },
  { id: 'scripts', label: 'Scripts' },
  { id: 'markdown', label: 'Markdown' },
  { id: 'apps', label: 'Apps' },
]

const lists = { tools, apps }

const tabFromHash = () => {
  const hash = window.location.hash
  if (hash.startsWith('#scripts')) return 'scripts'
  if (hash.startsWith('#markdown')) return 'markdown'
  if (hash.startsWith('#apps')) return 'apps'
  return 'tools'
}
const scriptFromHash = () => window.location.hash.split('/')[1]

export default function App() {
  const [tab, setTab] = useState(tabFromHash)
  const [scriptId, setScriptId] = useState(scriptFromHash)
  const [query, setQuery] = useState('')
  const searchRef = useRef(null)
  const [theme, setTheme] = useState(
    () =>
      document.documentElement.dataset.theme ??
      (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'),
  )
  const [compact, setCompact] = useState(() => {
    try {
      return localStorage.getItem('view') === 'compact'
    } catch {
      return false
    }
  })
  const nextTheme = theme === 'dark' ? 'light' : 'dark'

  const toggleTheme = () => {
    document.documentElement.dataset.theme = nextTheme
    try {
      localStorage.setItem('theme', nextTheme)
    } catch {
      // storage blocked: the choice lasts until reload
    }
    setTheme(nextTheme)
  }

  const toggleCompact = () => {
    const next = !compact
    try {
      localStorage.setItem('view', next ? 'compact' : 'comfortable')
    } catch {
      // storage blocked: the choice lasts until reload
    }
    setCompact(next)
  }

  useEffect(() => {
    document.documentElement.dataset.view = compact ? 'compact' : 'comfortable'
  }, [compact])

  // Keep the tab in the URL (#scripts) so it can be linked, and follow back/forward
  useEffect(() => {
    const onHashChange = () => {
      setTab(tabFromHash())
      setScriptId(scriptFromHash())
      setQuery('')
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  const selectTab = (id) => {
    window.location.hash = id === 'tools' ? '' : id
  }

  // Press "/" to jump to search
  useEffect(() => {
    const onKeyDown = (event) => {
      if (!searchRef.current || event.key !== '/' || document.activeElement === searchRef.current)
        return
      event.preventDefault()
      searchRef.current.focus()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const items = lists[tab] ?? tools
  const noun = tab === 'apps' ? 'apps' : 'tools'
  const term = query.trim().toLowerCase()
  const visible = items.filter((tool) =>
    `${tool.name} ${tool.description} ${tool.category}`.toLowerCase().includes(term),
  )

  const reset = () => {
    setQuery('')
  }

  return (
    <main>
      <Toaster theme={theme} position="bottom-center" />
      <nav className="topbar" aria-label="Sections">
        <div role="tablist" className="tabs">
          {tabs.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              onClick={() => selectTab(id)}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="topbar-actions">
          {!((tab === 'scripts' || tab === 'markdown') && scriptId) && (
            <button
              type="button"
              className="view"
              aria-pressed={compact}
              onClick={toggleCompact}
              aria-label="Compact view"
              title="Compact view"
            >
              <Icon name="grid" />
            </button>
          )}
          <button
            type="button"
            className="theme"
            onClick={toggleTheme}
            aria-label={`Switch to ${nextTheme} mode`}
            title={`Switch to ${nextTheme} mode`}
          >
            <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
          </button>
        </div>
      </nav>

      {tab === 'scripts' ? (
        <ScriptsPage id={scriptId} />
      ) : tab === 'markdown' ? (
        <MarkdownPage id={scriptId} />
      ) : (
        <>
          <div className="controls">
            <Dog />
            <label className="search">
              <Icon name="search" />
              <input
                ref={searchRef}
                type="search"
                placeholder={`Search ${noun}`}
                aria-label={`Search ${noun}`}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
              <kbd>/</kbd>
            </label>
          </div>

          {visible.length > 0 ? (
            <ul>
              {visible.map((tool) => (
                <li key={tool.url} style={{ '--tool': tool.color }}>
                  <a className="card" href={tool.url} target="_blank" rel="noreferrer">
                    <Shot src={`shots/${tool.shot}.jpg`} />
                    <div className="body">
                      <span className="open">
                        <Icon name="arrow" />
                      </span>
                      <h2>{tool.name}</h2>
                      <p>{tool.description}</p>
                      <span className="tag">{tool.category}</span>
                    </div>
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <div className="empty">
              <p>No {noun} match your search.</p>
              <button type="button" onClick={reset}>
                Show all {noun}
              </button>
            </div>
          )}
        </>
      )}
    </main>
  )
}
