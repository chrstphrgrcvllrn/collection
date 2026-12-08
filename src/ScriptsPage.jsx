import { useEffect, useRef, useState } from 'react'
import AppBadge from './AppBadge'
import Icon from './Icon'
import { scripts } from './scripts'

const asset = (path) => `${import.meta.env.BASE_URL}${path}`

// Colours a shell command: command names, flags, quoted strings, numbers and file paths.
const tokenPattern =
  /("[^"]*"|'[^']*')|(--[A-Za-z]+|(?<![\w-])-[A-Za-z]\b)|(\b\d+(?:\.\d+)?\b)|(~\/[^\s"']*|[\w./-]+\.(?:mjs|jsx))|(\b(?:node|osascript|cd)\b)/g
const tokenClasses = ['', 'tok-string', 'tok-flag', 'tok-number', 'tok-path', 'tok-command']

function Code({ code }) {
  const parts = []
  let last = 0
  for (const match of code.matchAll(tokenPattern)) {
    if (match.index > last) parts.push(code.slice(last, match.index))
    const group = match.findIndex((value, i) => i > 0 && value !== undefined)
    parts.push(
      <span key={match.index} className={tokenClasses[group]}>
        {match[0]}
      </span>,
    )
    last = match.index + match[0].length
  }
  if (last < code.length) parts.push(code.slice(last))
  return <code>{parts}</code>
}

function CopyButton({ text }) {
  const [copied, setCopied] = useState(false)
  const timer = useRef(null)

  useEffect(() => () => clearTimeout(timer.current), [])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      // clipboard blocked (for example on plain http): fall back to a hidden textarea
      const area = document.createElement('textarea')
      area.value = text
      area.style.position = 'fixed'
      area.style.opacity = '0'
      document.body.appendChild(area)
      area.select()
      document.execCommand('copy')
      area.remove()
    }
    setCopied(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setCopied(false), 1800)
  }

  return (
    <button type="button" className="copy" onClick={copy}>
      <span aria-live="polite">{copied ? 'Copied' : 'Copy'}</span>
    </button>
  )
}

function Walkthrough({ script }) {
  const videoRef = useRef(null)
  const [active, setActive] = useState(0)

  const seek = (at) => {
    const video = videoRef.current
    if (!video) return
    video.currentTime = at
    video.play().catch(() => {})
  }

  const onTimeUpdate = (event) => {
    const time = event.currentTarget.currentTime
    let index = 0
    script.steps.forEach((step, i) => {
      if (time >= step.at) index = i
    })
    setActive(index)
  }

  return (
    <>
      {script.video && (
        <figure className="walkthrough">
          <video
            ref={videoRef}
            controls
            playsInline
            preload="metadata"
            poster={asset(script.video.poster)}
            src={asset(script.video.src)}
            onTimeUpdate={onTimeUpdate}
          />
          <figcaption>{script.video.note}</figcaption>
        </figure>
      )}
      <ol className="steps">
        {script.steps.map((step, i) => (
          <li key={step.text} className={i === active && script.video ? 'current' : undefined}>
            {script.video ? (
              <button type="button" onClick={() => seek(step.at)}>
                {step.text}
              </button>
            ) : (
              step.text
            )}
          </li>
        ))}
      </ol>
    </>
  )
}

function ScriptCards() {
  return (
    <ul>
      {scripts.map((script) => (
        <li key={script.id} style={{ '--tool': '#3e63dd' }}>
          <a className="card" href={`#scripts/${script.id}`}>
            <div className="thumb">
              <img
                className="shot"
                src={asset(script.thumb)}
                alt=""
                width="800"
                height="500"
                loading="lazy"
              />
              <AppBadge app={script.app} />
            </div>
            <div className="body">
              <span className="open">
                <Icon name="arrow" />
              </span>
              <h2>{script.name}</h2>
              <p>{script.summary}</p>
              <span className="tag">{script.app}</span>
            </div>
          </a>
        </li>
      ))}
    </ul>
  )
}

function ScriptDetail({ script }) {
  return (
    <div className="scripts">
      <a className="back" href="#scripts">
        &larr; All scripts
      </a>
      {[script].map((script) => (
        <article key={script.id} className="script" aria-labelledby={script.id}>
          <div className="script-text">
            <header>
              <span className="app">
                <AppBadge app={script.app} />
                {script.app}
              </span>
              <h1 id={script.id}>{script.name}</h1>
              <p className="lead">{script.summary}</p>
              <div className="downloads">
                {script.files.map((file) => (
                  <a key={file} className="download" href={asset(`scripts/${file}`)} download>
                    Download {file}
                  </a>
                ))}
              </div>
              {script.filesNote && <p className="note">{script.filesNote}</p>}
              <p className="note">
                Last updated{' '}
                <time dateTime={script.updated}>
                  {new Date(`${script.updated}T00:00:00`).toLocaleDateString('en-GB', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  })}
                </time>
              </p>
            </header>

            <section>
              <h2>What it is for</h2>
              {script.purpose.map((text) => (
                <p key={text}>{text}</p>
              ))}
              <p className="note">{script.needs}</p>
            </section>

            <section>
              <h2>How to use it</h2>
              <Walkthrough script={script} />
              <p className="note">{script.safety}</p>
            </section>

            <section>
              <h2>Default settings</h2>
              <dl>
                {script.defaults.map((item) => (
                  <div key={item.label}>
                    <dt>{item.label}</dt>
                    <dd>{item.value}</dd>
                  </div>
                ))}
              </dl>
              <p className="note">{script.defaultsNote}</p>
            </section>

            {script.commands && (
              <section>
                <h2>{script.commandsTitle ?? 'Copy a command'}</h2>
                <div className="commands">
                  {script.commands.map((command) => (
                    <div key={command.label} className="command">
                      <span className="command-label">{command.label}</span>
                      <div className="command-row">
                        <pre>
                          <Code code={command.code} />
                        </pre>
                        <CopyButton text={command.code} />
                      </div>
                    </div>
                  ))}
                </div>
                {script.commandsNote && <p className="note">{script.commandsNote}</p>}
              </section>
            )}

            <details>
              <summary>{script.settingsTitle ?? 'All settings'}</summary>
              <dl>
                {script.settings.map(([term, text]) => (
                  <div key={term}>
                    <dt>{term}</dt>
                    <dd>{text}</dd>
                  </div>
                ))}
              </dl>
            </details>

            {script.batch && (
              <details>
                <summary>{script.batch.title ?? 'Run it from Terminal'}</summary>
                <p>{script.batch.intro}</p>
                <div className="command-row">
                  <pre>
                    <Code code={script.batch.code} />
                  </pre>
                  <CopyButton text={script.batch.code} />
                </div>
                <p>{script.batch.after}</p>
              </details>
            )}

            <details>
              <summary>Troubleshooting</summary>
              <dl>
                {script.trouble.map(([term, text]) => (
                  <div key={term}>
                    <dt>{term}</dt>
                    <dd>{text}</dd>
                  </div>
                ))}
              </dl>
            </details>
          </div>

          <aside className="script-shots" aria-label="Examples">
            {script.images.map((image) => (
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
            <p className="note">{script.exampleNote}</p>
          </aside>
        </article>
      ))}
    </div>
  )
}

export default function ScriptsPage({ id }) {
  const script = scripts.find((item) => item.id === id)
  return script ? <ScriptDetail script={script} /> : <ScriptCards />
}
