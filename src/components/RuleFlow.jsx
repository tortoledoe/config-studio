import { FileText, GitCompareArrows, Percent, CheckCircle2, ArrowDown } from 'lucide-react'
import RuleResult from './RuleResult'

function RuleFlow({
  sourceDoc,
  sourceField,
  targetDoc,
  targetField,
  exampleSourceValue,
  exampleTargetValue,
  requirementLabel,
  passed,
  resultNote,
}) {
  return (
    <div className="card-block">
      <p className="section-label">How this rule works</p>

      <div className="flow-step">
        <span className="flow-icon flow-tint-green"><FileText size={16} /></span>
        <div>
          <p className="flow-step-title">Get verified value</p>
          <p className="flow-step-sub">{sourceDoc} &mdash; {sourceField}</p>
        </div>
      </div>
      <div className="flow-connector"><ArrowDown size={14} /></div>

      <div className="flow-step">
        <span className="flow-icon flow-tint-blue"><GitCompareArrows size={16} /></span>
        <div style={{ flex: 1 }}>
          <p className="flow-step-title">Compare values</p>
          <div className="vs-card">
            <div className="vs-side">
              <p className="vs-doc">{sourceDoc}</p>
              <p className="vs-field">{sourceField}</p>
              {exampleSourceValue && <p className="vs-example">{exampleSourceValue}</p>}
            </div>
            <span className="vs-label">VS</span>
            <div className="vs-side">
              <p className="vs-doc">{targetDoc}</p>
              <p className="vs-field">{targetField}</p>
              {exampleTargetValue && <p className="vs-example">{exampleTargetValue}</p>}
            </div>
          </div>
        </div>
      </div>
      <div className="flow-connector"><ArrowDown size={14} /></div>

      <div className="flow-step">
        <span className="flow-icon flow-tint-purple"><Percent size={16} /></span>
        <div>
          <p className="flow-step-title">Check match</p>
          <p className="flow-step-sub">{requirementLabel}</p>
        </div>
      </div>
      <div className="flow-connector"><ArrowDown size={14} /></div>

      <div className="flow-step">
        <span className="flow-icon flow-tint-green"><CheckCircle2 size={16} /></span>
        <div>
          <p className="flow-step-title">Result</p>
          <RuleResult passed={passed} note={resultNote} />
        </div>
      </div>
    </div>
  )
}

export default RuleFlow