import { useState, useEffect } from 'react'
import { Pencil, CircleCheck } from 'lucide-react'
import {
  prettify, titleCase, formatComparator, passDescription,
  formatComparisonSentence, explainRule, getExampleValues,
} from './helpers'
import RuleFlow from './components/RuleFlow'
import VerificationSources from './components/VerificationSources'
import MatchRequirement from './components/MatchRequirement'
import ExampleScenario from './components/ExampleScenario'
import RuleResult from './components/RuleResult'
import LogicBlock from './components/LogicBlock'
import ChangeHistory from './components/ChangeHistory'

function RuleDetail({ question, breadcrumb, questionLookup, edits, onSaveEdit, auditEntries, onClose, onEditStateChange }) {
  const [isEditing, setIsEditing] = useState(false)
  const [draftValue, setDraftValue] = useState('')
  const [pendingConfirm, setPendingConfirm] = useState(null)

  // Tell App whenever this screen has an unsaved edit open, either the
  // input form or the confirm step, so it can block navigating away
  // without an explicit save or cancel.
  useEffect(() => {
    if (onEditStateChange) onEditStateChange(isEditing || !!pendingConfirm)
  }, [isEditing, pendingConfirm, onEditStateChange])

  const isEditableTolerance =
    question.compare && question.compare.comparator.type === 'numeric_tolerance'
  const currentTolerance = isEditableTolerance
    ? edits?.tolerancePct ?? question.compare.comparator.params.tolerancePct
    : null

  const compareFromLabel = question.compare?.fromWaterfall
    ? prettify(question.compare.fromWaterfall[0].document)
    : question.compare?.from
    ? prettify(question.compare.from.document)
    : ''

  function startEdit() {
    setDraftValue(String(currentTolerance))
    setIsEditing(true)
  }

  function handleSaveClick() {
    setPendingConfirm({ oldValue: currentTolerance, newValue: Number(draftValue) })
  }

  function handleConfirm() {
    onSaveEdit(
      { tolerancePct: pendingConfirm.newValue },
      {
        title: 'Allowed difference changed',
        oldValue: `${pendingConfirm.oldValue}%`,
        newValue: `${pendingConfirm.newValue}%`,
      }
    )
    setPendingConfirm(null)
    setIsEditing(false)
  }

  // Dynamic worked example -- numbers are illustrative, but the percentage
  // and PASS/FAIL outcome are calculated live against currentTolerance, so
  // editing the rule above immediately changes what's shown here.
  let example = null
  if (isEditableTolerance) {
    const applicationIncome = 5000
    const verifiedIncome = 5400
    const difference = Math.abs(verifiedIncome - applicationIncome)
    const differencePct = Math.round((difference / applicationIncome) * 100)
    const passes = differencePct <= currentTolerance

    const failingPct = currentTolerance + 1
    const failingVerified = Math.round(applicationIncome * (1 + failingPct / 100))

    example = { applicationIncome, verifiedIncome, difference, differencePct, passes, failingVerified, failingPct }
  }

  // If the rule falls back to a second source when the first is missing,
  // Jo needs to see that path work too -- not just be told it exists.
  // Illustrative only, same live recalculation against currentTolerance.
  let fallbackExample = null
  if (isEditableTolerance && question.compare.fromWaterfall && question.compare.fromWaterfall.length > 1) {
    const fallbackSource = question.compare.fromWaterfall[1]
    const applicationIncome = 5000
    const fallbackVerified = 4900
    const fallbackDiff = Math.abs(fallbackVerified - applicationIncome)
    const fallbackPct = Math.round((fallbackDiff / applicationIncome) * 100)
    const fallbackPasses = fallbackPct <= currentTolerance

    fallbackExample = {
      sourceLabel: titleCase(fallbackSource.document),
      applicationIncome,
      verifiedIncome: fallbackVerified,
      difference: fallbackDiff,
      differencePct: fallbackPct,
      passes: fallbackPasses,
    }
  }

  // Props for the integrated "How this rule works" comparison card. The
  // source side comes from either a plain "from" or the first waterfall
  // source; example values come from the fabricated lookup table, except
  // for the income-tolerance rule, which reuses the same $5,400/$5,000
  // figures shown in the bigger worked example below, so the two don't show
  // conflicting numbers for the same question.
  let flowProps = null
  if (question.compare) {
    const rawSource = question.compare.fromWaterfall
      ? question.compare.fromWaterfall[0]
      : question.compare.from
    const genericExample = getExampleValues(question)

    flowProps = {
      sourceDoc: titleCase(rawSource.document),
      sourceField: titleCase(rawSource.field),
      targetDoc: titleCase(question.compare.to.document),
      targetField: titleCase(question.compare.to.field),
      exampleSourceValue: isEditableTolerance
        ? `$${example.verifiedIncome.toLocaleString()}/mo`
        : genericExample.sourceExample,
      exampleTargetValue: isEditableTolerance
        ? `$${example.applicationIncome.toLocaleString()}/mo`
        : genericExample.targetExample,
      requirementLabel: isEditableTolerance
        ? `Allowed difference: \u00b1${currentTolerance}%`
        : formatComparator(question.compare.comparator),
      passed: isEditableTolerance ? example.passes : true,
      resultNote: isEditableTolerance
        ? `The ${example.differencePct}% difference is ${example.passes ? 'within' : 'outside'} the allowed ${currentTolerance}% threshold.`
        : passDescription(question.compare.comparator.type),
    }
  }

  return (
    <div className="workspace-card">
      <div className="workspace-topbar">
        <p className="breadcrumb">
          {breadcrumb.stipulationName}<span>/</span>{breadcrumb.documentName}
        </p>
        <button className="close-btn" onClick={onClose}>Close</button>
      </div>
      <div className="workspace-header">
        <div>
          <p className="workspace-title">{question.questionText}</p>
          <p className="workspace-explain">{explainRule(question)}</p>
        </div>
        {isEditableTolerance && !isEditing && (
          <button className="btn-primary" onClick={startEdit}>
            <Pencil size={14} /> Edit rule
          </button>
        )}
      </div>

      {isEditing && !pendingConfirm && (
        <div className="card-block edit-panel">
          <p className="edit-panel-title">Edit verification rule</p>
          <p className="section-label">Allowed difference</p>
          <div className="edit-row">
            <span className="edit-current">Current: {currentTolerance}%</span>
            <span className="edit-arrow">New:</span>
            <input
              type="number"
              className="text-input"
              value={draftValue}
              onChange={(e) => setDraftValue(e.target.value)}
            />
            <span style={{ fontSize: 13 }}>%</span>
          </div>
          <div style={{ marginTop: 12 }}>
            <button className="btn-primary" onClick={handleSaveClick}>Save change</button>
            <button className="btn-secondary" onClick={() => setIsEditing(false)}>Cancel</button>
          </div>
        </div>
      )}
      {pendingConfirm && (
        <div className="card-block edit-panel">
          <p className="edit-panel-title">Confirm rule change</p>
          <p style={{ margin: '0 0 4px', fontSize: 13 }}>
            You're changing the allowed income difference from {pendingConfirm.oldValue}% to {pendingConfirm.newValue}%.
          </p>
          <p style={{ margin: '0 0 12px', fontSize: 13, color: 'var(--text-secondary)' }}>
            This changes the verification rule used to compare verified income against the application.
          </p>
          <button className="btn-primary" onClick={handleConfirm}>Confirm change</button>
          <button className="btn-secondary" onClick={() => setPendingConfirm(null)}>Cancel</button>
        </div>
      )}

      <div className="workspace-split">
        <div className="workspace-main">
          {question.compare && (
            <div>
              {question.compare.fromWaterfall && (
                <VerificationSources sources={question.compare.fromWaterfall} />
              )}

              <RuleFlow {...flowProps} />

              {example && (
                <ExampleScenario title="Example: How this rule works">
                  <div className="example-cols">
                    <div className="example-card">
                      <p className="example-card-title">Application income</p>
                      <p className="example-figure">${example.applicationIncome.toLocaleString()} / month</p>
                    </div>
                    <div className="example-card">
                      <p className="example-card-title">Verified income</p>
                      <p className="example-figure">${example.verifiedIncome.toLocaleString()} / month</p>
                      <p className="example-source-tag">Source: {compareFromLabel}</p>
                    </div>
                  </div>
                  <div className="example-stats">
                    <div><span>Difference</span><strong>${example.difference}</strong></div>
                    <div><span>Difference %</span><strong>{example.differencePct}%</strong></div>
                    <div><span>Allowed difference</span><strong>&plusmn;{currentTolerance}%</strong></div>
                  </div>
                  <RuleResult
                    passed={example.passes}
                    note={`The ${example.differencePct}% difference is ${example.passes ? 'within' : 'outside'} the allowed ${currentTolerance}% threshold.`}
                  />
                  <p className="example-footnote">
                    <strong>What if the difference were larger?</strong> Application ${example.applicationIncome.toLocaleString()}, verified ${example.failingVerified.toLocaleString()} &mdash; a {example.failingPct}% difference. Result: <strong style={{ color: 'var(--red-600)' }}>FAIL</strong>. The {example.failingPct}% difference exceeds the allowed {currentTolerance}% threshold.
                  </p>
                </ExampleScenario>
              )}

              {fallbackExample && (
                <ExampleScenario title="Example: using the fallback source">
                  <p style={{ fontSize: 13, color: 'var(--text-secondary)', margin: '0 0 12px' }}>
                    If the paystub isn't available, verification falls back to the {fallbackExample.sourceLabel.toLowerCase()}.
                  </p>
                  <div className="example-cols">
                    <div className="example-card">
                      <p className="example-card-title">Application income</p>
                      <p className="example-figure">${fallbackExample.applicationIncome.toLocaleString()} / month</p>
                    </div>
                    <div className="example-card">
                      <p className="example-card-title">{fallbackExample.sourceLabel} (fallback)</p>
                      <p className="example-figure">${fallbackExample.verifiedIncome.toLocaleString()} / month</p>
                    </div>
                  </div>
                  <div className="example-stats">
                    <div><span>Difference</span><strong>${fallbackExample.difference}</strong></div>
                    <div><span>Difference %</span><strong>{fallbackExample.differencePct}%</strong></div>
                    <div><span>Allowed difference</span><strong>&plusmn;{currentTolerance}%</strong></div>
                  </div>
                  <RuleResult
                    passed={fallbackExample.passes}
                    note={`The ${fallbackExample.differencePct}% difference is ${fallbackExample.passes ? 'within' : 'outside'} the allowed ${currentTolerance}% threshold.`}
                  />
                </ExampleScenario>
              )}
            </div>
          )}

          {question.condition && (
            <div className="card-block">
              <p className="section-label">What this rule checks</p>
              <p className="flow-step-sub" style={{ marginBottom: 10 }}>Both checks are required.</p>
              <LogicBlock
                logic="AND"
                items={question.condition.questionIds.map((id) => questionLookup[id]?.questionText || id)}
              />

              <ExampleScenario title="Example: How this rule works">
                <div className="scenario-row">
                  <span>Name</span>
                  <span>Maria Garcia &rarr; Maria Garcia</span>
                  <span className="scenario-pass">PASS</span>
                </div>
                <div className="scenario-row">
                  <span>Date of birth</span>
                  <span>03/12/1990 &rarr; 03/12/1990</span>
                  <span className="scenario-pass">PASS</span>
                </div>
                <RuleResult passed note="Both checks are required and both passed." />
              </ExampleScenario>

              <ExampleScenario title="Example: a failing scenario">
                <div className="scenario-row">
                  <span>Name</span>
                  <span>Maria Garcia &rarr; Maria Garcia</span>
                  <span className="scenario-pass">PASS</span>
                </div>
                <div className="scenario-row">
                  <span>Date of birth</span>
                  <span>03/12/1990 &rarr; 04/02/1990</span>
                  <span className="scenario-fail">FAIL</span>
                </div>
                <RuleResult passed={false} note="Both checks are required. Because the date of birth did not match, the rule fails." />
              </ExampleScenario>
            </div>
          )}

          {question.matchOptions && (
            <div className="card-block">
              <p className="section-label">How can the rule pass?</p>
              <p className="flow-step-sub" style={{ marginBottom: 10 }}>Either option can satisfy the rule.</p>
              {question.matchOptions.map((option, index) => (
                <div key={index}>
                  <div className="info-row">
                    <p style={{ fontWeight: 700, marginBottom: 6 }}>Option {index + 1}</p>
                    <LogicBlock
                      logic="AND"
                      items={option.comparisons.map(
                        (c) => `${formatComparisonSentence(c)} (${formatComparator(c.comparator)})`
                      )}
                    />
                  </div>
                  {index < question.matchOptions.length - 1 && (
                    <div className="connector-row"><span className="chip chip-purple">OR</span></div>
                  )}
                </div>
              ))}

              <ExampleScenario title="Example: option 1 satisfied">
                <div className="scenario-row">
                  <span>Lienholder name</span>
                  <span>Wells Fargo Auto &rarr; Wells Fargo Bank, N.A.</span>
                  <span className="scenario-pass">PASS</span>
                </div>
                <RuleResult passed note="Option 1 was satisfied, so the rule passes overall." />
              </ExampleScenario>

              <ExampleScenario title="Example: option 2 satisfied instead">
                <div className="scenario-row">
                  <span>Option 1 &mdash; Lienholder name</span>
                  <span>ABC Finance Co. &rarr; Wells Fargo Bank, N.A.</span>
                  <span className="scenario-fail">FAIL</span>
                </div>
                <div className="scenario-row">
                  <span>Option 2 &mdash; Lienholder address</span>
                  <span>1234 Corporate Pkwy &rarr; 1234 Corporate Parkway</span>
                  <span className="scenario-pass">PASS</span>
                </div>
                <div className="scenario-row">
                  <span>Option 2 &mdash; Lienholder city</span>
                  <span>Dallas &rarr; Dallas</span>
                  <span className="scenario-pass">PASS</span>
                </div>
                <RuleResult passed note="Option 1 failed, but option 2 satisfied both required checks." />
              </ExampleScenario>
            </div>
          )}

          {question.customRule && (
            <div className="card-block">
              <span className="chip chip-gray">Proprietary rule</span>
              <p className="section-label" style={{ marginTop: 14 }}>Inputs</p>
              {question.customRule.inputs.map((input) => (
                <div className="info-row" key={input}>{prettify(input.split('.').pop())}</div>
              ))}
              <div className="filter-banner" style={{ marginTop: 10 }}>
                The underlying scoring logic is proprietary and isn't available for display.
              </div>
            </div>
          )}
        </div>

        <div className="workspace-side">
          {isEditableTolerance && (
            <MatchRequirement
              label="Allowed difference"
              value={`\u00b1 ${currentTolerance}%`}
              editable
              onEdit={startEdit}
            />
          )}
          {question.customRule && (
            <MatchRequirement
              label="Minimum score"
              value={`\u2265 ${question.customRule.params.min_score}`}
              editable={false}
            />
          )}

          <div className="card-block">
            <p className="section-label">When this rule applies</p>
            {question.filter ? (
              <div className="filter-banner">
                Only when the {question.filter.clauses[0].field.split('.').pop()} is:{' '}
                {question.filter.clauses[0].value.join(' \u00b7 ')}
              </div>
            ) : (
              <p className="applies-row">
                <CircleCheck size={16} color="var(--success-green)" /> No additional conditions
              </p>
            )}
          </div>

          <ChangeHistory entries={auditEntries} />
        </div>
      </div>
    </div>
  )
}

export default RuleDetail