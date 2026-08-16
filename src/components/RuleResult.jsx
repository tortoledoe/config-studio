import { Check, X } from 'lucide-react'

function RuleResult({ passed, note }) {
  return (
    <div>
      {passed ? (
        <p className="result-badge result-pass">
          <Check size={16} strokeWidth={3} /> PASS
        </p>
      ) : (
        <p className="result-badge result-fail">
          <X size={16} strokeWidth={3} /> FAIL
        </p>
      )}
      {note && <p className="result-note">{note}</p>}
    </div>
  )
}

export default RuleResult