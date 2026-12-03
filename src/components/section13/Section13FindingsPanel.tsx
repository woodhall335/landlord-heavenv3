import React from 'react';
import type { Section13Findings } from '@/lib/section13/findings';

export function Section13FindingsPanel({ findings, onReview, onUseMedian, marketOnly = false, onRentChange, onCheckListings, checkingListings = false, landlordExplanation = '', onExplanationChange }: {
  findings: Section13Findings;
  onReview: (step: 'proposal' | 'comparables') => void;
  onUseMedian?: () => void;
  marketOnly?: boolean;
  onRentChange?: (value: number | null) => void;
  onCheckListings?: () => void;
  checkingListings?: boolean;
  landlordExplanation?: string;
  onExplanationChange?: (value: string) => void;
}) {
  const money = (value: number) => new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' }).format(value);
  if (marketOnly) {
    const check = findings.rentCheck;
    return <section aria-label="Your rent check" aria-busy={checkingListings} className="rounded-3xl border border-violet-200 bg-white p-5 sm:p-6">
      <p className="text-xs font-semibold uppercase tracking-widest text-violet-700">Your rent check</p>
      <h2 className="mt-2 text-xl font-semibold text-[#291d38]">{check.headline}</h2>
      <p className="mt-2 text-sm leading-6 text-gray-700">{check.explanation}</p>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl bg-violet-50 p-4">
          <h3 className="text-sm font-semibold text-violet-950">Comparable rent guide</h3>
          <p className="mt-2 text-2xl font-semibold text-violet-950">{findings.suggestedRentAmount != null ? money(findings.suggestedRentAmount) : check.hasMarket ? 'No increase suggested' : 'More evidence needed'}</p>
          {findings.suggestedRentAmount != null ? <p className="mt-1 text-sm text-gray-600">{findings.rentFrequencyLabel} - median of the usable listings</p> : null}
          <p className="mt-3 text-xs leading-5 text-gray-600">This guide does not automatically adjust for your property's condition. You can propose a higher amount.</p>
        </div>
        <div className="rounded-2xl border border-violet-100 p-4">
          <label className="block text-sm font-semibold text-violet-950">Your proposed rent ({findings.rentFrequencyLabel})
            <input type="number" min="0" step="0.01" inputMode="decimal" value={check.selectedRentAmount ?? ''}
              onChange={event => onRentChange?.(event.target.value === '' ? null : Number(event.target.value))}
              className="mt-2 w-full min-w-0 rounded-xl border border-violet-200 bg-white px-3 py-3 text-base font-normal focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-200" />
          </label>
          {onUseMedian && findings.suggestedRentAmount != null && check.selectedRentAmount !== findings.suggestedRentAmount ? <button type="button" onClick={onUseMedian}
            className="mt-3 min-h-11 w-full rounded-xl bg-violet-700 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-800">
            Use guide rent: {money(findings.suggestedRentAmount)}
          </button> : null}
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-gray-700">{check.comparableCount} usable listing{check.comparableCount === 1 ? '' : 's'} - {check.evidenceLabel}
          {check.olderCount ? <span className="block mt-1 text-xs text-amber-800">Includes {check.olderCount} listing{check.olderCount === 1 ? '' : 's'} dated 91-180 days ago; check current market conditions.</span> : null}
        </p>
        {onCheckListings ? <button type="button" onClick={onCheckListings} disabled={checkingListings}
          className="min-h-11 rounded-xl border border-violet-200 px-4 py-2 text-sm font-semibold text-violet-800 hover:bg-violet-50 disabled:opacity-50">
          {checkingListings ? 'Checking listings...' : check.hasMarket ? 'Refresh listings' : 'Check local listings'}
        </button> : null}
      </div>
      {onExplanationChange ? <details open={check.aboveRange || undefined} className="mt-4 rounded-xl border border-violet-100 p-4">
        <summary className="cursor-pointer text-sm font-semibold text-violet-950">Explain your proposed rent (optional)</summary>
        <label className="mt-3 block text-sm font-semibold text-violet-950">Why is this rent appropriate for your property?
          <textarea value={landlordExplanation} onChange={event => onExplanationChange(event.target.value)} rows={3}
            placeholder="For example, describe the condition, space or facilities that differ from the listings, and the evidence you have."
            className="mt-2 w-full min-w-0 rounded-xl border border-violet-200 px-3 py-3 text-sm font-normal focus:outline-none focus:ring-2 focus:ring-violet-200" />
        </label>
        <p className="mt-2 text-xs leading-5 text-gray-500">Included in your rent justification report and, with the challenge pack, your argument summary and response template. We preserve your explanation without treating it as independently verified evidence.</p>
      </details> : null}
      <details className="mt-4 border-t border-violet-100 pt-4">
        <summary className="cursor-pointer text-sm font-semibold text-violet-950">View evidence and report wording</summary>
        <p className="mt-3 text-sm leading-6 text-gray-700">{findings.rentJustification}</p>
        <p className="mt-2 text-xs leading-5 text-gray-500">{findings.evidence}</p>
      </details>
    </section>;
  }
  const actions = findings.actions;
  return <section aria-label="Your automatic findings" className="rounded-3xl border border-violet-200 bg-white p-5 sm:p-6">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="text-xs font-semibold uppercase tracking-widest text-violet-700">Your automatic findings</p>
      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${marketOnly ? 'bg-violet-50 text-violet-800' : findings.status === 'ready' ? 'bg-emerald-50 text-emerald-800' : findings.status === 'needs_details' ? 'bg-rose-50 text-rose-800' : 'bg-amber-50 text-amber-900'}`}>
        {marketOnly ? 'Market check' : findings.status === 'ready' ? 'Final checks' : findings.status === 'needs_evidence' ? 'Evidence needed' : 'Action needed'}
      </span>
    </div>
    <h2 className="mt-2 text-xl font-semibold text-[#291d38]">{marketOnly ? 'Choose your rent using local evidence' : findings.headline}</h2>
    <div className={`mt-5 grid gap-4 ${marketOnly ? 'lg:grid-cols-2' : 'lg:grid-cols-3'}`}>
      {([['Notice timing', findings.timing], ['Proposed rent', findings.market], ['Evidence', findings.evidence]] as const).filter(([title]) => !marketOnly || title !== 'Notice timing').map(([title, text]) =>
        <div key={title} className="rounded-2xl bg-violet-50/60 p-4">
          <h3 className="text-sm font-semibold text-violet-950">{title}</h3>
          <p className="mt-2 text-sm leading-6 text-gray-700">{text}</p>
        </div>)}
    </div>
    {actions.length ? <div className="mt-4 flex flex-wrap gap-3">
      {actions.map(action => <button type="button" key={action.label} onClick={() => onReview(action.step)}
        className="min-h-11 rounded-xl border border-violet-200 px-4 py-2 text-left text-sm font-semibold text-violet-800 hover:bg-violet-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet-500">{action.label}</button>)}
    </div> : null}
    {onUseMedian && findings.suggestedRentAmount != null ? <button type="button" onClick={onUseMedian}
      className="mt-4 min-h-11 rounded-xl bg-violet-700 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-800">
      Use median: {new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' }).format(findings.suggestedRentAmount)} {findings.rentFrequencyLabel}
    </button> : null}
    <details className="mt-4 rounded-xl border border-violet-100 p-4">
      <summary className="cursor-pointer text-sm font-semibold text-violet-950">Read your automatic rent explanation</summary>
      <p className="mt-3 text-sm leading-6 text-gray-700">{findings.rentJustification}</p>
      <p className="mt-2 text-xs text-gray-500">We include this analysis in your supporting report. Review the source listings and add optional notes only where a difference needs explaining.</p>
    </details>
    <p className="mt-4 text-xs leading-5 text-gray-500">These findings update as you edit. We carry the recorded analysis into your supporting documents. Check the evidence and any tribunal directions before using them.</p>
  </section>;
}
