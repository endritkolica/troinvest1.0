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

const CategoryIcon = ({ category }) => {
    switch (category) {
        case 'rryma':
            return (
                <div className="p-2 rounded-full bg-yellow-100 text-yellow-600">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                </div>
            );
        case 'uji':
            return (
                <div className="p-2 rounded-full bg-blue-100 text-blue-600">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                    </svg>
                </div>
            );
        case 'mbeturinat':
            return (
                <div className="p-2 rounded-full bg-slate-100 text-slate-600">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                </div>
            );
        case 'tatimi':
            return (
                <div className="p-2 rounded-full bg-red-100 text-red-600">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                </div>
            );
        case 'interneti':
            return (
                <div className="p-2 rounded-full bg-indigo-100 text-indigo-600">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M8.111 16.404a5.5 5.5 0 017.778 0M12 20h.01m-7.08-7.071c3.904-3.905 10.236-3.905 14.141 0M1.394 9.393c5.857-5.857 15.355-5.857 21.213 0" />
                    </svg>
                </div>
            );
        case 'mirembajtja':
            return (
                <div className="p-2 rounded-full bg-orange-100 text-orange-600">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" />
                    </svg>
                </div>
            );
        case 'marketingu':
            return (
                <div className="p-2 rounded-full bg-pink-100 text-pink-600">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" />
                    </svg>
                </div>
            );
        default:
            return (
                <div className="p-2 rounded-full bg-gray-100 text-gray-600">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                </div>
            );
    }
};

const formatCategory = (category, subCategory) => {
    switch (category) {
        case 'rryma': return 'Rrymë';
        case 'uji': return 'Ujë';
        case 'mbeturinat': return 'Mbeturinat';
        case 'tatimi':
            if (subCategory === 'page') return 'Tatimi në Pagë';
            if (subCategory === 'fitim') return 'Tatimi në Fitim';
            if (subCategory === 'shitje') return 'Tatimi në Shitje';
            return 'Tatimet';
        case 'interneti': return 'Internet';
        case 'mirembajtja': return 'Mirëmbajtja';
        case 'marketingu': return 'Marketing';
        default: return 'Tjetër';
    }
};

const Expenses = () => {
    const { data, loading, updateData } = useData();
    const { success, error } = useToast();
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [selectedExpense, setSelectedExpense] = useState(null);
    const [filterCategory, setFilterCategory] = useState('all');

    // Filter state - Default to current month and year
    const currentDate = new Date();
    const [selectedMonth, setSelectedMonth] = useState(currentDate.getMonth() + 1);
    const [selectedYear, setSelectedYear] = useState(currentDate.getFullYear());

    if (loading) return <LoadingPage />;

    // Ensure expenses exists, default to empty array if not
    const expenses = data && data.expenses ? data.expenses : [];

    // Filter by month/year first, then by category
    const monthYearFilteredExpenses = expenses.filter(e => {
        const expenseDate = new Date(e.date);
        return expenseDate.getMonth() + 1 === selectedMonth && expenseDate.getFullYear() === selectedYear;
    });

    const filteredExpenses = filterCategory === 'all'
        ? monthYearFilteredExpenses
        : monthYearFilteredExpenses.filter(e => e.category === filterCategory);

    // Sort by date descending
    filteredExpenses.sort((a, b) => new Date(b.date) - new Date(a.date));

    const totalExpenses = expenses.reduce((sum, e) => sum + (parseFloat(e.amount) || 0), 0);
    const filteredTotal = monthYearFilteredExpenses.reduce((sum, e) => sum + (parseFloat(e.amount) || 0), 0);

    const handleAdd = () => setIsAddModalOpen(true);

    const handleEdit = (expense) => {
        setSelectedExpense(expense);
        setIsEditModalOpen(true);
    };

    const handleSave = async (formData) => {
        try {
            if (selectedExpense) {
                // Edit existing
                const updatedExpenses = expenses.map(e =>
                    e.id === selectedExpense.id ? { ...e, ...formData } : e
                );
                await updateData('expenses', updatedExpenses);
                setIsEditModalOpen(false);
                success('Shpenzimi u përditësua me sukses!');
            } else {
                // Add new
                const newExpense = {
                    id: Date.now(),
                    ...formData
                };
                await updateData('expenses', [...expenses, newExpense]);
                setIsAddModalOpen(false);
                success('Shpenzimi u shtua me sukses!');
            }
            setSelectedExpense(null);
        } catch (err) {
            console.error(err);
            error('Gabim gjatë ruajtjes së shpenzimit');
        }
    };

    const handleDelete = async () => {
        try {
            const updatedExpenses = expenses.filter(e => e.id !== selectedExpense.id);
            await updateData('expenses', updatedExpenses);
            setIsDeleteDialogOpen(false);
            setSelectedExpense(null);
            success('Shpenzimi u fshi me sukses!');
        } catch (err) {
            error('Gabim gjatë fshirjes së shpenzimit');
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

    // Month and year options
    const months = [
        { value: 1, label: 'Janar' }, { value: 2, label: 'Shkurt' }, { value: 3, label: 'Mars' },
        { value: 4, label: 'Prill' }, { value: 5, label: 'Maj' }, { value: 6, label: 'Qershor' },
        { value: 7, label: 'Korrik' }, { value: 8, label: 'Gusht' }, { value: 9, label: 'Shtator' },
        { value: 10, label: 'Tetor' }, { value: 11, label: 'Nëntor' }, { value: 12, label: 'Dhjetor' }
    ];
    const years = Array.from({ length: 2099 - 2020 + 1 }, (_, i) => 2020 + i);

    return (
        <div className="flex-1 h-screen overflow-y-auto bg-background p-8">
            <div className="flex justify-between items-center mb-8">
                <div className="flex items-center space-x-4">
                    <img src="./logo.png" alt="Logo" className="h-10 w-auto object-contain" />
                    <h1 className="text-3xl font-bold text-slate-800">Shpenzimet</h1>
                </div>
                <Tooltip text="Shto shpenzim të ri">
                    <button onClick={handleAdd} className="px-4 py-2 bg-slate-700 text-white rounded-lg shadow-neumorphic hover:shadow-neumorphic-inset transition-all">
                        + Shto Shpenzim
                    </button>
                </Tooltip>
            </div>

            {/* Month/Year Filters */}
            <Card className="mb-8">
                <div className="flex items-center gap-4">
                    <span className="text-sm font-semibold text-slate-700">Filtro sipas:</span>
                    <select value={selectedMonth} onChange={(e) => setSelectedMonth(parseInt(e.target.value))} className="px-4 py-2 rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-slate-500">
                        {months.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
                    </select>
                    <select value={selectedYear} onChange={(e) => setSelectedYear(parseInt(e.target.value))} className="px-4 py-2 rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-slate-500">
                        {years.map(y => <option key={y} value={y}>{y}</option>)}
                    </select>
                </div>
            </Card>

            {/* Statistics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <Card>
                    <h3 className="text-sm font-bold text-slate-700 uppercase mb-4">Total Shpenzime (Gjithsej)</h3>
                    <div className="text-4xl font-bold text-red-600">€{totalExpenses.toFixed(2)}</div>
                </Card>
                <Card>
                    <h3 className="text-sm font-bold text-slate-700 uppercase mb-4">
                        {months.find(m => m.value === selectedMonth)?.label} {selectedYear}
                    </h3>
                    <div className="text-4xl font-bold text-slate-800">€{filteredTotal.toFixed(2)}</div>
                </Card>
                <Card>
                    <h3 className="text-sm font-bold text-slate-700 uppercase mb-4">Numri i Faturave</h3>
                    <div className="text-4xl font-bold text-slate-800">{monthYearFilteredExpenses.length}</div>
                </Card>
            </div>

            {/* Category Filters */}
            <div className="mb-4">
                <span className="text-sm font-semibold text-slate-700 mb-2 block">Kategoria:</span>
            </div>

            <div className="flex space-x-2 mb-6 overflow-x-auto pb-2">
                {['all', 'rryma', 'uji', 'mbeturinat', 'tatimi', 'interneti', 'mirembajtja', 'marketingu', 'tjetër'].map(cat => (
                    <button
                        key={cat}
                        onClick={() => setFilterCategory(cat)}
                        className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${filterCategory === cat
                            ? 'bg-slate-700 text-white shadow-md'
                            : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                            }`}
                    >
                        {cat === 'all' ? 'Të Gjitha' : (cat === 'tatimi' ? 'Tatimet' : formatCategory(cat))}
                    </button>
                ))}
            </div>

            {/* Expenses List */}
            <Card>
                <h2 className="text-xl font-bold text-slate-800 mb-6">Lista e Shpenzimeve</h2>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-slate-200">
                                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Kategoria</th>
                                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Përshkrimi</th>
                                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Data</th>
                                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Shuma</th>
                                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Veprime</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredExpenses.length > 0 ? (
                                filteredExpenses.map((expense) => (
                                    <tr key={expense.id} className="border-b border-slate-100 hover:bg-slate-50">
                                        <td className="py-4 px-4">
                                            <div className="flex items-center space-x-3">
                                                <CategoryIcon category={expense.category} />
                                                <span className="font-medium text-slate-700">{formatCategory(expense.category, expense.subCategory)}</span>
                                            </div>
                                        </td>
                                        <td className="py-4 px-4 text-slate-600">{expense.description || '-'}</td>
                                        <td className="py-4 px-4 text-slate-600">{formatDate(expense.date)}</td>
                                        <td className="py-4 px-4 font-bold text-slate-800">€{parseFloat(expense.amount).toFixed(2)}</td>
                                        <td className="py-4 px-4">
                                            <div className="flex space-x-2">
                                                <button onClick={() => handleEdit(expense)} className="text-blue-600 hover:text-blue-800 text-sm font-medium">Edito</button>
                                                <button onClick={() => { setSelectedExpense(expense); setIsDeleteDialogOpen(true); }} className="text-red-600 hover:text-red-800 text-sm font-medium">Fshi</button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="5" className="py-8">
                                        <EmptyState icon="💸" title="Nuk ka shpenzime" message="Shto shpenzimin e parë." />
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </Card>

            {/* Modals */}
            <Modal isOpen={isAddModalOpen || isEditModalOpen} onClose={() => { setIsAddModalOpen(false); setIsEditModalOpen(false); setSelectedExpense(null); }} title={selectedExpense ? 'Edito Shpenzim' : 'Shto Shpenzim'}>
                <ExpenseForm expense={selectedExpense} onSave={handleSave} onCancel={() => { setIsAddModalOpen(false); setIsEditModalOpen(false); setSelectedExpense(null); }} />
            </Modal>

            <ConfirmDialog isOpen={isDeleteDialogOpen} onClose={() => setIsDeleteDialogOpen(false)} onConfirm={handleDelete} title="Fshi Shpenzim" message="A jeni të sigurt?" confirmText="Fshi" cancelText="Anulo" type="danger" />
        </div>
    );
};

const ExpenseForm = ({ expense, onSave, onCancel }) => {
    const [formData, setFormData] = useState({
        category: expense?.category || 'rryma',
        subCategory: expense?.subCategory || '',
        amount: expense?.amount || '',
        date: expense?.date || new Date().toISOString().split('T')[0],
        description: expense?.description || '',
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave({
            ...formData,
            amount: parseFloat(formData.amount)
        });
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Kategoria</label>
                <div className="space-y-3">
                    <select
                        value={formData.category}
                        onChange={(e) => setFormData({ ...formData, category: e.target.value, subCategory: '' })}
                        className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-500"
                        required
                    >
                        <option value="rryma">Rrymë</option>
                        <option value="uji">Ujë</option>
                        <option value="mbeturinat">Mbeturinat</option>
                        <option value="tatimi">Tatimet</option>
                        <option value="interneti">Internet</option>
                        <option value="mirembajtja">Mirëmbajtja</option>
                        <option value="marketingu">Marketing</option>
                        <option value="tjetër">Tjetër</option>
                    </select>

                    {formData.category === 'tatimi' && (
                        <select
                            value={formData.subCategory}
                            onChange={(e) => setFormData({ ...formData, subCategory: e.target.value })}
                            className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-500 bg-slate-50"
                            required
                        >
                            <option value="">Zgjidh llojin e tatimit</option>
                            <option value="page">Tatimi në Pagë</option>
                            <option value="fitim">Tatimi në Fitim</option>
                            <option value="shitje">Tatimi në Shitje</option>
                        </select>
                    )}
                </div>
            </div>

            <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Shuma (€)</label>
                <input
                    type="number"
                    step="0.01"
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                    className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-500"
                    placeholder="0.00"
                    required
                />
            </div>

            <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Data</label>
                <input
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-500"
                    required
                />
            </div>

            <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Përshkrimi (Opsionale)</label>
                <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows="3"
                    className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-500"
                    placeholder="Detaje shtesë..."
                />
            </div>

            <div className="flex space-x-3 pt-4">
                <button type="submit" className="flex-1 px-4 py-2 bg-slate-700 text-white rounded-lg hover:bg-slate-800 transition-colors">Ruaj</button>
                <button type="button" onClick={onCancel} className="flex-1 px-4 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition-colors">Anulo</button>
            </div>
        </form>
    );
};

export default Expenses;
