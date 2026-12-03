import { describe, expect, it } from 'vitest';

import { createEmptySection13State } from '@/lib/section13/facts';
import { buildSection13MarketCalculation } from '@/lib/section13';
import type { Section13Comparable, Section13State } from '@/lib/section13/types';

function buildState(): Section13State {
  const state = createEmptySection13State();
  state.tenancy.bedrooms = 3;
  state.tenancy.currentRentAmount = 800;
  state.proposal.proposedRentAmount = 1800;
  state.proposal.proposedStartDate = '2026-08-01';
  state.proposal.serviceDate = '2026-05-01';
  state.tenancy.currentRentFrequency = 'monthly';
  state.adjustments.expectTenantChallenge = false;
  return state;
}

function buildComparable(
  monthlyEquivalent: number,
  overrides: Partial<Section13Comparable> = {}
): Section13Comparable {
  return {
    source: 'scraped',
    sourceDomain: 'example.com',
    sourceUrl: `https://example.com/${monthlyEquivalent}`,
    sourceDateKind: 'published',
    sourceDateValue: '2026-04-20',
    addressSnippet: `Comparable ${monthlyEquivalent}`,
    propertyType: 'House',
    postcodeRaw: 'LS28 0AA',
    postcodeNormalized: 'LS28 0AA',
    distanceMiles: 0.8,
    bedrooms: 3,
    rawRentValue: monthlyEquivalent,
    rawRentFrequency: 'pcm',
    monthlyEquivalent,
    weeklyEquivalent: Number(((monthlyEquivalent * 12) / 52).toFixed(2)),
    adjustedMonthlyEquivalent: monthlyEquivalent,
    isManual: false,
    sortOrder: 0,
    adjustments: [],
    metadata: {
      subjectPropertyType: 'house',
      subjectFurnishedStatus: 'furnished',
      furnishedStatus: 'furnished',
      subjectBillsIncluded: false,
      allInclusive: false,
    },
    ...overrides,
  };
}

describe('buildSection13MarketCalculation', () => {
  it('uses the current weekly proposal rather than a stale saved preview', () => {
    const state = buildState();
    state.tenancy.currentRentFrequency = 'weekly';
    state.tenancy.currentRentAmount = 200;
    state.proposal.proposedRentAmount = 400;
    state.preview = { ...state.preview!, proposedRentMonthly: 900, validationIssues: [] };
    const calculation = buildSection13MarketCalculation(state,
      [1200, 1250, 1300].map(amount => buildComparable(amount)), new Date('2026-05-03T10:00:00Z'));
    expect(calculation.saferRangeGuidance).toBeTruthy();
    expect(calculation.challengeReasonSummary).toContain('above');
  });

  it('excludes future dates, invalid dates and 181-day-old rents even when marked for use', () => {
    const state = buildState();
    const now = new Date('2026-05-03T10:00:00Z');
    const dateAgo = (days: number) => new Date(Date.UTC(2026, 4, 3 - days)).toISOString().slice(0, 10);
    const comparables = [
      buildComparable(1200, { id: 'boundary', sourceDateValue: dateAgo(180) }),
      ...[dateAgo(181), '2026-05-04', '2026-02-31', null].map((date, index) =>
        buildComparable(1250 + index * 10, { id: `invalid-${index}`, sourceDateValue: date,
          metadata: { userUsageOverride: 'used', userUsageReason: 'Landlord requested inclusion' },
        })),
    ];
    const calculation = buildSection13MarketCalculation(state, comparables, now);
    expect(calculation.usedComparables.map(item => item.id)).toEqual(['boundary']);
    expect(calculation.marketMedian).toBe(1200);
    expect(calculation.freshnessWindowUsed).toBe(180);
  });

  it('supports an entirely historical 91–180-day set when no recent listings exist', () => {
    const state = buildState();
    const calculation = buildSection13MarketCalculation(state, [0, 1, 2].map(index =>
      buildComparable(1200 + index * 50, { id: `historical-${index}`, sourceDateValue: '2026-01-20' })
    ), new Date('2026-05-03T10:00:00Z'));
    expect(calculation.usedComparableCount).toBe(3);
    expect(calculation.freshnessWindowUsed).toBe(180);
    expect(calculation.fresh90UsedCount).toBe(0);
    expect(calculation.evidenceStrength).not.toBe('strong');
  });

  it('calculates the median only from comparables marked as used in calculation', () => {
    const state = buildState();
    const comparables = [
      buildComparable(1200, { addressSnippet: 'Used 1', sortOrder: 0 }),
      buildComparable(1250, { addressSnippet: 'Used 2', sortOrder: 1 }),
      buildComparable(1300, { addressSnippet: 'Used 3', sortOrder: 2 }),
      buildComparable(1350, { addressSnippet: 'Used 4', sortOrder: 3 }),
      buildComparable(1400, { addressSnippet: 'Used 5', sortOrder: 4 }),
      buildComparable(1450, { addressSnippet: 'Used 6', sortOrder: 5 }),
      buildComparable(1500, {
        addressSnippet: 'Context older listing',
        sortOrder: 6,
        sourceDateValue: '2026-01-15',
      }),
      buildComparable(2400, {
        addressSnippet: 'Excluded 5 bed outlier',
        sortOrder: 7,
        bedrooms: 5,
        distanceMiles: 6.2,
      }),
    ];

    const calculation = buildSection13MarketCalculation(
      state,
      comparables,
      new Date('2026-05-03T10:00:00.000Z')
    );

    expect(calculation.usedComparableCount).toBe(6);
    expect(calculation.contextComparables).toHaveLength(1);
    expect(calculation.excludedComparables).toHaveLength(1);
    expect(calculation.marketMedian).toBe(1325);
    expect(calculation.usedComparables.every((item) => item.usedInCalculation)).toBe(true);
    expect(calculation.contextComparables.every((item) => !item.usedInCalculation)).toBe(true);
    expect(calculation.medianExplanation).toContain('6 comparable listings used in the market calculation');
  });

  it('extends to the 180-day fallback only when fewer than three strong recent matches exist', () => {
    const state = buildState();
    const comparables = [
      buildComparable(1200, { addressSnippet: 'Fresh 1', sortOrder: 0, sourceDateValue: '2026-04-25' }),
      buildComparable(1250, { addressSnippet: 'Fresh 2', sortOrder: 1, sourceDateValue: '2026-04-18' }),
      buildComparable(1300, { addressSnippet: 'Extended fallback', sortOrder: 2, sourceDateValue: '2026-01-20' }),
      buildComparable(2000, { addressSnippet: 'Excluded mismatch', sortOrder: 3, bedrooms: 5 }),
    ];

    const calculation = buildSection13MarketCalculation(
      state,
      comparables,
      new Date('2026-05-03T10:00:00.000Z')
    );

    expect(calculation.freshnessWindowUsed).toBe(180);
    expect(calculation.usedComparableCount).toBe(3);
    expect(calculation.evidenceStrength).toBe('moderate');
    expect(calculation.usedComparables.some((item) => item.freshnessBand === 'extended_180')).toBe(true);
    expect(
      calculation.explanationText.some((line) => line.includes('extends to 180-day comparables'))
    ).toBe(true);
  });

  it('keeps evidence older than 180 days out of the suggested rent', () => {
    const state = buildState();
    const comparables = [
      buildComparable(1200, { addressSnippet: 'Fresh 1', sortOrder: 0, sourceDateValue: '2026-04-25' }),
      buildComparable(1250, { addressSnippet: 'Fresh 2', sortOrder: 1, sourceDateValue: '2026-04-18' }),
      buildComparable(1300, { addressSnippet: 'Older fallback', sortOrder: 2, sourceDateValue: '2025-01-20' }),
    ];

    const calculation = buildSection13MarketCalculation(
      state,
      comparables,
      new Date('2026-05-03T10:00:00.000Z')
    );

    expect(calculation.freshnessWindowUsed).toBe(90);
    expect(calculation.usedComparableCount).toBe(2);
    expect(calculation.evidenceStrength).toBe('weak');
    expect(calculation.contextComparables.some((item) => item.freshnessBand === 'older_2_year_fallback')).toBe(true);
    expect(
      calculation.explanationText.some((line) => line.includes('up to 2 years'))
    ).toBe(false);
  });

  it('keeps property context from inflating the operative comparable range', () => {
    const state = buildState();
    state.adjustments.justificationFactors = ['excellent_condition', 'recent_refurbishment', 'parking_or_garage'];
    const comparables = [
      buildComparable(1200, { addressSnippet: 'Fresh 1', sortOrder: 0 }),
      buildComparable(1300, { addressSnippet: 'Fresh 2', sortOrder: 1 }),
      buildComparable(1400, { addressSnippet: 'Fresh 3', sortOrder: 2 }),
    ];

    const calculation = buildSection13MarketCalculation(
      state,
      comparables,
      new Date('2026-05-03T10:00:00.000Z')
    );

    expect(calculation.rawMarketMedian).toBe(1300);
    expect(calculation.justificationAdjustmentPercent).toBe(0);
    expect(calculation.marketMedian).toBe(1300);
    expect(calculation.justifiedMarketHigh).toBe(1350);
    expect(calculation.explanationText.some((line) => line.includes('increase the supportable range by'))).toBe(false);
  });

  it('does not show older fallback copy when the used comparables are fresh partial matches', () => {
    const state = buildState();
    state.comparablesMeta.propertySubtype = 'semi_detached';
    const comparables = [
      buildComparable(1100, { addressSnippet: 'Fresh terrace 1', propertyType: 'Terraced House', sortOrder: 0 }),
      buildComparable(1150, { addressSnippet: 'Fresh terrace 2', propertyType: 'Terraced House', sortOrder: 1 }),
      buildComparable(1200, { addressSnippet: 'Fresh terrace 3', propertyType: 'Terraced House', sortOrder: 2 }),
    ];

    const calculation = buildSection13MarketCalculation(
      state,
      comparables,
      new Date('2026-05-03T10:00:00.000Z')
    );

    expect(calculation.freshnessWindowUsed).toBe(90);
    expect(calculation.usedComparables.every((item) => item.freshnessBand === 'fresh_90')).toBe(true);
    expect(calculation.explanationText.some((line) => line.includes('Older fallback comparables'))).toBe(false);
  });

  it('uses a parsed source date for freshness even when the source date kind is unknown', () => {
    const state = buildState();
    const calculation = buildSection13MarketCalculation(
      state,
      [
        buildComparable(1200, {
          sourceDateKind: 'unknown',
          sourceDateValue: '2026-05-05',
        }),
      ],
      new Date('2026-05-21T10:00:00.000Z')
    );

    const comparable = [
      ...calculation.usedComparables,
      ...calculation.contextComparables,
      ...calculation.excludedComparables,
    ][0];

    expect(comparable.listedDateLabel).toBe('2026-05-05');
    expect(comparable.freshnessLabel).toBe('16 days old');
  });

  it('treats scraped zero-mile distances as unknown instead of precise evidence', () => {
    const state = buildState();
    const comparables = [
      buildComparable(1200, { addressSnippet: 'Scraped zero', sortOrder: 0, distanceMiles: 0 }),
      buildComparable(1250, {
        addressSnippet: 'Manual exact',
        sortOrder: 1,
        source: 'manual_linked',
        isManual: true,
        distanceMiles: 0,
      }),
    ];

    const calculation = buildSection13MarketCalculation(
      state,
      comparables,
      new Date('2026-05-03T10:00:00.000Z')
    );

    const allAssessments = [
      ...calculation.usedComparables,
      ...calculation.contextComparables,
      ...calculation.excludedComparables,
    ];

    expect(allAssessments.find((item) => item.addressSnippet === 'Scraped zero')?.distanceMiles).toBeNull();
    expect(allAssessments.find((item) => item.addressSnippet === 'Manual exact')?.distanceMiles).toBe(0);
  });
});
