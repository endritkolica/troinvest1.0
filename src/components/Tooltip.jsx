import React, { useState } from 'react';

const Tooltip = ({ children, text, position = 'top' }) => {
    const [isVisible, setIsVisible] = useState(false);

    const positionClasses = {
        top: 'bottom-full left-1/2 transform -translate-x-1/2 mb-2',
        bottom: 'top-full left-1/2 transform -translate-x-1/2 mt-2',
        left: 'right-full top-1/2 transform -translate-y-1/2 mr-2',
        right: 'left-full top-1/2 transform -translate-y-1/2 ml-2'
    };

    const arrowClasses = {
        top: 'top-full left-1/2 transform -translate-x-1/2 border-t-slate-800',
        bottom: 'bottom-full left-1/2 transform -translate-x-1/2 border-b-slate-800',
        left: 'left-full top-1/2 transform -translate-y-1/2 border-l-slate-800',
        right: 'right-full top-1/2 transform -translate-y-1/2 border-r-slate-800'
    };

    return (
        <div 
            className="relative inline-block"
            onMouseEnter={() => setIsVisible(true)}
            onMouseLeave={() => setIsVisible(false)}
        >
            {children}
            {isVisible && text && (
                <div className={`absolute z-50 ${positionClasses[position]} whitespace-nowrap`}>
                    <div className="bg-slate-800 text-white text-xs rounded-lg py-2 px-3 shadow-lg">
                        {text}
                    </div>
                    <div className={`absolute w-0 h-0 border-4 border-transparent ${arrowClasses[position]}`}></div>
                </div>
            )}
        </div>
    );
};

export default Tooltip;

