import React from 'react';

interface FaqItem {
    question: string;
    answer: string;
}

interface FaqSectionProps {
    readonly faqs: FaqItem[];
    readonly className?: string;
}

export const FaqSection: React.FC<FaqSectionProps> = ({ faqs, className = '' }) => {
    return (
        <section className={`max-w-4xl mx-auto ${className}`}>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-8 border-b border-slate-200 dark:border-slate-800 pb-4">
                Frequently Asked Questions
            </h2>
            <div className="space-y-6">
                {faqs.map((faq, index) => (
                    <div key={index} className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800">
                        <h3 className="font-bold text-slate-900 dark:text-slate-100 mb-2">{faq.question}</h3>
                        <p className="text-slate-500 text-sm leading-relaxed">{faq.answer}</p>
                    </div>
                ))}
            </div>
        </section>
    );
};

export default FaqSection;
