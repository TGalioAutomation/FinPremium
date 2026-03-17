export interface PaginatedResponse<T> {
    count: number;
    next: string | null;
    previous: string | null;
    results: T[];
}

const isObject = (value: unknown): value is Record<string, unknown> => {
    return typeof value === 'object' && value !== null;
};

export const toPaginatedResponse = <T>(value: unknown): PaginatedResponse<T> => {
    if (Array.isArray(value)) {
        return {
            count: value.length,
            next: null,
            previous: null,
            results: value as T[],
        };
    }

    if (isObject(value)) {
        const maybeResults = value.results;

        if (Array.isArray(maybeResults)) {
            return {
                count: typeof value.count === 'number' ? value.count : maybeResults.length,
                next: typeof value.next === 'string' || value.next === null ? value.next : null,
                previous: typeof value.previous === 'string' || value.previous === null ? value.previous : null,
                results: maybeResults as T[],
            };
        }
    }

    return {
        count: 0,
        next: null,
        previous: null,
        results: [],
    };
};
