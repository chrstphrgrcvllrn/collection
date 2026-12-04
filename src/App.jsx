import { tools } from './tools'

export default function App() {
  return (
    <main>
      <h1>My Tools</h1>
      <p className="intro">A collection of the tools I use.</p>
      <ul>
        {tools.map((tool) => (
          <li key={tool.url}>
            <a href={tool.url} target="_blank" rel="noreferrer">
              <h2>
                {tool.name} <span aria-hidden="true">↗</span>
              </h2>
              <p>{tool.description}</p>
            </a>
          </li>
        ))}
      </ul>
    </main>
  )
}
