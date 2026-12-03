import { describe, expect, it } from 'vitest';
import { createEmptySection13State } from '../facts';
import { computeSection13Preview } from '../rules';
import { buildSection13Findings } from '../findings';
import type { Section13Comparable } from '../types';

function fixture() {
  const state = createEmptySection13State();
  state.tenancy.tenancyStartDate = '2024-01-01';
  state.tenancy.currentRentAmount = 1000;
  state.tenancy.bedrooms = 2;
  state.comparablesMeta.propertyType = 'flat';
  state.proposal = { ...state.proposal, proposedRentAmount: 1250,
    serviceDate: '2026-12-03', proposedStartDate: '2027-03-01' };
  const comparables: Section13Comparable[] = Array.from({ length: 8 }, (_, index) => ({
    id: `listing-${index}`, addressSnippet: `Flat ${index}`, source: 'manual_linked',
    sourceUrl: `https://example.com/listing/${index}`, sourceDateKind: 'published',
    sourceDateValue: '2026-12-01', rawRentValue: 1200 + index * 10, rawRentFrequency: 'pcm',
    monthlyEquivalent: 1200 + index * 10, weeklyEquivalent: (1200 + index * 10) * 12 / 52,
    adjustedMonthlyEquivalent: 1200 + index * 10, bedrooms: 2, propertyType: 'Flat',
    distanceMiles: 0.3, isManual: true, adjustments: [], sortOrder: index,
  }));
  return { state, comparables };
}
const now = new Date('2026-12-03T12:00:00Z');

describe('automatic Section 13 findings', () => {
  it('keeps a higher chosen rent and the landlord explanation distinct from the guide', () => {
    const { state, comparables } = fixture();
    state.proposal.proposedRentAmount = 1600;
    state.adjustments.conditionScenario = 'excellent';
    state.adjustments.manualJustification = 'Larger rooms; measurements available.';
    const findings = buildSection13Findings(state, comparables, computeSection13Preview(state, comparables, now));
    expect(findings.rentCheck.selectedRentAmount).toBe(1600);
    expect(findings.rentCheck.aboveRange).toBe(true);
    expect(findings.rentCheck.explanation).toContain('not a price cap');
    expect(findings.suggestedRentAmount).toBeLessThan(1600);
    expect(findings.responseParagraphs.join(' ')).toContain("The landlord's explanation for the proposed rent: Larger rooms");
    expect(findings.responseParagraphs.join(' ')).toContain('does not establish a monetary premium');
  });
  it('offers a market figure without implying that the landlord selected zero rent', () => {
    const { state, comparables } = fixture();
    state.proposal.proposedRentAmount = null;
    const findings = buildSection13Findings(state, comparables, computeSection13Preview(state, comparables, now));
    expect(findings.suggestedRentAmount).toBeGreaterThan(1000);
    expect(findings.market).toContain('Choose a proposed rent');
    expect(findings.market).not.toContain('£0.00');
    expect(findings.responseParagraphs[0]).toContain('not yet selected');
    expect(findings.status).toBe('needs_details');
  });
  it('separates timing, rent and evidence in a supportable case', () => {
    const { state, comparables } = fixture();
    const findings = buildSection13Findings(state, comparables, computeSection13Preview(state, comparables, now));
    expect(findings.status).toBe('ready');
    expect(findings.timing).toContain('passes the timing checks');
    expect(findings.evidence).toContain('8 source-backed');
    expect(findings.responseParagraphs.join(' ')).toContain('do not add an automatic percentage premium');
  });
  it('asks for evidence rather than inventing a market finding', () => {
    const { state } = fixture();
    const findings = buildSection13Findings(state, [], computeSection13Preview(state, [], now));
    expect(findings.status).toBe('needs_evidence');
    expect(findings.suggestedRentAmount).toBeNull();
    expect(findings.market).toContain('cannot yet assess');
  });
  it('does not hide an above-range rent behind positive property features', () => {
    const { state, comparables } = fixture();
    state.proposal.proposedRentAmount = 1600;
    state.adjustments.justificationFactors = ['excellent_condition', 'recent_refurbishment', 'parking_or_garage'];
    const findings = buildSection13Findings(state, comparables, computeSection13Preview(state, comparables, now));
    expect(findings.status).toBe('review');
    expect(findings.market).toContain('above this range');
    expect(findings.responseParagraphs.join(' ')).toContain('does not repair weak evidence');
  });
  it('gives priority to an invalid start date', () => {
    const { state, comparables } = fixture();
    state.proposal.proposedStartDate = '2027-02-31';
    const findings = buildSection13Findings(state, comparables, computeSection13Preview(state, comparables, now));
    expect(findings.status).toBe('needs_details');
    expect(findings.actions[0].step).toBe('proposal');
    expect(findings.responseParagraphs.join(' ')).toContain('invalid date - check the notice details');
  });
  it('converts the median suggestion back into the tenant rent frequency', () => {
    const { state, comparables } = fixture();
    state.tenancy.currentRentFrequency = 'weekly';
    state.tenancy.currentRentAmount = 200;
    state.proposal.proposedRentAmount = 300;
    const preview = computeSection13Preview(state, comparables, now);
    const findings = buildSection13Findings(state, comparables, preview);
    expect(findings.suggestedRentAmount).toBe(Number((preview.median! * 12 / 52).toFixed(2)));
    expect(preview.defensibilitySummarySentence).toContain('£1300.00 pcm equivalent');
  });
  it('never suggests an increase when the median is below the current rent', () => {
    const { state, comparables } = fixture();
    state.tenancy.currentRentAmount = 1400;
    state.proposal.proposedRentAmount = 1500;
    const findings = buildSection13Findings(state, comparables, computeSection13Preview(state, comparables, now));
    expect(findings.suggestedRentAmount).toBeNull();
  });
});
