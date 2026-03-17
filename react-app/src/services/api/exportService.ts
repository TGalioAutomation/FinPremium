import apiClient from './apiClient';
import { toPaginatedResponse, type PaginatedResponse } from './pagination';

export interface ExportJob {
    id: string;
    format: 'csv' | 'pdf' | 'xlsx';
    status: 'queued' | 'processing' | 'completed' | 'failed';
    date_from: string | null;
    date_to: string | null;
    filters: Record<string, unknown>;
    file_url: string;
    file_size: number | null;
    error_msg: string;
    requested_at: string;
    completed_at: string | null;
}

export interface ExportRequestPayload {
    format: 'csv' | 'pdf' | 'xlsx';
    date_from?: string;
    date_to?: string;
    filters?: Record<string, unknown>;
}

export const exportService = {
    // Fetch user's paginated export jobs
    getExportJobs: async (): Promise<PaginatedResponse<ExportJob>> => {
        const response = await apiClient.get('/exports/');
        return toPaginatedResponse<ExportJob>(response.data);
    },

    // Request a new export
    requestExport: async (payload: ExportRequestPayload): Promise<ExportJob> => {
        const response = await apiClient.post<ExportJob>('/exports/request/', payload);
        return response.data;
    },

    // Poll a specific job status
    getExportJobDetail: async (jobId: string): Promise<ExportJob> => {
        const response = await apiClient.get<ExportJob>(`/exports/${jobId}/`);
        return response.data;
    }
};
