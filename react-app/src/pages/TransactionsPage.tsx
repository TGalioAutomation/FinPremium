import React, { useState } from 'react';
import { TransactionsFilters } from '../components/TransactionsFilters';
import { FullTransactionsTable } from '../components/FullTransactionsTable';
import { AddNewExpenseModal } from '../components/AddNewExpenseModal';
import { useAddExpenseModal } from '../hooks/useAddExpenseModal';
import { Button } from '../components/ui/button';
import { Card, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { useI18n } from '../contexts/I18nContext';

export interface TransactionFiltersState {
    type: '' | 'income' | 'expense';
    category: string;
    created_by: string;
    date_from: string;
    date_to: string;
    amount_min: string;
    amount_max: string;
    status: string;
    search: string;
}

const TransactionsPage: React.FC = () => {
    const { t } = useI18n();
    const { isOpen, open, close } = useAddExpenseModal();
    const [filters, setFilters] = useState<TransactionFiltersState>({
        type: '',
        category: '',
        created_by: '',
        date_from: '',
        date_to: '',
        amount_min: '',
        amount_max: '',
        status: '',
        search: ''
    });

    const handleClearFilters = () => {
        setFilters({
            type: '',
            category: '',
            created_by: '',
            date_from: '',
            date_to: '',
            amount_min: '',
            amount_max: '',
            status: '',
            search: ''
        });
    };

    return (
        <main className="flex-1 overflow-y-auto p-4 sm:p-8">
            <AddNewExpenseModal
                isOpen={isOpen}
                onClose={close}
                onSave={() => { }}
                title={t('transactions.modal.addTitle')}
                submitLabel={t('transactions.modal.save')}
                allowTypeSelection
                allowDebtRepayment
                defaultType="debit"
            />
            <div className="max-w-6xl mx-auto pb-8">
                <Card className="mb-6">
                    <CardHeader className="pb-0">
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                            <div>
                                <CardTitle className="text-[26px]">{t('transactions.title')}</CardTitle>
                                <CardDescription className="mt-1">
                                    {t('transactions.subtitle')}
                                </CardDescription>
                            </div>
                            <Button
                                type="button"
                                onClick={open}
                                className="w-full sm:w-auto cursor-pointer"
                            >
                        <span className="material-symbols-outlined text-[18px]">add</span>
                        {t('transactions.addTransaction')}
                            </Button>
                        </div>
                    </CardHeader>
                </Card>

                <TransactionsFilters
                    filters={filters}
                    onChange={setFilters}
                    onClearFilters={handleClearFilters}
                />
                <FullTransactionsTable key={JSON.stringify(filters)} filters={filters} />
            </div>
        </main>
    );
};

export default TransactionsPage;
