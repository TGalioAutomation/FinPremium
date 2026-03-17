import apiClient from './apiClient';
import { toPaginatedResponse, type PaginatedResponse } from './pagination';

export type BankAccountType = 'checking' | 'savings' | 'credit' | 'loan' | 'investment' | 'cash';

export interface BankAccount {
    id: string;
    name: string;
    account_name: string;
    account_type: BankAccountType;
    balance: number;
    interest_rate?: number;
    original_balance?: number | null;
    minimum_payment?: number;
    next_due_date?: string | null;
    term_months?: number | null;
    remaining_term_months?: number | null;
    available_balance: number | null;
    currency: string;
    status: 'connected' | 'disconnected' | 'error' | 'pending';
    is_active: boolean;
    institution_name: string;
    mask: string;
    last4: string;
    color?: string;
    is_primary?: boolean;
}

export interface LinkAccountPayload {
    institution_name: string;
    name: string;
    account_type?: BankAccountType;
}

export interface UpdateAccountPayload {
    institution_name?: string;
    account_name?: string;
    account_type?: BankAccountType;
    balance?: number;
    interest_rate?: number;
    original_balance?: number;
    minimum_payment?: number;
    next_due_date?: string | null;
    term_months?: number | null;
    remaining_term_months?: number | null;
    color?: string;
    is_primary?: boolean;
}

export interface AccountTotals {
    total_assets: number;
    total_credit_used: number;
    total_debt_used?: number;
    net_balance: number;
    account_count: number;
}

export interface RepayDebtPayload {
    source_account_id: string;
    debt_account_id: string;
    amount?: number | string;
    principal_amount?: number | string;
    interest_amount?: number | string;
    fee_amount?: number | string;
    date?: string;
    note?: string;
}

export interface RepayDebtResponse {
    transaction: unknown | null;
    transactions: unknown[];
    source_balance: number;
    debt_balance: number;
    principal_amount: number | string;
    interest_amount: number | string;
    fee_amount: number | string;
    total_payment: number | string;
}

export type PaymentMethodType =
    | 'credit_card'
    | 'debit_card'
    | 'apple_pay'
    | 'google_pay'
    | 'bank_transfer'
    | 'cash'
    | 'other';

export interface PaymentMethod {
    id: string;
    account: string | null;
    type: PaymentMethodType;
    display_name: string;
    last4: string;
    brand: string;
    is_default: boolean;
    created_at: string;
}

export interface CreatePaymentMethodPayload {
    account?: string | null;
    type: PaymentMethodType;
    display_name: string;
    last4?: string;
    brand?: string;
    is_default?: boolean;
}

interface RawBankAccount {
    id: string;
    account_name?: string;
    name?: string;
    account_type: BankAccountType;
    balance: number | string;
    interest_rate?: number | string;
    original_balance?: number | string | null;
    minimum_payment?: number | string | null;
    next_due_date?: string | null;
    term_months?: number | string | null;
    remaining_term_months?: number | string | null;
    available_balance?: number | string | null;
    currency?: string;
    status?: 'connected' | 'disconnected' | 'error' | 'pending';
    is_active?: boolean;
    institution_name?: string;
    mask?: string;
    last4?: string;
    color?: string;
    is_primary?: boolean;
}

const toNumber = (value: number | string | null | undefined): number => {
    if (typeof value === 'number') {
        return value;
    }
    if (typeof value === 'string') {
        const parsed = Number.parseFloat(value);
        return Number.isFinite(parsed) ? parsed : 0;
    }
    return 0;
};

const normalizeAccount = (account: RawBankAccount): BankAccount => {
    const status = account.status || 'connected';
    const isActive = typeof account.is_active === 'boolean'
        ? account.is_active
        : status === 'connected';

    return {
        id: account.id,
        name: account.name || account.account_name || account.institution_name || 'Account',
        account_name: account.account_name || account.name || 'Account',
        account_type: account.account_type,
        balance: toNumber(account.balance),
        interest_rate: toNumber(account.interest_rate),
        original_balance: account.original_balance == null ? null : toNumber(account.original_balance),
        minimum_payment: toNumber(account.minimum_payment),
        next_due_date: account.next_due_date || null,
        term_months: account.term_months == null ? null : toNumber(account.term_months),
        remaining_term_months: account.remaining_term_months == null ? null : toNumber(account.remaining_term_months),
        available_balance: account.available_balance === null
            ? null
            : toNumber(account.available_balance),
        currency: account.currency || 'USD',
        status,
        is_active: isActive,
        institution_name: account.institution_name || 'Unknown Institution',
        mask: account.mask || account.last4 || '',
        last4: account.last4 || account.mask || '',
        color: account.color,
        is_primary: account.is_primary,
    };
};

export const accountService = {
    /**
     * Get all linked bank accounts
     */
    getAccounts: async (): Promise<PaginatedResponse<BankAccount>> => {
        const response = await apiClient.get('/accounts/');
        const paginated = toPaginatedResponse<RawBankAccount>(response.data);

        return {
            ...paginated,
            results: paginated.results.map(normalizeAccount),
        };
    },

    /**
     * Get account totals/summaries
     */
    getAccountTotals: async (): Promise<AccountTotals> => {
        const response = await apiClient.get<AccountTotals>('/accounts/totals/');
        return response.data;
    },

    /**
     * Get specific account details
     */
    getAccount: async (id: string): Promise<BankAccount> => {
        const response = await apiClient.get<BankAccount>(`/accounts/${id}/`);
        return response.data;
    },

    /**
     * Link a new bank account
     */
    linkAccount: async (data: LinkAccountPayload): Promise<BankAccount> => {
        const response = await apiClient.post<RawBankAccount>('/accounts/', {
            institution_name: data.institution_name,
            account_name: data.name,
            account_type: data.account_type || 'checking',
            last4: '',
        });
        return normalizeAccount(response.data);
    },

    /**
     * Update linked account information
     */
    updateAccount: async (id: string, data: UpdateAccountPayload): Promise<BankAccount> => {
        const response = await apiClient.patch<RawBankAccount>(`/accounts/${id}/`, data);
        return normalizeAccount(response.data);
    },

    /**
     * Get saved billing payment methods
     */
    getPaymentMethods: async (): Promise<PaginatedResponse<PaymentMethod>> => {
        const response = await apiClient.get('/accounts/payment-methods/');
        return toPaginatedResponse<PaymentMethod>(response.data);
    },

    /**
     * Create a new payment method
     */
    createPaymentMethod: async (data: CreatePaymentMethodPayload): Promise<PaymentMethod> => {
        const response = await apiClient.post<PaymentMethod>('/accounts/payment-methods/', data);
        return response.data;
    },

    /**
     * Repay debt from a source account to a credit account
     */
    repayDebt: async (payload: RepayDebtPayload): Promise<RepayDebtResponse> => {
        const response = await apiClient.post<RepayDebtResponse>('/accounts/repayments/', payload);
        return response.data;
    },
};
