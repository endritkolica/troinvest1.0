import React from 'react';

const EmptyState = ({ 
    icon = '📦', 
    title = 'Nuk ka të dhëna', 
    message = 'Nuk u gjetën të dhëna për të shfaqur.', 
    actionLabel, 
    onAction 
}) => {
    return (
        <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
            <div className="text-6xl mb-4">{icon}</div>
            <h3 className="text-xl font-bold text-slate-800 mb-2">{title}</h3>
            <p className="text-slate-600 mb-6 max-w-md">{message}</p>
            {actionLabel && onAction && (
                <button
                    onClick={onAction}
                    className="px-6 py-2 bg-slate-700 text-white rounded-lg hover:bg-slate-800 transition-colors"
                >
                    {actionLabel}
                </button>
            )}
        </div>
    );
};

export default EmptyState;

