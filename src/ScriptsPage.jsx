import Icon from './Icon'
import { scripts } from './scripts'

const asset = (path) => `${import.meta.env.BASE_URL}${path}`

function ScriptCards() {
  return (
    <ul>
      {scripts.map((script) => (
        <li key={script.id} style={{ '--tool': '#3e63dd' }}>
          <a className="card" href={`#scripts/${script.id}`}>
            <img
              className="shot"
              src={asset(script.thumb)}
              alt=""
              width="800"
              height="500"
              loading="lazy"
            />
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
              <span className="tag">{script.app}</span>
              <h1 id={script.id}>{script.name}</h1>
              <p className="lead">{script.summary}</p>
              <a className="download" href={asset(`scripts/${script.file}`)} download>
                Download {script.file}
              </a>
            </header>

            <section>
              <h2>What it is for</h2>
              {script.purpose.map((text) => (
                <p key={text}>{text}</p>
              ))}
              <h3>You need</h3>
              <ul className="plain">
                {script.needs.map((text) => (
                  <li key={text}>{text}</li>
                ))}
              </ul>
            </section>

            <section>
              <h2>How to use it</h2>
              <ol>
                {script.steps.map((text) => (
                  <li key={text}>{text}</li>
                ))}
              </ol>
              <p className="note">{script.tip}</p>
              <p className="note">{script.safety}</p>
            </section>

            <section>
              <h2>The settings</h2>
              <dl>
                {script.settings.map(([term, text]) => (
                  <div key={term}>
                    <dt>{term}</dt>
                    <dd>{text}</dd>
                  </div>
                ))}
              </dl>
            </section>

            <section>
              <h2>If the target can&rsquo;t be met</h2>
              <p>{script.limit}</p>
            </section>

            <section>
              <h2>Run it from Terminal</h2>
              <p>{script.batch.intro}</p>
              <pre>
                <code>{script.batch.code}</code>
              </pre>
              <p>{script.batch.after}</p>
            </section>

            <section>
              <h2>Troubleshooting</h2>
              <dl>
                {script.trouble.map(([term, text]) => (
                  <div key={term}>
                    <dt>{term}</dt>
                    <dd>{text}</dd>
                  </div>
                ))}
              </dl>
            </section>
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
