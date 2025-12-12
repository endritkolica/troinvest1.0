import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import LoadingSpinner, { LoadingPage } from './LoadingSpinner';
import Tooltip from './Tooltip';

const Card = ({ children, className = "" }) => (
    <div className={`bg-background rounded-2xl shadow-neumorphic p-6 ${className}`}>
        {children}
    </div>
);

const StatCard = ({ title, value, icon, color, subtext }) => (
    <Card className="flex items-center justify-between p-6">
        <div>
            <p className="text-sm font-bold text-slate-500 uppercase mb-1">{title}</p>
            <h3 className={`text-3xl font-bold ${color}`}>{value}</h3>
            {subtext && <p className="text-xs text-slate-400 mt-1">{subtext}</p>}
        </div>
        <div className={`p-3 rounded-full ${color.replace('text-', 'bg-').replace('600', '100')} ${color}`}>
            {icon}
        </div>
    </Card>
);

const Dashboard = ({ toggleSidebar, setCurrentPage }) => {
    const { data, loading, getClientById, getPropertyById } = useData();

    if (loading) return <LoadingPage />;
    if (!data) return <div className="p-10">Nuk u gjetën të dhëna.</div>;

    const properties = Array.isArray(data.properties) ? data.properties : [];
    const payments = Array.isArray(data.payments) ? data.payments : [];
    const appointments = Array.isArray(data.appointments) ? data.appointments : [];
    const orders = Array.isArray(data.orders) ? data.orders : [];
    const bonuses = Array.isArray(data.bonuses) ? data.bonuses : [];
    const expenses = Array.isArray(data.expenses) ? data.expenses : [];

    // --- Calculations ---
    const [ordersTimeFrame, setOrdersTimeFrame] = useState('daily'); // 'daily' | 'monthly'
    const [isFilterOpen, setIsFilterOpen] = useState(false);

    const today = new Date().toISOString().split('T')[0];
    const currentYear = new Date().getFullYear();
    const currentMonth = new Date().getMonth();

    const isCurrentMonth = (dateStr) => {
        if (!dateStr) return false;
        const d = new Date(dateStr);
        return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
    };

    const relevantOrders = orders.filter(o => {
        if (ordersTimeFrame === 'daily') return o.date === today;
        return isCurrentMonth(o.date);
    });

    // 1. Properties Available
    const availableProperties = properties.filter(p => p.status === 'available').length;
    const rentedProperties = properties.filter(p => p.status === 'rented').length;
    const soldProperties = properties.filter(p => p.status === 'sold').length;

    // 2. Monthly Revenue (All paid payments)
    // Note: Changed from "current month only" to "all paid" to show actual revenue in system
    const monthlyRevenue = payments
        .filter(p => p.status === 'paid')
        .reduce((sum, p) => sum + p.amount, 0);

    // 3. Pending/Overdue Payments (Total amount needed to collect)
    const pendingAmount = payments
        .filter(p => p.status === 'pending' || p.status === 'overdue')
        .reduce((sum, p) => sum + p.amount, 0);

    // 4. Today's Appointments
    const todayAppointments = appointments.filter(apt => apt.date === today);

    // 5. Overdue Payments List (Top 5)
    const overduePaymentsList = payments
        .filter(p => p.status === 'overdue')
        .slice(0, 5);

    // 6. Orders by Country
    const kosoveOrders = relevantOrders.filter(o => o.country === 'Kosove').length;
    const shqiperiOrders = relevantOrders.filter(o => o.country === 'Shqiperi').length;
    const maqedoniOrders = relevantOrders.filter(o => o.country === 'Maqedoni').length;

    // 8. Monthly Finances
    // currentYear/Month and isCurrentMonth moved up


    // Income: Rent (Paid) + Orders
    const monthlyRentIncome = payments
        .filter(p => p.status === 'paid' && (isCurrentMonth(p.dueDate) || p.month?.includes(new Date().toLocaleString('default', { month: 'long' }))))
        // Note: Simple check on dueDate. Ideally we'd have paymentDate. 
        // Also checking 'month' string like 'Janar 2024' logic might be fragile if locale changes, sticking to dueDate for now.
        .reduce((sum, p) => sum + (parseFloat(p.amount) || 0), 0);

    const monthlyOrderIncome = orders
        .filter(o => isCurrentMonth(o.date))
        .reduce((sum, o) => sum + (parseFloat(o.totalPrice) || 0), 0);

    const totalMonthlyIncome = monthlyRentIncome + monthlyOrderIncome;



    // Expenses: Bonuses + General Expenses
    const monthlyBonuses = bonuses
        .filter(b => isCurrentMonth(b.date))
        .reduce((sum, b) => sum + (parseFloat(b.amount) || 0), 0);

    const monthlyGeneralExpenses = expenses
        .filter(e => isCurrentMonth(e.date))
        .reduce((sum, e) => sum + (parseFloat(e.amount) || 0), 0);

    // Calculate Monthly Salaries for Active Workers
    const workers = data.workers || [];
    const monthlyWorkerSalaries = workers
        .filter(w => w.status === 'active')
        .reduce((sum, w) => sum + (parseFloat(w.salary) || 0), 0);

    const monthlyExpenses = monthlyBonuses + monthlyGeneralExpenses + monthlyWorkerSalaries;

    const monthlyBalance = totalMonthlyIncome - monthlyExpenses;

    // 7. Orders by Platform
    const facebookOrders = relevantOrders.filter(o => o.source === 'facebook').length;
    const instagramOrders = relevantOrders.filter(o => o.source === 'instagram').length;
    const webOrders = relevantOrders.filter(o => !o.source || o.source === 'web').length;

    // Helpers for display names
    const getClientName = (id) => (getClientById && getClientById(id))?.name || 'Klient i panjohur';
    const getPropertyAddr = (id) => (getPropertyById && getPropertyById(id))?.address || 'Pronë e panjohur';

    const formatDate = (dateInput) => {
        if (!dateInput) return '';
        // If it looks like YYYY-MM-DD
        if (typeof dateInput === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateInput)) {
            const [year, month, day] = dateInput.split('-');
            return `${day}-${month}-${year}`;
        }
        const d = new Date(dateInput);
        if (isNaN(d.getTime())) return dateInput;

        const day = String(d.getDate()).padStart(2, '0');
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const year = d.getFullYear();
        return `${day}-${month}-${year}`;
    };

    return (
        <div className="flex-1 h-screen overflow-y-auto bg-background p-8">
            {/* Header */}
            <div className="flex justify-between items-center mb-8">
                <div className="flex items-center space-x-4">
                    <img
                        src="./logo.png"
                        alt="TROI INVEST Logo"
                        className="h-12 w-auto object-contain"
                    />
                    <div>
                        <h1 className="text-3xl font-bold text-slate-800">Kryefaqja</h1>
                        <p className="text-slate-500 text-sm">{formatDate(new Date())}</p>
                    </div>
                </div>
                <button
                    onClick={toggleSidebar}
                    className="lg:hidden p-2 rounded-full shadow-neumorphic hover:shadow-neumorphic-inset transition-all text-slate-600"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                    </svg>
                </button>
            </div>

            {/* KPI Grid */}
            <div className="flex justify-start mb-4">
                <div className="relative">
                    <button
                        onClick={() => setIsFilterOpen(!isFilterOpen)}
                        className="flex items-center space-x-2 bg-white px-4 py-2 rounded-xl shadow-sm hover:shadow-md transition-all border border-slate-200 text-slate-700 font-medium"
                    >
                        <span>{ordersTimeFrame === 'daily' ? '📅 Sot (Ditore)' : '🗓️ Ky Muaj (Mujore)'}</span>
                        <svg xmlns="http://www.w3.org/2000/svg" className={`h-4 w-4 transition-transform ${isFilterOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                    </button>
                    {isFilterOpen && (
                        <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-slate-100 overflow-hidden z-20 animate-fadeIn">
                            <button
                                onClick={() => { setOrdersTimeFrame('daily'); setIsFilterOpen(false); }}
                                className={`w-full text-left px-4 py-3 text-sm font-medium hover:bg-slate-50 transition-colors flex items-center space-x-2 ${ordersTimeFrame === 'daily' ? 'text-blue-600 bg-blue-50' : 'text-slate-600'}`}
                            >
                                <span>📅</span>
                                <span>Ditore (Sot)</span>
                            </button>
                            <button
                                onClick={() => { setOrdersTimeFrame('monthly'); setIsFilterOpen(false); }}
                                className={`w-full text-left px-4 py-3 text-sm font-medium hover:bg-slate-50 transition-colors flex items-center space-x-2 ${ordersTimeFrame === 'monthly' ? 'text-blue-600 bg-blue-50' : 'text-slate-600'}`}
                            >
                                <span>🗓️</span>
                                <span>Mujore (Ky Muaj)</span>
                            </button>
                        </div>
                    )}
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {/* Orders Card */}
                <Card className="flex flex-col justify-between p-6 relative overflow-hidden">
                    {/* Background decoration */}
                    <div className="absolute top-0 right-0 p-4 opacity-5">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-32 w-32" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                        </svg>
                    </div>

                    <div className="flex items-center justify-between mb-4 relative z-10">
                        <p className="text-sm font-bold text-slate-500 uppercase">
                            {ordersTimeFrame === 'daily' ? 'Porositë Ditore' : 'Porositë Mujore'}
                        </p>
                        <div className="p-2 rounded-full bg-blue-100 text-blue-600">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                            </svg>
                        </div>
                    </div>
                    <div className="space-y-3">
                        <div className="flex justify-between items-center">
                            <div className="flex items-center">
                                <img src="./kosovo.svg" alt="Kosovo" className="w-6 h-6 mr-2 object-contain" />
                                <span className="text-slate-600 text-sm">Kosovë</span>
                            </div>
                            <span className="font-bold text-slate-800">{kosoveOrders}</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <div className="flex items-center">
                                <img src="./albania.svg" alt="Albania" className="w-6 h-6 mr-2 object-contain" />
                                <span className="text-slate-600 text-sm">Shqipëri</span>
                            </div>
                            <span className="font-bold text-slate-800">{shqiperiOrders}</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <div className="flex items-center">
                                <img src="./macedonia.svg" alt="Macedonia" className="w-6 h-6 mr-2 object-contain" />
                                <span className="text-slate-600 text-sm">Maqedoni</span>
                            </div>
                            <span className="font-bold text-slate-800">{maqedoniOrders}</span>
                        </div>
                    </div>
                </Card>
                <Card className="flex flex-col justify-between p-6">
                    <div className="flex items-center justify-between mb-4">
                        <p className="text-sm font-bold text-slate-500 uppercase">
                            {ordersTimeFrame === 'daily' ? 'Porositë sipas Platformës (Sot)' : 'Porositë sipas Platformës (Ky Muaj)'}
                        </p>
                        <div className="p-2 rounded-full bg-purple-100 text-purple-600">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                            </svg>
                        </div>
                    </div>
                    <div className="space-y-3">
                        <div className="flex justify-between items-center">
                            <div className="flex items-center">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-blue-600 mr-2" viewBox="0 0 24 24" fill="currentColor">
                                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                                </svg>
                                <span className="text-slate-600 text-sm">Facebook</span>
                            </div>
                            <span className="font-bold text-slate-800">{facebookOrders}</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <div className="flex items-center">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-pink-600 mr-2" viewBox="0 0 24 24" fill="currentColor">
                                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                                </svg>
                                <span className="text-slate-600 text-sm">Instagram</span>
                            </div>
                            <span className="font-bold text-slate-800">{instagramOrders}</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <div className="flex items-center">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-slate-600 mr-2" viewBox="0 0 24 24" fill="currentColor">
                                    <path d="M12 0c-6.627 0-12 5.373-12 12s5.373 12 12 12 12-5.373 12-12-5.373-12-12-12zm1 16.057v-3.057h2.994c-.059 1.143-.212 2.183-.442 3.057h-2.552zm-2 0h-2.552c-.23-.874-.383-1.914-.442-3.057h2.994v3.057zm0-5.057v-3h2.994c-.059-1.143-.212-2.183-.442-3.057h-2.552v3.057zm4 0v-3h2.552c-.23.874-.383 1.914-.442 3.057h-2.11zm-6 0h-2.11c-.059-1.143-.212-2.183-.442-3.057h2.552v3.057zm-1.613-5.057c.708-2.324 2.528-4.089 4.613-4.786v4.786h-4.613zm6.226 0v-4.786c2.085.697 3.905 2.462 4.613 4.786h-4.613zm-1.613 12.114v4.786c-2.085-.697-3.905-2.462-4.613-4.786h4.613zm2 0h4.613c-.708 2.324-2.528 4.089-4.613 4.786v-4.786zm-5.613-2.057c.23.874.383 1.914.442 3.057h-2.994v-3.057h2.552zm8.165 0h2.552v3.057h-2.994c.059-1.143.212-2.183.442-3.057z" />
                                </svg>
                                <span className="text-slate-600 text-sm">Web</span>
                            </div>
                            <span className="font-bold text-slate-800">{webOrders}</span>
                        </div>
                    </div>
                </Card>
                <Card className="flex flex-col justify-between p-6">
                    <h3 className="text-sm font-bold text-slate-500 uppercase mb-4">Financat Mujore</h3>
                    <div className="space-y-4">
                        <div className="flex justify-between items-center w-full">
                            <div className="flex items-center">
                                <div className="p-2 bg-green-100 text-green-600 rounded-full mr-3">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" /></svg>
                                </div>
                                <span className="text-sm text-slate-600">Të Hyra</span>
                            </div>
                            <span className="font-bold text-green-600 ml-4">€{totalMonthlyIncome.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between items-center w-full">
                            <div className="flex items-center">
                                <div className="p-2 bg-red-100 text-red-600 rounded-full mr-3">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" /></svg>
                                </div>
                                <span className="text-sm text-slate-600">Shpenzime</span>
                            </div>
                            <span className="font-bold text-red-600 ml-4">€{monthlyExpenses.toLocaleString()}</span>
                        </div>
                        <div className="pt-3 border-t border-slate-100 flex justify-between items-center">
                            <span className="text-xs font-bold text-slate-400 uppercase">Bilanci</span>
                            <span className={`font-bold ${monthlyBalance >= 0 ? 'text-slate-800' : 'text-red-500'}`}>
                                €{monthlyBalance.toLocaleString()}
                            </span>
                        </div>
                    </div>
                </Card>
                <StatCard
                    title="Takime Sot"
                    value={todayAppointments.length}
                    subtext="Në axhendë"
                    color="text-purple-600"
                    icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>}
                />
            </div>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">

                {/* Left Column: Today's Schedule (2/3 width) */}
                <div className="lg:col-span-2 space-y-6">
                    <Card className="h-full">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-lg font-bold text-slate-800 uppercase">Axhenda e Sotme</h3>
                            <span className="text-sm text-slate-500">{formatDate(today)}</span>
                        </div>

                        {todayAppointments.length > 0 ? (
                            <div className="space-y-4">
                                {todayAppointments.map(apt => (
                                    <div key={apt.id} className="flex items-center p-4 bg-slate-50 rounded-xl hover:shadow-md transition-all border-l-4 border-purple-500">
                                        <div className="mr-6 text-center min-w-[60px]">
                                            <span className="block text-lg font-bold text-slate-800">{apt.time}</span>
                                            <span className="text-xs text-slate-500 uppercase">{apt.type === 'viewing' ? 'Shikim' : 'Takim'}</span>
                                        </div>
                                        <div className="flex-1">
                                            <h4 className="font-bold text-slate-800">{getClientName(apt.clientId)}</h4>
                                            <p className="text-sm text-slate-600">{getPropertyAddr(apt.propertyId)}</p>
                                        </div>
                                        <div>
                                            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${apt.status === 'completed' ? 'bg-green-100 text-green-700' :
                                                apt.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                                                    'bg-blue-100 text-blue-700'
                                                }`}>
                                                {apt.status === 'completed' ? 'Përfunduar' : apt.status === 'cancelled' ? 'Anuluar' : 'Planifikuar'}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center h-64 text-slate-400">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mb-4 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                </svg>
                                <p>Nuk ka takime të planifikuara për sot.</p>
                            </div>
                        )}
                    </Card>
                </div>

                {/* Right Column: Action Items (1/3 width) */}
                <div className="space-y-6">
                    {/* Overdue Payments */}
                    <Card>
                        <h3 className="text-sm font-bold text-red-600 uppercase mb-4 flex items-center">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                            Pagesa të Vonuara
                        </h3>
                        {overduePaymentsList.length > 0 ? (
                            <div className="space-y-3">
                                {overduePaymentsList.map(pay => (
                                    <div key={pay.id} className="p-3 bg-red-50 rounded-lg border border-red-100">
                                        <div className="flex justify-between items-start mb-1">
                                            <span className="font-bold text-slate-800 text-sm">{getClientName(pay.tenantId)}</span>
                                            <span className="font-bold text-red-600 text-sm">€{pay.amount}</span>
                                        </div>
                                        <p className="text-xs text-slate-600 truncate">{getPropertyAddr(pay.propertyId)}</p>
                                        <p className="text-xs text-red-500 mt-1 font-medium">Afati: {formatDate(pay.dueDate)}</p>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-sm text-slate-500 italic">Nuk ka pagesa të vonuara. Bravo!</p>
                        )}
                        <div className="mt-4 pt-4 border-t border-slate-100 text-center">
                            <button onClick={() => setCurrentPage('rent')} className="text-sm text-blue-600 font-medium hover:underline focus:outline-none">Shiko të gjitha pagesat →</button>
                        </div>
                    </Card>

                    {/* Property Status Breakdown */}
                    <Card>
                        <h3 className="text-sm font-bold text-slate-700 uppercase mb-4">Statusi i Pronave</h3>
                        <div className="space-y-4">
                            <div>
                                <div className="flex justify-between text-xs mb-1">
                                    <span className="text-slate-600">Të Lira ({availableProperties})</span>
                                    <span className="font-bold text-slate-800">{Math.round((availableProperties / properties.length) * 100) || 0}%</span>
                                </div>
                                <div className="w-full bg-slate-100 rounded-full h-2">
                                    <div className="bg-blue-500 h-2 rounded-full" style={{ width: `${(availableProperties / properties.length) * 100}%` }}></div>
                                </div>
                            </div>
                            <div>
                                <div className="flex justify-between text-xs mb-1">
                                    <span className="text-slate-600">Me Qira ({rentedProperties})</span>
                                    <span className="font-bold text-slate-800">{Math.round((rentedProperties / properties.length) * 100) || 0}%</span>
                                </div>
                                <div className="w-full bg-slate-100 rounded-full h-2">
                                    <div className="bg-green-500 h-2 rounded-full" style={{ width: `${(rentedProperties / properties.length) * 100}%` }}></div>
                                </div>
                            </div>
                            <div>
                                <div className="flex justify-between text-xs mb-1">
                                    <span className="text-slate-600">Të Shitura ({soldProperties})</span>
                                    <span className="font-bold text-slate-800">{Math.round((soldProperties / properties.length) * 100) || 0}%</span>
                                </div>
                                <div className="w-full bg-slate-100 rounded-full h-2">
                                    <div className="bg-purple-500 h-2 rounded-full" style={{ width: `${(soldProperties / properties.length) * 100}%` }}></div>
                                </div>
                            </div>
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
