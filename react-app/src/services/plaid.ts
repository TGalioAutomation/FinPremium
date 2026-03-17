import { useQuery, useMutation } from '@tanstack/react-query';
import apiClient from './api/apiClient';

export const useCreateLinkToken = () => {
    return useQuery({
        queryKey: ['plaid-link-token'],
        queryFn: async () => {
            const response = await apiClient.get('/accounts/connections/link-token/');
            return response.data; // Expected { link_token: string }
        },
        refetchOnWindowFocus: false,
        staleTime: 1000 * 60 * 30, // 30 minutes
    });
};

export const useExchangePublicToken = () => {
    return useMutation({
        mutationFn: async (data: { public_token: string; institution_name: string }) => {
            const response = await apiClient.post('/accounts/connections/exchange/', data);
            return response.data;
        },
    });
};
