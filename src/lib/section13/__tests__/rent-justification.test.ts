import { describe, expect, it } from 'vitest';
import { calculateSection13RentJustification } from '@/lib/section13/rent-justification';
const base = { currentRent: 1000, proposedRent: 1120, marketLow: 1050, marketHigh: 1200,
  comparableCount: 4, evidenceStrength: 'moderate' as const, conditionScenario: 'good' as const };
describe('evidence-based rent justification', () => {
  it('keeps the market range unchanged when property features are selected', () => {
    const result = calculateSection13RentJustification({ ...base,
      selectedFactors: ['recent_refurbishment', 'new_kitchen_or_bathroom', 'parking_or_garage'] });
    expect(result.adjustedMarketHigh).toBe(1200);
    expect(result.justificationAdjustmentPercent).toBe(0);
    expect(result.marketHeadroom).toBe(200);
    expect(result.headroomRemaining).toBe(80);
    expect(result.summary).toContain('do not automatically increase the market range');
  });
  it('does not turn an above-market proposal into a supported proposal by ticking features', () => {
    const result = calculateSection13RentJustification({ ...base, proposedRent: 1400,
      selectedFactors: ['excellent_condition', 'recent_refurbishment', 'new_kitchen_or_bathroom',
        'strong_transport_links', 'desirable_schools_or_amenities', 'parking_or_garage',
        'garden_or_outdoor_space', 'good_furnishing', 'energy_efficiency_improvements', 'bills_included'] });
    expect(result.adjustedMarketHigh).toBe(1200);
    expect(result.unsupportedIncrease).toBe(200);
    expect(result.headroomRemaining).toBe(0);
    expect(result.summary).not.toContain('support the full');
  });
  it('identifies no headroom when the comparable ceiling is below the current rent', () => {
    const result = calculateSection13RentJustification({ ...base, marketLow: 850, marketHigh: 950,
      selectedFactors: ['excellent_condition'] });
    expect(result.evidenceCappedJustifiedIncrease).toBe(0);
    expect(result.unsupportedIncrease).toBe(120);
  });
  it('leaves missing market data unavailable rather than inventing a premium', () => {
    const result = calculateSection13RentJustification({ ...base, marketLow: null, marketHigh: null,
      selectedFactors: ['recent_refurbishment'] });
    expect(result.adjustedMarketHigh).toBeNull();
    expect(result.evidenceCappedJustifiedIncrease).toBeNull();
  });
  it('keeps mutually exclusive condition descriptions consistent', () => {
    const result = calculateSection13RentJustification({ ...base,
      selectedFactors: ['excellent_condition', 'good_condition'] });
    expect(result.selectedFactors).toEqual(['excellent_condition']);
    expect(result.justificationAdjustmentPercent).toBe(0);
  });
});
