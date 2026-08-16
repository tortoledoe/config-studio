import { Pencil } from 'lucide-react'

function MatchRequirement({ label, value, onEdit, editable }) {
  return (
    <div className="match-card">
      <p className="match-card-label">Match requirement</p>
      <p className="match-card-sub">{label}</p>
      <p className="match-card-value">{value}</p>
      {editable && (
        <button className="btn-link" onClick={onEdit}>
          <Pencil size={12} /> Edit
        </button>
      )}
    </div>
  )
}

export default MatchRequirement