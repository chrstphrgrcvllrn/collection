import { useState } from 'react'
import { toast } from 'sonner'
import AppBadge from './AppBadge'
import { CopyButton } from './ScriptsPage'
import Icon from './Icon'
import Shot from './Shot'
import { markdowns } from './markdowns'

const asset = (path) => `${import.meta.env.BASE_URL}${path}`

function Cards() {
  return (
    <ul>
      {markdowns.map((item) => (
        <li key={item.id} style={{ '--tool': '#3e63dd' }}>
          <a className="card" href={`#markdown/${item.id}`}>
            <div className="thumb">
              <Shot src={item.thumb} />
              <AppBadge app={item.app} />
            </div>
            <div className="body">
              <span className="open">
                <Icon name="arrow" />
              </span>
              <h2>{item.name}</h2>
              <p>{item.summary}</p>
              <span className="tag">{item.app}</span>
            </div>
          </a>
        </li>
      ))}
    </ul>
  )
}

const TABS = [
  ['start', 'Start'],
  ['scenarios', 'Scenarios'],
  ['tasks', 'Tasks'],
  ['how', 'How it works'],
  ['help', 'Help'],
]

function Pairs({ rows }) {
  return (
    <dl>
      {rows.map(([term, text]) => (
        <div key={term}>
          <dt>{term}</dt>
          <dd>{text}</dd>
        </div>
      ))}
    </dl>
  )
}

async function copyFile(item) {
  try {
    const res = await fetch(asset(`markdown/${item.file}`))
    if (!res.ok) throw new Error(res.status)
    await navigator.clipboard.writeText(await res.text())
    toast.success(`Copied ${item.saveAs} to the clipboard`)
  } catch {
    toast.error('Could not copy. Use the download button instead.')
  }
}

function Detail({ item }) {
  const [tab, setTab] = useState('start')
  return (
    <div className="scripts">
      <a className="back" href="#markdown">
        &larr; All markdown files
      </a>
      <article className="script" aria-labelledby={item.id}>
        <div className="script-text">
          <header>
            <span className="app">
              <AppBadge app={item.app} />
              {item.app}
            </span>
            <h1 id={item.id}>{item.name}</h1>
            <p className="lead">{item.summary}</p>
            <div className="downloads">
              <a className="download" href={asset(`markdown/${item.file}`)} download={item.saveAs}>
                Download as {item.saveAs}
              </a>
              <a
                className="download"
                href={asset(`markdown/${item.file}`)}
                target="_blank"
                rel="noreferrer"
              >
                View the file
              </a>
              <button
                type="button"
                className="icon-btn"
                onClick={() => copyFile(item)}
                aria-label={`Copy ${item.saveAs} to clipboard`}
                title="Copy to clipboard"
              >
                <Icon name="copy" />
              </button>
            </div>
            <p className="note">
              Last updated{' '}
              <time dateTime={item.updated}>
                {new Date(`${item.updated}T00:00:00`).toLocaleDateString('en-GB', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}
              </time>
            </p>
          </header>

          <div className="tabs section-tabs" role="tablist" aria-label="Sections">
            {TABS.map(([key, label]) => (
              <button
                key={key}
                type="button"
                role="tab"
                id={`tab-${key}`}
                aria-selected={tab === key}
                aria-controls={`panel-${key}`}
                onClick={() => setTab(key)}
              >
                {label}
              </button>
            ))}
          </div>

          <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
            {tab === 'start' && (
              <>
                <section>
                  <h2>What it is for</h2>
                  {item.purpose.map((text) => (
                    <p key={text}>{text}</p>
                  ))}
                  <p className="note">{item.needs}</p>
                </section>
                <section>
                  <h2>How to use it</h2>
                  <ol className="steps">
                    {item.setup.map((text) => (
                      <li key={text}>{text}</li>
                    ))}
                  </ol>
                  <p className="note">
                    Progress page: <a href={item.progress}>{item.progress}</a>
                  </p>
                </section>
              </>
            )}

            {tab === 'scenarios' && (
              <section>
                <h2>Scenarios</h2>
                <p>
                  Pick the one closest to your job. Type the words in the grey box to Claude Code.
                </p>
                <p className="note">
                  The pictures are illustrations drawn from the instructions, not real screenshots.
                </p>
                {item.scenarios.map((s) => (
                  <div key={s.title} className="scenario">
                    <h3>{s.title}</h3>
                    <p>{s.when}</p>
                    <div className="command-row">
                      <pre>
                        <code>{s.say}</code>
                      </pre>
                      <CopyButton text={s.say} />
                    </div>
                    {s.pick && (
                      <p className="note">
                        <strong>Tick:</strong> {s.pick}
                      </p>
                    )}
                    <ul className="plain">
                      {s.happens.map((text) => (
                        <li key={text}>{text}</li>
                      ))}
                    </ul>
                    {s.shots && (
                      <div className="scenario-shots">
                        {s.shots.map((shot, i) => (
                          <figure key={shot.src} className={shot.result ? 'result' : undefined}>
                            <img
                              src={asset(shot.src)}
                              alt={shot.alt}
                              width={shot.width}
                              height={shot.height}
                              loading="lazy"
                            />
                            <figcaption>
                              <b>{shot.result ? 'Result' : `Step ${i + 1}`}</b> {shot.caption}
                            </figcaption>
                          </figure>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </section>
            )}

            {tab === 'tasks' && (
              <section>
                <h2>The tasks</h2>
                <Pairs rows={item.tasks} />
              </section>
            )}

            {tab === 'how' && (
              <>
                <section>
                  <h2>What happens in a job</h2>
                  <Pairs rows={item.flow} />
                </section>
                <section>
                  <h2>Where the files go</h2>
                  <Pairs rows={item.output} />
                </section>
              </>
            )}

            {tab === 'help' && (
              <>
                <section>
                  <h2>Rules Claude follows</h2>
                  <ul className="plain">
                    {item.rules.map((text) => (
                      <li key={text}>{text}</li>
                    ))}
                  </ul>
                </section>
                <section>
                  <h2>Troubleshooting</h2>
                  <Pairs rows={item.trouble} />
                </section>
              </>
            )}
          </div>
        </div>

        <aside className="script-shots" aria-label="Examples">
          {item.images.map((image) => (
            <figure key={image.src}>
              <img
                src={asset(image.src)}
                alt={image.alt}
                width={image.width}
                height={image.height}
                loading="lazy"
              />
              <figcaption>{image.caption}</figcaption>
            </figure>
          ))}
          <p className="note">{item.exampleNote}</p>
        </aside>
      </article>
    </div>
  )
}

export default function MarkdownPage({ id }) {
  const item = markdowns.find((entry) => entry.id === id)
  return item ? <Detail item={item} /> : <Cards />
}
