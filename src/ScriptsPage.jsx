import { useRef, useState } from 'react'
import AppBadge from './AppBadge'
import Icon from './Icon'
import { scripts } from './scripts'

const asset = (path) => `${import.meta.env.BASE_URL}${path}`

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

            <details>
              <summary>{script.batch.title ?? 'Run it from Terminal'}</summary>
              <p>{script.batch.intro}</p>
              <pre>
                <code>{script.batch.code}</code>
              </pre>
              <p>{script.batch.after}</p>
            </details>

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
