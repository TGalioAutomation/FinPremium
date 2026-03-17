import React from 'react';
import { usePlaidLink } from 'react-plaid-link';
import type { PlaidLinkOptions } from 'react-plaid-link';
import { useCreateLinkToken, useExchangePublicToken } from '../services/plaid';
import { useQueryClient } from '@tanstack/react-query';

interface PlaidLinkButtonProps {
    onSuccessCallback?: () => void;
    className?: string;
    children?: React.ReactNode;
}

export const PlaidLinkButton: React.FC<PlaidLinkButtonProps> = ({
    onSuccessCallback,
    className = '',
    children
}) => {
    const { data: linkTokenData, isLoading: isTokenLoading } = useCreateLinkToken();
    const exchangeTokenMutation = useExchangePublicToken();
    const queryClient = useQueryClient();
    const linkToken = linkTokenData?.link_token ?? null;

    const onSuccess = async (
        public_token: string,
        metadata: { institution?: { name?: string } | null }
    ) => {
        try {
            await exchangeTokenMutation.mutateAsync({
                public_token,
                institution_name: metadata.institution?.name || 'Unknown Institution',
            });
            // Invalidate relevant queries to fetch new accounts/transactions
            queryClient.invalidateQueries({ queryKey: ['account-totals'] });
            queryClient.invalidateQueries({ queryKey: ['transactions'] });
            queryClient.invalidateQueries({ queryKey: ['dashboard-kpis'] });

            if (onSuccessCallback) {
                onSuccessCallback();
            }
        } catch (error) {
            console.error('Error exchanging public token:', error);
        }
    };

    const config: PlaidLinkOptions = {
        token: linkToken,
        onSuccess,
        // onExit, onEvent can be added here
    };

    const { open, ready } = usePlaidLink(config);

    return (
        <button
            type="button"
            onClick={() => open()}
            disabled={!ready || isTokenLoading || !linkToken || exchangeTokenMutation.isPending}
            className={`disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
        >
            {exchangeTokenMutation.isPending ? 'Linking...' : children || 'Link Account'}
        </button>
    );
};
