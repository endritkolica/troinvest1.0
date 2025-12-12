import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

const SidebarItem = ({ icon, label, active, onClick, collapsed }) => (
    <div
        onClick={onClick}
        title={collapsed ? label : ''}
        className={`flex items-center ${collapsed ? 'justify-center px-2' : 'space-x-3 px-6'} py-3 cursor-pointer transition-all duration-300 ${active ? 'bg-slate-800 border-l-4 border-blue-500 text-white' : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
    >
        <span className="text-xl">{icon}</span>
        {!collapsed && <span className="font-medium whitespace-nowrap overflow-hidden transition-all duration-300">{label}</span>}
    </div>
);

const Sidebar = ({ currentPage, setCurrentPage }) => {
    const { logout } = useAuth();
    const [collapsed, setCollapsed] = useState(false);

    return (
        <div className={`${collapsed ? 'w-0' : 'w-64'} h-screen bg-sidebar text-white shadow-2xl z-10 transition-all duration-300 relative`}>

            {/* Toggle Button */}
            <button
                onClick={() => setCollapsed(!collapsed)}
                className={`absolute top-24 bg-blue-600 text-white rounded-r-lg p-2 shadow-lg hover:bg-blue-700 transition-all z-50 flex items-center justify-center ${collapsed ? '-right-10' : '-right-0 translate-x-1/2 rounded-full p-1'}`}
                style={{ width: collapsed ? '40px' : '32px', height: collapsed ? '40px' : '32px' }}
            >
                {collapsed ? (
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16m-7 6h7" />
                    </svg>
                ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                )}
            </button>

            {/* Sidebar Content Container - Hidden when collapsed */}
            <div className={`flex flex-col h-full w-64 overflow-hidden transition-opacity duration-200 ${collapsed ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}>
                <div className="p-4 flex items-center justify-center flex-shrink-0 h-32">
                    <img
                        src="./logo.png"
                        alt="TROI INVEST Logo"
                        className="h-24 w-auto object-contain max-w-full"
                    />
                </div>

                <div className="flex-1 overflow-y-auto overflow-x-hidden py-4 pr-2 sidebar-scroll">
                    <SidebarItem
                        icon="🏠"
                        label="Kryefaqja"
                        active={currentPage === 'dashboard'}
                        onClick={() => setCurrentPage('dashboard')}
                    />
                    <SidebarItem
                        icon="📦"
                        label="Porositë"
                        active={currentPage === 'orders'}
                        onClick={() => setCurrentPage('orders')}
                    />
                    <SidebarItem
                        icon="🧊"
                        label="Stoku"
                        active={currentPage === 'stock'}
                        onClick={() => setCurrentPage('stock')}
                    />
                    <SidebarItem
                        icon="👥"
                        label="Punëtorët"
                        active={currentPage === 'workers'}
                        onClick={() => setCurrentPage('workers')}
                    />
                    <SidebarItem
                        icon="💰"
                        label="Bonuset"
                        active={currentPage === 'bonuses'}
                        onClick={() => setCurrentPage('bonuses')}
                    />
                    <SidebarItem
                        icon="💸"
                        label="Shpenzimet"
                        active={currentPage === 'expenses'}
                        onClick={() => setCurrentPage('expenses')}
                    />
                    <SidebarItem
                        icon="🛡️"
                        label="Objektivat"
                        active={currentPage === 'objectives'}
                        onClick={() => setCurrentPage('objectives')}
                    />
                    <SidebarItem
                        icon="📈"
                        label="Raportet Online"
                        active={currentPage === 'reports'}
                        onClick={() => setCurrentPage('reports')}
                    />

                    <div className="mt-8 px-6 text-sm text-slate-500 uppercase tracking-wider font-semibold mb-2">
                        PATUNDSHËMRIA
                    </div>

                    <SidebarItem
                        icon="🏠"
                        label="Listimi i Pronave"
                        active={currentPage === 'properties'}
                        onClick={() => setCurrentPage('properties')}
                    />
                    <SidebarItem
                        icon="📓"
                        label="Klientët"
                        active={currentPage === 'clients'}
                        onClick={() => setCurrentPage('clients')}
                    />
                    <SidebarItem
                        icon="📅"
                        label="Takimet / Shikimat"
                        active={currentPage === 'appointments'}
                        onClick={() => setCurrentPage('appointments')}
                    />
                    <SidebarItem
                        icon="💰"
                        label="Qiratë / Pagasat"
                        active={currentPage === 'rent'}
                        onClick={() => setCurrentPage('rent')}
                    />
                </div>

                <div className="p-4 border-t border-slate-800 mt-auto">
                    <button
                        onClick={logout}
                        className="flex items-center space-x-3 w-full px-4 py-3 rounded-xl text-red-400 hover:bg-slate-800 hover:text-red-300 transition-all duration-300 group"
                    >
                        <span className="text-xl transition-transform group-hover:-translate-x-1">🚪</span>
                        <span className="font-bold">Dilni</span>
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Sidebar;
