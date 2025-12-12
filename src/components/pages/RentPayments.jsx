import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import Modal from '../Modal';
import LoadingSpinner, { LoadingPage } from '../LoadingSpinner';
import Tooltip from '../Tooltip';

const Card = ({ children, className = "" }) => (
    <div className={`bg-background rounded-2xl shadow-neumorphic p-6 ${className}`}>
        {children}
    </div>
);

const RentPayments = () => {
    const { data, loading, updateData, getClientById, getPropertyById } = useData();
    const { success, info, error } = useToast();
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const currentDate = new Date();
    const [selectedMonth, setSelectedMonth] = useState(currentDate.getMonth() + 1);
    const [selectedYear, setSelectedYear] = useState(currentDate.getFullYear());
    const [statusFilter, setStatusFilter] = useState('all');
    const [selectedPayment, setSelectedPayment] = useState(null);

    if (loading) return <LoadingPage />;
    if (!data) return <div className="p-10">Nuk u gjetën të dhëna.</div>;

    const payments = data.payments || [];

    // Filter payments based on status and date
    const filteredPayments = payments.filter(p => {
        const pDate = new Date(p.dueDate);
        const matchMonth = (pDate.getMonth() + 1) === parseInt(selectedMonth);
        const matchYear = pDate.getFullYear() === parseInt(selectedYear);
        const matchStatus = statusFilter === 'all' || p.status === statusFilter;

        return matchMonth && matchYear && matchStatus;
    });

    const months = [
        { value: 1, label: 'Janar' }, { value: 2, label: 'Shkurt' }, { value: 3, label: 'Mars' },
        { value: 4, label: 'Prill' }, { value: 5, label: 'Maj' }, { value: 6, label: 'Qershor' },
        { value: 7, label: 'Korrik' }, { value: 8, label: 'Gusht' }, { value: 9, label: 'Shtator' },
        { value: 10, label: 'Tetor' }, { value: 11, label: 'Nëntor' }, { value: 12, label: 'Dhjetor' }
    ];

    const currentYear = new Date().getFullYear();
    const years = Array.from({ length: 2099 - 2023 }, (_, i) => 2024 + i); // From 2024 to 2099

    const handleMarkAsPaid = async (paymentId) => {
        try {
            const updatedPayments = payments.map(p =>
                p.id === paymentId ? { ...p, status: 'paid' } : p
            );
            await updateData('payments', updatedPayments);
            success('Pagesa u shënua si e paguar!');
        } catch (err) {
            info('Gabim gjatë përditësimit të pagesës');
        }
    };

    const handleAdd = () => {
        setIsAddModalOpen(true);
    };

    const handleSave = async (formData) => {
        try {
            const client = getClientById(formData.tenantId);
            const property = getPropertyById(formData.propertyId);

            const paymentData = {
                ...formData,
                tenant: client ? client.name : '',
                property: property ? property.address : ''
            };

            await updateData('payments', [...payments, { id: Date.now(), ...paymentData }]);
            setIsAddModalOpen(false);
            success('Pagesa u shtua me sukses!');
        } catch (err) {
            error('Gabim gjatë ruajtjes së pagesës');
        }
    };

    const handleDetails = (payment) => {
        const propertyName = payment.propertyId ? getPropertyById(payment.propertyId)?.address : payment.property;
        const tenantName = payment.tenantId ? getClientById(payment.tenantId)?.name : payment.tenant;
        const tenantPhone = payment.tenantId ? getClientById(payment.tenantId)?.phone : 'N/A';

        info(`Prona: ${propertyName}\nQiramarrësi: ${tenantName}\nTel: ${tenantPhone}\nShuma: €${payment.amount}\nData: ${payment.dueDate}\nMuaji: ${payment.month}`);
    };

    const handleEdit = (payment) => {
        setSelectedPayment(payment);
        setIsEditModalOpen(true);
    };

    const handleUpdate = async (formData) => {
        try {
            const client = getClientById(formData.tenantId);
            const property = getPropertyById(formData.propertyId);

            const paymentData = {
                ...formData,
                tenant: client ? client.name : '',
                property: property ? property.address : ''
            };

            const updatedPayments = payments.map(p =>
                p.id === selectedPayment.id ? { ...p, ...paymentData } : p
            );
            await updateData('payments', updatedPayments);
            setIsEditModalOpen(false);
            setSelectedPayment(null);
            success('Pagesa u përditësua me sukses!');
        } catch (err) {
            error('Gabim gjatë përditësimit të pagesës');
        }
    };

    // Calculate totals based on FILTERED data to reflect the selected month view
    const totalMonthly = filteredPayments.reduce((sum, p) => sum + p.amount, 0);
    const paidAmount = filteredPayments.filter(p => p.status === 'paid').reduce((sum, p) => sum + p.amount, 0);
    const pendingAmount = filteredPayments.filter(p => p.status === 'pending').reduce((sum, p) => sum + p.amount, 0);
    const overdueAmount = filteredPayments.filter(p => p.status === 'overdue').reduce((sum, p) => sum + p.amount, 0);

    // Helpers for display
    const getPropertyName = (p) => p.propertyId ? (getPropertyById(p.propertyId)?.address || 'Pronë e fshirë') : p.property;
    const getTenantName = (p) => p.tenantId ? (getClientById(p.tenantId)?.name || 'Klient i fshirë') : p.tenant;

    return (
        <div className="flex-1 h-screen overflow-y-auto bg-background p-8">
            <div className="flex justify-between items-center mb-8">
                <div className="flex items-center space-x-4">
                    <img
                        src="./logo.png"
                        alt="TROI INVEST Logo"
                        className="h-10 w-auto object-contain"
                    />
                    <h1 className="text-3xl font-bold text-slate-800">Qiratë / Pagasat</h1>
                </div>
                <Tooltip text="Shto pagesë të re">
                    <button
                        onClick={handleAdd}
                        className="px-4 py-2 bg-slate-700 text-white rounded-lg shadow-neumorphic hover:shadow-neumorphic-inset transition-all"
                    >
                        + Shto Pagesë
                    </button>
                </Tooltip>
            </div>

            {/* Filter Bar */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 mb-8 flex flex-wrap gap-4 items-center justify-between">
                <div className="flex items-center gap-4">
                    <div className="flex flex-col">
                        <label className="text-xs font-bold text-slate-400 uppercase mb-1">Muaji</label>
                        <select
                            value={selectedMonth}
                            onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
                            className="bg-slate-50 border border-slate-200 text-slate-700 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-32 p-2.5 font-bold"
                        >
                            {months.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
                        </select>
                    </div>
                    <div className="flex flex-col">
                        <label className="text-xs font-bold text-slate-400 uppercase mb-1">Viti</label>
                        <select
                            value={selectedYear}
                            onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                            className="bg-slate-50 border border-slate-200 text-slate-700 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-24 p-2.5 font-bold"
                        >
                            {years.map(y => <option key={y} value={y}>{y}</option>)}
                        </select>
                    </div>
                </div>

                <div className="flex flex-col">
                    <label className="text-xs font-bold text-slate-400 uppercase mb-1">Statusi</label>
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="bg-slate-50 border border-slate-200 text-slate-700 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-40 p-2.5 font-bold"
                    >
                        <option value="all">Të gjitha</option>
                        <option value="paid">✅ Të Paguara</option>
                        <option value="pending">⏳ Në Pritje</option>
                        <option value="overdue">⚠️ Të Vonuara</option>
                    </select>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                <Card>
                    <h3 className="text-sm font-bold text-slate-700 uppercase mb-4">Total ({months.find(m => m.value === selectedMonth)?.label})</h3>
                    <div className="text-4xl font-bold text-slate-800">€{totalMonthly.toLocaleString()}</div>
                </Card>
                <Card>
                    <h3 className="text-sm font-bold text-slate-700 uppercase mb-4">Të Paguara</h3>
                    <div className="text-4xl font-bold text-green-600">€{paidAmount.toLocaleString()}</div>
                </Card>
                <Card>
                    <h3 className="text-sm font-bold text-slate-700 uppercase mb-4">Në Pritje</h3>
                    <div className="text-4xl font-bold text-yellow-600">€{pendingAmount.toLocaleString()}</div>
                </Card>
                <Card>
                    <h3 className="text-sm font-bold text-slate-700 uppercase mb-4">Të Vonuara</h3>
                    <div className="text-4xl font-bold text-red-600">€{overdueAmount.toLocaleString()}</div>
                </Card>
            </div>

            <Card>
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-bold text-slate-800">Lista e Pagasave ({filteredPayments.length})</h2>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-slate-200">
                                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Prona</th>
                                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Qiramarrësi</th>
                                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Muaji</th>
                                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Shuma</th>
                                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Data e Pagesës</th>
                                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Statusi</th>
                                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Veprime</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredPayments.map((payment) => (
                                <tr key={payment.id} className="border-b border-slate-100 hover:bg-slate-50">
                                    <td className="py-4 px-4 text-slate-700 font-medium">{getPropertyName(payment)}</td>
                                    <td className="py-4 px-4 text-slate-600">{getTenantName(payment)}</td>
                                    <td className="py-4 px-4 text-slate-600">{payment.month}</td>
                                    <td className="py-4 px-4 text-slate-800 font-semibold">€{payment.amount}</td>
                                    <td className="py-4 px-4 text-slate-600">{payment.dueDate}</td>
                                    <td className="py-4 px-4">
                                        <span className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${payment.status === 'paid' ? 'bg-green-100 text-green-700' :
                                            payment.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                                                'bg-red-100 text-red-700'
                                            }`}>
                                            {payment.status === 'paid' ? 'E Paguar' :
                                                payment.status === 'pending' ? 'Në Pritje' : 'E Vonuar'}
                                        </span>
                                    </td>
                                    <td className="py-4 px-4">
                                        <div className="flex items-center gap-2 flex-nowrap">
                                            {payment.status !== 'paid' && (
                                                <Tooltip text="Shëno pagesën si të paguar">
                                                    <button
                                                        onClick={() => handleMarkAsPaid(payment.id)}
                                                        className="px-2 py-1.5 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-xs whitespace-nowrap"
                                                    >
                                                        Shëno si të Paguar
                                                    </button>
                                                </Tooltip>
                                            )}
                                            <Tooltip text="Ndrysho detajet e pagesës">
                                                <button
                                                    onClick={() => handleEdit(payment)}
                                                    className="px-3 py-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-xs whitespace-nowrap"
                                                >
                                                    Ndrysho
                                                </button>
                                            </Tooltip>
                                            <Tooltip text="Shiko detajet e pagesës">
                                                <button
                                                    onClick={() => handleDetails(payment)}
                                                    className="text-blue-600 hover:text-blue-800 text-xs font-medium whitespace-nowrap"
                                                >
                                                    Detaje
                                                </button>
                                            </Tooltip>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                <Card>
                    <h2 className="text-xl font-bold text-slate-800 mb-6">Statistikat e Pagesave</h2>
                    <div className="space-y-4">
                        <div>
                            <div className="flex justify-between text-sm text-slate-600 mb-2">
                                <span>E Paguar</span>
                                <span>{totalMonthly > 0 ? Math.round((paidAmount / totalMonthly) * 100) : 0}%</span>
                            </div>
                            <div className="w-full bg-slate-200 rounded-full h-3">
                                <div
                                    className="bg-green-500 h-3 rounded-full"
                                    style={{ width: `${totalMonthly > 0 ? (paidAmount / totalMonthly) * 100 : 0}%` }}
                                ></div>
                            </div>
                        </div>
                        <div>
                            <div className="flex justify-between text-sm text-slate-600 mb-2">
                                <span>Në Pritje</span>
                                <span>{totalMonthly > 0 ? Math.round((pendingAmount / totalMonthly) * 100) : 0}%</span>
                            </div>
                            <div className="w-full bg-slate-200 rounded-full h-3">
                                <div
                                    className="bg-yellow-500 h-3 rounded-full"
                                    style={{ width: `${totalMonthly > 0 ? (pendingAmount / totalMonthly) * 100 : 0}%` }}
                                ></div>
                            </div>
                        </div>
                        <div>
                            <div className="flex justify-between text-sm text-slate-600 mb-2">
                                <span>E Vonuar</span>
                                <span>{totalMonthly > 0 ? Math.round((overdueAmount / totalMonthly) * 100) : 0}%</span>
                            </div>
                            <div className="w-full bg-slate-200 rounded-full h-3">
                                <div
                                    className="bg-red-500 h-3 rounded-full"
                                    style={{ width: `${totalMonthly > 0 ? (overdueAmount / totalMonthly) * 100 : 0}%` }}
                                ></div>
                            </div>
                        </div>
                    </div>
                </Card>

                <Card>
                    <h2 className="text-xl font-bold text-slate-800 mb-6">Pagesat e Ardhshme</h2>
                    <div className="space-y-3">
                        {payments.filter(p => p.status !== 'paid').slice(0, 3).map((payment) => (
                            <div key={payment.id} className="flex items-center justify-between p-3 rounded-lg bg-slate-50">
                                <div>
                                    <p className="font-semibold text-slate-800">{getPropertyName(payment)}</p>
                                    <p className="text-sm text-slate-600">{getTenantName(payment)}</p>
                                </div>
                                <div className="text-right">
                                    <p className="font-bold text-slate-800">€{payment.amount}</p>
                                    <p className="text-xs text-slate-500">{payment.dueDate}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </Card>
            </div>

            <Modal
                isOpen={isAddModalOpen}
                onClose={() => setIsAddModalOpen(false)}
                title="Shto Pagesë të Re"
            >
                <PaymentForm
                    onSave={handleSave}
                    onCancel={() => setIsAddModalOpen(false)}
                    properties={data.properties || []}
                    tenants={data.clients ? data.clients.filter(c => c.type === 'renter') : []}
                />
            </Modal>

            <Modal
                isOpen={isEditModalOpen}
                onClose={() => {
                    setIsEditModalOpen(false);
                    setSelectedPayment(null);
                }}
                title="Ndrysho Pagesën"
            >
                {selectedPayment && (
                    <PaymentForm
                        onSave={handleUpdate}
                        onCancel={() => {
                            setIsEditModalOpen(false);
                            setSelectedPayment(null);
                        }}
                        properties={data.properties || []}
                        tenants={data.clients ? data.clients.filter(c => c.type === 'renter') : []}
                        initialData={selectedPayment}
                        isEdit={true}
                    />
                )}
            </Modal>
        </div>
    );
};

const PaymentForm = ({ onSave, onCancel, properties, tenants, initialData = null, isEdit = false }) => {
    const [formData, setFormData] = useState(
        initialData
            ? {
                propertyId: initialData.propertyId || '',
                tenantId: initialData.tenantId || '',
                amount: initialData.amount || '',
                dueDate: initialData.dueDate || new Date().toISOString().split('T')[0],
                month: initialData.month || new Date().toLocaleString('default', { month: 'long', year: 'numeric' }),
                status: initialData.status || 'pending',
            }
            : {
                propertyId: '',
                tenantId: '',
                amount: '',
                dueDate: new Date().toISOString().split('T')[0],
                month: new Date().toLocaleString('default', { month: 'long', year: 'numeric' }),
                status: 'pending',
            }
    );
    const [errors, setErrors] = useState({});

    const validate = () => {
        const newErrors = {};
        if (!formData.propertyId) newErrors.propertyId = 'Prona është e detyrueshme';
        if (!formData.tenantId) newErrors.tenantId = 'Qiramarrësi është i detyrueshëm';
        if (!formData.amount) newErrors.amount = 'Shuma është e detyrueshme';
        if (!formData.dueDate) newErrors.dueDate = 'Data është e detyrueshme';
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (validate()) {
            onSave({ ...formData, amount: parseFloat(formData.amount) });
        }
    };

    // Auto-fill amount when property is selected
    const handlePropertyChange = (e) => {
        const propId = parseInt(e.target.value);
        const property = properties.find(p => p.id === propId);
        setFormData({
            ...formData,
            propertyId: propId,
            amount: property ? property.price : ''
        });
        if (errors.propertyId) setErrors({ ...errors, propertyId: null });
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Prona</label>
                <select
                    value={formData.propertyId}
                    onChange={handlePropertyChange}
                    className={`w-full px-4 py-2 rounded-lg border focus:outline-none focus:ring-2 ${errors.propertyId ? 'border-red-300 focus:ring-red-500' : 'border-slate-300 focus:ring-slate-500'
                        }`}
                >
                    <option value="">Zgjidh pronën</option>
                    {properties.map(prop => (
                        <option key={prop.id} value={prop.id}>{prop.address} (€{prop.price})</option>
                    ))}
                </select>
                {errors.propertyId && <p className="mt-1 text-sm text-red-600">{errors.propertyId}</p>}
            </div>
            <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Qiramarrësi</label>
                <select
                    value={formData.tenantId}
                    onChange={(e) => {
                        setFormData({ ...formData, tenantId: parseInt(e.target.value) });
                        if (errors.tenantId) setErrors({ ...errors, tenantId: null });
                    }}
                    className={`w-full px-4 py-2 rounded-lg border focus:outline-none focus:ring-2 ${errors.tenantId ? 'border-red-300 focus:ring-red-500' : 'border-slate-300 focus:ring-slate-500'
                        }`}
                >
                    <option value="">Zgjidh qiramarrësin</option>
                    {tenants.map(tenant => (
                        <option key={tenant.id} value={tenant.id}>{tenant.name}</option>
                    ))}
                </select>
                {errors.tenantId && <p className="mt-1 text-sm text-red-600">{errors.tenantId}</p>}
            </div>
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Shuma (€)</label>
                    <input
                        type="number"
                        value={formData.amount}
                        onChange={(e) => {
                            setFormData({ ...formData, amount: e.target.value });
                            if (errors.amount) setErrors({ ...errors, amount: null });
                        }}
                        className={`w-full px-4 py-2 rounded-lg border focus:outline-none focus:ring-2 ${errors.amount ? 'border-red-300 focus:ring-red-500' : 'border-slate-300 focus:ring-slate-500'
                            }`}
                    />
                    {errors.amount && <p className="mt-1 text-sm text-red-600">{errors.amount}</p>}
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Data e Pagesës</label>
                    <input
                        type="date"
                        value={formData.dueDate}
                        onChange={(e) => {
                            setFormData({ ...formData, dueDate: e.target.value });
                            if (errors.dueDate) setErrors({ ...errors, dueDate: null });
                        }}
                        className={`w-full px-4 py-2 rounded-lg border focus:outline-none focus:ring-2 ${errors.dueDate ? 'border-red-300 focus:ring-red-500' : 'border-slate-300 focus:ring-slate-500'
                            }`}
                    />
                    {errors.dueDate && <p className="mt-1 text-sm text-red-600">{errors.dueDate}</p>}
                </div>
            </div>
            <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Muaji</label>
                <input
                    type="text"
                    value={formData.month}
                    onChange={(e) => setFormData({ ...formData, month: e.target.value })}
                    className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-500"
                />
            </div>
            {isEdit && (
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Statusi</label>
                    <select
                        value={formData.status}
                        onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                        className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-500"
                    >
                        <option value="pending">Në Pritje</option>
                        <option value="paid">E Paguar</option>
                        <option value="overdue">E Vonuar</option>
                    </select>
                </div>
            )}
            <div className="flex space-x-3 pt-4">
                <button
                    type="submit"
                    className="flex-1 px-4 py-2 bg-slate-700 text-white rounded-lg hover:bg-slate-800 transition-colors"
                >
                    Ruaj
                </button>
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

export default RentPayments;

