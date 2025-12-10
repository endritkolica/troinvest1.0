import React from 'react';

const LoadingSpinner = ({ size = 'md', className = '' }) => {
    const sizeClasses = {
        sm: 'w-4 h-4',
        md: 'w-8 h-8',
        lg: 'w-12 h-12',
        xl: 'w-16 h-16'
    };

    return (
        <div className={`flex items-center justify-center ${className}`}>
            <div className={`${sizeClasses[size]} border-4 border-slate-200 border-t-slate-700 rounded-full animate-spin`}></div>
        </div>
    );
};

export const LoadingPage = () => (
    <div className="flex-1 h-screen flex items-center justify-center bg-background">
        <div className="text-center">
            <LoadingSpinner size="xl" />
            <p className="mt-4 text-slate-600">Duke ngarkuar...</p>
        </div>
    </div>
);

export const LoadingTable = () => (
    <div className="space-y-3">
        {[1, 2, 3, 4, 5].map(i => (
            <div key={i} className="animate-pulse">
                <div className="h-16 bg-slate-200 rounded-lg"></div>
            </div>
        ))}
    </div>
);

export default LoadingSpinner;

