import { computeSection13Preview, getMonthlyEquivalent } from './rules';
import type { Section13Comparable, Section13PreviewMetrics, Section13State } from './types';

export interface Section13Findings {
  status: 'needs_details' | 'needs_evidence' | 'review' | 'ready';
  headline: string;
  timing: string;
  market: string;
  evidence: string;
  rentJustification: string;
  actions: Array<{ label: string; step: 'proposal' | 'comparables' }>;
  suggestedRentAmount: number | null;
  rentFrequencyLabel: string;
  responseParagraphs: string[];
}

const money = (value: number) => new Intl.NumberFormat('en-GB', {
  style: 'currency', currency: 'GBP', maximumFractionDigits: 2,
}).format(value);
const dateLabel = (value?: string | null) => {
  if (!value) return 'not yet recorded';
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value ? 'invalid date - check the notice details' : new Intl.DateTimeFormat('en-GB', {
    day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC',
  }).format(date);
};

/** Deterministic findings shared by the wizard and its generated supporting documents. */
export function buildSection13Findings(
  state: Section13State,
  comparables: Section13Comparable[],
  preview: Section13PreviewMetrics = computeSection13Preview(state, comparables)
): Section13Findings {
  const calculation = preview.marketCalculation;
  const used = calculation?.usedComparableCount ?? preview.comparableCount;
  const hasMarket = preview.canAutoGenerateJustification && preview.median != null;
  const aboveRange = hasMarket && preview.proposedRentMonthly != null && preview.upperQuartile != null &&
    preview.proposedRentMonthly > preview.upperQuartile;
  const timingIssues = preview.validationIssues;
  const status = timingIssues.length ? 'needs_details' : !hasMarket ? 'needs_evidence' :
    aboveRange || preview.evidenceBand === 'weak' ? 'review' : 'ready';
  const headline = status === 'needs_details' ? 'Check the notice details' :
    status === 'needs_evidence' ? 'Add evidence for the proposed rent' :
      status === 'review' ? 'Review the rent and evidence' : 'Ready for your final checks';
  const timing = timingIssues.length ? timingIssues.join(' ') :
    `The entered start date (${dateLabel(state.proposal.proposedStartDate)}) passes the timing checks using the service date supplied. Confirm actual service before relying on it.`;
  const market = !hasMarket ?
    'We cannot yet assess the proposed rent. Add at least three usable comparable listings, including a listing with a source.' :
    `${preview.proposedRentMonthly == null ? 'Choose a proposed rent after reviewing these listings.' : `The proposed rent is ${money(preview.proposedRentMonthly)} per month equivalent.`} The comparable median is ${money(preview.median!)} per month${preview.lowerQuartile != null && preview.upperQuartile != null ? `, with a middle range of ${money(preview.lowerQuartile)} to ${money(preview.upperQuartile)}` : ''}. ${aboveRange ? 'The proposal is above this range and needs stronger evidence or a revised figure.' : 'This is a guide from the recorded listings, not a valuation or a tribunal decision.'}`;
  const olderUsed = calculation?.usedComparables.filter(item => item.freshnessBand === 'extended_180').length || 0;
  const rentJustification = hasMarket ? `${market} ${used} comparable listing${used === 1 ? '' : 's'} inform this assessment.${olderUsed ? ` ${olderUsed} listing${olderUsed === 1 ? ' is' : 's are'} dated 91–180 days ago and should be checked against current market conditions.` : ''} Asking rents are not proof of achieved rents.` : 'Add dated comparable evidence first. We will write the rent explanation from the listings and the rent you choose; you do not need to write it yourself.';
  const evidence = `${used} listing${used === 1 ? '' : 's'} used; ${preview.sourceBackedCount} source-backed; ${preview.freshComparableCount} dated within 90 days. ${preview.evidenceBandLabel}. A source link does not independently verify a listing or an achieved rent.`;
  const actions: Section13Findings['actions'] = [];
  if (timingIssues.length) actions.push({ label: 'Check tenant, rent and notice dates', step: 'proposal' });
  if (!hasMarket || preview.evidenceBand === 'weak') actions.push({ label: 'Add or verify comparable evidence', step: 'comparables' });
  if (aboveRange) actions.push({ label: 'Review proposed rent against the listings', step: 'comparables' });
  const currentMonthly = getMonthlyEquivalent(state.tenancy.currentRentAmount, state.tenancy.currentRentFrequency);
  const monthly = hasMarket && preview.median! > currentMonthly ? preview.median! : null;
  const frequency = state.tenancy.currentRentFrequency;
  const rentFrequencyLabel = frequency === 'weekly' ? 'per week' : frequency === 'fortnightly' ? 'per fortnight' : frequency === '4-weekly' ? 'every four weeks' : 'per month';
  const suggestedRentAmount = monthly == null ? null : Number((monthly * (
    frequency === 'weekly' ? 12 / 52 : frequency === 'fortnightly' ? 12 / 26 : frequency === '4-weekly' ? 12 / 13 : 1
  )).toFixed(2));
  return {
    status, headline, timing, market, evidence, rentJustification, actions, suggestedRentAmount, rentFrequencyLabel,
    responseParagraphs: [
      `${state.proposal.proposedRentAmount == null ? 'The landlord has not yet selected a proposed rent' : `The landlord proposes ${money(Number(state.proposal.proposedRentAmount))} ${rentFrequencyLabel}`}, with an intended start date of ${dateLabel(state.proposal.proposedStartDate)}. The proposed rent should be assessed against comparable open-market lettings on comparable terms.`,
      rentJustification,
      evidence,
      'Property features are recorded as context. They do not add an automatic percentage premium. Any quantified adjustment should identify the difference from the comparable and the evidence for its amount.',
      ...(aboveRange ? ['Before relying on the proposed figure, identify evidence explaining the excess above the comparable range or review the proposal. A fuller tribunal pack does not repair weak evidence.'] : []),
    ],
  };
}
