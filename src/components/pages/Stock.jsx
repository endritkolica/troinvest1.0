import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import Modal from '../Modal';
import ConfirmDialog from '../ConfirmDialog';
import LoadingSpinner, { LoadingPage } from '../LoadingSpinner';
import EmptyState from '../EmptyState';
import Tooltip from '../Tooltip';

const Card = ({ children, className = "" }) => (
    <div className={`bg-background rounded-2xl shadow-neumorphic p-6 ${className}`}>
        {children}
    </div>
);

const Stock = () => {
    const { data, loading, updateData } = useData();
    const { success, error } = useToast();
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [selectedItem, setSelectedItem] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [priceType, setPriceType] = useState('net'); // 'net' or 'gross'
    const [statusFilter, setStatusFilter] = useState('all'); // 'all', 'good', 'low', 'critical'

    if (loading) return <LoadingPage />;
    if (!data) return <div className="p-10">Nuk u gjetën të dhëna.</div>;

    const stockItems = data.stockItems || [];

    // Apply filters
    const filteredItems = stockItems.filter(item => {
        const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    const handleEdit = (item) => {
        setSelectedItem(item);
        setIsEditModalOpen(true);
    };

    const handleAdd = () => {
        setIsAddModalOpen(true);
    };

    const handleSave = async (formData) => {
        try {
            if (selectedItem) {
                const updatedItems = stockItems.map(item =>
                    item.id === selectedItem.id ? { ...item, ...formData } : item
                );
                await updateData('stockItems', updatedItems);
                setIsEditModalOpen(false);
                setSelectedItem(null);
                success('Produkti u përditësua me sukses!');
            } else {
                const newItem = { id: Date.now(), ...formData };
                await updateData('stockItems', [...stockItems, newItem]);
                setIsAddModalOpen(false);
                success('Produkti u shtua me sukses!');
            }
        } catch (err) {
            error('Gabim gjatë ruajtjes së produktit');
        }
    };

    const handleDelete = async () => {
        try {
            const updatedItems = stockItems.filter(item => item.id !== selectedItem.id);
            await updateData('stockItems', updatedItems);
            setIsDeleteDialogOpen(false);
            setSelectedItem(null);
            success('Produkti u fshi me sukses!');
        } catch (err) {
            error('Gabim gjatë fshirjes së produktit');
        }
    };

    // Calculate total value based on selected price type
    const totalValue = stockItems.reduce((total, item) => {
        const price = priceType === 'net' ? (item.netPrice || 0) : (item.grossPrice || 0);
        return total + (item.quantity * price);
    }, 0);

    return (
        <div className="flex-1 h-screen overflow-y-auto bg-background p-8">
            <div className="flex justify-between items-center mb-8">
                <div className="flex items-center space-x-4">
                    <img
                        src="/logo.png"
                        alt="TROI INVEST Logo"
                        className="h-10 w-auto object-contain"
                    />
                    <h1 className="text-3xl font-bold text-slate-800">Stoku</h1>
                </div>
                <Tooltip text="Shto produkt të ri (Ctrl+N)">
                    <button
                        onClick={handleAdd}
                        className="px-4 py-2 bg-slate-700 text-white rounded-lg shadow-neumorphic hover:shadow-neumorphic-inset transition-all"
                    >
                        + Shto Produkt
                    </button>
                </Tooltip>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                <Card>
                    <h3 className="text-sm font-bold text-slate-700 uppercase mb-4">Total Produkte</h3>
                    <div className="text-4xl font-bold text-slate-800">{stockItems.length}</div>
                </Card>
                <Card>
                    <h3 className="text-sm font-bold text-slate-700 uppercase mb-4">Stoku i Ulët</h3>
                    <div className="text-4xl font-bold text-red-600">
                        {stockItems.filter(item => item.status === 'low' || item.status === 'critical').length}
                    </div>
                </Card>
                <Card>
                    <div className="flex flex-col">
                        <h3 className="text-sm font-bold text-slate-700 uppercase mb-4">Vlera Totale</h3>

                        {/* Stylish Toggle Buttons */}
                        <div className="flex gap-2 mb-4">
                            <button
                                onClick={() => setPriceType('net')}
                                className={`flex-1 px-4 py-2 rounded-lg font-semibold text-sm transition-all duration-200 ${priceType === 'net'
                                        ? 'bg-blue-600 text-white shadow-lg transform scale-105'
                                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                    }`}
                            >
                                Neto
                            </button>
                            <button
                                onClick={() => setPriceType('gross')}
                                className={`flex-1 px-4 py-2 rounded-lg font-semibold text-sm transition-all duration-200 ${priceType === 'gross'
                                        ? 'bg-purple-600 text-white shadow-lg transform scale-105'
                                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                    }`}
                            >
                                Bruto
                            </button>
                        </div>

                        {/* Price Display */}
                        <div className="text-4xl font-bold text-slate-800">
                            €{totalValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </div>

                        {/* Price Type Label */}
                        <div className="mt-2 text-xs text-slate-500 font-medium">
                            {priceType === 'net' ? 'Çmimi Neto' : 'Çmimi Bruto'}
                        </div>
                    </div>
                </Card>
            </div>

            <Card>
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
                    <h2 className="text-xl font-bold text-slate-800">Lista e Produkteve</h2>
                    <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
                        {/* Status Filter Buttons */}
                        <div className="flex gap-2 overflow-x-auto pb-2 sm:pb-0">
                            <button
                                onClick={() => setStatusFilter('all')}
                                className={`px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${statusFilter === 'all'
                                    ? 'bg-slate-700 text-white shadow-md'
                                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                    }`}
                            >
                                Të Gjitha
                            </button>
                            <button
                                onClick={() => setStatusFilter('good')}
                                className={`px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${statusFilter === 'good'
                                    ? 'bg-green-600 text-white shadow-md'
                                    : 'bg-green-100 text-green-700 hover:bg-green-200'
                                    }`}
                            >
                                Normal
                            </button>
                            <button
                                onClick={() => setStatusFilter('low')}
                                className={`px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${statusFilter === 'low'
                                    ? 'bg-yellow-600 text-white shadow-md'
                                    : 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200'
                                    }`}
                            >
                                I Ulët
                            </button>
                            <button
                                onClick={() => setStatusFilter('critical')}
                                className={`px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${statusFilter === 'critical'
                                    ? 'bg-red-600 text-white shadow-md'
                                    : 'bg-red-100 text-red-700 hover:bg-red-200'
                                    }`}
                            >
                                Kritik
                            </button>
                        </div>
                        {/* Search Input */}
                        <input
                            type="text"
                            placeholder="Kërko..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="px-4 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-500 w-full sm:w-64"
                        />
                    </div>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-slate-200">
                                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Produkti</th>
                                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Sasia</th>
                                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Stoku Minimal</th>
                                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Qmimi Neto</th>
                                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Qmimi Bruto</th>
                                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Statusi</th>
                                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Veprime</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredItems.length === 0 ? (
                                <tr>
                                    <td colSpan="7" className="py-8">
                                        <EmptyState
                                            icon="📦"
                                            title="Nuk ka produkte"
                                            message={searchTerm ? `Nuk u gjetën produkte që përputhen me "${searchTerm}"` : "Nuk ka produkte në stok. Shtoni një produkt të ri për të filluar."}
                                            actionLabel={searchTerm ? undefined : "+ Shto Produkt"}
                                            onAction={searchTerm ? undefined : handleAdd}
                                        />
                                    </td>
                                </tr>
                            ) : (
                                filteredItems.map((item) => (
                                    <tr key={item.id} className="border-b border-slate-100 hover:bg-slate-50">
                                        <td className="py-4 px-4 text-slate-700 font-medium">{item.name}</td>
                                        <td className="py-4 px-4 text-slate-600">{item.quantity}</td>
                                        <td className="py-4 px-4 text-slate-600">{item.minStock}</td>
                                        <td className="py-4 px-4 text-slate-800 font-semibold">€{item.netPrice || 0}</td>
                                        <td className="py-4 px-4 text-slate-800 font-semibold">€{item.grossPrice || 0}</td>
                                        <td className="py-4 px-4">
                                            <span className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${item.status === 'good' ? 'bg-green-100 text-green-700' :
                                                item.status === 'low' ? 'bg-yellow-100 text-yellow-700' :
                                                    'bg-red-100 text-red-700'
                                                }`}>
                                                {item.status === 'good' ? 'Normal' : item.status === 'low' ? 'I Ulët' : 'Kritik'}
                                            </span>
                                        </td>
                                        <td className="py-4 px-4">
                                            <div className="flex space-x-2">
                                                <Tooltip text="Edito produkt">
                                                    <button
                                                        onClick={() => handleEdit(item)}
                                                        className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                                                    >
                                                        Edito
                                                    </button>
                                                </Tooltip>
                                                <Tooltip text="Fshi produkt">
                                                    <button
                                                        onClick={() => {
                                                            setSelectedItem(item);
                                                            setIsDeleteDialogOpen(true);
                                                        }}
                                                        className="text-red-600 hover:text-red-800 text-sm font-medium"
                                                    >
                                                        Fshi
                                                    </button>
                                                </Tooltip>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </Card>

            <Modal
                isOpen={isAddModalOpen || isEditModalOpen}
                onClose={() => {
                    setIsAddModalOpen(false);
                    setIsEditModalOpen(false);
                    setSelectedItem(null);
                }}
                title={selectedItem ? 'Edito Produkt' : 'Shto Produkt të Ri'}
            >
                <ProductForm
                    item={selectedItem}
                    onSave={handleSave}
                    onCancel={() => {
                        setIsAddModalOpen(false);
                        setIsEditModalOpen(false);
                        setSelectedItem(null);
                    }}
                />
            </Modal>

            <ConfirmDialog
                isOpen={isDeleteDialogOpen}
                onClose={() => {
                    setIsDeleteDialogOpen(false);
                    setSelectedItem(null);
                }}
                onConfirm={handleDelete}
                title="Fshi Produkt"
                message={`A jeni të sigurt që dëshironi të fshini produktin "${selectedItem?.name}"? Kjo veprim nuk mund të zhbëhet.`}
                confirmText="Fshi"
                cancelText="Anulo"
                type="danger"
            />
        </div>
    );
};

const ProductForm = ({ item, onSave, onCancel }) => {
    const [formData, setFormData] = useState({
        name: item?.name || '',
        quantity: item?.quantity || 0,
        minStock: item?.minStock || 0,
        netPrice: item?.netPrice || 0,
        grossPrice: item?.grossPrice || 0,
    });
    const [errors, setErrors] = useState({});

    const validate = () => {
        const newErrors = {};
        if (!formData.name.trim()) {
            newErrors.name = 'Emri i produktit është i detyrueshëm';
        }
        if (formData.quantity < 0) {
            newErrors.quantity = 'Sasia duhet të jetë pozitive';
        }
        if (formData.minStock < 0) {
            newErrors.minStock = 'Stoku minimal duhet të jetë pozitiv';
        }
        if (formData.netPrice < 0) {
            newErrors.netPrice = 'Qmimi neto duhet të jetë pozitiv';
        }
        if (formData.grossPrice < 0) {
            newErrors.grossPrice = 'Qmimi bruto duhet të jetë pozitiv';
        }
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (validate()) {
            const status = formData.quantity < formData.minStock ?
                (formData.quantity < formData.minStock * 0.5 ? 'critical' : 'low') : 'good';
            onSave({ ...formData, status });
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Emri i Produktit</label>
                <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => {
                        setFormData({ ...formData, name: e.target.value });
                        if (errors.name) setErrors({ ...errors, name: null });
                    }}
                    className={`w-full px-4 py-2 rounded-lg border focus:outline-none focus:ring-2 ${errors.name ? 'border-red-300 focus:ring-red-500' : 'border-slate-300 focus:ring-slate-500'
                        }`}
                />
                {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name}</p>}
            </div>
            <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Sasia</label>
                <input
                    type="number"
                    value={formData.quantity}
                    onChange={(e) => {
                        setFormData({ ...formData, quantity: parseInt(e.target.value) || 0 });
                        if (errors.quantity) setErrors({ ...errors, quantity: null });
                    }}
                    className={`w-full px-4 py-2 rounded-lg border focus:outline-none focus:ring-2 ${errors.quantity ? 'border-red-300 focus:ring-red-500' : 'border-slate-300 focus:ring-slate-500'
                        }`}
                    min="0"
                />
                {errors.quantity && <p className="mt-1 text-sm text-red-600">{errors.quantity}</p>}
            </div>
            <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Stoku Minimal</label>
                <input
                    type="number"
                    value={formData.minStock}
                    onChange={(e) => {
                        setFormData({ ...formData, minStock: parseInt(e.target.value) || 0 });
                        if (errors.minStock) setErrors({ ...errors, minStock: null });
                    }}
                    className={`w-full px-4 py-2 rounded-lg border focus:outline-none focus:ring-2 ${errors.minStock ? 'border-red-300 focus:ring-red-500' : 'border-slate-300 focus:ring-slate-500'
                        }`}
                    min="0"
                />
                {errors.minStock && <p className="mt-1 text-sm text-red-600">{errors.minStock}</p>}
            </div>
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Qmimi Neto (€)</label>
                    <input
                        type="number"
                        step="0.01"
                        value={formData.netPrice}
                        onChange={(e) => {
                            setFormData({ ...formData, netPrice: parseFloat(e.target.value) || 0 });
                            if (errors.netPrice) setErrors({ ...errors, netPrice: null });
                        }}
                        className={`w-full px-4 py-2 rounded-lg border focus:outline-none focus:ring-2 ${errors.netPrice ? 'border-red-300 focus:ring-red-500' : 'border-slate-300 focus:ring-slate-500'
                            }`}
                        min="0"
                    />
                    {errors.netPrice && <p className="mt-1 text-sm text-red-600">{errors.netPrice}</p>}
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Qmimi Bruto (€)</label>
                    <input
                        type="number"
                        step="0.01"
                        value={formData.grossPrice}
                        onChange={(e) => {
                            setFormData({ ...formData, grossPrice: parseFloat(e.target.value) || 0 });
                            if (errors.grossPrice) setErrors({ ...errors, grossPrice: null });
                        }}
                        className={`w-full px-4 py-2 rounded-lg border focus:outline-none focus:ring-2 ${errors.grossPrice ? 'border-red-300 focus:ring-red-500' : 'border-slate-300 focus:ring-slate-500'
                            }`}
                        min="0"
                    />
                    {errors.grossPrice && <p className="mt-1 text-sm text-red-600">{errors.grossPrice}</p>}
                </div>
            </div>
            <div className="flex space-x-3 pt-4">
                <Tooltip text="Ruaj produkt (Ctrl+S)">
                    <button
                        type="submit"
                        className="flex-1 px-4 py-2 bg-slate-700 text-white rounded-lg hover:bg-slate-800 transition-colors"
                    >
                        Ruaj
                    </button>
                </Tooltip>
                <button
                    type="button"
                    onClick={onCancel}
                    className="flex-1 px-4 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition-colors"
                >
                    Anulo
                </button>
            </div>
        </form>
    );
};

export default Stock;

