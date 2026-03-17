import type { RecurringPayment } from '../services/api/recurringService';

export type RecurringStatusFilter = '' | 'active' | 'paused' | 'cancelled';
export type RecurringFrequencyFilter = '' | 'daily' | 'weekly' | 'biweekly' | 'monthly' | 'quarterly' | 'yearly';
export type RecurringAutoPayFilter = 'all' | 'auto' | 'manual';
export type RecurringDueBucket = 'all' | 'overdue' | 'today' | 'week' | 'later';
export type ResolvedRecurringDueBucket = Exclude<RecurringDueBucket, 'all'>;

export interface RecurringFiltersState {
    search: string;
    status: RecurringStatusFilter;
    frequency: RecurringFrequencyFilter;
    category: string;
    account: string;
    autoPay: RecurringAutoPayFilter;
    dueBucket: RecurringDueBucket;
}

export interface RecurringControlCounts {
    overdue: number;
    today: number;
    week: number;
    later: number;
    autoPay: number;
    manualPay: number;
}

export const createDefaultRecurringFilters = (): RecurringFiltersState => ({
    search: '',
    status: '',
    frequency: '',
    category: '',
    account: '',
    autoPay: 'all',
    dueBucket: 'all',
});

const startOfToday = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return today;
};

const endOfToday = () => {
    const today = startOfToday();
    today.setDate(today.getDate() + 1);
    return today;
};

const endOfWindow = (days: number) => {
    const date = startOfToday();
    date.setDate(date.getDate() + days);
    return date;
};

export const getRecurringDueBucket = (
    payment: Pick<RecurringPayment, 'next_due_date'>,
    now = startOfToday(),
): ResolvedRecurringDueBucket => {
    const dueDate = new Date(payment.next_due_date);
    if (Number.isNaN(dueDate.getTime())) {
        return 'later';
    }

    const todayEnd = endOfToday();
    const weekEnd = endOfWindow(8);

    if (dueDate < now) {
        return 'overdue';
    }
    if (dueDate < todayEnd) {
        return 'today';
    }
    if (dueDate < weekEnd) {
        return 'week';
    }
    return 'later';
};

export const filterRecurringPaymentsByDueBucket = (
    payments: RecurringPayment[],
    dueBucket: RecurringDueBucket,
) => {
    if (dueBucket === 'all') {
        return payments;
    }
    return payments.filter((payment) => getRecurringDueBucket(payment) === dueBucket);
};

export const countRecurringControls = (payments: RecurringPayment[]): RecurringControlCounts => {
    return payments.reduce<RecurringControlCounts>((counts, payment) => {
        const dueBucket = getRecurringDueBucket(payment);
        counts[dueBucket] += 1;
        if (payment.auto_pay) {
            counts.autoPay += 1;
        } else {
            counts.manualPay += 1;
        }
        return counts;
    }, {
        overdue: 0,
        today: 0,
        week: 0,
        later: 0,
        autoPay: 0,
        manualPay: 0,
    });
};

const csvEscape = (value: string | number | boolean | null | undefined) => {
    const normalized = value == null ? '' : String(value);
    const escaped = normalized.replace(/"/g, '""');
    return `"${escaped}"`;
};

export const buildRecurringCsv = (payments: RecurringPayment[]) => {
    const header = [
        'Merchant',
        'Description',
        'Amount',
        'Frequency',
        'Next Due Date',
        'Status',
        'Auto Pay',
        'Account',
        'Category',
    ];

    const rows = payments.map((payment) => ([
        payment.merchant,
        payment.description,
        payment.amount,
        payment.frequency,
        payment.next_due_date,
        payment.status,
        payment.auto_pay ? 'true' : 'false',
        payment.account_name || '',
        payment.category_name || '',
    ]));

    return [header, ...rows]
        .map((columns) => columns.map((column) => csvEscape(column)).join(','))
        .join('\n');
};

export const downloadRecurringCsv = (payments: RecurringPayment[], filename: string) => {
    const csv = buildRecurringCsv(payments);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(objectUrl);
};
