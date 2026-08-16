import { useState, useEffect } from 'react'
import {
  Search, ChevronDown, ChevronRight, ShieldCheck, HelpCircle, CircleUserRound,
  DollarSign, Fingerprint, Home, Car, Umbrella,
} from 'lucide-react'
import config from './data/config.json'
import RuleDetail from './RuleDetail'
import './App.css'

const AREA_META = {
  income: { icon: DollarSign, accent: 'accent-green' },
  identity: { icon: Fingerprint, accent: 'accent-blue' },
  residence: { icon: Home, accent: 'accent-purple' },
  vehicle: { icon: Car, accent: 'accent-orange' },
  insurance: { icon: Umbrella, accent: 'accent-blue' },
}

function questionKey(document, question) {
  return `${document.docType}::${question.id}`
}

function buildLookups(config) {
  const selectionMap = {}
  const breadcrumbMap = {}
  const idMap = {}
  config.stipulations.forEach((stipulation) => {
    stipulation.documents.forEach((document) => {
      document.questions.forEach((question) => {
        const key = questionKey(document, question)
        selectionMap[key] = question
        breadcrumbMap[key] = {
          stipulationName: stipulation.displayName,
          documentName: document.displayName,
        }
        idMap[question.id] = question
      })
    })
  })
  return { selectionMap, breadcrumbMap, idMap }
}

// Reads persisted state once, on first load. If nothing is saved yet, or the
// saved value is corrupted for any reason, falls back to an empty value
// instead of crashing the app.
function loadPersisted(storageKey, fallback) {
  try {
    const raw = localStorage.getItem(storageKey)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function App() {
  const [selectedKey, setSelectedKey] = useState(null)
  const [edits, setEdits] = useState(() => loadPersisted('configStudio.edits', {}))
  const [auditLog, setAuditLog] = useState(() => loadPersisted('configStudio.auditLog', []))
  const [searchTerm, setSearchTerm] = useState('')
  const [collapsed, setCollapsed] = useState(() =>
    Object.fromEntries(config.stipulations.map((s) => [s.id, true]))
  )
  // True whenever RuleDetail has an edit form open or a confirm step pending
  // for the currently selected question. Used to block navigating away
  // without an explicit save or cancel.
  const [hasUnsavedEdit, setHasUnsavedEdit] = useState(false)
  const { selectionMap, breadcrumbMap, idMap } = buildLookups(config)

  const selectedQuestion = selectedKey ? selectionMap[selectedKey] : null

  // Persist edits and the audit log across refreshes. Everything else
  // (which question is selected, search text, collapsed sections) stays
  // session-only on purpose -- only the actual rule changes and their
  // history need to survive a reload.
  useEffect(() => {
    localStorage.setItem('configStudio.edits', JSON.stringify(edits))
  }, [edits])
  useEffect(() => {
    localStorage.setItem('configStudio.auditLog', JSON.stringify(auditLog))
  }, [auditLog])

  function recordEdit(key, updates, entry) {
    setEdits((prev) => ({
      ...prev,
      [key]: { ...prev[key], ...updates },
    }))
    setAuditLog((prev) => [
      { key, timestamp: new Date().toLocaleTimeString(), ...entry },
      ...prev,
    ])
  }

  function toggleCollapsed(id) {
    setCollapsed((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  // Every place that changes which question is selected, or clears it,
  // goes through this guard. If there's an unsaved edit in progress, Jo
  // has to explicitly confirm leaving before the app will navigate away.
  function requestNavigation(action) {
    if (hasUnsavedEdit) {
      const proceed = window.confirm(
        'You have an unsaved change to this rule. Leave without saving?'
      )
      if (!proceed) return
    }
    action()
  }

  const auditEntriesForSelected = selectedKey
    ? auditLog.filter((entry) => entry.key === selectedKey)
    : []

  const term = searchTerm.trim().toLowerCase()

  const browseContent = (
    <div>
      <div className="search-box">
        <Search size={14} color="#94a3b8" />
        <input
          type="text"
          placeholder="Search questions..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {config.stipulations.map((stipulation) => {
        const meta = AREA_META[stipulation.id] || { icon: ShieldCheck, accent: 'accent-blue' }
        const Icon = meta.icon
        const isCollapsed = !!collapsed[stipulation.id]

        const visibleDocs = stipulation.documents
          .map((document) => ({
            ...document,
            questions: document.questions.filter(
              (q) => term === '' || q.questionText.toLowerCase().includes(term)
            ),
          }))
          .filter((document) => document.questions.length > 0)

        if (term !== '' && visibleDocs.length === 0) return null

        return (
          <div className="area-card" key={stipulation.id}>
            <button className="area-header" onClick={() => toggleCollapsed(stipulation.id)}>
              <span className={`area-icon ${meta.accent}`}><Icon size={13} /></span>
              <span className="area-name">{stipulation.displayName}</span>
              {isCollapsed ? <ChevronRight size={15} /> : <ChevronDown size={15} />}
            </button>
            {!isCollapsed &&
              visibleDocs.map((document) => (
                <div key={document.docType}>
                  <p className="doc-name">{document.displayName}</p>
                  {document.questions.map((question) => {
                    const key = questionKey(document, question)
                    return (
                      <button
                        className={
                          'question-row' + (selectedKey === key ? ' question-row-active' : '')
                        }
                        key={key}
                        onClick={() => requestNavigation(() => setSelectedKey(key))}
                      >
                        {question.questionText}
                      </button>
                    )
                  })}
                </div>
              ))}
          </div>
        )
      })}
    </div>
  )

  return (
    <div>
      <header className="navbar">
        <div className="logo">C</div>
        <span className="brand">Config Studio</span>
        <div className="navbar-right">
          <span className="navbar-help"><HelpCircle size={15} /> Help</span>
          <div className="navbar-user">
            <div>
              <p className="navbar-user-name">Jo Boren</p>
              <p className="navbar-user-role">Verification Operations Manager</p>
            </div>
            <CircleUserRound size={30} color="#c9d4e8" />
          </div>
        </div>
      </header>

      <div className="page">
        <div className={'page-header' + (selectedQuestion ? '' : ' page-header-compact')}>
          <div className="page-header-icon"><ShieldCheck size={18} /></div>
          <div>
            <h1 className="page-title">Verification Configuration</h1>
            <p className="page-subtitle">
              Manage the rules used to verify loan documentation. Select a question to inspect how the verification rule works or make a change.
            </p>
          </div>
        </div>

        {selectedQuestion ? (
          <div className="layout">
            <div className="nav-col">{browseContent}</div>
            <div className="workspace-col">
              <RuleDetail
                key={selectedKey}
                question={selectedQuestion}
                breadcrumb={breadcrumbMap[selectedKey]}
                questionLookup={idMap}
                edits={edits[selectedKey]}
                onSaveEdit={(updates, entry) => recordEdit(selectedKey, updates, entry)}
                auditEntries={auditEntriesForSelected}
                onClose={() => requestNavigation(() => setSelectedKey(null))}
                onEditStateChange={setHasUnsavedEdit}
              />
            </div>
          </div>
        ) : (
          <div className="browse-solo">{browseContent}</div>
        )}
      </div>
    </div>
  )
}

export default App