import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import Modal from '../Modal';
import LoadingSpinner, { LoadingPage } from '../LoadingSpinner';
import EmptyState from '../EmptyState';
import ConfirmDialog from '../ConfirmDialog';
import Tooltip from '../Tooltip';

const Card = ({ children, className = "" }) => (
    <div className={`bg-background rounded-2xl shadow-neumorphic p-6 ${className}`}>
        {children}
    </div>
);

const Schedule = () => {
    const { data, loading, updateData } = useData();
    const { success, error } = useToast();
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [selectedItem, setSelectedItem] = useState(null);

    if (loading) return <LoadingPage />;
    if (!data) return <div className="p-10">Nuk u gjetën të dhëna.</div>;

    const scheduleItems = data.scheduleItems || [];
    const today = new Date().toISOString().split('T')[0];
    const todaySchedule = scheduleItems.filter(item => item.date === today);

    const handleAdd = () => setIsAddModalOpen(true);
    const handleEdit = (item) => {
        setSelectedItem(item);
        setIsEditModalOpen(true);
    };
    const handleSave = async (formData) => {
        try {
            if (selectedItem) {
                const updatedItems = scheduleItems.map(item => 
                    item.id === selectedItem.id ? { ...item, ...formData } : item
                );
                await updateData('scheduleItems', updatedItems);
                setIsEditModalOpen(false);
                success('Orari u përditësua me sukses!');
            } else {
                await updateData('scheduleItems', [...scheduleItems, { id: Date.now(), ...formData }]);
                setIsAddModalOpen(false);
                success('Orari u shtua me sukses!');
            }
            setSelectedItem(null);
        } catch (err) {
            error('Gabim gjatë ruajtjes së orarit');
        }
    };

    const handleDelete = async () => {
        try {
            const updatedItems = scheduleItems.filter(item => item.id !== selectedItem.id);
            await updateData('scheduleItems', updatedItems);
            setIsDeleteDialogOpen(false);
            setSelectedItem(null);
            success('Orari u fshi me sukses!');
        } catch (err) {
            error('Gabim gjatë fshirjes së orarit');
        }
    };

    return (
        <div className="flex-1 h-screen overflow-y-auto bg-background p-8">
            <div className="flex justify-between items-center mb-8">
                <div className="flex items-center space-x-4">
                    <img 
                        src="/logo.png" 
                        alt="TROI INVEST Logo" 
                        className="h-10 w-auto object-contain"
                    />
                    <h1 className="text-3xl font-bold text-slate-800">Orari</h1>
                </div>
                <div className="flex space-x-2">
                    <button className="px-4 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition-colors">
                        Muaji
                    </button>
                    <button 
                        onClick={handleAdd}
                        className="px-4 py-2 bg-slate-700 text-white rounded-lg shadow-neumorphic hover:shadow-neumorphic-inset transition-all"
                    >
                        + Shto Orar
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <Card>
                    <h3 className="text-sm font-bold text-slate-700 uppercase mb-4">Sot</h3>
                    <div className="text-4xl font-bold text-slate-800">{todaySchedule.length}</div>
                    <p className="text-sm text-slate-600 mt-2">Punëtorë aktivë</p>
                </Card>
                <Card>
                    <h3 className="text-sm font-bold text-slate-700 uppercase mb-4">Kjo javë</h3>
                    <div className="text-4xl font-bold text-slate-800">24</div>
                    <p className="text-sm text-slate-600 mt-2">Orë totale</p>
                </Card>
                <Card>
                    <h3 className="text-sm font-bold text-slate-700 uppercase mb-4">Kjo muaj</h3>
                    <div className="text-4xl font-bold text-slate-800">156</div>
                    <p className="text-sm text-slate-600 mt-2">Orë totale</p>
                </Card>
            </div>

            <Card>
                <h2 className="text-xl font-bold text-slate-800 mb-6">Orari i Sotëm</h2>
                <div className="space-y-3">
                    {todaySchedule.length > 0 ? (
                        todaySchedule.map((item) => (
                            <div key={item.id} className="flex items-center justify-between p-4 rounded-lg bg-slate-50 hover:shadow-neumorphic-inset transition-all">
                                <div className="flex items-center space-x-4">
                                    <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-bold ${
                                        item.type === 'work' ? 'bg-green-600' : 'bg-yellow-600'
                                    }`}>
                                        {item.worker.split(' ').map(n => n[0]).join('')}
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-slate-800">{item.worker}</h3>
                                        {item.type === 'work' ? (
                                            <p className="text-sm text-slate-600">{item.start} - {item.end}</p>
                                        ) : (
                                            <p className="text-sm text-yellow-600">Me pushim</p>
                                        )}
                                    </div>
                                </div>
                                <button 
                                    onClick={() => handleEdit(item)}
                                    className="px-4 py-2 text-sm text-blue-600 hover:text-blue-800 font-medium"
                                >
                                    Edito
                                </button>
                            </div>
                        ))
                    ) : (
                        <EmptyState 
                            icon="🕒"
                            title="Nuk ka orar për sot"
                            message="Nuk ka orar të planifikuar për ditën e sotme."
                        />
                    )}
                </div>
            </Card>

            <Card className="mt-6">
                <h2 className="text-xl font-bold text-slate-800 mb-6">Të gjitha oraret</h2>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-slate-200">
                                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Punëtori</th>
                                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Data</th>
                                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Koha</th>
                                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Statusi</th>
                                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Veprime</th>
                            </tr>
                        </thead>
                        <tbody>
                            {scheduleItems.map((item) => (
                                <tr key={item.id} className="border-b border-slate-100 hover:bg-slate-50">
                                    <td className="py-4 px-4 text-slate-700 font-medium">{item.worker}</td>
                                    <td className="py-4 px-4 text-slate-600">{item.date}</td>
                                    <td className="py-4 px-4 text-slate-600">
                                        {item.type === 'work' ? `${item.start} - ${item.end}` : 'Pushim'}
                                    </td>
                                    <td className="py-4 px-4">
                                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                            item.type === 'work' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                                        }`}>
                                            {item.type === 'work' ? 'Punë' : 'Pushim'}
                                        </span>
                                    </td>
                                    <td className="py-4 px-4">
                                        <div className="flex space-x-2">
                                            <Tooltip text="Edito orar">
                                                <button 
                                                    onClick={() => handleEdit(item)}
                                                    className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                                                >
                                                    Edito
                                                </button>
                                            </Tooltip>
                                            <Tooltip text="Fshi orar">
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
                            ))}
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
                title={selectedItem ? 'Edito Orar' : 'Shto Orar të Ri'}
            >
                <ScheduleForm 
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
                title="Fshi Orar"
                message={`A jeni të sigurt që dëshironi të fshini orarin për "${selectedItem?.worker}"? Kjo veprim nuk mund të zhbëhet.`}
                confirmText="Fshi"
                cancelText="Anulo"
                type="danger"
            />
        </div>
    );
};

const ScheduleForm = ({ item, onSave, onCancel }) => {
    const [formData, setFormData] = useState({
        worker: item?.worker || '',
        date: item?.date || new Date().toISOString().split('T')[0],
        start: item?.start || '09:00',
        end: item?.end || '17:00',
        type: item?.type || 'work',
    });
    const [errors, setErrors] = useState({});

    const validate = () => {
        const newErrors = {};
        if (!formData.worker.trim()) {
            newErrors.worker = 'Emri i punëtorit është i detyrueshëm';
        }
        if (!formData.date) {
            newErrors.date = 'Data është e detyrueshme';
        }
        if (formData.type === 'work') {
            if (!formData.start) {
                newErrors.start = 'Ora e fillimit është e detyrueshme';
            }
            if (!formData.end) {
                newErrors.end = 'Ora e mbarimit është e detyrueshme';
            }
            if (formData.start && formData.end && formData.start >= formData.end) {
                newErrors.end = 'Ora e mbarimit duhet të jetë pas orës së fillimit';
            }
        }
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (validate()) {
            if (formData.type === 'leave') {
                onSave({ ...formData, start: '00:00', end: '00:00' });
            } else {
                onSave(formData);
            }
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Punëtori</label>
                <input
                    type="text"
                    value={formData.worker}
                    onChange={(e) => {
                        setFormData({ ...formData, worker: e.target.value });
                        if (errors.worker) setErrors({ ...errors, worker: null });
                    }}
                    className={`w-full px-4 py-2 rounded-lg border focus:outline-none focus:ring-2 ${
                        errors.worker ? 'border-red-300 focus:ring-red-500' : 'border-slate-300 focus:ring-slate-500'
                    }`}
                />
                {errors.worker && <p className="mt-1 text-sm text-red-600">{errors.worker}</p>}
            </div>
            <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Data</label>
                <input
                    type="date"
                    value={formData.date}
                    onChange={(e) => {
                        setFormData({ ...formData, date: e.target.value });
                        if (errors.date) setErrors({ ...errors, date: null });
                    }}
                    className={`w-full px-4 py-2 rounded-lg border focus:outline-none focus:ring-2 ${
                        errors.date ? 'border-red-300 focus:ring-red-500' : 'border-slate-300 focus:ring-slate-500'
                    }`}
                />
                {errors.date && <p className="mt-1 text-sm text-red-600">{errors.date}</p>}
            </div>
            <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Tipi</label>
                <select
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                    className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-500"
                >
                    <option value="work">Punë</option>
                    <option value="leave">Pushim</option>
                </select>
            </div>
            {formData.type === 'work' && (
                <>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">Ora e Fillimit</label>
                        <input
                            type="time"
                            value={formData.start}
                            onChange={(e) => {
                                setFormData({ ...formData, start: e.target.value });
                                if (errors.start) setErrors({ ...errors, start: null, end: null });
                            }}
                            className={`w-full px-4 py-2 rounded-lg border focus:outline-none focus:ring-2 ${
                                errors.start ? 'border-red-300 focus:ring-red-500' : 'border-slate-300 focus:ring-slate-500'
                            }`}
                        />
                        {errors.start && <p className="mt-1 text-sm text-red-600">{errors.start}</p>}
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">Ora e Mbarimit</label>
                        <input
                            type="time"
                            value={formData.end}
                            onChange={(e) => {
                                setFormData({ ...formData, end: e.target.value });
                                if (errors.end) setErrors({ ...errors, end: null });
                            }}
                            className={`w-full px-4 py-2 rounded-lg border focus:outline-none focus:ring-2 ${
                                errors.end ? 'border-red-300 focus:ring-red-500' : 'border-slate-300 focus:ring-slate-500'
                            }`}
                        />
                        {errors.end && <p className="mt-1 text-sm text-red-600">{errors.end}</p>}
                    </div>
                </>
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

export default Schedule;

