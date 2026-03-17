import React from 'react';

interface ProgressIndicatorProps {
    readonly currentStep: number;
    readonly className?: string;
}

export const ProgressIndicator: React.FC<ProgressIndicatorProps> = ({
    currentStep,
    className = ''
}) => {
    const steps = [
        { number: 1, label: 'Welcome' },
        { number: 2, label: 'Connect' },
        { number: 3, label: 'Personalize' },
        { number: 4, label: 'Review' }
    ];

    // Calculate progress line width based on current step
    // Max steps is 4, 3 segments. So width is (currentStep - 1) / 3 * 100%
    const progressPercentage = ((currentStep - 1) / (steps.length - 1)) * 100;

    return (
        <div className={`max-w-[640px] w-full mb-8 ${className}`}>
            <div className="flex items-center justify-between relative">
                {/* Background Progress Line */}
                <div className="absolute top-1/2 left-0 w-full h-0.5 bg-slate-200 dark:bg-slate-800 -translate-y-1/2 z-0"></div>
                {/* Active Progress Line */}
                <div
                    className="absolute top-1/2 left-0 h-0.5 bg-primary -translate-y-1/2 z-0 transition-all duration-300"
                    style={{ width: `${progressPercentage}%` }}
                ></div>

                {steps.map((step) => {
                    const isCompleted = step.number < currentStep;
                    const isActive = step.number === currentStep;

                    return (
                        <div key={step.number} className="relative z-10 flex flex-col items-center">
                            <div
                                className={`size-8 rounded-full flex items-center justify-center border-4 border-background-light dark:border-background-dark transition-colors duration-300 ${isCompleted ? 'bg-emerald-500 text-white' :
                                    isActive ? 'bg-primary text-white' :
                                        'bg-slate-200 dark:bg-slate-800 text-slate-400'
                                    }`}
                            >
                                {isCompleted ? (
                                    <span className="material-symbols-outlined text-sm font-bold">check</span>
                                ) : isActive ? (
                                    <div className="size-2 rounded-full bg-white"></div>
                                ) : (
                                    <div className="size-2 rounded-full bg-slate-400"></div>
                                )}
                            </div>
                            <span
                                className={`text-[10px] mt-2 font-bold uppercase tracking-wider transition-colors duration-300 ${isCompleted ? 'text-emerald-600' :
                                    isActive ? 'text-primary' :
                                        'text-slate-400'
                                    }`}
                            >
                                {step.label}
                            </span>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default ProgressIndicator;
