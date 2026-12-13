import { createBrandedToolPdf } from '../documents/branded-tool-pdf';
import { buildRentArrearsLedger, type RentArrearsTotals, type RentScheduleEntry } from './rent-arrears';

export async function createRentArrearsPdf(
  schedule: readonly (RentScheduleEntry & { paymentDate?: string })[],
  rentAmount: number,
  totals: RentArrearsTotals,
  logoBytes?: ArrayBuffer,
) {
  const formatMoney = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' }).format;
  const formatDate = (date?: string) => date
    ? new Date(`${date}T00:00:00`).toLocaleDateString('en-GB')
    : '-';
  const ledgerRows = buildRentArrearsLedger(schedule).map((item) => [
    formatDate(item.dueDate),
    formatDate(item.paymentDate),
    formatMoney(item.due),
    formatMoney(item.paid),
    formatMoney(item.outstanding),
    formatMoney(item.runningBalance),
  ]);
  const summary = [
    `Rent due: ${formatMoney(totals.totalDue)}`,
    `Payments recorded: ${formatMoney(totals.totalPaid)}`,
    `Total arrears: ${formatMoney(totals.totalOutstanding)}`,
  ];
  if (totals.totalInterest > 0) {
    summary.push(
      `Estimated interest at 8% per year: ${formatMoney(totals.totalInterest)}`,
      `Total including estimated interest: ${formatMoney(totals.totalOutstanding + totals.totalInterest)}`,
      'Simple interest is estimated separately for each unpaid period. The court may award a different amount.',
    );
  }
  return createBrandedToolPdf('Rent arrears schedule', [
    { paragraphs: [`Prepared ${new Date().toLocaleDateString('en-GB')}`, `Monthly rent: ${formatMoney(rentAmount)}`] },
    { heading: 'Summary', paragraphs: summary },
    {
      heading: 'Rent ledger',
      table: {
        columns: [
          { label: 'Due date' },
          { label: 'Payment date' },
          { label: 'Rent due', numeric: true },
          { label: 'Rent paid', numeric: true },
          { label: 'Period arrears', numeric: true },
          { label: 'Running arrears', numeric: true },
        ],
        rows: ledgerRows,
      },
    },
  ], logoBytes);
}
