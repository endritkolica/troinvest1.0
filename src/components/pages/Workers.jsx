import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import Modal from '../Modal';
import LoadingSpinner, { LoadingPage } from '../LoadingSpinner';
import EmptyState from '../EmptyState';
import ConfirmDialog from '../ConfirmDialog';
import Tooltip from '../Tooltip';
import ImageCropper from '../ImageCropper';

const Card = ({ children, className = "" }) => (
    <div className={`bg-background rounded-2xl shadow-neumorphic p-6 ${className}`}>
        {children}
    </div>
);

const Workers = () => {
    const { data, loading, updateData } = useData();
    const { success, error } = useToast();
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [selectedWorker, setSelectedWorker] = useState(null);

    if (loading) return <LoadingPage />;
    if (!data) return <div className="p-10">Nuk u gjetën të dhëna.</div>;

    const workers = data.workers || [];

    const handleAdd = () => setIsAddModalOpen(true);
    const handleEdit = (worker) => {
        setSelectedWorker(worker);
        setIsEditModalOpen(true);
    };
    const handleDetails = (worker) => {
        setSelectedWorker(worker);
        setIsDetailsModalOpen(true);
    };
    const handleSave = async (formData) => {
        try {
            if (selectedWorker) {
                const updatedWorkers = workers.map(w => w.id === selectedWorker.id ? { ...w, ...formData } : w);
                await updateData('workers', updatedWorkers);
                setIsEditModalOpen(false);
                success('Punëtori u përditësua me sukses!');
            } else {
                await updateData('workers', [...workers, { id: Date.now(), ...formData }]);
                setIsAddModalOpen(false);
                success('Punëtori u shtua me sukses!');
            }
            setSelectedWorker(null);
        } catch (err) {
            error('Gabim gjatë ruajtjes së punëtorit');
        }
    };

    const handleDelete = async () => {
        try {
            const updatedWorkers = workers.filter(w => w.id !== selectedWorker.id);
            await updateData('workers', updatedWorkers);
            setIsDeleteDialogOpen(false);
            setSelectedWorker(null);
            success('Punëtori u fshi me sukses!');
        } catch (err) {
            error('Gabim gjatë fshirjes së punëtorit');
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
                    <h1 className="text-3xl font-bold text-slate-800">Punëtorët</h1>
                </div>
                <Tooltip text="Shto punëtor të ri (Ctrl+N)">
                    <button
                        onClick={handleAdd}
                        className="px-4 py-2 bg-slate-700 text-white rounded-lg shadow-neumorphic hover:shadow-neumorphic-inset transition-all"
                    >
                        + Shto Punëtor
                    </button>
                </Tooltip>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <Card>
                    <h3 className="text-sm font-bold text-slate-700 uppercase mb-4">Total Punëtorë</h3>
                    <div className="text-4xl font-bold text-slate-800">{workers.length}</div>
                </Card>
                <Card>
                    <h3 className="text-sm font-bold text-slate-700 uppercase mb-4">Aktivë</h3>
                    <div className="text-4xl font-bold text-green-600">
                        {workers.filter(w => w.status === 'active').length}
                    </div>
                </Card>
                <Card>
                    <h3 className="text-sm font-bold text-slate-700 uppercase mb-4">Me Pushim</h3>
                    <div className="text-4xl font-bold text-yellow-600">
                        {workers.filter(w => w.status === 'on-leave').length}
                    </div>
                </Card>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {workers.length === 0 ? (
                    <div className="col-span-2">
                        <EmptyState
                            icon="👥"
                            title="Nuk ka punëtorë"
                            message="Nuk ka punëtorë të regjistruar. Shtoni një punëtor të ri për të filluar."
                            actionLabel="+ Shto Punëtor"
                            onAction={handleAdd}
                        />
                    </div>
                ) : (
                    workers.map((worker) => (
                        <Card key={worker.id}>
                            <div className="flex items-start justify-between mb-4">
                                <div className="flex items-center space-x-4">
                                    {worker.photo ? (
                                        <img
                                            src={worker.photo}
                                            alt={worker.name}
                                            className="w-16 h-16 rounded-full object-cover border-2 border-slate-300"
                                        />
                                    ) : (
                                        <div className="w-16 h-16 rounded-full bg-slate-700 flex items-center justify-center text-white text-2xl font-bold">
                                            {worker.name.split(' ').map(n => n[0]).join('')}
                                        </div>
                                    )}
                                    <div>
                                        <h3 className="text-lg font-bold text-slate-800">{worker.name}</h3>
                                        <p className="text-sm text-slate-600">{worker.role}</p>
                                        <p className="text-sm font-semibold text-slate-700 mt-1">
                                            {worker.salary ? `€${parseFloat(worker.salary).toFixed(2)}` : 'Pa pagë'}
                                        </p>
                                    </div>
                                </div>
                                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${worker.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                                    }`}>
                                    {worker.status === 'active' ? 'Aktiv' : 'Me Pushim'}
                                </span>
                            </div>
                            <div className="space-y-2 text-sm">
                                <div className="flex items-center space-x-2 text-slate-600">
                                    <span>📧</span>
                                    <span>{worker.email}</span>
                                </div>
                                <div className="flex items-center space-x-2 text-slate-600">
                                    <span>📱</span>
                                    <span>{worker.phone}</span>
                                </div>
                                {worker.contract && (
                                    <div className="flex items-center space-x-2 text-slate-600">
                                        <span>📄</span>
                                        <a
                                            href={worker.contract}
                                            download
                                            className="text-blue-600 hover:underline"
                                        >
                                            Kontrata
                                        </a>
                                    </div>
                                )}
                            </div>
                            <div className="mt-4 pt-4 border-t border-slate-200 flex space-x-2">
                                <Tooltip text="Edito punëtor">
                                    <button
                                        onClick={() => handleEdit(worker)}
                                        className="flex-1 px-4 py-2 bg-slate-700 text-white rounded-lg hover:bg-slate-800 transition-colors text-sm"
                                    >
                                        Edito
                                    </button>
                                </Tooltip>
                                <Tooltip text="Shiko detajet">
                                    <button
                                        onClick={() => handleDetails(worker)}
                                        className="flex-1 px-4 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition-colors text-sm"
                                    >
                                        Detaje
                                    </button>
                                </Tooltip>
                                <Tooltip text="Fshi punëtor">
                                    <button
                                        onClick={() => {
                                            setSelectedWorker(worker);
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
                    setSelectedWorker(null);
                }}
                title={selectedWorker ? 'Edito Punëtor' : 'Shto Punëtor të Ri'}
            >
                <WorkerForm
                    worker={selectedWorker}
                    onSave={handleSave}
                    onCancel={() => {
                        setIsAddModalOpen(false);
                        setIsEditModalOpen(false);
                        setSelectedWorker(null);
                    }}
                />
            </Modal>

            <Modal
                isOpen={isDetailsModalOpen}
                onClose={() => {
                    setIsDetailsModalOpen(false);
                    setSelectedWorker(null);
                }}
                title="Detajet e Punëtorit"
            >
                {selectedWorker && (
                    <div className="flex flex-col gap-6">
                        {/* Header Section with Photo and Basic Info */}
                        <div className="flex items-center gap-6 pb-6 border-b border-slate-100">
                            {selectedWorker.photo ? (
                                <img
                                    src={selectedWorker.photo}
                                    alt={selectedWorker.name}
                                    className="w-24 h-24 rounded-full object-cover border-4 border-slate-100 shadow-sm"
                                />
                            ) : (
                                <div className="w-24 h-24 rounded-full bg-slate-700 flex items-center justify-center text-white text-3xl font-bold border-4 border-slate-100 shadow-sm">
                                    {selectedWorker.name.split(' ').map(n => n[0]).join('')}
                                </div>
                            )}
                            <div>
                                <h3 className="text-2xl font-bold text-slate-800 mb-1">{selectedWorker.name}</h3>
                                <p className="text-slate-500 font-medium text-lg mb-2">{selectedWorker.role}</p>
                                <span className={`px-3 py-1 rounded-full text-xs font-semibold inline-block ${selectedWorker.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                                    }`}>
                                    {selectedWorker.status === 'active' ? '• Aktiv' : '• Me Pushim'}
                                </span>
                            </div>
                        </div>

                        {/* Details Grid */}
                        <div className="grid grid-cols-2 gap-4">
                            <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Email</label>
                                <div className="flex items-center gap-2 text-slate-700 font-medium truncate" title={selectedWorker.email}>
                                    <span>📧</span>
                                    {selectedWorker.email}
                                </div>
                            </div>
                            <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Telefoni</label>
                                <div className="flex items-center gap-2 text-slate-700 font-medium">
                                    <span>📱</span>
                                    {selectedWorker.phone}
                                </div>
                            </div>
                            <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 col-span-2">
                                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Paga Mujore</label>
                                <div className="flex items-center gap-2 text-slate-800 font-bold text-lg">
                                    <span>💰</span>
                                    {selectedWorker.salary ? `€${parseFloat(selectedWorker.salary).toFixed(2)}` : 'E pacaktuar'}
                                </div>
                            </div>
                        </div>

                        {/* Contract Section */}
                        {selectedWorker.contract ? (
                            <div className="bg-blue-50 p-4 rounded-xl border border-blue-100 flex items-center justify-between">
                                <div>
                                    <label className="block text-xs font-bold text-blue-400 uppercase tracking-wider mb-1">Dokumenti i Bashkëngjitur</label>
                                    <p className="text-blue-900 font-medium flex items-center gap-2">
                                        <span>📄</span> Kontrata e Punës
                                    </p>
                                </div>
                                <a
                                    href={selectedWorker.contract}
                                    download
                                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-semibold shadow-sm hover:shadow-md flex items-center gap-2"
                                >
                                    <span>⬇️</span> Shkarko
                                </a>
                            </div>
                        ) : (
                            <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 text-center text-slate-400 italic">
                                Nuk ka kontratë të bashkëngjitur
                            </div>
                        )}
                    </div>
                )}
            </Modal>

            <ConfirmDialog
                isOpen={isDeleteDialogOpen}
                onClose={() => {
                    setIsDeleteDialogOpen(false);
                    setSelectedWorker(null);
                }}
                onConfirm={handleDelete}
                title="Fshi Punëtor"
                message={`A jeni të sigurt që dëshironi të fshini punëtorin "${selectedWorker?.name}"? Kjo veprim nuk mund të zhbëhet.`}
                confirmText="Fshi"
                cancelText="Anulo"
                type="danger"
            />
        </div >
    );
};

const WorkerForm = ({ worker, onSave, onCancel }) => {
    const [formData, setFormData] = useState({
        name: worker?.name || '',
        role: worker?.role || '',
        salary: worker?.salary || '',
        email: worker?.email || '',
        phone: worker?.phone || '',
        status: worker?.status || 'active',
        photo: worker?.photo || '',
        contract: worker?.contract || '',
    });
    const [errors, setErrors] = useState({});
    const [photoPreview, setPhotoPreview] = useState(worker?.photo || '');
    const [contractName, setContractName] = useState(worker?.contract ? 'Kontrata ekzistuese' : '');
    const [showCropper, setShowCropper] = useState(false);
    const [tempImage, setTempImage] = useState('');

    const validate = () => {
        const newErrors = {};
        if (!formData.name.trim()) {
            newErrors.name = 'Emri është i detyrueshëm';
        }
        if (!formData.role.trim()) {
            newErrors.role = 'Roli është i detyrueshëm';
        }
        if (!formData.email.trim()) {
            newErrors.email = 'Email është i detyrueshëm';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
            newErrors.email = 'Email jo valid';
        }
        if (!formData.phone.trim()) {
            newErrors.phone = 'Telefoni është i detyrueshëm';
        }
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handlePhotoChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            if (!file.type.startsWith('image/')) {
                setErrors({ ...errors, photo: 'Ju lutem zgjidhni një foto valide' });
                return;
            }
            const reader = new FileReader();
            reader.onloadend = () => {
                setTempImage(reader.result);
                setShowCropper(true);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleCropComplete = (croppedImage) => {
        console.log('Crop complete, image length:', croppedImage?.length);
        setFormData({ ...formData, photo: croppedImage });
        setPhotoPreview(croppedImage);
        setShowCropper(false);
        setTempImage('');
        setErrors({ ...errors, photo: null });
    };

    const handleCropCancel = () => {
        setIsDetailsModalOpen(false);
        setShowCropper(false);
        setTempImage('');
    };

    const handleContractChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const validTypes = [
                'application/pdf',
                'application/msword',
                'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
            ];
            if (!validTypes.includes(file.type)) {
                setErrors({ ...errors, contract: 'Vetëm PDF ose Word dokumenta janë të lejuara' });
                return;
            }
            const reader = new FileReader();
            reader.onloadend = () => {
                setFormData({ ...formData, contract: reader.result });
                setContractName(file.name);
                setErrors({ ...errors, contract: null });
            };
            reader.readAsDataURL(file);
        }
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
                <label className="block text-sm font-medium text-slate-700 mb-2">Emri</label>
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
                <label className="block text-sm font-medium text-slate-700 mb-2">Roli</label>
                <input
                    type="text"
                    value={formData.role}
                    onChange={(e) => {
                        setFormData({ ...formData, role: e.target.value });
                        if (errors.role) setErrors({ ...errors, role: null });
                    }}
                    className={`w-full px-4 py-2 rounded-lg border focus:outline-none focus:ring-2 ${errors.role ? 'border-red-300 focus:ring-red-500' : 'border-slate-300 focus:ring-slate-500'
                        }`}
                />
                {errors.role && <p className="mt-1 text-sm text-red-600">{errors.role}</p>}
            </div>
            <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Paga Mujore (€)</label>
                <input
                    type="number"
                    step="0.01"
                    value={formData.salary}
                    onChange={(e) => {
                        setFormData({ ...formData, salary: e.target.value });
                    }}
                    className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-500"
                    placeholder="0.00"
                />
            </div>
            <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Email</label>
                <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => {
                        setFormData({ ...formData, email: e.target.value });
                        if (errors.email) setErrors({ ...errors, email: null });
                    }}
                    className={`w-full px-4 py-2 rounded-lg border focus:outline-none focus:ring-2 ${errors.email ? 'border-red-300 focus:ring-red-500' : 'border-slate-300 focus:ring-slate-500'
                        }`}
                />
                {errors.email && <p className="mt-1 text-sm text-red-600">{errors.email}</p>}
            </div>
            <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Telefoni</label>
                <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => {
                        setFormData({ ...formData, phone: e.target.value });
                        if (errors.phone) setErrors({ ...errors, phone: null });
                    }}
                    className={`w-full px-4 py-2 rounded-lg border focus:outline-none focus:ring-2 ${errors.phone ? 'border-red-300 focus:ring-red-500' : 'border-slate-300 focus:ring-slate-500'
                        }`}
                />
                {errors.phone && <p className="mt-1 text-sm text-red-600">{errors.phone}</p>}
            </div>
            <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Statusi</label>
                <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-500"
                >
                    <option value="active">Aktiv</option>
                    <option value="on-leave">Me Pushim</option>
                </select>
            </div>

            {/* Photo Upload */}
            <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Foto e Punëtorit</label>
                <div className="flex items-center gap-4">
                    {photoPreview && (
                        <img
                            src={photoPreview}
                            alt="Preview"
                            className="w-20 h-20 rounded-full object-cover border-2 border-slate-300"
                        />
                    )}
                    <div className="flex-1">
                        <input
                            type="file"
                            accept="image/*"
                            onChange={handlePhotoChange}
                            className="block w-full text-sm text-slate-500
                                file:mr-4 file:py-2 file:px-4
                                file:rounded-full file:border-0
                                file:text-sm file:font-semibold
                                file:bg-slate-100 file:text-slate-700
                                hover:file:bg-slate-200"
                        />
                        {errors.photo && <p className="mt-1 text-sm text-red-600">{errors.photo}</p>}
                    </div>
                </div>
                {/* Cropper Modal */}
                {showCropper && tempImage && (
                    <ImageCropper
                        imageSrc={tempImage}
                        onCropComplete={handleCropComplete}
                        onCancel={handleCropCancel}
                        aspectRatio={1}
                    />
                )}
            </div>

            {/* Contract Upload */}
            <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Kontrata (PDF/Word)</label>
                <div className="flex flex-col gap-2">
                    <input
                        type="file"
                        accept=".pdf,.doc,.docx"
                        onChange={handleContractChange}
                        className="block w-full text-sm text-slate-500
                            file:mr-4 file:py-2 file:px-4
                            file:rounded-full file:border-0
                            file:text-sm file:font-semibold
                            file:bg-slate-100 file:text-slate-700
                            hover:file:bg-slate-200"
                    />
                    {contractName && (
                        <p className="text-sm text-green-600 flex items-center">
                            ✓ {contractName}
                        </p>
                    )}
                    {errors.contract && <p className="mt-1 text-sm text-red-600">{errors.contract}</p>}
                    {formData.contract && !contractName && (
                        <p className="text-sm text-slate-500">Kontrata aktuale është e ruajtur.</p>
                    )}
                </div>
            </div>

            <div className="flex space-x-3 pt-4">
                <button
                    type="button"
                    onClick={onCancel}
                    className="flex-1 px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors"
                >
                    Anulo
                </button>
                <button
                    type="submit"
                    className="flex-1 px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors"
                >
                    Ruaj
                </button>
            </div>
        </form>
    );
};

export default Workers;
