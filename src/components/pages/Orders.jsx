import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import Modal from '../Modal';
import { LoadingPage } from '../LoadingSpinner';
import EmptyState from '../EmptyState';
import ConfirmDialog from '../ConfirmDialog';
import Tooltip from '../Tooltip';

const Card = ({ children, className = "" }) => (
    <div className={`bg-background rounded-2xl shadow-neumorphic p-6 ${className}`}>
        {children}
    </div>
);

const SourceIcon = ({ source }) => {
    switch (source) {
        case 'facebook':
            return (
                <Tooltip text="Facebook">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-blue-600" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                    </svg>
                </Tooltip>
            );
        case 'instagram':
            return (
                <Tooltip text="Instagram">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-pink-600" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                    </svg>
                </Tooltip>
            );
        case 'web':
        default:
            return (
                <Tooltip text="Web">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-slate-600" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 0c-6.627 0-12 5.373-12 12s5.373 12 12 12 12-5.373 12-12-5.373-12-12-12zm1 16.057v-3.057h2.994c-.059 1.143-.212 2.183-.442 3.057h-2.552zm-2 0h-2.552c-.23-.874-.383-1.914-.442-3.057h2.994v3.057zm0-5.057v-3h2.994c-.059-1.143-.212-2.183-.442-3.057h-2.552v3.057zm4 0v-3h2.552c-.23.874-.383 1.914-.442 3.057h-2.11zm-6 0h-2.11c-.059-1.143-.212-2.183-.442-3.057h2.552v3.057zm-1.613-5.057c.708-2.324 2.528-4.089 4.613-4.786v4.786h-4.613zm6.226 0v-4.786c2.085.697 3.905 2.462 4.613 4.786h-4.613zm-1.613 12.114v4.786c-2.085-.697-3.905-2.462-4.613-4.786h4.613zm2 0h4.613c-.708 2.324-2.528 4.089-4.613 4.786v-4.786zm-5.613-2.057c.23.874.383 1.914.442 3.057h-2.994v-3.057h2.552zm8.165 0h2.552v3.057h-2.994c.059-1.143.212-2.183.442-3.057z" />
                    </svg>
                </Tooltip>
            );
    }
};

const Orders = () => {
    const { data, loading, updateData, saveData } = useData();
    const { success, error } = useToast();
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState(null);

    // Smart Filters
    const currentDate = new Date();
    const [selectedMonth, setSelectedMonth] = useState(currentDate.getMonth() + 1);
    const [selectedYear, setSelectedYear] = useState(currentDate.getFullYear());
    const [filterSource, setFilterSource] = useState('all');
    const [filterCountry, setFilterCountry] = useState('all');
    const [filterProduct, setFilterProduct] = useState('all');
    const [isFilterOpen, setIsFilterOpen] = useState(false);

    console.log('Orders component rendering', { loading, data });

    if (loading) return <LoadingPage />;
    if (!data) return <div className="p-10">Nuk u gjetën të dhëna.</div>;

    // Defensive checks
    const orders = Array.isArray(data.orders) ? data.orders : [];
    const stock = Array.isArray(data.stockItems) ? data.stockItems : [];

    // Apply filters
    const filteredOrders = orders.filter(order => {
        if (!order) return false;

        // Month/Year filter
        const orderDate = new Date(order.date);
        const matchesMonth = orderDate.getMonth() + 1 === selectedMonth;
        const matchesYear = orderDate.getFullYear() === selectedYear;
        if (!matchesMonth || !matchesYear) return false;

        // Source filter
        if (filterSource !== 'all' && order.source !== filterSource) return false;

        // Country filter
        if (filterCountry !== 'all' && order.country !== filterCountry) return false;

        // Product filter
        if (filterProduct !== 'all' && order.productId !== parseInt(filterProduct)) return false;

        return true;
    });

    // Statistics
    const today = new Date().toISOString().split('T')[0];
    const todayOrders = orders.filter(o => o && o.date === today);
    const totalRevenue = orders.reduce((sum, o) => sum + (o?.totalPrice || 0), 0);
    const todayRevenue = todayOrders.reduce((sum, o) => sum + (o?.totalPrice || 0), 0);
    const filteredRevenue = filteredOrders.reduce((sum, o) => sum + (o?.totalPrice || 0), 0);

    const handleAdd = () => setIsAddModalOpen(true);

    const handleEdit = (order) => {
        setSelectedOrder(order);
        setIsEditModalOpen(true);
    };

    const handleSave = async (formData) => {
        try {
            if (selectedOrder) {
                // Edit existing order
                const updatedOrders = orders.map(order =>
                    order.id === selectedOrder.id ? { ...order, ...formData } : order
                );
                await updateData('orders', updatedOrders);
                setIsEditModalOpen(false);
                success('Porosi u përditësua me sukses!');
            } else {
                // Add new order
                const newOrder = {
                    id: Date.now(),
                    date: new Date().toISOString().split('T')[0],
                    ...formData,
                    totalPrice: formData.quantity * formData.pricePerUnit
                };

                // Update stock (reduce quantity)
                const updatedStock = stock.map(product => {
                    if (product.id === formData.productId) {
                        return {
                            ...product,
                            quantity: product.quantity - formData.quantity
                        };
                    }
                    return product;
                });

                // Save both updates at once to prevent state overwrite
                await saveData({
                    orders: [...orders, newOrder],
                    stockItems: updatedStock
                });

                setIsAddModalOpen(false);
                success('Porosi u shtua me sukses!');
            }
            setSelectedOrder(null);
        } catch (err) {
            console.error(err);
            error('Gabim gjatë ruajtjes së porosisë');
        }
    };

    const handleDelete = async () => {
        try {
            // Return stock
            const orderToDelete = orders.find(o => o.id === selectedOrder.id);
            if (orderToDelete) {
                const updatedStock = stock.map(p => {
                    if (p.id === orderToDelete.productId) {
                        return { ...p, quantity: p.quantity + orderToDelete.quantity };
                    }
                    return p;
                });

                const updatedOrders = orders.filter(order => order.id !== selectedOrder.id);

                await saveData({
                    orders: updatedOrders,
                    stockItems: updatedStock
                });
            } else {
                const updatedOrders = orders.filter(order => order.id !== selectedOrder.id);
                await updateData('orders', updatedOrders);
            }

            setIsDeleteDialogOpen(false);
            setSelectedOrder(null);
            success('Porosi u fshi me sukses!');
        } catch (err) {
            error('Gabim gjatë fshirjes së porosisë');
        }
    };

    const formatDate = (dateInput) => {
        if (!dateInput) return '';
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

    // Filter options
    const months = [
        { value: 1, label: 'Janar' }, { value: 2, label: 'Shkurt' }, { value: 3, label: 'Mars' },
        { value: 4, label: 'Prill' }, { value: 5, label: 'Maj' }, { value: 6, label: 'Qershor' },
        { value: 7, label: 'Korrik' }, { value: 8, label: 'Gusht' }, { value: 9, label: 'Shtator' },
        { value: 10, label: 'Tetor' }, { value: 11, label: 'Nëntor' }, { value: 12, label: 'Dhjetor' }
    ];
    const years = Array.from({ length: 2099 - 2020 + 1 }, (_, i) => 2020 + i);

    // Get unique products for filter
    const uniqueProducts = stock.filter(p => p && p.id);

    return (
        <div className="flex-1 h-screen overflow-y-auto bg-background p-8">
            <div className="flex justify-between items-center mb-8">
                <div className="flex items-center space-x-4">
                    <img src="./logo.png" alt="Logo" className="h-10 w-auto object-contain" />
                    <h1 className="text-3xl font-bold text-slate-800">Porositë</h1>
                </div>
                <Tooltip text="Shto porosi të re">
                    <button onClick={handleAdd} className="px-4 py-2 bg-slate-700 text-white rounded-lg shadow-neumorphic hover:shadow-neumorphic-inset transition-all">
                        + Shto Porosi
                    </button>
                </Tooltip>
            </div>

            {/* Collapsible Smart Filters */}
            <Card className="mb-8">
                {/* Filter Header - Always Visible */}
                <div
                    className="flex items-center justify-between cursor-pointer hover:bg-slate-50 -m-6 p-6 rounded-2xl transition-colors"
                    onClick={() => setIsFilterOpen(!isFilterOpen)}
                >
                    <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-lg transition-colors ${isFilterOpen ? 'bg-blue-100 text-blue-600' : 'bg-slate-100 text-slate-600'
                            }`}>
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                            </svg>
                        </div>
                        <div>
                            <h3 className="text-lg font-bold text-slate-800">Filtrat</h3>
                            <p className="text-sm text-slate-500">
                                {months.find(m => m.value === selectedMonth)?.label} {selectedYear}
                                {filterSource !== 'all' && ` • ${filterSource.charAt(0).toUpperCase() + filterSource.slice(1)}`}
                                {filterCountry !== 'all' && ` • ${filterCountry}`}
                                {filterProduct !== 'all' && ` • ${uniqueProducts.find(p => p.id === parseInt(filterProduct))?.name}`}
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        {(filterSource !== 'all' || filterCountry !== 'all' || filterProduct !== 'all') && (
                            <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-semibold">
                                {[filterSource !== 'all' ? 1 : 0, filterCountry !== 'all' ? 1 : 0, filterProduct !== 'all' ? 1 : 0].reduce((a, b) => a + b, 0)} aktiv
                            </span>
                        )}
                        <svg
                            className={`w-5 h-5 text-slate-400 transition-transform duration-200 ${isFilterOpen ? 'rotate-180' : ''
                                }`}
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                    </div>
                </div>

                {/* Filter Content - Collapsible */}
                {isFilterOpen && (
                    <div className="space-y-6 mt-6 pt-6 border-t border-slate-200">
                        {/* Period Filter */}
                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-3">📅 Periudha</label>
                            <div className="flex items-center gap-3">
                                <select value={selectedMonth} onChange={(e) => setSelectedMonth(parseInt(e.target.value))} className="flex-1 px-4 py-2.5 rounded-lg border-2 border-slate-200 bg-white hover:border-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all">
                                    {months.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
                                </select>
                                <select value={selectedYear} onChange={(e) => setSelectedYear(parseInt(e.target.value))} className="flex-1 px-4 py-2.5 rounded-lg border-2 border-slate-200 bg-white hover:border-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all">
                                    {years.map(y => <option key={y} value={y}>{y}</option>)}
                                </select>
                            </div>
                        </div>

                        {/* Source Filter */}
                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-3">🌐 Burimi</label>
                            <div className="flex gap-2 flex-wrap">
                                <button
                                    onClick={() => setFilterSource('all')}
                                    className={`px-5 py-2.5 rounded-lg font-medium transition-all ${filterSource === 'all'
                                        ? 'bg-slate-700 text-white shadow-md'
                                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                                        }`}
                                >
                                    Të Gjitha
                                </button>
                                <button
                                    onClick={() => setFilterSource('facebook')}
                                    className={`px-5 py-2.5 rounded-lg font-medium transition-all flex items-center gap-2 ${filterSource === 'facebook'
                                        ? 'bg-blue-600 text-white shadow-md'
                                        : 'bg-blue-50 text-blue-700 hover:bg-blue-100'
                                        }`}
                                >
                                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                                        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                                    </svg>
                                    Facebook
                                </button>
                                <button
                                    onClick={() => setFilterSource('instagram')}
                                    className={`px-5 py-2.5 rounded-lg font-medium transition-all flex items-center gap-2 ${filterSource === 'instagram'
                                        ? 'bg-pink-600 text-white shadow-md'
                                        : 'bg-pink-50 text-pink-700 hover:bg-pink-100'
                                        }`}
                                >
                                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                                        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                                    </svg>
                                    Instagram
                                </button>
                                <button
                                    onClick={() => setFilterSource('web')}
                                    className={`px-5 py-2.5 rounded-lg font-medium transition-all flex items-center gap-2 ${filterSource === 'web'
                                        ? 'bg-slate-600 text-white shadow-md'
                                        : 'bg-slate-50 text-slate-700 hover:bg-slate-100'
                                        }`}
                                >
                                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                                        <path d="M12 0c-6.627 0-12 5.373-12 12s5.373 12 12 12 12-5.373 12-12-5.373-12-12-12zm1 16.057v-3.057h2.994c-.059 1.143-.212 2.183-.442 3.057h-2.552zm-2 0h-2.552c-.23-.874-.383-1.914-.442-3.057h2.994v3.057zm0-5.057v-3h2.994c-.059-1.143-.212-2.183-.442-3.057h-2.552v3.057zm4 0v-3h2.552c-.23.874-.383 1.914-.442 3.057h-2.11zm-6 0h-2.11c-.059-1.143-.212-2.183-.442-3.057h2.552v3.057zm-1.613-5.057c.708-2.324 2.528-4.089 4.613-4.786v4.786h-4.613zm6.226 0v-4.786c2.085.697 3.905 2.462 4.613 4.786h-4.613zm-1.613 12.114v4.786c-2.085-.697-3.905-2.462-4.613-4.786h4.613zm2 0h4.613c-.708 2.324-2.528 4.089-4.613 4.786v-4.786zm-5.613-2.057c.23.874.383 1.914.442 3.057h-2.994v-3.057h2.552zm8.165 0h2.552v3.057h-2.994c.059-1.143.212-2.183.442-3.057z" />
                                    </svg>
                                    Web
                                </button>
                            </div>
                        </div>

                        {/* Country Filter */}
                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-3">🌍 Shteti</label>
                            <div className="flex gap-2 flex-wrap">
                                <button
                                    onClick={() => setFilterCountry('all')}
                                    className={`px-5 py-2.5 rounded-lg font-medium transition-all ${filterCountry === 'all'
                                        ? 'bg-slate-700 text-white shadow-md'
                                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                                        }`}
                                >
                                    Të Gjitha
                                </button>
                                <button
                                    onClick={() => setFilterCountry('Kosove')}
                                    className={`px-5 py-2.5 rounded-lg font-medium transition-all ${filterCountry === 'Kosove'
                                        ? 'bg-blue-600 text-white shadow-md'
                                        : 'bg-blue-50 text-blue-700 hover:bg-blue-100'
                                        }`}
                                >
                                    Kosovë
                                </button>
                                <button
                                    onClick={() => setFilterCountry('Shqiperi')}
                                    className={`px-5 py-2.5 rounded-lg font-medium transition-all ${filterCountry === 'Shqiperi'
                                        ? 'bg-red-600 text-white shadow-md'
                                        : 'bg-red-50 text-red-700 hover:bg-red-100'
                                        }`}
                                >
                                    Shqipëri
                                </button>
                                <button
                                    onClick={() => setFilterCountry('Maqedoni')}
                                    className={`px-5 py-2.5 rounded-lg font-medium transition-all ${filterCountry === 'Maqedoni'
                                        ? 'bg-yellow-600 text-white shadow-md'
                                        : 'bg-yellow-50 text-yellow-700 hover:bg-yellow-100'
                                        }`}
                                >
                                    Maqedoni
                                </button>
                                <button
                                    onClick={() => setFilterCountry('Tjeter')}
                                    className={`px-5 py-2.5 rounded-lg font-medium transition-all ${filterCountry === 'Tjeter'
                                        ? 'bg-green-600 text-white shadow-md'
                                        : 'bg-green-50 text-green-700 hover:bg-green-100'
                                        }`}
                                >
                                    Tjetër
                                </button>
                            </div>
                        </div>

                        {/* Product Filter */}
                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-3">📦 Produkti</label>
                            <select value={filterProduct} onChange={(e) => setFilterProduct(e.target.value)} className="w-full px-4 py-2.5 rounded-lg border-2 border-slate-200 bg-white hover:border-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all">
                                <option value="all">Të gjitha produktet</option>
                                {uniqueProducts.map(p => (
                                    <option key={p.id} value={p.id}>{p.name}</option>
                                ))}
                            </select>
                        </div>

                        {/* Reset Button */}
                        {(filterSource !== 'all' || filterCountry !== 'all' || filterProduct !== 'all') && (
                            <div className="pt-2 border-t border-slate-200">
                                <button
                                    onClick={() => {
                                        setFilterSource('all');
                                        setFilterCountry('all');
                                        setFilterProduct('all');
                                    }}
                                    className="w-full px-4 py-2.5 bg-slate-700 text-white rounded-lg hover:bg-slate-800 transition-colors font-medium flex items-center justify-center gap-2"
                                >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                                    </svg>
                                    Reseto Filtrat
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </Card>

            {/* Statistics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                <Card>
                    <h3 className="text-sm font-bold text-slate-700 uppercase mb-4">Total Porosi</h3>
                    <div className="text-4xl font-bold text-slate-800">{orders.length}</div>
                </Card>
                <Card>
                    <h3 className="text-sm font-bold text-slate-700 uppercase mb-4">
                        {months.find(m => m.value === selectedMonth)?.label} {selectedYear}
                    </h3>
                    <div className="text-4xl font-bold text-blue-600">{filteredOrders.length}</div>
                </Card>
                <Card>
                    <h3 className="text-sm font-bold text-slate-700 uppercase mb-4">Të Ardhura Totale</h3>
                    <div className="text-4xl font-bold text-green-600">€{totalRevenue.toFixed(2)}</div>
                </Card>
                <Card>
                    <h3 className="text-sm font-bold text-slate-700 uppercase mb-4">
                        Të Ardhura ({months.find(m => m.value === selectedMonth)?.label})
                    </h3>
                    <div className="text-4xl font-bold text-purple-600">€{filteredRevenue.toFixed(2)}</div>
                </Card>
            </div>

            {/* Orders Table */}
            <Card>
                <h2 className="text-xl font-bold text-slate-800 mb-6">Lista e Porosive</h2>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-slate-200">
                                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Burimi</th>
                                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Data</th>
                                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Produkti</th>
                                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Klienti</th>
                                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Shteti</th>
                                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Sasia</th>
                                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Çmimi</th>
                                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Veprime</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredOrders.length > 0 ? (
                                filteredOrders.map((order) => (
                                    <tr key={order.id} className="border-b border-slate-100 hover:bg-slate-50">
                                        <td className="py-4 px-4"><SourceIcon source={order.source} /></td>
                                        <td className="py-4 px-4 text-slate-700">{formatDate(order.date)}</td>
                                        <td className="py-4 px-4 text-slate-700 font-medium">{order.productName}</td>
                                        <td className="py-4 px-4 text-slate-700">{order.customerName} {order.customerSurname}</td>
                                        <td className="py-4 px-4">
                                            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${order.country === 'Kosove' ? 'bg-blue-100 text-blue-700' :
                                                order.country === 'Shqiperi' ? 'bg-red-100 text-red-700' :
                                                    'bg-yellow-100 text-yellow-700'
                                                }`}>
                                                {order.country}
                                            </span>
                                        </td>
                                        <td className="py-4 px-4 text-slate-700">{order.quantity}</td>
                                        <td className="py-4 px-4 font-bold text-slate-800">€{order.totalPrice.toFixed(2)}</td>
                                        <td className="py-4 px-4">
                                            <div className="flex space-x-2">
                                                <button onClick={() => handleEdit(order)} className="text-blue-600 hover:text-blue-800 text-sm font-medium">Edito</button>
                                                <button onClick={() => { setSelectedOrder(order); setIsDeleteDialogOpen(true); }} className="text-red-600 hover:text-red-800 text-sm font-medium">Fshi</button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="8" className="py-8">
                                        <EmptyState icon="📦" title="Nuk ka porosi" message="Shto porosinë e parë." />
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </Card>

            {/* Modals */}
            <Modal isOpen={isAddModalOpen || isEditModalOpen} onClose={() => { setIsAddModalOpen(false); setIsEditModalOpen(false); setSelectedOrder(null); }} title={selectedOrder ? 'Edito Porosi' : 'Shto Porosi'}>
                <OrderForm order={selectedOrder} stock={stock} onSave={handleSave} onCancel={() => { setIsAddModalOpen(false); setIsEditModalOpen(false); setSelectedOrder(null); }} />
            </Modal>

            <ConfirmDialog isOpen={isDeleteDialogOpen} onClose={() => setIsDeleteDialogOpen(false)} onConfirm={handleDelete} title="Fshi Porosi" message="A jeni të sigurt?" confirmText="Fshi" cancelText="Anulo" type="danger" />
        </div>
    );
};

const OrderForm = ({ order, stock, onSave, onCancel }) => {
    const [formData, setFormData] = useState({
        productId: order?.productId || '',
        productName: order?.productName || '',
        quantity: order?.quantity || '',
        pricePerUnit: order?.pricePerUnit || '',
        customerName: order?.customerName || '',
        customerSurname: order?.customerSurname || '',
        address: order?.address || '',
        city: order?.city || '',
        country: order?.country || '',
        source: order?.source || 'web',
        notes: order?.notes || '',
    });

    const [error, setError] = useState('');

    const handleProductChange = (e) => {
        const selectedProduct = stock.find(p => p.id === parseInt(e.target.value));
        if (selectedProduct) {
            setFormData({
                ...formData,
                productId: selectedProduct.id,
                productName: selectedProduct.name,
                pricePerUnit: selectedProduct.netPrice || 0
            });
            setError('');
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const selectedProduct = stock.find(p => p.id === parseInt(formData.productId));

        if (!selectedProduct) {
            setError('Ju lutem zgjidhni një produkt.');
            return;
        }

        if (parseInt(formData.quantity) > selectedProduct.quantity) {
            setError(`Sasia e kërkuar (${formData.quantity}) tejkalon stokun e disponueshëm (${selectedProduct.quantity}).`);
            return;
        }

        if (formData.productId && formData.quantity > 0 && formData.customerName && formData.country) {
            onSave({
                ...formData,
                productId: parseInt(formData.productId),
                quantity: parseInt(formData.quantity),
                pricePerUnit: parseFloat(formData.pricePerUnit)
            });
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Produkti</label>
                <select value={formData.productId} onChange={handleProductChange} className="w-full px-4 py-2 rounded-lg border border-slate-300" required>
                    <option value="">Zgjidh produktin...</option>
                    {stock.map(product => (
                        <option key={product.id} value={product.id}>
                            {product.name} - €{product.netPrice} (Në stok: {product.quantity})
                        </option>
                    ))}
                </select>
            </div>

            <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Sasia</label>
                <input
                    type="number"
                    min="1"
                    value={formData.quantity}
                    onChange={(e) => {
                        setFormData({ ...formData, quantity: e.target.value });
                        setError('');
                    }}
                    className={`w-full px-4 py-2 rounded-lg border ${error ? 'border-red-500' : 'border-slate-300'}`}
                    required
                />
                {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
            </div>

            <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Çmimi për Copë (€)</label>
                <input type="number" step="0.01" value={formData.pricePerUnit} onChange={(e) => setFormData({ ...formData, pricePerUnit: e.target.value })} className="w-full px-4 py-2 rounded-lg border border-slate-300 bg-slate-50" readOnly />
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Emri</label>
                    <input type="text" value={formData.customerName} onChange={(e) => setFormData({ ...formData, customerName: e.target.value })} className="w-full px-4 py-2 rounded-lg border border-slate-300" required />
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Mbiemri</label>
                    <input type="text" value={formData.customerSurname} onChange={(e) => setFormData({ ...formData, customerSurname: e.target.value })} className="w-full px-4 py-2 rounded-lg border border-slate-300" required />
                </div>
            </div>

            <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Adresa</label>
                <input type="text" value={formData.address} onChange={(e) => setFormData({ ...formData, address: e.target.value })} className="w-full px-4 py-2 rounded-lg border border-slate-300" />
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Qyteti</label>
                    <input type="text" value={formData.city} onChange={(e) => setFormData({ ...formData, city: e.target.value })} className="w-full px-4 py-2 rounded-lg border border-slate-300" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Shteti</label>
                    <select value={formData.country} onChange={(e) => setFormData({ ...formData, country: e.target.value })} className="w-full px-4 py-2 rounded-lg border border-slate-300" required>
                        <option value="">Zgjidh shtetin...</option>
                        <option value="Kosove">Kosovë</option>
                        <option value="Maqedoni">Maqedoni</option>
                        <option value="Shqiperi">Shqipëri</option>
                    </select>
                </div>
            </div>

            <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Burimi i Porosisë</label>
                <select value={formData.source} onChange={(e) => setFormData({ ...formData, source: e.target.value })} className="w-full px-4 py-2 rounded-lg border border-slate-300" required>
                    <option value="web">Web</option>
                    <option value="facebook">Facebook</option>
                    <option value="instagram">Instagram</option>
                </select>
            </div>

            <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Shënime (Opsionale)</label>
                <textarea value={formData.notes} onChange={(e) => setFormData({ ...formData, notes: e.target.value })} rows="3" className="w-full px-4 py-2 rounded-lg border border-slate-300" />
            </div>

            <div className="flex space-x-3 pt-4">
                <button type="submit" className="flex-1 px-4 py-2 bg-slate-700 text-white rounded-lg">Ruaj</button>
                <button type="button" onClick={onCancel} className="flex-1 px-4 py-2 bg-slate-200 text-slate-700 rounded-lg">Anulo</button>
            </div>
        </form>
    );
};

export default Orders;
