import React from 'react';

interface RouteErrorBoundaryProps {
    readonly children: React.ReactNode;
}

interface RouteErrorBoundaryState {
    hasError: boolean;
}

export class RouteErrorBoundary extends React.Component<RouteErrorBoundaryProps, RouteErrorBoundaryState> {
    state: RouteErrorBoundaryState = {
        hasError: false,
    };

    static getDerivedStateFromError(): RouteErrorBoundaryState {
        return { hasError: true };
    }

    componentDidCatch(error: unknown) {
        console.error('Route render failed:', error);
    }

    private handleRetry = () => {
        this.setState({ hasError: false });
    };

    render() {
        if (this.state.hasError) {
            return (
                <div className="mx-auto my-6 max-w-3xl rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                    <div className="mb-2 flex items-center gap-2 text-red-600">
                        <span className="material-symbols-outlined text-[20px]">error</span>
                        <h2 className="text-base font-semibold">This section failed to load</h2>
                    </div>
                    <p className="text-sm text-slate-600">
                        A rendering error happened in this route. You can retry without reloading the whole app.
                    </p>
                    <button
                        type="button"
                        onClick={this.handleRetry}
                        className="mt-4 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                    >
                        Retry
                    </button>
                </div>
            );
        }

        return this.props.children;
    }
}

export default RouteErrorBoundary;
