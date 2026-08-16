import { useState } from 'react'
import { History } from 'lucide-react'

function ChangeHistory({ entries }) {
  const [showAll, setShowAll] = useState(false)
  const visible = showAll ? entries : entries.slice(0, 1)

  return (
    <div className="card-block">
      <p className="section-label"><History size={13} /> Change history</p>
      {entries.length === 0 ? (
        <p className="history-empty">No changes yet</p>
      ) : (
        <div>
          {visible.map((entry, index) => (
            <div key={index} className="history-entry">
              <p className="history-meta">Jo Boren &middot; Today, {entry.timestamp}</p>
              <p className="history-title">{entry.title}</p>
              <span className="audit-pill">{entry.oldValue} &rarr; {entry.newValue}</span>
            </div>
          ))}
          {entries.length > 1 && (
            <button className="btn-link" onClick={() => setShowAll(!showAll)}>
              {showAll ? 'Show less' : 'View full history'}
            </button>
          )}
        </div>
      )}
    </div>
  )
}

export default ChangeHistory