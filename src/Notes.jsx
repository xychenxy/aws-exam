import { DOMAINS, TOPICS, TOPIC_BY_ID } from './data/topics.js'

export default function Notes({ topicId, onBack, backLabel, onPractise, setTopic }) {
  const t = TOPIC_BY_ID[topicId]
  const domain = DOMAINS.find((d) => d.id === t.domain)
  return (
    <div className="notes">
      <aside className="notes-nav">
        <button onClick={onBack}>← {backLabel}</button>
        {DOMAINS.map((d) => (
          <div key={d.id}>
            <h4>{d.name.replace(/^Domain \d: /, `D${d.id} · `)}</h4>
            {TOPICS.filter((x) => x.domain === d.id).map((x) => (
              <button key={x.id} className={`nav-item ${x.id === topicId ? 'cur' : ''}`} onClick={() => setTopic(x.id)}>
                {x.icon} {x.name}
              </button>
            ))}
          </div>
        ))}
      </aside>
      <article className="notes-body">
        <small className="muted">{domain.name}</small>
        <h1>
          {t.icon} {t.name}
        </h1>
        {t.notes.map((sec) => (
          <section key={sec.title} className="note-sec">
            <h3>{sec.title}</h3>
            <ul>
              {sec.points.map((p, i) => (
                <li key={i}>{highlight(p)}</li>
              ))}
            </ul>
          </section>
        ))}
        <div className="actions">
          <button className="primary" onClick={() => onPractise(t)}>Practise this topic →</button>
        </div>
        <p className="muted">Condensed study notes. AWS services change often, so confirm details against current AWS documentation.</p>
      </article>
    </div>
  )
}

// Bold the term before the first colon ("Term: definition").
function highlight(text) {
  const i = text.indexOf(': ')
  if (i > 0 && i < 60) {
    return (
      <>
        <b>{text.slice(0, i)}</b>
        {text.slice(i)}
      </>
    )
  }
  return text
}
