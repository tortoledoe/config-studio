import { ArrowDown } from 'lucide-react'
import { prettify } from '../helpers'

function VerificationSources({ sources }) {
  return (
    <div className="card-block">
      <p className="section-label">Verification sources</p>
      <p className="flow-step-sub" style={{ marginBottom: 10 }}>First available source</p>
      {sources.map((source, index) => (
        <div key={index}>
          <div className="source-step">
            <span className={`source-num source-num-${index + 1}`}>{index + 1}</span>
            <div>
              <p className="source-doc">{prettify(source.document)}</p>
              <p className="source-field">{prettify(source.field)}</p>
            </div>
          </div>
          {index < sources.length - 1 && (
            <div className="flow-connector">
              <ArrowDown size={14} />
              <span>If unavailable</span>
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

export default VerificationSources