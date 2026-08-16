export function prettify(str) {
  if (!str) return ''
  if (str === 'application') return 'Loan application'
  const words = str.replace(/_/g, ' ')
  return words.charAt(0).toUpperCase() + words.slice(1)
}

// Common abbreviations that show up in raw field names but should read as
// full words once displayed to Jo -- title-casing alone doesn't expand
// "avg" into "Average", so this catches that case explicitly.
const ABBREVIATIONS = {
  avg: 'Average',
}

export function titleCase(str) {
  if (!str) return ''
  if (str === 'application') return 'Loan Application'
  return str
    .split('_')
    .map((word) => ABBREVIATIONS[word.toLowerCase()] || word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

export function formatComparator(comparator) {
  if (comparator.type === 'exact_match') return 'Must match exactly'
  if (comparator.type === 'fuzzy_match')
    return `Must closely match (similarity \u2265 ${Math.round(comparator.params.minRatio * 100)}%)`
  if (comparator.type === 'numeric_tolerance')
    return `Allowed difference: \u00b1${comparator.params.tolerancePct}%`
  if (comparator.type === 'date_within_days') return `Must be within ${comparator.params.maxDays} days`
  return comparator.type
}

export function passDescription(comparatorType) {
  if (comparatorType === 'numeric_tolerance') return 'Passes if within the allowed difference'
  if (comparatorType === 'fuzzy_match') return 'Passes if the similarity meets the threshold'
  if (comparatorType === 'exact_match') return 'Passes if the values match exactly'
  if (comparatorType === 'date_within_days') return 'Passes if within the allowed number of days'
  return 'Passes if the requirement is met'
}

export function formatComparisonSentence(comparison) {
  return `${prettify(comparison.from.document)} ${prettify(comparison.from.field).toLowerCase()} matches ${prettify(comparison.to.document)} ${prettify(comparison.to.field).toLowerCase()}`
}

export function explainRule(question) {
  if (question.customRule) return 'Uses a proprietary model to score this check rather than a simple comparison.'
  if (question.condition) return 'Passes only when all of the listed checks are true.'
  if (question.matchOptions) return 'Passes when at least one of the listed options is satisfied.'
  if (question.compare) {
    const toLabel = prettify(question.compare.to.field).toLowerCase()
    if (question.compare.fromWaterfall) {
      return `Checks whether verified income is within the allowed difference from ${toLabel} reported on the loan application.`
    }
    const fromLabel = prettify(question.compare.from.field).toLowerCase()
    return `Checks whether ${fromLabel} matches ${toLabel} within the required match.`
  }
  return ''
}

// Fabricated, illustrative example value pairs for the compact "Source VS
// Target" comparison card. Keyed by the source document+field, since that
// combination is unique per question even where two questions share an id
// (address_match appears under both Utility bill and Lease agreement, but
// their source fields -- service_address vs property_address -- differ).
// These are teaching examples only, not real applicant data.
const EXAMPLE_VALUES = {
  'drivers_license.full_name': { sourceExample: 'Maria Garcia', targetExample: 'Maria G. Garcia' },
  'drivers_license.date_of_birth': { sourceExample: '03/12/1990', targetExample: '03/12/1990' },
  'paystub.employer_name': { sourceExample: 'ABC Manufacturing Inc.', targetExample: 'ABC Manufacturing' },
  'paystub.pay_date': { sourceExample: '08/01/2026', targetExample: '08/10/2026' },
  'utility_bill.service_address': { sourceExample: '123 Main Street, Los Angeles, CA', targetExample: '123 Main St., Los Angeles, CA' },
  'lease_agreement.property_address': { sourceExample: '123 Main Street, Los Angeles, CA', targetExample: '123 Main St., Los Angeles, CA' },
  'insurance_card.vin': { sourceExample: '1HGCM82633A004352', targetExample: '1HGCM82633A004352' },
  'insurance_card.policy_holder_name': { sourceExample: 'Maria Garcia', targetExample: 'Maria Garcia' },
}

export function getExampleValues(question) {
  if (!question.compare) return {}
  const source = question.compare.fromWaterfall
    ? question.compare.fromWaterfall[0]
    : question.compare.from
  if (!source) return {}
  const key = `${source.document}.${source.field}`
  return EXAMPLE_VALUES[key] || {}
}