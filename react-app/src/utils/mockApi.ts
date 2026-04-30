import MockAdapter from 'axios-mock-adapter';
import type { AxiosInstance } from 'axios';
import {
    activeSubscriptionsData,
    accountsListData,
    budgetRowsData,
    exportHistoryData,
    fullTransactionsData,
    kpiData,
    notificationsData,
    savingsGoalsData,
    userData,
} from '../data/mockData';

type Dict = Record<string, unknown>;
type SeedAccount = (typeof accountsListData)[number];
type SeedGoal = (typeof savingsGoalsData)[number];
type SeedTransaction = (typeof fullTransactionsData)[number];
type MockCategory = {
    id: string;
    name: string;
    icon: string;
    color: string;
    type: 'EXPENSE' | 'INCOME' | 'TRANSFER';
};
type MockTransaction = {
    id: string;
    date: string;
    merchant: string;
    description: string;
    amount: number;
    type: string;
    entry_kind?: string;
    status: string;
    category: MockCategory | null;
    category_name: string | null;
    category_color: string | null;
    account: string | null;
    created_by_name?: string | null;
    created_by_email?: string | null;
};
type MockExport = {
    id: string;
    format: string;
    status: string;
    date_from: string | null;
    date_to: string | null;
    filters: Dict;
    file_url: string;
    file_size: number | null;
    error_msg: string;
    requested_at: string;
    completed_at: string | null;
};
type MockPaymentMethod = {
    id: string;
    account: string | null;
    type: string;
    display_name: string;
    last4: string;
    brand: string;
    is_default: boolean;
    created_at: string;
};
type MockUser = {
    id: string;
    email: string;
    full_name: string;
    phone_number: string;
    bio: string;
    avatar: string | null;
    plan: 'free' | 'premium';
    billing_cycle: 'monthly' | 'annual' | null;
    plan_expires_at: string | null;
    currency: string;
    language: string;
    timezone: string;
    two_factor_enabled: boolean;
    is_premium: boolean;
    created_at: string;
    updated_at: string;
};
type MockSubscriptionHistoryEvent = {
    id: string;
    event: 'upgraded' | 'downgraded' | 'renewed' | 'cancelled' | 'trial_started';
    from_plan: 'free' | 'premium' | null;
    to_plan: 'free' | 'premium';
    billing_cycle: 'monthly' | 'annual' | null;
    amount_paid: string | null;
    currency: string;
    payment_ref: string;
    created_at: string;
};
type MockFamilyEventStatus = 'planning' | 'booking' | 'ready' | 'completed';
type MockFamilyEventType = 'birthday' | 'anniversary' | 'trip' | 'gathering' | 'school' | 'other';
type MockFamilyEventChecklistKey = 'guest_list' | 'budget' | 'venue' | 'food' | 'reminders';
type MockFamilyEventChecklistItem = {
    id: string;
    key: MockFamilyEventChecklistKey;
    done: boolean;
};
type MockFamilyEvent = {
    id: string;
    title: string;
    event_type: MockFamilyEventType;
    status: MockFamilyEventStatus;
    date: string;
    location: string;
    budget: number;
    host_name: string;
    attendee_names: string[];
    notes: string;
    checklist: MockFamilyEventChecklistItem[];
    created_at: string;
    updated_at: string;
};

const parseMoney = (value: string) => {
    const normalized = value.replace(/[^0-9.-]+/g, '');
    const parsed = Number.parseFloat(normalized);
    return Number.isFinite(parsed) ? parsed : 0;
};

const toIsoDate = (value: string) => {
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) return new Date().toISOString().slice(0, 10);
    return parsed.toISOString().slice(0, 10);
};

const categoryColors = ['#2563eb', '#10b981', '#f59e0b', '#a855f7', '#14b8a6', '#ef4444'];

const inferAccountType = (rawType: string) => {
    const normalized = rawType.toLowerCase();
    if (normalized.includes('checking')) return 'checking';
    if (normalized.includes('savings')) return 'savings';
    if (normalized.includes('loan') || normalized.includes('finance')) return 'loan';
    if (normalized.includes('credit')) return 'credit';
    if (normalized.includes('brokerage') || normalized.includes('investment')) return 'investment';
    return 'cash';
};

const isDebtAccountType = (value?: string | null) => value === 'credit' || value === 'loan';

const normalizeDebtLabel = (value?: string | null) => {
    return (value || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim();
};

const isPrincipalRepaymentLabel = (value?: string | null) => {
    const normalized = normalizeDebtLabel(value);
    return normalized.includes('tra no')
        || normalized.includes('tra gop')
        || normalized.includes('debt repayment')
        || normalized.includes('loan repayment');
};

const extractLast4 = (raw: string) => {
    const match = raw.match(/(\d{4})/);
    return match ? match[1] : '';
};

const resolveConfigParams = (config: { params?: Dict }) => {
    return (config.params ?? {}) as Record<string, string | number | boolean | undefined>;
};

const extractResourceId = (url?: string, trailingAction?: string) => {
    if (!url) return '';

    const segments = url
        .split('?')[0]
        .split('/')
        .filter(Boolean);

    if (segments.length === 0) return '';

    if (trailingAction) {
        const actionIndex = segments.lastIndexOf(trailingAction);
        if (actionIndex > 0) {
            return segments[actionIndex - 1];
        }
    }

    return segments[segments.length - 1];
};

const toNumber = (value: string | number | boolean | undefined, fallback = 0) => {
    if (typeof value === 'number') return value;
    if (typeof value === 'string') {
        const parsed = Number.parseFloat(value);
        return Number.isFinite(parsed) ? parsed : fallback;
    }
    return fallback;
};

const resolveSeedTransactionType = (row: Pick<SeedTransaction, 'amount' | 'type'>) => {
    const explicitType = (row.type || '').toLowerCase();
    if (explicitType === 'credit' || explicitType === 'income') return 'credit';
    if (explicitType === 'debit' || explicitType === 'expense') return 'debit';
    return parseMoney(String(row.amount || 0)) >= 0 ? 'credit' : 'debit';
};

const normalizeCategoryType = (value?: string | null): MockCategory['type'] => {
    const normalized = (value || '').toUpperCase();
    if (normalized === 'INCOME') return 'INCOME';
    if (normalized === 'TRANSFER') return 'TRANSFER';
    return 'EXPENSE';
};

const resolveSeedCategoryType = (row: SeedTransaction): MockCategory['type'] => {
    if (typeof row.categoryType === 'string' && row.categoryType.trim()) {
        return normalizeCategoryType(row.categoryType);
    }
    return resolveSeedTransactionType(row) === 'credit' ? 'INCOME' : 'EXPENSE';
};

const txCategories: MockCategory[] = Array.from(
    new Set(fullTransactionsData.map((row) => row.category))
).map((name, index) => ({
    id: `cat-${index + 1}`,
    name,
    icon: fullTransactionsData.find((row) => row.category === name)?.icon || 'category',
    color: categoryColors[index % categoryColors.length],
    type: resolveSeedCategoryType(fullTransactionsData.find((row) => row.category === name) || fullTransactionsData[0]),
}));

const resolveCategory = (name: string) => {
    return txCategories.find((category) => category.name === name) || txCategories[0];
};

const ensureCategory = (name: string, defaults?: Partial<MockCategory>) => {
    const existing = txCategories.find((row) => row.name === name);
    if (existing) return existing;
    const created: MockCategory = {
        id: `cat-${txCategories.length + 1}`,
        name,
        icon: defaults?.icon || 'category',
        color: defaults?.color || '#64748B',
        type: defaults?.type || 'EXPENSE',
    };
    txCategories.push(created);
    return created;
};

const repaymentCategory = ensureCategory('Trả nợ', { icon: 'payments', color: '#64748B' });
const loanInterestCategory = ensureCategory('Lãi vay', { icon: 'percent', color: '#F59E0B' });
const loanFeeCategory = ensureCategory('Phí khoản vay', { icon: 'receipt_long', color: '#EF4444' });

const mockAccounts = accountsListData.map((row: SeedAccount) => {
    const accountType = inferAccountType(row.type);
    const balance = parseMoney(row.balance);
    const normalizedStatus = (row.status || '').toLowerCase();
    const status = normalizedStatus === 'connected'
        ? 'connected'
        : normalizedStatus === 'pending'
            ? 'pending'
            : 'error';

    return {
        id: row.id,
        institution_name: row.name.split(' ')[0] || row.name,
        account_name: row.name,
        account_type: accountType,
        last4: extractLast4(row.type),
        mask: extractLast4(row.type),
        balance,
        available_balance: balance,
        interest_rate: typeof row.interestRate === 'number'
            ? row.interestRate
            : isDebtAccountType(accountType)
                ? 13
                : 0,
        original_balance: row.originalBalance
            ? parseMoney(row.originalBalance)
            : accountType === 'loan'
                ? Number((balance * 1.2).toFixed(2))
                : null,
        minimum_payment: row.minimumPayment
            ? parseMoney(row.minimumPayment)
            : accountType === 'loan'
                ? Number((balance * 0.0275).toFixed(2))
                : 0,
        next_due_date: row.nextDueDate
            ? toIsoDate(row.nextDueDate)
            : accountType === 'loan'
                ? new Date().toISOString().slice(0, 10)
                : null,
        term_months: typeof row.termMonths === 'number'
            ? row.termMonths
            : accountType === 'loan'
                ? 48
                : null,
        remaining_term_months: typeof row.remainingTermMonths === 'number'
            ? row.remainingTermMonths
            : accountType === 'loan'
                ? 36
                : null,
        currency: 'USD',
        status,
        is_active: status === 'connected',
        is_primary: row.id === '1',
        color: '',
    };
});

const recurringDefaultCategory = resolveCategory('Subscriptions');
const recurringDefaultAccount = mockAccounts.find((account) => account.account_type === 'credit') || mockAccounts[0] || null;

const recurringDueOffsets = [-2, 0, 3, 6];

const resolveRecurringDueDate = (index: number) => {
    const dueDate = new Date();
    dueDate.setHours(0, 0, 0, 0);
    dueDate.setDate(dueDate.getDate() + (recurringDueOffsets[index] ?? index + 8));
    return dueDate.toISOString().slice(0, 10);
};

const familyEventChecklistKeys: MockFamilyEventChecklistKey[] = [
    'guest_list',
    'budget',
    'venue',
    'food',
    'reminders',
];

const normalizeFamilyEventStatus = (status?: string): MockFamilyEventStatus => {
    if (status === 'booking' || status === 'ready' || status === 'completed') return status;
    return 'planning';
};

const normalizeFamilyEventType = (eventType?: string): MockFamilyEventType => {
    if (
        eventType === 'birthday'
        || eventType === 'anniversary'
        || eventType === 'trip'
        || eventType === 'gathering'
        || eventType === 'school'
        || eventType === 'other'
    ) {
        return eventType;
    }
    return 'birthday';
};

const normalizeFamilyEventAttendees = (value?: unknown) => {
    if (!Array.isArray(value)) return [];

    return Array.from(
        new Set(
            value
                .filter((item): item is string => typeof item === 'string')
                .map((item) => item.trim())
                .filter(Boolean),
        ),
    );
};

const buildFamilyEventChecklist = (eventId: string): MockFamilyEventChecklistItem[] =>
    familyEventChecklistKeys.map((key, index) => ({
        id: `${eventId}-check-${index + 1}`,
        key,
        done: false,
    }));

const getRecurringMonthlyMultiplier = (frequency?: string) => {
    switch (frequency) {
        case 'daily':
            return 30;
        case 'weekly':
            return 4.33;
        case 'biweekly':
            return 2.17;
        case 'quarterly':
            return 0.33;
        case 'yearly':
            return 0.083;
        default:
            return 1;
    }
};

let mockTransactions: MockTransaction[] = fullTransactionsData
    .map((row: SeedTransaction, index) => {
        const repaymentLike = row.entryKind === 'debt_principal'
            || isPrincipalRepaymentLabel(row.category)
            || isPrincipalRepaymentLabel(row.merchant);
        const debtInterest = row.entryKind === 'debt_interest';
        const debtFee = row.entryKind === 'debt_fee';
        const category = repaymentLike
            ? repaymentCategory
            : debtInterest
                ? loanInterestCategory
                : debtFee
                    ? loanFeeCategory
                    : resolveCategory(row.category);
        const resolvedType = resolveSeedTransactionType(row);
        const linkedAccount = mockAccounts.find((account) => account.id === row.accountId)
            || (resolvedType === 'credit'
                ? mockAccounts.find((account) => account.account_type === 'checking')
                : mockAccounts[0])
            || null;

        return {
            id: row.id || `tx-${index + 1}`,
            date: toIsoDate(row.date),
            merchant: row.merchant,
            description: row.description || row.merchant,
            amount: parseMoney(String(row.amount)),
            type: resolvedType,
            entry_kind: row.entryKind || (repaymentLike ? 'debt_principal' : 'standard'),
            status: (row.status || 'completed').toLowerCase(),
            category,
            category_name: category.name,
            category_color: category.color,
            account: linkedAccount?.id || null,
            created_by_name: row.createdByName || null,
            created_by_email: row.createdByEmail || null,
        };
    })
    .sort((left, right) => right.date.localeCompare(left.date));

let mockNotifications = notificationsData.map((row, index) => {
    const typeMap: Record<string, 'ALERT' | 'UPDATE' | 'REMINDER' | 'SUCCESS'> = {
        transaction: 'UPDATE',
        alert: 'ALERT',
        security: 'ALERT',
        insight: 'REMINDER',
        tip: 'REMINDER',
        system: 'SUCCESS',
    };

    return {
        id: row.id || `notif-${index + 1}`,
        type: typeMap[row.type] || 'UPDATE',
        title: row.title,
        message: row.message,
        action_url: null,
        is_read: index > 1,
        created_at: new Date(Date.now() - index * 60 * 60 * 1000).toISOString(),
    };
});

let mockUserSettings: Dict = {
    notif_budget_alerts: true,
    notif_unusual_spending: true,
    notif_bill_reminders: true,
    notif_goal_milestones: true,
    notif_weekly_summary: false,
    notif_email: true,
    notif_push: true,
    theme: 'light',
    date_format: 'MMM DD, YYYY',
    number_format: '1,234.56',
};

let mockSessions = [
    {
        id: 'session-1',
        device_name: 'Chrome on macOS',
        ip_address: '127.0.0.1',
        last_active: new Date().toISOString(),
        created_at: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
        expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        is_active: true,
    },
    {
        id: 'session-2',
        device_name: 'Safari on iPhone',
        ip_address: '10.0.0.2',
        last_active: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
        created_at: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
        expires_at: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
        is_active: true,
    },
];

let mockCurrentUser: MockUser = {
    id: 'mock-u1',
    email: 'test@example.com',
    full_name: userData.name,
    phone_number: '+1 (555) 010-2468',
    bio: 'Personal finance enthusiast using FinPremium.',
    avatar: null,
    plan: 'premium',
    billing_cycle: 'monthly',
    plan_expires_at: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
    currency: 'USD',
    language: 'en',
    timezone: 'America/New_York',
    two_factor_enabled: false,
    is_premium: true,
    created_at: new Date(Date.now() - 120 * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date().toISOString(),
};

let mockSubscriptionHistory: MockSubscriptionHistoryEvent[] = [
    {
        id: 'sub-evt-1',
        event: 'upgraded',
        from_plan: 'free',
        to_plan: 'premium',
        billing_cycle: 'monthly',
        amount_paid: '9.99',
        currency: 'USD',
        payment_ref: 'mock_payment_001',
        created_at: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    },
];

let mockBillingCycle: 'monthly' | 'annual' | null = 'monthly';

let mockOnboardingProgress = {
    current_step: 2,
    completed_at: null as string | null,
    skipped: false,
    metadata: {},
    updated_at: new Date().toISOString(),
    is_complete: false,
};

let mockPaymentMethods: MockPaymentMethod[] = [
    {
        id: 'pm-1',
        account: null,
        type: 'credit_card',
        display_name: 'Visa ***4242',
        last4: '4242',
        brand: 'Visa',
        is_default: true,
        created_at: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString(),
    },
];

const mockBudgets = budgetRowsData.map((row, index) => {
    const linkedCategory = txCategories.find((category) => category.name === row.name) || txCategories[index % txCategories.length] || null;
    return {
    id: `budget-${index + 1}`,
    name: row.name,
    amount: parseMoney(row.total),
    period: 'monthly',
    start_date: '2026-03-01',
    end_date: '2026-03-31',
    status: row.fill > 90 ? 'at_risk' : 'on_track',
    category: linkedCategory?.id || null,
    category_name: row.name,
    spent: parseMoney(row.spent),
    progress_percent: row.fill,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    };
});

type MockGoal = {
    id: string;
    name: string;
    description: string;
    target_amount: number;
    current_amount: number;
    deadline: string | null;
    status: string;
    icon: string;
    color: string;
    savings_account: string | null;
    savings_account_name: string | null;
    progress_percent: number;
    created_at: string;
    updated_at: string;
};

const fallbackSavingsAccount = mockAccounts.find((row) => row.account_type === 'savings') || mockAccounts[0] || null;

const mockGoals: MockGoal[] = savingsGoalsData.map((row: SeedGoal, index) => {
    const linkedSavingsAccount = mockAccounts.find((account) => account.id === row.savingsAccountId)
        || fallbackSavingsAccount
        || null;
    const normalizedStatus = (row.status || '').toLowerCase();

    return {
        id: `goal-${index + 1}`,
        name: row.name,
        description: row.description || '',
        target_amount: parseMoney(row.target),
        current_amount: parseMoney(row.saved),
        deadline: row.deadline ? toIsoDate(row.deadline) : null,
        status: normalizedStatus.includes('completed') || row.fill >= 100
            ? 'completed'
            : normalizedStatus.includes('behind')
                ? 'at_risk'
                : 'in_progress',
        icon: row.icon || 'savings',
        color: row.color || '#2563eb',
        savings_account: linkedSavingsAccount?.id || null,
        savings_account_name: linkedSavingsAccount?.account_name || null,
        progress_percent: row.fill,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
    };
});

let mockInsights = [
    {
        id: 'insight-1',
        type: 'saving_opportunity',
        title: 'Cut duplicate subscriptions',
        body: 'You can save about $25/month by cancelling overlapping streaming plans.',
        cta_label: 'Review subscriptions',
        cta_url: '/recurring',
        is_dismissed: false,
        score: 0.82,
        generated_at: new Date().toISOString(),
        expires_at: null,
    },
];

type MockRecurring = {
    id: string;
    merchant: string;
    description: string;
    amount: string;
    frequency: string;
    next_due_date: string;
    last_charged_at: string | null;
    status: string;
    auto_pay: boolean;
    account: string | null;
    account_name?: string | null;
    category: string | null;
    category_name?: string | null;
    category_color?: string | null;
    created_at: string;
    updated_at: string;
};

let mockRecurring: MockRecurring[] = activeSubscriptionsData.map((row, index) => ({
    id: row.id || `rec-${index + 1}`,
    merchant: row.name,
    description: `${row.name} subscription`,
    amount: String(parseMoney(row.amount)),
    frequency: 'monthly',
    next_due_date: resolveRecurringDueDate(index),
    last_charged_at: null,
    status: 'active',
    auto_pay: index % 2 === 0,
    account: recurringDefaultAccount?.id || null,
    account_name: recurringDefaultAccount?.account_name || null,
    category: recurringDefaultCategory?.id || null,
    category_name: recurringDefaultCategory?.name || null,
    category_color: recurringDefaultCategory?.color || null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
}));

let mockFamilyEvents: MockFamilyEvent[] = [];

let mockExports: MockExport[] = exportHistoryData.map((row, index) => ({
    id: row.id || `export-${index + 1}`,
    format: row.format.toLowerCase() === 'excel' ? 'xlsx' : row.format.toLowerCase(),
    status: row.status === 'Ready' ? 'completed' : row.status.toLowerCase(),
    date_from: null,
    date_to: null,
    filters: {},
    file_url: row.status === 'Ready' ? `https://example.com/mock/${row.id}.csv` : '',
    file_size: row.size === '--' ? null : parseMoney(row.size.replace('MB', '000000').replace('KB', '000')),
    error_msg: '',
    requested_at: new Date(Date.now() - index * 3600000).toISOString(),
    completed_at: row.status === 'Ready' ? new Date(Date.now() - index * 1800000).toISOString() : null,
}));

const buildRecurringSummary = () => {
    const activeRows = mockRecurring.filter((item) => item.status === 'active');
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const weekEnd = new Date(start);
    weekEnd.setDate(weekEnd.getDate() + 7);
    const total = activeRows.reduce(
        (sum, item) => sum + (Number.parseFloat(item.amount) * getRecurringMonthlyMultiplier(item.frequency)),
        0,
    );
    return {
        total_monthly: Number(total.toFixed(2)),
        active_count: activeRows.length,
        due_this_week: activeRows.filter((item) => {
            const due = new Date(item.next_due_date);
            return due >= start && due <= weekEnd;
        }).length,
    };
};

const buildSubscriptionOverview = () => {
    const isPremium = mockCurrentUser.plan === 'premium';
    const billingCycle = isPremium ? mockBillingCycle : null;
    const subtotal = isPremium ? (billingCycle === 'annual' ? 99.99 : 9.99) : 0;
    const tax = Number((subtotal * 0.08).toFixed(2));
    const total = Number((subtotal + tax).toFixed(2));
    const defaultPaymentMethod = mockPaymentMethods.find((row) => row.is_default) || mockPaymentMethods[0] || null;
    const renewsOn = isPremium ? new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString() : null;

    return {
        current_plan: mockCurrentUser.plan,
        plan_label: isPremium ? 'FinPremium Premium' : 'FinPremium Free',
        billing_cycle: billingCycle,
        renews_on: renewsOn,
        billing_email: mockCurrentUser.email,
        autopay_enabled: isPremium && Boolean(defaultPaymentMethod),
        default_payment_method: defaultPaymentMethod,
        upcoming_invoice: {
            subtotal: subtotal.toFixed(2),
            tax: tax.toFixed(2),
            total: total.toFixed(2),
            currency: 'USD',
            due_date: renewsOn,
        },
    };
};

export const initMockApi = (axiosInstance: AxiosInstance) => {
    const mock = new MockAdapter(axiosInstance, { delayResponse: 300 });

    console.log('[Mock API] Enabled for apiClient.');

    mock.onPost('/auth/login/').reply(200, {
        access: 'mock-access-token',
        refresh: 'mock-refresh-token',
        user: mockCurrentUser,
    });

    mock.onPost('/auth/register/').reply(() => {
        mockCurrentUser = {
            id: 'mock-u1',
            email: 'new@example.com',
            full_name: 'New User',
            phone_number: '',
            bio: '',
            avatar: null,
            plan: 'free',
            billing_cycle: null,
            plan_expires_at: null,
            currency: 'USD',
            language: 'en',
            timezone: 'America/New_York',
            two_factor_enabled: false,
            is_premium: false,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
        };
        mockBillingCycle = null;
        mockPaymentMethods = [];
        mockSubscriptionHistory = [];
        mockFamilyEvents = [];
        mockOnboardingProgress = {
            current_step: 1,
            completed_at: null,
            skipped: false,
            metadata: {},
            updated_at: new Date().toISOString(),
            is_complete: false,
        };

        return [201, {
        access: 'mock-access-token',
        refresh: 'mock-refresh-token',
        user: mockCurrentUser,
    }];
    });

    mock.onPost('/auth/logout/').reply(204);
    mock.onPost('/auth/change-password/').reply(200, { detail: 'Password updated.' });

    mock.onGet('/users/me/').reply(() => [200, mockCurrentUser]);
    mock.onPatch('/users/me/').reply((config) => {
        const payload = JSON.parse(config.data || '{}') as Dict;
        mockCurrentUser = {
            ...mockCurrentUser,
            ...payload,
            updated_at: new Date().toISOString(),
        };
        return [200, mockCurrentUser];
    });

    mock.onGet('/users/me/settings/').reply(() => [200, mockUserSettings]);
    mock.onPatch('/users/me/settings/').reply((config) => {
        const payload = JSON.parse(config.data || '{}') as Dict;
        mockUserSettings = { ...mockUserSettings, ...payload };
        return [200, mockUserSettings];
    });

    mock.onGet('/users/me/sessions/').reply(200, {
        count: mockSessions.length,
        next: null,
        previous: null,
        results: mockSessions,
    });
    mock.onDelete(/\/users\/me\/sessions\/[^/]+\/$/).reply((config) => {
        const sessionId = config.url?.split('/').filter(Boolean).pop() || '';
        mockSessions = mockSessions.filter((session) => session.id !== sessionId);
        return [204];
    });

    mock.onGet('/users/me/subscription/history/').reply(200, {
        count: mockSubscriptionHistory.length,
        next: null,
        previous: null,
        results: mockSubscriptionHistory,
    });
    mock.onGet('/users/me/subscription/overview/').reply(() => [200, buildSubscriptionOverview()]);
    mock.onPost('/users/me/subscription/upgrade/').reply((config) => {
        const payload = JSON.parse(config.data || '{}') as {
            plan?: 'free' | 'premium';
            billing_cycle?: 'monthly' | 'annual';
            payment_ref?: string;
        };

        const nextPlan = payload.plan || 'free';
        const oldPlan = mockCurrentUser.plan;
        let event: 'upgraded' | 'downgraded' | 'renewed' = 'renewed';
        if (oldPlan === 'free' && nextPlan === 'premium') event = 'upgraded';
        if (oldPlan === 'premium' && nextPlan === 'free') event = 'downgraded';

        mockBillingCycle = nextPlan === 'premium' ? (payload.billing_cycle || 'monthly') : null;
        mockCurrentUser = {
            ...mockCurrentUser,
            plan: nextPlan,
            billing_cycle: mockBillingCycle,
            plan_expires_at: nextPlan === 'premium'
                ? new Date(Date.now() + (mockBillingCycle === 'annual' ? 365 : 30) * 24 * 60 * 60 * 1000).toISOString()
                : null,
            is_premium: nextPlan === 'premium',
            updated_at: new Date().toISOString(),
        };

        mockSubscriptionHistory = [
            {
                id: `sub-evt-${mockSubscriptionHistory.length + 1}`,
                event,
                from_plan: oldPlan,
                to_plan: nextPlan,
                billing_cycle: mockBillingCycle,
                amount_paid: nextPlan === 'premium' ? (mockBillingCycle === 'annual' ? '99.99' : '9.99') : '0.00',
                currency: 'USD',
                payment_ref: payload.payment_ref || `mock_payment_${Date.now()}`,
                created_at: new Date().toISOString(),
            },
            ...mockSubscriptionHistory,
        ];

        return [200, mockCurrentUser];
    });

    mock.onGet('/users/me/onboarding/').reply(() => [200, mockOnboardingProgress]);
    mock.onPatch('/users/me/onboarding/').reply((config) => {
        const payload = JSON.parse(config.data || '{}') as Dict;
        const nextStepRaw = payload.current_step;
        const skippedRaw = payload.skipped;
        const nextStep = typeof nextStepRaw === 'number' ? nextStepRaw : mockOnboardingProgress.current_step;
        const skipped = typeof skippedRaw === 'boolean' ? skippedRaw : mockOnboardingProgress.skipped;
        const completed = skipped || nextStep >= 4;

        mockOnboardingProgress = {
            ...mockOnboardingProgress,
            ...payload,
            current_step: nextStep,
            skipped,
            is_complete: completed,
            completed_at: completed ? new Date().toISOString() : null,
            updated_at: new Date().toISOString(),
        };
        return [200, mockOnboardingProgress];
    });

    mock.onGet('/accounts/').reply(200, {
        count: mockAccounts.length,
        next: null,
        previous: null,
        results: mockAccounts,
    });
    mock.onGet('/accounts/payment-methods/').reply(() => [200, mockPaymentMethods]);
    mock.onPost('/accounts/payment-methods/').reply((config) => {
        const payload = JSON.parse(config.data || '{}') as {
            account?: string | null;
            type?: string;
            display_name?: string;
            last4?: string;
            brand?: string;
            is_default?: boolean;
        };

        const created = {
            id: `pm-${mockPaymentMethods.length + 1}`,
            account: payload.account || null,
            type: payload.type || 'credit_card',
            display_name: payload.display_name || 'Payment Method',
            last4: payload.last4 || '',
            brand: payload.brand || '',
            is_default: Boolean(payload.is_default) || mockPaymentMethods.length === 0,
            created_at: new Date().toISOString(),
        };

        mockPaymentMethods = mockPaymentMethods.map((row) => ({
            ...row,
            is_default: created.is_default ? false : row.is_default,
        }));
        mockPaymentMethods = [created, ...mockPaymentMethods];

        return [201, created];
    });
    mock.onPost('/accounts/').reply((config) => {
        const payload = JSON.parse(config.data || '{}') as {
            institution_name?: string;
            account_name?: string;
            account_type?: string;
            last4?: string;
        };
        const created = {
            id: `acc-${mockAccounts.length + 1}`,
            institution_name: payload.institution_name || 'New Bank',
            account_name: payload.account_name || 'New Account',
            account_type: payload.account_type || 'checking',
            last4: payload.last4 || '0000',
            mask: payload.last4 || '0000',
            balance: 0,
            available_balance: 0,
            interest_rate: isDebtAccountType(payload.account_type) ? 13 : 0,
            original_balance: payload.account_type === 'loan' ? 0 : null,
            minimum_payment: payload.account_type === 'loan' ? 0 : 0,
            next_due_date: payload.account_type === 'loan' ? new Date().toISOString().slice(0, 10) : null,
            term_months: payload.account_type === 'loan' ? 48 : null,
            remaining_term_months: payload.account_type === 'loan' ? 48 : null,
            currency: 'USD',
            status: 'connected',
            is_active: true,
            is_primary: false,
            color: '',
        };
        mockAccounts.push(created);
        return [201, created];
    });
    mock.onPatch(/\/accounts\/[^/]+\/$/).reply((config) => {
        const accountId = config.url?.split('/').filter(Boolean).pop() || '';
        const payload = JSON.parse(config.data || '{}') as {
            institution_name?: string;
            account_name?: string;
            account_type?: string;
            balance?: number;
            interest_rate?: number;
            original_balance?: number;
            minimum_payment?: number;
            next_due_date?: string | null;
            term_months?: number | null;
            remaining_term_months?: number | null;
            color?: string;
            is_primary?: boolean;
        };

        if (payload.is_primary) {
            for (let i = 0; i < mockAccounts.length; i += 1) {
                mockAccounts[i] = { ...mockAccounts[i], is_primary: false };
            }
        }

        const index = mockAccounts.findIndex((row) => row.id === accountId);
        if (index === -1) {
            return [404, { detail: 'Account not found.' }];
        }

        const updated = {
            ...mockAccounts[index],
            ...payload,
        };
        mockAccounts[index] = updated;
        return [200, updated];
    });

    mock.onPost('/accounts/repayments/').reply((config) => {
        const payload = JSON.parse(config.data || '{}') as {
            source_account_id?: string;
            debt_account_id?: string;
            amount?: number;
            principal_amount?: number;
            interest_amount?: number;
            fee_amount?: number;
            date?: string;
            note?: string;
        };

        const source = mockAccounts.find((row) => row.id === payload.source_account_id) || null;
        const debt = mockAccounts.find((row) => row.id === payload.debt_account_id) || null;
        const principalAmount = Number(payload.principal_amount ?? payload.amount ?? 0);
        const interestAmount = Number(payload.interest_amount ?? 0);
        const feeAmount = Number(payload.fee_amount ?? 0);
        const totalAmount = Number((principalAmount + interestAmount + feeAmount).toFixed(2));

        if (!source || !debt) {
            return [400, { detail: 'Invalid account.' }];
        }
        if (source.id === debt.id) {
            return [400, { detail: 'Source and debt account must be different.' }];
        }
        if (!isDebtAccountType(debt.account_type) || isDebtAccountType(source.account_type)) {
            return [400, { detail: 'Invalid account types.' }];
        }
        if (
            !Number.isFinite(principalAmount)
            || !Number.isFinite(interestAmount)
            || !Number.isFinite(feeAmount)
            || principalAmount < 0
            || interestAmount < 0
            || feeAmount < 0
        ) {
            return [400, { detail: 'Amounts must be non-negative.' }];
        }
        if (totalAmount <= 0) {
            return [400, { detail: 'At least one repayment amount must be positive.' }];
        }
        if (principalAmount > debt.balance) {
            return [400, { detail: 'Principal amount cannot exceed outstanding debt balance.' }];
        }
        if (source.balance < totalAmount) {
            return [400, { detail: 'Insufficient source account balance.' }];
        }

        source.balance = Number((source.balance - totalAmount).toFixed(2));
        source.available_balance = Number((source.available_balance - totalAmount).toFixed(2));
        debt.balance = Number(Math.max(debt.balance - principalAmount, 0).toFixed(2));
        debt.available_balance = Number(Math.max(debt.available_balance - principalAmount, 0).toFixed(2));

        const createdTransactions: MockTransaction[] = [];
        const createRepaymentTx = (
            merchant: string,
            description: string,
            amount: number,
            entryKind: string,
            category: MockCategory,
        ) => {
            if (amount <= 0) return;
            createdTransactions.push({
                id: `tx-${mockTransactions.length + createdTransactions.length + 1}`,
                date: payload.date || new Date().toISOString().slice(0, 10),
                merchant,
                description,
                amount,
                type: 'debit',
                entry_kind: entryKind,
                status: 'completed',
                category,
                category_name: category.name,
                category_color: category.color,
                account: source.id,
            });
        };

        createRepaymentTx(
            'Trả nợ',
            `Thanh toán gốc cho ${debt.account_name}`,
            principalAmount,
            'debt_principal',
            repaymentCategory,
        );
        createRepaymentTx(
            'Lãi vay',
            `Thanh toán lãi vay cho ${debt.account_name}`,
            interestAmount,
            'debt_interest',
            loanInterestCategory,
        );
        createRepaymentTx(
            'Phí khoản vay',
            `Thanh toán phí cho ${debt.account_name}`,
            feeAmount,
            'debt_fee',
            loanFeeCategory,
        );
        mockTransactions = [...createdTransactions, ...mockTransactions];

        return [201, {
            transaction: createdTransactions[0] || null,
            transactions: createdTransactions,
            source_balance: source.balance,
            debt_balance: debt.balance,
            principal_amount: principalAmount,
            interest_amount: interestAmount,
            fee_amount: feeAmount,
            total_payment: totalAmount,
        }];
    });

    mock.onGet('/accounts/totals/').reply(() => {
        const totalAssets = mockAccounts
            .filter((row) => !isDebtAccountType(row.account_type))
            .reduce((sum, row) => sum + row.balance, 0);
        const totalDebt = mockAccounts
            .filter((row) => isDebtAccountType(row.account_type))
            .reduce((sum, row) => sum + row.balance, 0);
        return [200, {
            total_assets: Number(totalAssets.toFixed(2)),
            total_credit_used: Number(totalDebt.toFixed(2)),
            total_debt_used: Number(totalDebt.toFixed(2)),
            net_balance: Number((totalAssets - totalDebt).toFixed(2)),
            account_count: mockAccounts.length,
        }];
    });

    mock.onGet('/accounts/connections/link-token/').reply(200, {
        link_token: 'mock-link-token-123',
    });
    mock.onPost('/accounts/connections/exchange/').reply(200, {
        detail: 'Bank connected successfully',
        connection_id: 'mock-connection-1',
    });

    mock.onGet('/transactions/').reply((config) => {
        const params = resolveConfigParams(config);
        const limit = toNumber(params.limit, mockTransactions.length);
        const offset = toNumber(params.offset, 0);
        const category = typeof params.category === 'string' ? params.category : '';
        const type = typeof params.type === 'string' ? params.type.toLowerCase() : '';
        const status = typeof params.status === 'string' ? params.status.toLowerCase() : '';
        const search = typeof params.search === 'string' ? params.search.toLowerCase() : '';
        const dateFrom = typeof params.date_from === 'string' ? params.date_from : '';
        const dateTo = typeof params.date_to === 'string' ? params.date_to : '';
        const amountMin = toNumber(params.amount_min, Number.NEGATIVE_INFINITY);
        const amountMax = toNumber(params.amount_max, Number.POSITIVE_INFINITY);

        const filtered = mockTransactions.filter((row) => {
            if (category && row.category?.id !== category) return false;
            if (type && row.type !== type) return false;
            if (status && row.status !== status) return false;
            if (search && !row.merchant.toLowerCase().includes(search)) return false;
            if (dateFrom && row.date < dateFrom) return false;
            if (dateTo && row.date > dateTo) return false;
            if (row.amount < amountMin || row.amount > amountMax) return false;
            return true;
        });

        const results = filtered.slice(offset, offset + limit);
        return [200, {
            count: filtered.length,
            next: null,
            previous: null,
            results,
        }];
    });

    mock.onPost('/transactions/').reply((config) => {
        const payload = JSON.parse(config.data || '{}') as {
            amount?: number;
            date?: string;
            merchant?: string;
            description?: string;
            type?: string;
            status?: string;
            category?: string;
            account?: string | null;
        };

        const matchedCategory = payload.category
            ? txCategories.find((row) => row.id === payload.category) || txCategories[0]
            : null;
        const created = {
            id: `tx-${mockTransactions.length + 1}`,
            date: payload.date || new Date().toISOString().slice(0, 10),
            merchant: payload.merchant || 'New transaction',
            description: payload.description || '',
            amount: Number(payload.amount || 0),
            type: payload.type || 'debit',
            status: payload.status || 'completed',
            category: matchedCategory,
            category_name: matchedCategory?.name || null,
            category_color: matchedCategory?.color || null,
            account: payload.account || null,
        };
        mockTransactions = [created, ...mockTransactions];
        return [201, created];
    });

    mock.onDelete(/\/transactions\/[^/]+\/$/).reply((config) => {
        const txId = config.url?.split('/').filter(Boolean).pop() || '';
        mockTransactions = mockTransactions.filter((row) => row.id !== txId);
        return [204];
    });

    mock.onGet('/transactions/categories/').reply(200, {
        count: txCategories.length,
        next: null,
        previous: null,
        results: txCategories,
    });
    mock.onPost('/transactions/categories/').reply((config) => {
        const payload = JSON.parse(config.data || '{}') as { name?: string; icon?: string; color?: string; type?: string };
        const created = {
            id: `cat-${txCategories.length + 1}`,
            name: payload.name || 'New Category',
            icon: payload.icon || 'category',
            color: payload.color || '#2563eb',
            type: 'EXPENSE' as const,
        };
        txCategories.push(created);
        return [201, created];
    });

    mock.onDelete(/\/transactions\/categories\/[^/]+\/$/).reply((config) => {
        const categoryId = config.url?.split('/').filter(Boolean).pop() || '';
        const index = txCategories.findIndex((row) => row.id === categoryId);
        if (index >= 0) {
            txCategories.splice(index, 1);
        }
        return [204];
    });

    mock.onGet('/transactions/analytics/dashboard/').reply(() => {
        const spend = mockTransactions
            .filter((row) => row.type === 'debit' && row.entry_kind !== 'debt_principal')
            .reduce((sum, row) => sum + Math.abs(row.amount), 0);
        const income = mockTransactions
            .filter((row) => row.type === 'credit')
            .reduce((sum, row) => sum + Math.abs(row.amount), 0);
        const days = 30;
        return [200, {
            monthly_spend: Number(spend.toFixed(2)) || parseMoney(kpiData[2].value),
            monthly_income: Number(income.toFixed(2)) || parseMoney(kpiData[1].value),
            daily_average: Number((spend / days).toFixed(2)),
            month: new Date().toISOString().slice(0, 7),
        }];
    });

    mock.onGet('/transactions/analytics/by-category/').reply((config) => {
        const params = resolveConfigParams(config);
        const dateFrom = typeof params.date_from === 'string' ? params.date_from : '';
        const dateTo = typeof params.date_to === 'string' ? params.date_to : '';
        const grouped = new Map<string, { name: string; color: string; total: number; count: number }>();
        mockTransactions
            .filter((row) => row.type === 'debit' && row.entry_kind !== 'debt_principal')
            .filter((row) => {
                if (dateFrom && row.date < dateFrom) return false;
                if (dateTo && row.date > dateTo) return false;
                return true;
            })
            .forEach((row) => {
                const key = row.category?.id || 'uncat';
                const current = grouped.get(key) || {
                    name: row.category?.name || 'Uncategorized',
                    color: row.category?.color || '#9CA3AF',
                    total: 0,
                    count: 0,
                };
                current.total += Math.abs(row.amount);
                current.count += 1;
                grouped.set(key, current);
            });

        const total = Array.from(grouped.values()).reduce((sum, row) => sum + row.total, 0) || 1;
        const rows = Array.from(grouped.entries()).map(([id, row]) => ({
            category_id: id,
            category_name: row.name,
            category_color: row.color,
            total: Number(row.total.toFixed(2)),
            count: row.count,
            percentage: Number(((row.total / total) * 100).toFixed(1)),
        }));
        return [200, rows];
    });

    mock.onGet('/transactions/analytics/monthly-trend/').reply((config) => {
        const params = resolveConfigParams(config);
        const dateFrom = typeof params.date_from === 'string' ? params.date_from : '';
        const dateTo = typeof params.date_to === 'string' ? params.date_to : '';
        const groupBy = params.group_by === 'day' ? 'day' : 'month';
        const months = Math.max(1, Math.floor(toNumber(params.months, 6)));

        const trendMap = new Map<string, { income: number; expenses: number }>();

        mockTransactions
            .filter((row) => {
                if (dateFrom && row.date < dateFrom) return false;
                if (dateTo && row.date > dateTo) return false;
                return true;
            })
            .forEach((row) => {
                const periodKey = groupBy === 'day' ? row.date : `${row.date.slice(0, 7)}-01`;
                const current = trendMap.get(periodKey) || { income: 0, expenses: 0 };
                const amount = Math.abs(Number(row.amount) || 0);
                if (row.type === 'credit') current.income += amount;
                else if (row.entry_kind !== 'debt_principal') current.expenses += amount;
                trendMap.set(periodKey, current);
            });

        const rows = Array.from(trendMap.entries())
            .sort((a, b) => a[0].localeCompare(b[0]))
            .map(([month, values]) => ({
                month,
                income: Number(values.income.toFixed(2)),
                expenses: Number(values.expenses.toFixed(2)),
                net: Number((values.income - values.expenses).toFixed(2)),
            }));

        if (groupBy === 'month') {
            return [200, rows.slice(-months)];
        }

        return [200, rows];
    });

    mock.onGet('/notifications/').reply((config) => {
        const params = resolveConfigParams(config);
        const isReadFilter = params.is_read;
        let rows = [...mockNotifications];

        if (typeof isReadFilter !== 'undefined') {
            const expected = String(isReadFilter) === 'true';
            rows = rows.filter((row) => row.is_read === expected);
        }

        return [200, {
            count: rows.length,
            next: null,
            previous: null,
            results: rows,
        }];
    });

    mock.onGet('/notifications/unread-count/').reply(200, {
        unread_count: mockNotifications.filter((row) => !row.is_read).length,
    });
    mock.onPatch(/\/notifications\/[^/]+\/read\/$/).reply((config) => {
        const notificationId = extractResourceId(config.url, 'read');
        mockNotifications = mockNotifications.map((row) => row.id === notificationId ? { ...row, is_read: true } : row);
        return [200, mockNotifications.find((row) => row.id === notificationId)];
    });
    mock.onPost('/notifications/mark-all-read/').reply(() => {
        mockNotifications = mockNotifications.map((row) => ({ ...row, is_read: true }));
        return [200];
    });

    mock.onGet('/budgets/').reply(200, {
        count: mockBudgets.length,
        next: null,
        previous: null,
        results: mockBudgets,
    });
    mock.onPost('/budgets/').reply((config) => {
        const payload = JSON.parse(config.data || '{}') as {
            name?: string;
            amount?: number | string;
            period?: string;
            start_date?: string;
            end_date?: string;
            category?: string | null;
        };
        const amount = toNumber(payload.amount, 0);
        const created = {
            id: `budget-${mockBudgets.length + 1}`,
            name: payload.name || `Budget ${mockBudgets.length + 1}`,
            amount,
            period: payload.period || 'monthly',
            start_date: payload.start_date || new Date().toISOString().slice(0, 10),
            end_date: payload.end_date || new Date().toISOString().slice(0, 10),
            status: 'on_track',
            category: payload.category || null,
            category_name: txCategories.find((row) => row.id === payload.category)?.name || (payload.name || 'Uncategorized'),
            spent: 0,
            progress_percent: 0,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
        };
        mockBudgets.unshift(created);
        return [201, created];
    });
    mock.onPatch(/\/budgets\/[^/]+\/$/).reply((config) => {
        const budgetId = extractResourceId(config.url);
        const payload = JSON.parse(config.data || '{}') as {
            name?: string;
            amount?: number | string;
            period?: string;
            start_date?: string;
            end_date?: string;
            category?: string | null;
            spent?: number | string;
            progress_percent?: number;
            status?: string;
        };
        const index = mockBudgets.findIndex((row) => row.id === budgetId);
        if (index < 0) return [404, { detail: 'Budget not found' }];

        const updated = {
            ...mockBudgets[index],
            ...(typeof payload.name === 'string' ? { name: payload.name } : {}),
            ...(typeof payload.amount !== 'undefined' ? { amount: toNumber(payload.amount, mockBudgets[index].amount) } : {}),
            ...(typeof payload.period === 'string' ? { period: payload.period } : {}),
            ...(typeof payload.start_date === 'string' ? { start_date: payload.start_date } : {}),
            ...(typeof payload.end_date === 'string' ? { end_date: payload.end_date } : {}),
            ...(typeof payload.status === 'string' ? { status: payload.status } : {}),
            ...(typeof payload.spent !== 'undefined' ? { spent: toNumber(payload.spent, mockBudgets[index].spent || 0) } : {}),
            ...(typeof payload.progress_percent === 'number' ? { progress_percent: payload.progress_percent } : {}),
            ...(typeof payload.category === 'string'
                ? {
                    category: payload.category,
                    category_name: txCategories.find((row) => row.id === payload.category)?.name || mockBudgets[index].category_name,
                }
                : payload.category === null
                    ? {
                        category: null,
                        category_name: mockBudgets[index].name,
                    }
                : {}),
            updated_at: new Date().toISOString(),
        };
        mockBudgets[index] = updated;
        return [200, updated];
    });
    mock.onDelete(/\/budgets\/[^/]+\/$/).reply((config) => {
        const budgetId = extractResourceId(config.url);
        const index = mockBudgets.findIndex((row) => row.id === budgetId);
        if (index < 0) return [404, { detail: 'Budget not found' }];
        mockBudgets.splice(index, 1);
        return [204];
    });
    mock.onGet('/budgets/goals/').reply(200, {
        count: mockGoals.length,
        next: null,
        previous: null,
        results: mockGoals,
    });
    mock.onPost('/budgets/goals/').reply((config) => {
        const payload = JSON.parse(config.data || '{}') as {
            name?: string;
            description?: string;
            target_amount?: number | string;
            deadline?: string | null;
            savings_account?: string | null;
            icon?: string;
            color?: string;
        };
        const targetAmount = toNumber(payload.target_amount, 0);
        const destinationAccount = mockAccounts.find((row) => row.id === payload.savings_account) || null;
        const created = {
            id: `goal-${mockGoals.length + 1}`,
            name: payload.name || `Goal ${mockGoals.length + 1}`,
            description: payload.description || '',
            target_amount: targetAmount,
            current_amount: 0,
            deadline: payload.deadline || null,
            status: 'in_progress',
            icon: payload.icon || 'savings',
            color: payload.color || '#2563eb',
            savings_account: destinationAccount?.id || null,
            savings_account_name: destinationAccount?.account_name || null,
            progress_percent: 0,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
        };
        mockGoals.unshift(created);
        return [201, created];
    });
    mock.onPost(/\/budgets\/goals\/[^/]+\/contribute\/$/).reply((config) => {
        const goalId = extractResourceId(config.url, 'contribute');
        const payload = JSON.parse(config.data || '{}') as {
            amount?: string | number;
            source_account_id?: string;
        };

        const index = mockGoals.findIndex((goal) => goal.id === goalId);
        if (index < 0) return [404, { detail: 'Goal not found.' }];

        const amount = toNumber(payload.amount, 0);
        if (amount <= 0) return [400, { amount: ['Amount must be positive.'] }];

        const sourceAccount = mockAccounts.find((account) => account.id === payload.source_account_id);
        if (!sourceAccount) return [400, { source_account_id: ['Invalid source account.'] }];

        if (sourceAccount.balance < amount) {
            return [400, { amount: ['Insufficient source account balance.'] }];
        }

        const destinationAccount = mockGoals[index].savings_account
            ? mockAccounts.find((account) => account.id === mockGoals[index].savings_account)
            : null;

        if (destinationAccount && destinationAccount.id === sourceAccount.id) {
            return [400, { source_account_id: ['Source account must differ from goal savings account.'] }];
        }

        sourceAccount.balance = Number((sourceAccount.balance - amount).toFixed(2));
        sourceAccount.available_balance = Number((sourceAccount.available_balance - amount).toFixed(2));

        if (destinationAccount) {
            destinationAccount.balance = Number((destinationAccount.balance + amount).toFixed(2));
            destinationAccount.available_balance = Number((destinationAccount.available_balance + amount).toFixed(2));
        }

        const nextCurrent = Number((mockGoals[index].current_amount + amount).toFixed(2));
        const targetAmount = mockGoals[index].target_amount || 1;
        const progressPercent = Math.min(Number(((nextCurrent / targetAmount) * 100).toFixed(1)), 100);
        mockGoals[index] = {
            ...mockGoals[index],
            current_amount: nextCurrent,
            progress_percent: progressPercent,
            status: nextCurrent >= targetAmount ? 'completed' : mockGoals[index].status,
            updated_at: new Date().toISOString(),
        };

        return [200, mockGoals[index]];
    });

    mock.onGet('/insights/').reply(200, {
        count: mockInsights.length,
        next: null,
        previous: null,
        results: mockInsights,
    });
    mock.onPost('/insights/generate/').reply(() => {
        const generated = {
            id: `insight-${mockInsights.length + 1}`,
            type: 'spending_trend',
            title: 'Spending up 8% this week',
            body: 'Your transport expenses increased this week. Consider setting a weekly cap.',
            cta_label: 'View transactions',
            cta_url: '/transactions',
            is_dismissed: false,
            score: 0.75,
            generated_at: new Date().toISOString(),
            expires_at: null,
        };
        mockInsights = [generated, ...mockInsights];
        return [202, { detail: 'Insight generation queued. Check back shortly.' }];
    });
    mock.onPost(/\/insights\/[^/]+\/dismiss\/$/).reply((config) => {
        const insightId = extractResourceId(config.url, 'dismiss');
        mockInsights = mockInsights.filter((row) => row.id !== insightId);
        return [204];
    });

    mock.onGet('/recurring/').reply((config) => {
        const params = resolveConfigParams(config);
        const status = typeof params.status === 'string' ? params.status : '';
        const frequency = typeof params.frequency === 'string' ? params.frequency : '';
        const search = typeof params.search === 'string' ? params.search.trim().toLowerCase() : '';
        const category = typeof params.category === 'string' ? params.category : '';
        const account = typeof params.account === 'string' ? params.account : '';
        const autoPay = typeof params.auto_pay === 'boolean'
            ? String(params.auto_pay)
            : typeof params.auto_pay === 'string'
                ? params.auto_pay
                : '';

        const filtered = mockRecurring.filter((row) => {
            const statusPass = status ? row.status === status : true;
            const frequencyPass = frequency ? row.frequency === frequency : true;
            const searchPass = search
                ? row.merchant.toLowerCase().includes(search) || row.description.toLowerCase().includes(search)
                : true;
            const categoryPass = category ? row.category === category : true;
            const accountPass = account ? row.account === account : true;
            const autoPayPass = autoPay ? String(row.auto_pay) === autoPay : true;
            return statusPass && frequencyPass && searchPass && categoryPass && accountPass && autoPayPass;
        });

        return [200, {
            count: filtered.length,
            next: null,
            previous: null,
            results: filtered,
        }];
    });
    mock.onPost('/recurring/').reply((config) => {
        const payload = JSON.parse(config.data || '{}') as {
            merchant?: string;
            description?: string;
            amount?: string | number;
            frequency?: string;
            next_due_date?: string;
            auto_pay?: boolean;
            account?: string | null;
            account_id?: string | null;
            category?: string | null;
            category_id?: string | null;
        };

        const categoryId = payload.category_id ?? payload.category ?? null;
        const category = txCategories.find((row) => row.id === categoryId) || null;
        const accountId = payload.account_id ?? payload.account ?? null;
        const account = mockAccounts.find((row) => row.id === accountId) || null;
        const created = {
            id: `rec-${mockRecurring.length + 1}`,
            merchant: payload.merchant || 'New subscription',
            description: payload.description || `${payload.merchant || 'Subscription'} recurring payment`,
            amount: String(toNumber(payload.amount, 0)),
            frequency: payload.frequency || 'monthly',
            next_due_date: payload.next_due_date || new Date().toISOString().slice(0, 10),
            last_charged_at: null,
            status: 'active',
            auto_pay: typeof payload.auto_pay === 'boolean' ? payload.auto_pay : true,
            account: accountId,
            account_name: account?.account_name || null,
            category: categoryId,
            category_name: category?.name || null,
            category_color: category?.color || null,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
        };
        mockRecurring = [created, ...mockRecurring];
        return [201, created];
    });
    mock.onPatch(/\/recurring\/[^/]+\/$/).reply((config) => {
        const recurringId = extractResourceId(config.url);
        const payload = JSON.parse(config.data || '{}') as {
            merchant?: string;
            description?: string;
            amount?: string | number;
            frequency?: string;
            next_due_date?: string;
            auto_pay?: boolean;
            status?: string;
            account?: string | null;
            account_id?: string | null;
            category?: string | null;
            category_id?: string | null;
        };

        const index = mockRecurring.findIndex((row) => row.id === recurringId);
        if (index < 0) return [404, { detail: 'Recurring payment not found' }];

        const nextCategoryId = payload.category_id ?? payload.category;
        const nextCategory = typeof nextCategoryId === 'string'
            ? txCategories.find((row) => row.id === nextCategoryId) || null
            : null;
        const nextAccountId = payload.account_id ?? payload.account;
        const nextAccount = typeof nextAccountId === 'string'
            ? mockAccounts.find((row) => row.id === nextAccountId) || null
            : null;

        const updated = {
            ...mockRecurring[index],
            ...(typeof payload.merchant === 'string' ? { merchant: payload.merchant } : {}),
            ...(typeof payload.description === 'string' ? { description: payload.description } : {}),
            ...(typeof payload.amount !== 'undefined' ? { amount: String(toNumber(payload.amount, Number(mockRecurring[index].amount || 0))) } : {}),
            ...(typeof payload.frequency === 'string' ? { frequency: payload.frequency } : {}),
            ...(typeof payload.next_due_date === 'string' ? { next_due_date: payload.next_due_date } : {}),
            ...(typeof payload.auto_pay === 'boolean' ? { auto_pay: payload.auto_pay } : {}),
            ...(typeof payload.status === 'string' ? { status: payload.status } : {}),
            ...(typeof nextAccountId !== 'undefined'
                ? {
                    account: nextAccountId ?? null,
                    account_name: nextAccount?.account_name || null,
                }
                : {}),
            ...(typeof nextCategoryId !== 'undefined'
                ? {
                    category: nextCategoryId,
                    category_name: nextCategory?.name || null,
                    category_color: nextCategory?.color || null,
                }
                : {}),
            updated_at: new Date().toISOString(),
        };

        mockRecurring[index] = updated;
        return [200, updated];
    });
    mock.onGet('/recurring/summary/').reply(() => [200, buildRecurringSummary()]);
    mock.onPost(/\/recurring\/[^/]+\/pause\/$/).reply((config) => {
        const recurringId = extractResourceId(config.url, 'pause');
        mockRecurring = mockRecurring.map((row) => {
            if (row.id !== recurringId) return row;
            const nextStatus = row.status === 'paused' ? 'active' : 'paused';
            return { ...row, status: nextStatus };
        });
        return [200, mockRecurring.find((row) => row.id === recurringId)];
    });
    mock.onDelete(/\/recurring\/[^/]+\/$/).reply((config) => {
        const recurringId = extractResourceId(config.url);
        const before = mockRecurring.length;
        mockRecurring = mockRecurring.filter((row) => row.id !== recurringId);
        if (mockRecurring.length === before) return [404, { detail: 'Recurring payment not found' }];
        return [204];
    });

    mock.onGet('/family-events/').reply(() => [200, [...mockFamilyEvents].sort((left, right) =>
        new Date(left.date).getTime() - new Date(right.date).getTime()
    )]);
    mock.onPost('/family-events/').reply((config) => {
        const payload = JSON.parse(config.data || '{}') as {
            title?: string;
            event_type?: string;
            date?: string;
            location?: string;
            budget?: string | number;
            host_name?: string;
            attendee_names?: unknown;
            notes?: string;
        };
        const now = new Date().toISOString();
        const eventId = `family-event-${mockFamilyEvents.length + 1}`;
        const created: MockFamilyEvent = {
            id: eventId,
            title: (payload.title || 'Family event').trim(),
            event_type: normalizeFamilyEventType(payload.event_type),
            status: 'planning',
            date: payload.date || new Date().toISOString().slice(0, 10),
            location: (payload.location || '').trim(),
            budget: toNumber(payload.budget, 0),
            host_name: (payload.host_name || mockCurrentUser.full_name).trim(),
            attendee_names: normalizeFamilyEventAttendees(payload.attendee_names),
            notes: (payload.notes || '').trim(),
            checklist: buildFamilyEventChecklist(eventId),
            created_at: now,
            updated_at: now,
        };

        mockFamilyEvents = [...mockFamilyEvents, created];
        return [201, created];
    });
    mock.onPatch(/\/family-events\/[^/]+\/$/).reply((config) => {
        const eventId = extractResourceId(config.url);
        const payload = JSON.parse(config.data || '{}') as Partial<MockFamilyEvent>;
        const index = mockFamilyEvents.findIndex((row) => row.id === eventId);
        if (index < 0) return [404, { detail: 'Family event not found' }];

        const updated: MockFamilyEvent = {
            ...mockFamilyEvents[index],
            ...(typeof payload.title === 'string' ? { title: payload.title.trim() } : {}),
            ...(typeof payload.event_type === 'string' ? { event_type: normalizeFamilyEventType(payload.event_type) } : {}),
            ...(typeof payload.status === 'string' ? { status: normalizeFamilyEventStatus(payload.status) } : {}),
            ...(typeof payload.date === 'string' ? { date: payload.date } : {}),
            ...(typeof payload.location === 'string' ? { location: payload.location.trim() } : {}),
            ...(typeof payload.budget !== 'undefined' ? { budget: toNumber(payload.budget, 0) } : {}),
            ...(typeof payload.host_name === 'string' ? { host_name: payload.host_name.trim() } : {}),
            ...(typeof payload.attendee_names !== 'undefined' ? { attendee_names: normalizeFamilyEventAttendees(payload.attendee_names) } : {}),
            ...(typeof payload.notes === 'string' ? { notes: payload.notes.trim() } : {}),
            updated_at: new Date().toISOString(),
        };
        mockFamilyEvents[index] = updated;
        return [200, updated];
    });
    mock.onPatch(/\/family-events\/[^/]+\/status\/$/).reply((config) => {
        const eventId = extractResourceId(config.url, 'status');
        const payload = JSON.parse(config.data || '{}') as { status?: string };
        const index = mockFamilyEvents.findIndex((row) => row.id === eventId);
        if (index < 0) return [404, { detail: 'Family event not found' }];

        const updated = {
            ...mockFamilyEvents[index],
            status: normalizeFamilyEventStatus(payload.status),
            updated_at: new Date().toISOString(),
        };
        mockFamilyEvents[index] = updated;
        return [200, updated];
    });
    mock.onPatch(/\/family-events\/[^/]+\/checklist\/[^/]+\/$/).reply((config) => {
        const segments = config.url?.split('/').filter(Boolean) || [];
        const eventId = segments[1] || '';
        const itemId = segments[3] || '';
        const payload = JSON.parse(config.data || '{}') as { done?: boolean };
        const eventIndex = mockFamilyEvents.findIndex((row) => row.id === eventId);
        if (eventIndex < 0) return [404, { detail: 'Family event not found' }];

        const checklistIndex = mockFamilyEvents[eventIndex].checklist.findIndex((row) => row.id === itemId);
        if (checklistIndex < 0) return [404, { detail: 'Checklist item not found' }];

        const updatedItem = {
            ...mockFamilyEvents[eventIndex].checklist[checklistIndex],
            done: Boolean(payload.done),
        };
        const updatedEvent = {
            ...mockFamilyEvents[eventIndex],
            checklist: mockFamilyEvents[eventIndex].checklist.map((item) =>
                item.id === itemId ? updatedItem : item
            ),
            updated_at: new Date().toISOString(),
        };
        mockFamilyEvents[eventIndex] = updatedEvent;
        return [200, updatedItem];
    });
    mock.onDelete(/\/family-events\/[^/]+\/$/).reply((config) => {
        const eventId = extractResourceId(config.url);
        const before = mockFamilyEvents.length;
        mockFamilyEvents = mockFamilyEvents.filter((row) => row.id !== eventId);
        if (mockFamilyEvents.length === before) return [404, { detail: 'Family event not found' }];
        return [204];
    });

    mock.onGet('/exports/').reply(200, {
        count: mockExports.length,
        next: null,
        previous: null,
        results: mockExports,
    });
    mock.onPost('/exports/request/').reply((config) => {
        const payload = JSON.parse(config.data || '{}') as { format?: string; date_from?: string; date_to?: string; filters?: Dict };
        const created = {
            id: `export-${mockExports.length + 1}`,
            format: payload.format || 'csv',
            status: 'processing',
            date_from: payload.date_from || null,
            date_to: payload.date_to || null,
            filters: payload.filters || {},
            file_url: '',
            file_size: null,
            error_msg: '',
            requested_at: new Date().toISOString(),
            completed_at: null,
        };
        mockExports = [created, ...mockExports];
        return [201, created];
    });

    mock.onAny().reply((config) => {
        console.warn(`[Mock API] Unhandled ${config.method?.toUpperCase()} ${config.url}`);
        return [404, { detail: 'Not mocked' }];
    });

    return mock;
};
