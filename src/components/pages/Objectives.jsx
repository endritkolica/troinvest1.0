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

const Objectives = () => {
    const { data, loading, updateData } = useData();
    const { success, error } = useToast();
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [selectedObjective, setSelectedObjective] = useState(null);

    if (loading) return <LoadingPage />;
    if (!data) return <div className="p-10">Nuk u gjetën të dhëna.</div>;

    const objectives = data.objectives || [];

    const handleAdd = () => setIsAddModalOpen(true);
    const handleEdit = (obj) => {
        setSelectedObjective(obj);
        setIsEditModalOpen(true);
    };
    const handleDetails = (obj) => {
        setSelectedObjective(obj);
        setIsDetailsModalOpen(true);
    };
    const handleSave = async (formData) => {
        try {
            const progress = Math.round((formData.current / formData.target) * 100);
            if (selectedObjective) {
                const updatedObjectives = objectives.map(o =>
                    o.id === selectedObjective.id ? { ...o, ...formData, progress } : o
                );
                await updateData('objectives', updatedObjectives);
                setIsEditModalOpen(false);
                success('Objektivi u përditësua me sukses!');
            } else {
                await updateData('objectives', [...objectives, { id: Date.now(), ...formData, progress }]);
                setIsAddModalOpen(false);
                success('Objektivi u shtua me sukses!');
            }
            setSelectedObjective(null);
        } catch (err) {
            error('Gabim gjatë ruajtjes së objektivit');
        }
    };

    const handleDelete = async () => {
        try {
            const updatedObjectives = objectives.filter(o => o.id !== selectedObjective.id);
            await updateData('objectives', updatedObjectives);
            setIsDeleteDialogOpen(false);
            setSelectedObjective(null);
            success('Objektivi u fshi me sukses!');
        } catch (err) {
            error('Gabim gjatë fshirjes së objektivit');
        }
    };

    return (
        <div className="flex-1 h-screen overflow-y-auto bg-background p-8">
            <div className="flex justify-between items-center mb-8">
                <div className="flex items-center space-x-4">
                    <img
                        src="./logo.png"
                        alt="TROI INVEST Logo"
                        className="h-10 w-auto object-contain"
                    />
                    <h1 className="text-3xl font-bold text-slate-800">Objektivat</h1>
                </div>
                <Tooltip text="Shto objektiv të ri (Ctrl+N)">
                    <button
                        onClick={handleAdd}
                        className="px-4 py-2 bg-slate-700 text-white rounded-lg shadow-neumorphic hover:shadow-neumorphic-inset transition-all"
                    >
                        + Shto Objektiv
                    </button>
                </Tooltip>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <Card>
                    <h3 className="text-sm font-bold text-slate-700 uppercase mb-4">Objektiva Aktive</h3>
                    <div className="text-4xl font-bold text-slate-800">{objectives.length}</div>
                </Card>
                <Card>
                    <h3 className="text-sm font-bold text-slate-700 uppercase mb-4">Mesatarja e Përfundimit</h3>
                    <div className="text-4xl font-bold text-slate-800">
                        {Math.round(objectives.reduce((acc, obj) => acc + obj.progress, 0) / objectives.length)}%
                    </div>
                </Card>
            </div>

            <div className="grid grid-cols-1 gap-6">
                {objectives.length === 0 ? (
                    <EmptyState
                        icon="🛡️"
                        title="Nuk ka objektiva"
                        message="Nuk ka objektiva të regjistruar. Shtoni një objektiv të ri për të filluar."
                        actionLabel="+ Shto Objektiv"
                        onAction={handleAdd}
                    />
                ) : (
                    objectives.map((objective) => (
                        <Card key={objective.id}>
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <h3 className="text-xl font-bold text-slate-800 mb-2">{objective.title}</h3>
                                    <p className="text-sm text-slate-600">Afati: {objective.deadline}</p>
                                </div>
                                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${objective.progress >= 80 ? 'bg-green-100 text-green-700' :
                                        objective.progress >= 50 ? 'bg-yellow-100 text-yellow-700' :
                                            'bg-red-100 text-red-700'
                                    }`}>
                                    {objective.progress}%
                                </span>
                            </div>
                            <div className="mb-4">
                                <div className="flex justify-between text-sm text-slate-600 mb-2">
                                    <span>{objective.current}{objective.unit}</span>
                                    <span>{objective.target}{objective.unit}</span>
                                </div>
                                <div className="w-full bg-slate-200 rounded-full h-4 overflow-hidden">
                                    <div
                                        className={`h-full rounded-full transition-all ${objective.progress >= 80 ? 'bg-green-500' :
                                                objective.progress >= 50 ? 'bg-yellow-500' :
                                                    'bg-red-500'
                                            }`}
                                        style={{ width: `${objective.progress}%` }}
                                    ></div>
                                </div>
                            </div>
                            <div className="flex space-x-2">
                                <Tooltip text="Edito objektiv">
                                    <button
                                        onClick={() => handleEdit(objective)}
                                        className="flex-1 px-4 py-2 bg-slate-700 text-white rounded-lg hover:bg-slate-800 transition-colors text-sm"
                                    >
                                        Edito
                                    </button>
                                </Tooltip>
                                <Tooltip text="Shiko detajet">
                                    <button
                                        onClick={() => handleDetails(objective)}
                                        className="flex-1 px-4 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition-colors text-sm"
                                    >
                                        Detaje
                                    </button>
                                </Tooltip>
                                <Tooltip text="Fshi objektiv">
                                    <button
                                        onClick={() => {
                                            setSelectedObjective(objective);
                                            setIsDeleteDialogOpen(true);
                                        }}
                                        className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm"
                                    >
                                        Fshi
                                    </button>
                                </Tooltip>
                            </div>
                        </Card>
                    ))
                )}
            </div>

            <Modal
                isOpen={isAddModalOpen || isEditModalOpen}
                onClose={() => {
                    setIsAddModalOpen(false);
                    setIsEditModalOpen(false);
                    setSelectedObjective(null);
                }}
                title={selectedObjective ? 'Edito Objektiv' : 'Shto Objektiv të Ri'}
            >
                <ObjectiveForm
                    objective={selectedObjective}
                    onSave={handleSave}
                    onCancel={() => {
                        setIsAddModalOpen(false);
                        setIsEditModalOpen(false);
                        setSelectedObjective(null);
                    }}
                />
            </Modal>

            <Modal
                isOpen={isDetailsModalOpen}
                onClose={() => {
                    setIsDetailsModalOpen(false);
                    setSelectedObjective(null);
                }}
                title="Detajet e Objektivit"
            >
                {selectedObjective && (
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Titulli</label>
                            <p className="text-slate-800 font-semibold">{selectedObjective.title}</p>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Aktual</label>
                                <p className="text-slate-600">{selectedObjective.current}{selectedObjective.unit}</p>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Target</label>
                                <p className="text-slate-600">{selectedObjective.target}{selectedObjective.unit}</p>
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Progresi</label>
                            <div className="w-full bg-slate-200 rounded-full h-4 mt-2">
                                <div
                                    className={`h-full rounded-full ${selectedObjective.progress >= 80 ? 'bg-green-500' :
                                            selectedObjective.progress >= 50 ? 'bg-yellow-500' : 'bg-red-500'
                                        }`}
                                    style={{ width: `${selectedObjective.progress}%` }}
                                ></div>
                            </div>
                            <p className="text-slate-600 mt-2">{selectedObjective.progress}%</p>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Afati</label>
                            <p className="text-slate-600">{selectedObjective.deadline}</p>
                        </div>
                    </div>
                )}
            </Modal>

            <ConfirmDialog
                isOpen={isDeleteDialogOpen}
                onClose={() => {
                    setIsDeleteDialogOpen(false);
                    setSelectedObjective(null);
                }}
                onConfirm={handleDelete}
                title="Fshi Objektiv"
                message={`A jeni të sigurt që dëshironi të fshini objektivin "${selectedObjective?.title}"? Kjo veprim nuk mund të zhbëhet.`}
                confirmText="Fshi"
                cancelText="Anulo"
                type="danger"
            />
        </div>
    );
};

const ObjectiveForm = ({ objective, onSave, onCancel }) => {
    const [formData, setFormData] = useState({
        title: objective?.title || '',
        target: objective?.target || 0,
        current: objective?.current || 0,
        unit: objective?.unit || '',
        deadline: objective?.deadline || '',
    });
    const [errors, setErrors] = useState({});

    const validate = () => {
        const newErrors = {};
        if (!formData.title.trim()) {
            newErrors.title = 'Titulli është i detyrueshëm';
        }
        if (formData.target <= 0) {
            newErrors.target = 'Targeti duhet të jetë më i madh se 0';
        }
        if (formData.current < 0) {
            newErrors.current = 'Vlera aktuale nuk mund të jetë negative';
        }
        if (!formData.deadline) {
            newErrors.deadline = 'Afati është i detyrueshëm';
        }
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (validate()) {
            onSave(formData);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Titulli</label>
                <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => {
                        setFormData({ ...formData, title: e.target.value });
                        if (errors.title) setErrors({ ...errors, title: null });
                    }}
                    className={`w-full px-4 py-2 rounded-lg border focus:outline-none focus:ring-2 ${errors.title ? 'border-red-300 focus:ring-red-500' : 'border-slate-300 focus:ring-slate-500'
                        }`}
                />
                {errors.title && <p className="mt-1 text-sm text-red-600">{errors.title}</p>}
            </div>
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Target</label>
                    <input
                        type="number"
                        value={formData.target}
                        onChange={(e) => {
                            setFormData({ ...formData, target: parseFloat(e.target.value) || 0 });
                            if (errors.target) setErrors({ ...errors, target: null });
                        }}
                        className={`w-full px-4 py-2 rounded-lg border focus:outline-none focus:ring-2 ${errors.target ? 'border-red-300 focus:ring-red-500' : 'border-slate-300 focus:ring-slate-500'
                            }`}
                        min="0"
                    />
                    {errors.target && <p className="mt-1 text-sm text-red-600">{errors.target}</p>}
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Aktual</label>
                    <input
                        type="number"
                        value={formData.current}
                        onChange={(e) => {
                            setFormData({ ...formData, current: parseFloat(e.target.value) || 0 });
                            if (errors.current) setErrors({ ...errors, current: null });
                        }}
                        className={`w-full px-4 py-2 rounded-lg border focus:outline-none focus:ring-2 ${errors.current ? 'border-red-300 focus:ring-red-500' : 'border-slate-300 focus:ring-slate-500'
                            }`}
                        min="0"
                    />
                    {errors.current && <p className="mt-1 text-sm text-red-600">{errors.current}</p>}
                </div>
            </div>
            <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Njësia</label>
                <input
                    type="text"
                    value={formData.unit}
                    onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                    placeholder="€, %, ose bosh"
                    className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-500"
                />
            </div>
            <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Afati</label>
                <input
                    type="date"
                    value={formData.deadline}
                    onChange={(e) => {
                        setFormData({ ...formData, deadline: e.target.value });
                        if (errors.deadline) setErrors({ ...errors, deadline: null });
                    }}
                    className={`w-full px-4 py-2 rounded-lg border focus:outline-none focus:ring-2 ${errors.deadline ? 'border-red-300 focus:ring-red-500' : 'border-slate-300 focus:ring-slate-500'
                        }`}
                />
                {errors.deadline && <p className="mt-1 text-sm text-red-600">{errors.deadline}</p>}
            </div>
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

export default Objectives;

