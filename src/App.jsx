import { useEffect, useRef, useState } from 'react'
import Icon from './Icon'
import ScriptsPage from './ScriptsPage'
import { tools } from './tools'

const categories = ['All', ...new Set(tools.map((tool) => tool.category))]

const tabs = [
  { id: 'tools', label: 'Tools' },
  { id: 'scripts', label: 'Scripts' },
]

const tabFromHash = () => (window.location.hash.startsWith('#scripts') ? 'scripts' : 'tools')
const scriptFromHash = () => window.location.hash.split('/')[1]

export default function App() {
  const [tab, setTab] = useState(tabFromHash)
  const [scriptId, setScriptId] = useState(scriptFromHash)
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')
  const searchRef = useRef(null)
  const [theme, setTheme] = useState(
    () =>
      document.documentElement.dataset.theme ??
      (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'),
  )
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

  // Keep the tab in the URL (#scripts) so it can be linked, and follow back/forward
  useEffect(() => {
    const onHashChange = () => {
      setTab(tabFromHash())
      setScriptId(scriptFromHash())
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  const selectTab = (id) => {
    window.location.hash = id === 'scripts' ? 'scripts' : ''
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

  const term = query.trim().toLowerCase()
  const visible = tools.filter(
    (tool) =>
      (category === 'All' || tool.category === category) &&
      `${tool.name} ${tool.description} ${tool.category}`.toLowerCase().includes(term),
  )

  const reset = () => {
    setQuery('')
    setCategory('All')
  }

  return (
    <main>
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
        <button
          type="button"
          className="theme"
          onClick={toggleTheme}
          aria-label={`Switch to ${nextTheme} mode`}
          title={`Switch to ${nextTheme} mode`}
        >
          <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
        </button>
      </nav>

      {tab === 'scripts' ? (
        <ScriptsPage id={scriptId} />
      ) : (
        <>
          <div className="controls">
            <label className="search">
              <Icon name="search" />
              <input
                ref={searchRef}
                type="search"
                placeholder="Search tools"
                aria-label="Search tools"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
              <kbd>/</kbd>
            </label>
            <div className="filters" role="group" aria-label="Filter by category">
              {categories.map((name) => (
                <button
                  key={name}
                  type="button"
                  aria-pressed={category === name}
                  onClick={() => setCategory(name)}
                >
                  {name}
                </button>
              ))}
            </div>
          </div>

          {visible.length > 0 ? (
            <ul>
              {visible.map((tool) => (
                <li key={tool.url} style={{ '--tool': tool.color }}>
                  <a className="card" href={tool.url} target="_blank" rel="noreferrer">
                    <img
                      className="shot"
                      src={`${import.meta.env.BASE_URL}shots/${tool.shot}.jpg`}
                      alt=""
                      width="800"
                      height="500"
                      loading="lazy"
                    />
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
              <p>No tools match your search.</p>
              <button type="button" onClick={reset}>
                Show all tools
              </button>
            </div>
          )}
        </>
      )}
    </main>
  )
}
