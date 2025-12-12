import React, { useState, useMemo } from 'react';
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

const Bonuses = () => {
    const { data, loading, updateData } = useData();
    const { success, error } = useToast();
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [selectedBonus, setSelectedBonus] = useState(null);

    // Filter state - Default to current month and year
    const currentDate = new Date();
    const [selectedMonth, setSelectedMonth] = useState(currentDate.getMonth() + 1);
    const [selectedYear, setSelectedYear] = useState(currentDate.getFullYear());

    if (loading) return <LoadingPage />;
    if (!data) return <div className="p-10">Nuk u gjetën të dhëna.</div>;

    const bonuses = data.bonuses || [];
    const workers = data.workers || [];

    // Filter bonuses
    const filteredBonuses = useMemo(() => {
        return bonuses.filter(b => {
            const bonusDate = new Date(b.date);
            return bonusDate.getMonth() + 1 === selectedMonth && bonusDate.getFullYear() === selectedYear;
        });
    }, [bonuses, selectedMonth, selectedYear]);

    // Statistics
    const totalBonuses = bonuses.reduce((sum, bonus) => sum + parseFloat(bonus.amount || 0), 0);
    const filteredTotal = filteredBonuses.reduce((sum, bonus) => sum + parseFloat(bonus.amount || 0), 0);

    // Group for chart
    const workerBonusData = useMemo(() => {
        const grouped = filteredBonuses.reduce((acc, bonus) => {
            if (!acc[bonus.workerId]) {
                acc[bonus.workerId] = {
                    workerId: bonus.workerId,
                    total: 0,
                    count: 0
                };
            }
            acc[bonus.workerId].total += parseFloat(bonus.amount || 0);
            acc[bonus.workerId].count += 1;
            return acc;
        }, {});

        return Object.values(grouped).map(item => {
            const worker = workers.find(w => w.id === item.workerId);
            return {
                ...item,
                workerName: worker?.name || 'I panjohur'
            };
        }).sort((a, b) => b.total - a.total);
    }, [filteredBonuses, workers]);

    const maxBonus = workerBonusData.length > 0 ? Math.max(...workerBonusData.map(w => w.total)) : 100;

    // Handlers
    const handleAdd = () => setIsAddModalOpen(true);
    const handleEdit = (bonus) => {
        setSelectedBonus(bonus);
        setIsEditModalOpen(true);
    };
    const handleSave = async (formData) => {
        try {
            if (selectedBonus) {
                const updatedBonuses = bonuses.map(bonus =>
                    bonus.id === selectedBonus.id ? { ...bonus, ...formData } : bonus
                );
                await updateData('bonuses', updatedBonuses);
                setIsEditModalOpen(false);
                success('Bonusi u përditësua me sukses!');
            } else {
                await updateData('bonuses', [...bonuses, { id: Date.now(), ...formData }]);
                setIsAddModalOpen(false);
                success('Bonusi u shtua me sukses!');
            }
            setSelectedBonus(null);
        } catch (err) {
            error('Gabim gjatë ruajtjes së bonusit');
        }
    };
    const handleDelete = async () => {
        try {
            const updatedBonuses = bonuses.filter(bonus => bonus.id !== selectedBonus.id);
            await updateData('bonuses', updatedBonuses);
            setIsDeleteDialogOpen(false);
            setSelectedBonus(null);
            success('Bonusi u fshi me sukses!');
        } catch (err) {
            error('Gabim gjatë fshirjes së bonusit');
        }
    };

    // Options
    const months = [
        { value: 1, label: 'Janar' }, { value: 2, label: 'Shkurt' }, { value: 3, label: 'Mars' },
        { value: 4, label: 'Prill' }, { value: 5, label: 'Maj' }, { value: 6, label: 'Qershor' },
        { value: 7, label: 'Korrik' }, { value: 8, label: 'Gusht' }, { value: 9, label: 'Shtator' },
        { value: 10, label: 'Tetor' }, { value: 11, label: 'Nëntor' }, { value: 12, label: 'Dhjetor' }
    ];
    const currentYear = new Date().getFullYear();
    const years = Array.from({ length: 2099 - 2020 + 1 }, (_, i) => 2020 + i);

    return (
        <div className="flex-1 h-screen overflow-y-auto bg-background p-8">
            <div className="flex justify-between items-center mb-8">
                <div className="flex items-center space-x-4">
                    <img src="./logo.png" alt="Logo" className="h-10 w-auto object-contain" />
                    <h1 className="text-3xl font-bold text-slate-800">Bonuset</h1>
                </div>
                <Tooltip text="Shto bonus të ri">
                    <button onClick={handleAdd} className="px-4 py-2 bg-slate-700 text-white rounded-lg shadow-neumorphic hover:shadow-neumorphic-inset transition-all">
                        + Shto Bonus
                    </button>
                </Tooltip>
            </div>

            {/* Filters */}
            <Card className="mb-8">
                <div className="flex items-center gap-4">
                    <span className="text-sm font-semibold text-slate-700">Filtro sipas:</span>
                    <select value={selectedMonth} onChange={(e) => setSelectedMonth(parseInt(e.target.value))} className="px-4 py-2 rounded-lg border border-slate-300 bg-white">
                        {months.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
                    </select>
                    <select value={selectedYear} onChange={(e) => setSelectedYear(parseInt(e.target.value))} className="px-4 py-2 rounded-lg border border-slate-300 bg-white">
                        {years.map(y => <option key={y} value={y}>{y}</option>)}
                    </select>
                </div>
            </Card>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <Card>
                    <h3 className="text-sm font-bold text-slate-700 uppercase mb-4">Total Bonuse</h3>
                    <div className="text-4xl font-bold text-slate-800">€{totalBonuses.toFixed(2)}</div>
                </Card>
                <Card>
                    <h3 className="text-sm font-bold text-slate-700 uppercase mb-4">
                        {months.find(m => m.value === selectedMonth)?.label} {selectedYear}
                    </h3>
                    <div className="text-4xl font-bold text-green-600">€{filteredTotal.toFixed(2)}</div>
                </Card>
                <Card>
                    <h3 className="text-sm font-bold text-slate-700 uppercase mb-4">Punëtorë</h3>
                    <div className="text-4xl font-bold text-blue-600">{workerBonusData.length}</div>
                </Card>
            </div>

            {/* CHART - REBUILT FROM SCRATCH */}
            <Card className="mb-8 overflow-hidden">
                <h2 className="text-xl font-bold text-slate-800 mb-8 text-center">Bar Graph</h2>

                {workerBonusData.length > 0 ? (
                    <div className="flex justify-center w-full">
                        <div className="w-full max-w-4xl">
                            <div className="flex h-80">
                                {/* Y-Axis Labels & Line */}
                                <div className="flex flex-col justify-between items-end pr-2 border-r-2 border-slate-900 relative w-16 shrink-0">
                                    {/* Y Arrow */}
                                    <div className="absolute -top-3 -right-[7px] w-0 h-0 border-l-[7px] border-l-transparent border-r-[7px] border-r-transparent border-b-[12px] border-b-slate-900"></div>
                                    {/* Y Label */}
                                    <div className="absolute -top-8 -right-3 font-bold text-lg">Y</div>

                                    {/* Ticks */}
                                    {[100, 75, 50, 25, 0].map((val) => (
                                        <div key={val} className="flex items-center h-0 relative w-full justify-end">
                                            <span className="text-xs font-semibold text-slate-600 mr-2">
                                                {val === 0 ? '0' : `€${Math.ceil(maxBonus * (val / 100))}`}
                                            </span>
                                            <div className="w-2 h-0.5 bg-slate-900 absolute -right-[10px]"></div>
                                        </div>
                                    ))}
                                </div>

                                {/* Chart Area & X-Axis */}
                                <div className="flex flex-col flex-1 relative">
                                    {/* Bars Container */}
                                    <div className="flex-1 flex items-end justify-around border-b-2 border-slate-900 px-4 relative">
                                        {/* X Arrow */}
                                        <div className="absolute -right-3 -bottom-[7px] w-0 h-0 border-t-[7px] border-t-transparent border-b-[7px] border-b-transparent border-l-[12px] border-l-slate-900"></div>
                                        {/* X Label */}
                                        <div className="absolute -right-8 -bottom-2 font-bold text-lg">X</div>

                                        {workerBonusData.map((worker) => {
                                            const percentage = maxBonus > 0 ? (worker.total / maxBonus) * 100 : 0;
                                            return (
                                                <div key={worker.workerId} className="h-full flex flex-col justify-end items-center group relative mx-2">
                                                    {/* Bar */}
                                                    <div
                                                        className="w-16 bg-blue-600 hover:bg-blue-700 transition-all duration-300 relative shadow-sm"
                                                        style={{ height: `${percentage}%` }}
                                                    >
                                                        {/* Tooltip */}
                                                        <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-800 text-white text-xs py-1 px-2 rounded pointer-events-none whitespace-nowrap z-20">
                                                            €{worker.total.toFixed(2)}
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>

                                    {/* X-Axis Labels */}
                                    <div className="flex justify-around px-4 mt-2">
                                        {workerBonusData.map((worker) => (
                                            <div key={worker.workerId} className="w-16 text-center mx-2">
                                                <span className="text-xs font-semibold text-slate-700 block truncate" title={worker.workerName}>
                                                    {worker.workerName}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="py-12 text-center text-slate-400">Nuk ka të dhëna për grafikun</div>
                )}
            </Card>

            {/* Table */}
            <Card>
                <h2 className="text-xl font-bold text-slate-800 mb-6">Lista e Bonuseve</h2>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-slate-200">
                                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Punëtori</th>
                                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Kategoria</th>
                                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Shuma</th>
                                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Data</th>
                                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Veprime</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredBonuses.length > 0 ? (
                                filteredBonuses.map((bonus) => {
                                    const worker = workers.find(w => w.id === bonus.workerId);
                                    return (
                                        <tr key={bonus.id} className="border-b border-slate-100 hover:bg-slate-50">
                                            <td className="py-4 px-4 text-slate-700 font-medium">{worker?.name || 'I panjohur'}</td>
                                            <td className="py-4 px-4">
                                                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700">
                                                    {bonus.category}
                                                </span>
                                            </td>
                                            <td className="py-4 px-4 font-bold">€{parseFloat(bonus.amount).toFixed(2)}</td>
                                            <td className="py-4 px-4 text-slate-600">{bonus.date}</td>
                                            <td className="py-4 px-4">
                                                <div className="flex space-x-2">
                                                    <button onClick={() => handleEdit(bonus)} className="text-blue-600 hover:text-blue-800 text-sm font-medium">Edito</button>
                                                    <button onClick={() => { setSelectedBonus(bonus); setIsDeleteDialogOpen(true); }} className="text-red-600 hover:text-red-800 text-sm font-medium">Fshi</button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            ) : (
                                <tr><td colSpan="5" className="py-8"><EmptyState icon="💰" title="Nuk ka bonuse" message="Shto bonuse të reja." /></td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </Card>

            {/* Modals */}
            <Modal isOpen={isAddModalOpen || isEditModalOpen} onClose={() => { setIsAddModalOpen(false); setIsEditModalOpen(false); setSelectedBonus(null); }} title={selectedBonus ? 'Edito Bonus' : 'Shto Bonus'}>
                <BonusForm bonus={selectedBonus} workers={workers} onSave={handleSave} onCancel={() => { setIsAddModalOpen(false); setIsEditModalOpen(false); setSelectedBonus(null); }} />
            </Modal>
            <ConfirmDialog isOpen={isDeleteDialogOpen} onClose={() => setIsDeleteDialogOpen(false)} onConfirm={handleDelete} title="Fshi Bonus" message="A jeni të sigurt?" confirmText="Fshi" cancelText="Anulo" type="danger" />
        </div>
    );
};

const BonusForm = ({ bonus, workers, onSave, onCancel }) => {
    const [formData, setFormData] = useState({
        workerId: bonus?.workerId || '',
        category: bonus?.category || 'performance',
        amount: bonus?.amount || '',
        date: bonus?.date || new Date().toISOString().split('T')[0],
        description: bonus?.description || '',
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        if (formData.workerId && formData.amount > 0 && formData.date) {
            onSave({ ...formData, workerId: parseInt(formData.workerId), amount: parseFloat(formData.amount) });
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Punëtori</label>
                <select value={formData.workerId} onChange={(e) => setFormData({ ...formData, workerId: e.target.value })} className="w-full px-4 py-2 rounded-lg border border-slate-300">
                    <option value="">Zgjidh punëtorin...</option>
                    {workers.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
                </select>
            </div>
            <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Kategoria</label>
                <select value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value })} className="w-full px-4 py-2 rounded-lg border border-slate-300">
                    <option value="performance">Performancë</option>
                    <option value="sales">Shitje</option>
                    <option value="attendance">Prezencë</option>
                    <option value="other">Tjetër</option>
                </select>
            </div>
            <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Shuma (€)</label>
                <input type="number" step="0.01" value={formData.amount} onChange={(e) => setFormData({ ...formData, amount: e.target.value })} className="w-full px-4 py-2 rounded-lg border border-slate-300" />
            </div>
            <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Data</label>
                <input type="date" value={formData.date} onChange={(e) => setFormData({ ...formData, date: e.target.value })} className="w-full px-4 py-2 rounded-lg border border-slate-300" />
            </div>
            <div className="flex space-x-3 pt-4">
                <button type="submit" className="flex-1 px-4 py-2 bg-slate-700 text-white rounded-lg">Ruaj</button>
                <button type="button" onClick={onCancel} className="flex-1 px-4 py-2 bg-slate-200 text-slate-700 rounded-lg">Anulo</button>
            </div>
        </form>
    );
};

export default Bonuses;
