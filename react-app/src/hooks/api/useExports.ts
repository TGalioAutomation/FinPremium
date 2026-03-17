import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { exportService } from '../../services/api/exportService';
import { getActiveWorkspaceId } from '../../services/api/storage';
import type { ExportRequestPayload, ExportJob } from '../../services/api/exportService';
import type { PaginatedResponse } from '../../services/api/pagination';

export const useExports = () => {
    const activeWorkspaceId = getActiveWorkspaceId();
    const exportsQuery = useQuery<PaginatedResponse<ExportJob>>({
        queryKey: ['exports', activeWorkspaceId],
        queryFn: exportService.getExportJobs,
        refetchInterval: (query) => {
            const data = query.state.data;
            if (!data) return false;
            const hasPending = data.results.some(job => job.status === 'queued' || job.status === 'processing');
            return hasPending ? 3000 : false;
        }
    });

    return {
        ...exportsQuery,
        exports: exportsQuery.data?.results ?? [],
        count: exportsQuery.data?.count ?? 0,
    };
};

export const useExportJobDetail = (jobId: string | null, isPolling: boolean = false) => {
    const activeWorkspaceId = getActiveWorkspaceId();
    return useQuery({
        queryKey: ['exports', activeWorkspaceId, jobId],
        queryFn: () => exportService.getExportJobDetail(jobId!),
        enabled: !!jobId,
        refetchInterval: isPolling ? 3000 : false, // Poll every 3 seconds if isPolling is true
    });
};

export const useRequestExport = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (payload: ExportRequestPayload) => exportService.requestExport(payload),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['exports'] });
        },
    });
};
