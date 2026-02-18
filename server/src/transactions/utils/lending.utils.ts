import { LENDING_POLICY } from 'src/common/constants';

export function calculateDueDate(issuedAt: Date, renewCount: number): Date {
  const baseDays = LENDING_POLICY.BASE_BORROWING_DAYS;
  const renewalDays = LENDING_POLICY.RENEWAL_DAYS * renewCount;
  const totalDays = baseDays + renewalDays;

  const dueDate = new Date(issuedAt);
  dueDate.setDate(dueDate.getDate() + totalDays);

  return dueDate;
}

export function isTxnOverdue(issuedAt: Date, renewCount: number): boolean {
  const dueDate = calculateDueDate(issuedAt, renewCount);
  return new Date() > dueDate;
}

export function calculateFine(
  issuedAt: Date,
  renewCount: number,
  returnedAt: Date = new Date(),
): number {
  const dueDate = calculateDueDate(issuedAt, renewCount);

  if (returnedAt <= dueDate) {
    return 0;
  }

  const msPerDay = 24 * 60 * 60 * 1000;
  const daysLate = Math.ceil(
    returnedAt.getTime() - dueDate.getTime() / msPerDay,
  );

  return daysLate * LENDING_POLICY.FINE_PER_DAY;
}

export function canRenew(renewCount: number, issuedAt: Date): boolean {
  if (renewCount >= LENDING_POLICY.MAX_RENEWALS) {
    return false;
  }

  if (isTxnOverdue(issuedAt, renewCount)) {
    return false;
  }

  return true;
}
