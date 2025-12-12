import React, { useState, useEffect } from 'react';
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

const Appointments = () => {
    const { data, loading, updateData, getClientById, getPropertyById } = useData();
    const { success, error, info } = useToast();
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [selectedAppointment, setSelectedAppointment] = useState(null);

    if (loading) return <LoadingPage />;
    if (!data) return <div className="p-10">Nuk u gjetën të dhëna.</div>;

    const appointments = data.appointments || [];
    const today = new Date().toISOString().split('T')[0];
    const todayAppointments = appointments.filter(apt => apt.date === today);

    // Calculate this week's appointments
    const getWeekStart = (date) => {
        const d = new Date(date);
        const day = d.getDay();
        const diff = d.getDate() - day + (day === 0 ? -6 : 1); // Adjust when day is Sunday
        return new Date(d.setDate(diff)).toISOString().split('T')[0];
    };

    const getWeekEnd = (date) => {
        const d = new Date(date);
        const day = d.getDay();
        const diff = d.getDate() - day + (day === 0 ? 0 : 7); // Adjust when day is Sunday
        return new Date(d.setDate(diff)).toISOString().split('T')[0];
    };

    const weekStart = getWeekStart(new Date());
    const weekEnd = getWeekEnd(new Date());
    const thisWeekAppointments = appointments.filter(apt => apt.date >= weekStart && apt.date <= weekEnd);

    // Calculate this month's appointments
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    const thisMonthAppointments = appointments.filter(apt => {
        const aptDate = new Date(apt.date);
        return aptDate.getMonth() === currentMonth && aptDate.getFullYear() === currentYear;
    });

    const handleAdd = () => setIsAddModalOpen(true);
    const handleEdit = (apt) => {
        setSelectedAppointment(apt);
        setIsEditModalOpen(true);
    };

    const handleDetails = (apt) => {
        const clientName = apt.clientId ? getClientById(apt.clientId)?.name : apt.client;
        const propertyName = apt.propertyId ? getPropertyById(apt.propertyId)?.address : apt.property;
        info(`Klienti: ${clientName}\nProna: ${propertyName}\nData: ${apt.date}\nKoha: ${apt.time}\nTipi: ${apt.type === 'viewing' ? 'Shikim' : 'Takim'}`);
    };
    const handleSave = async (formData) => {
        try {
            // Enrich formData with names for backward compatibility or display if needed, 
            // but primarily we rely on IDs now.
            const client = getClientById(formData.clientId);
            const property = getPropertyById(formData.propertyId);

            const appointmentData = {
                ...formData,
                client: client ? client.name : '', // Fallback/Cache
                property: property ? property.address : '' // Fallback/Cache
            };

            if (selectedAppointment) {
                const updatedAppointments = appointments.map(apt =>
                    apt.id === selectedAppointment.id ? { ...apt, ...appointmentData } : apt
                );
                await updateData('appointments', updatedAppointments);
                setIsEditModalOpen(false);
                success('Takimi u përditësua me sukses!');
            } else {
                await updateData('appointments', [...appointments, { id: Date.now(), ...appointmentData }]);
                setIsAddModalOpen(false);
                success('Takimi u shtua me sukses!');
            }
            setSelectedAppointment(null);
        } catch (err) {
            error('Gabim gjatë ruajtjes së takimit');
        }
    };

    const handleDelete = async () => {
        try {
            const updatedAppointments = appointments.filter(apt => apt.id !== selectedAppointment.id);
            await updateData('appointments', updatedAppointments);
            setIsDeleteDialogOpen(false);
            setSelectedAppointment(null);
            success('Takimi u fshi me sukses!');
        } catch (err) {
            error('Gabim gjatë fshirjes së takimit');
        }
    };

    // Helper to get display name safely
    const getClientName = (apt) => apt.clientId ? (getClientById(apt.clientId)?.name || 'Klient i fshirë') : apt.client;
    const getPropertyName = (apt) => apt.propertyId ? (getPropertyById(apt.propertyId)?.address || 'Pronë e fshirë') : apt.property;

    return (
        <div className="flex-1 h-screen overflow-y-auto bg-background p-8">
            <div className="flex justify-between items-center mb-8">
                <div className="flex items-center space-x-4">
                    <img
                        src="./logo.png"
                        alt="TROI INVEST Logo"
                        className="h-10 w-auto object-contain"
                    />
                    <h1 className="text-3xl font-bold text-slate-800">Takimet / Shikimat</h1>
                </div>
                <Tooltip text="Shto takim të ri (Ctrl+N)">
                    <button
                        onClick={handleAdd}
                        className="px-4 py-2 bg-slate-700 text-white rounded-lg shadow-neumorphic hover:shadow-neumorphic-inset transition-all"
                    >
                        + Shto Takim
                    </button>
                </Tooltip>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <Card>
                    <h3 className="text-sm font-bold text-slate-700 uppercase mb-4">Sot</h3>
                    <div className="text-4xl font-bold text-slate-800">{todayAppointments.length}</div>
                    <p className="text-sm text-slate-600 mt-2">Takime të planifikuara</p>
                </Card>
                <Card>
                    <h3 className="text-sm font-bold text-slate-700 uppercase mb-4">Këtë javë</h3>
                    <div className="text-4xl font-bold text-slate-800">{thisWeekAppointments.length}</div>
                    <p className="text-sm text-slate-600 mt-2">Takime totale</p>
                </Card>
                <Card>
                    <h3 className="text-sm font-bold text-slate-700 uppercase mb-4">Këtë muaj</h3>
                    <div className="text-4xl font-bold text-slate-800">{thisMonthAppointments.length}</div>
                    <p className="text-sm text-slate-600 mt-2">Takime totale</p>
                </Card>
            </div>

            <Card className="mb-6">
                <h2 className="text-xl font-bold text-slate-800 mb-6">Takimet e Sotme</h2>
                <div className="space-y-3">
                    {todayAppointments.length > 0 ? (
                        todayAppointments.map((apt) => (
                            <div key={apt.id} className="flex items-center justify-between p-4 rounded-lg bg-slate-50 hover:shadow-neumorphic-inset transition-all">
                                <div className="flex items-center space-x-4">
                                    <div className="w-12 h-12 rounded-full bg-slate-700 flex items-center justify-center text-white font-bold">
                                        {getClientName(apt).split(' ').map(n => n[0]).join('')}
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-slate-800">{getClientName(apt)}</h3>
                                        <p className="text-sm text-slate-600">{getPropertyName(apt)}</p>
                                        <p className="text-xs text-slate-500 mt-1">{apt.time} • {apt.type === 'viewing' ? 'Shikim' : 'Takim'}</p>
                                    </div>
                                </div>
                                <div className="flex items-center space-x-4">
                                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${apt.status === 'scheduled' ? 'bg-blue-100 text-blue-700' :
                                        apt.status === 'completed' ? 'bg-green-100 text-green-700' :
                                            'bg-yellow-100 text-yellow-700'
                                        }`}>
                                        {apt.status === 'scheduled' ? 'E Planifikuar' :
                                            apt.status === 'completed' ? 'E Përfunduar' : 'Anuluar'}
                                    </span>
                                    <Tooltip text="Shiko detajet e takimit">
                                        <button
                                            onClick={() => handleDetails(apt)}
                                            className="px-4 py-2 text-sm text-blue-600 hover:text-blue-800 font-medium"
                                        >
                                            Detaje
                                        </button>
                                    </Tooltip>
                                </div>
                            </div>
                        ))
                    ) : (
                        <EmptyState
                            icon="📅"
                            title="Nuk ka takime për sot"
                            message="Nuk ka takime të planifikuara për ditën e sotme."
                        />
                    )}
                </div>
            </Card>

            <Card>
                <h2 className="text-xl font-bold text-slate-800 mb-6">Të gjitha takimet</h2>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-slate-200">
                                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Klienti</th>
                                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Prona</th>
                                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Data</th>
                                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Koha</th>
                                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Tipi</th>
                                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Statusi</th>
                                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Veprime</th>
                            </tr>
                        </thead>
                        <tbody>
                            {appointments.map((apt) => (
                                <tr key={apt.id} className="border-b border-slate-100 hover:bg-slate-50">
                                    <td className="py-4 px-4 text-slate-700 font-medium">{getClientName(apt)}</td>
                                    <td className="py-4 px-4 text-slate-600">{getPropertyName(apt)}</td>
                                    <td className="py-4 px-4 text-slate-600">{apt.date}</td>
                                    <td className="py-4 px-4 text-slate-600">{apt.time}</td>
                                    <td className="py-4 px-4">
                                        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-purple-100 text-purple-700">
                                            {apt.type === 'viewing' ? 'Shikim' : 'Takim'}
                                        </span>
                                    </td>
                                    <td className="py-4 px-4">
                                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${apt.status === 'scheduled' ? 'bg-blue-100 text-blue-700' :
                                            apt.status === 'completed' ? 'bg-green-100 text-green-700' :
                                                'bg-yellow-100 text-yellow-700'
                                            }`}>
                                            {apt.status === 'scheduled' ? 'E Planifikuar' :
                                                apt.status === 'completed' ? 'E Përfunduar' : 'Anuluar'}
                                        </span>
                                    </td>
                                    <td className="py-4 px-4">
                                        <div className="flex space-x-2">
                                            <Tooltip text="Edito takim">
                                                <button
                                                    onClick={() => handleEdit(apt)}
                                                    className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                                                >
                                                    Edito
                                                </button>
                                            </Tooltip>
                                            <Tooltip text="Fshi takim">
                                                <button
                                                    onClick={() => {
                                                        setSelectedAppointment(apt);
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
                    setSelectedAppointment(null);
                }}
                title={selectedAppointment ? 'Edito Takim' : 'Shto Takim të Ri'}
            >
                <AppointmentForm
                    appointment={selectedAppointment}
                    onSave={handleSave}
                    onCancel={() => {
                        setIsAddModalOpen(false);
                        setIsEditModalOpen(false);
                        setSelectedAppointment(null);
                    }}
                    clients={data.clients || []}
                    properties={data.properties || []}
                />
            </Modal>

            <ConfirmDialog
                isOpen={isDeleteDialogOpen}
                onClose={() => {
                    setIsDeleteDialogOpen(false);
                    setSelectedAppointment(null);
                }}
                onConfirm={handleDelete}
                title="Fshi Takim"
                message={`A jeni të sigurt që dëshironi të fshini takimin me "${selectedAppointment ? getClientName(selectedAppointment) : ''}"? Kjo veprim nuk mund të zhbëhet.`}
                confirmText="Fshi"
                cancelText="Anulo"
                type="danger"
            />
        </div>
    );
};

const AppointmentForm = ({ appointment, onSave, onCancel, clients, properties }) => {
    const [formData, setFormData] = useState({
        clientId: appointment?.clientId || '',
        propertyId: appointment?.propertyId || '',
        date: appointment?.date || new Date().toISOString().split('T')[0],
        time: appointment?.time || '10:00',
        type: appointment?.type || 'viewing',
        status: appointment?.status || 'scheduled',
    });
    const [errors, setErrors] = useState({});

    // Initialize with existing client/property if ID is missing (backward compatibility)
    useEffect(() => {
        if (appointment && !appointment.clientId && appointment.client) {
            const client = clients.find(c => c.name === appointment.client);
            if (client) setFormData(prev => ({ ...prev, clientId: client.id }));
        }
        if (appointment && !appointment.propertyId && appointment.property) {
            const property = properties.find(p => p.address === appointment.property);
            if (property) setFormData(prev => ({ ...prev, propertyId: property.id }));
        }
    }, [appointment, clients, properties]);

    const validate = () => {
        const newErrors = {};
        if (!formData.clientId) {
            newErrors.clientId = 'Klienti është i detyrueshëm';
        }
        if (!formData.propertyId) {
            newErrors.propertyId = 'Prona është e detyrueshme';
        }
        if (!formData.date) {
            newErrors.date = 'Data është e detyrueshme';
        }
        if (!formData.time) {
            newErrors.time = 'Koha është e detyrueshme';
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
                <label className="block text-sm font-medium text-slate-700 mb-2">Klienti</label>
                <select
                    value={formData.clientId}
                    onChange={(e) => {
                        setFormData({ ...formData, clientId: parseInt(e.target.value) });
                        if (errors.clientId) setErrors({ ...errors, clientId: null });
                    }}
                    className={`w-full px-4 py-2 rounded-lg border focus:outline-none focus:ring-2 ${errors.clientId ? 'border-red-300 focus:ring-red-500' : 'border-slate-300 focus:ring-slate-500'
                        }`}
                >
                    <option value="">Zgjidh klientin</option>
                    {clients.map(client => (
                        <option key={client.id} value={client.id}>{client.name}</option>
                    ))}
                </select>
                {errors.clientId && <p className="mt-1 text-sm text-red-600">{errors.clientId}</p>}
            </div>
            <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Prona</label>
                <select
                    value={formData.propertyId}
                    onChange={(e) => {
                        setFormData({ ...formData, propertyId: parseInt(e.target.value) });
                        if (errors.propertyId) setErrors({ ...errors, propertyId: null });
                    }}
                    className={`w-full px-4 py-2 rounded-lg border focus:outline-none focus:ring-2 ${errors.propertyId ? 'border-red-300 focus:ring-red-500' : 'border-slate-300 focus:ring-slate-500'
                        }`}
                >
                    <option value="">Zgjidh pronën</option>
                    {properties.map(property => (
                        <option key={property.id} value={property.id}>{property.address}</option>
                    ))}
                </select>
                {errors.propertyId && <p className="mt-1 text-sm text-red-600">{errors.propertyId}</p>}
            </div>
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Data</label>
                    <input
                        type="date"
                        value={formData.date}
                        onChange={(e) => {
                            setFormData({ ...formData, date: e.target.value });
                            if (errors.date) setErrors({ ...errors, date: null });
                        }}
                        className={`w-full px-4 py-2 rounded-lg border focus:outline-none focus:ring-2 ${errors.date ? 'border-red-300 focus:ring-red-500' : 'border-slate-300 focus:ring-slate-500'
                            }`}
                    />
                    {errors.date && <p className="mt-1 text-sm text-red-600">{errors.date}</p>}
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Koha</label>
                    <input
                        type="time"
                        value={formData.time}
                        onChange={(e) => {
                            setFormData({ ...formData, time: e.target.value });
                            if (errors.time) setErrors({ ...errors, time: null });
                        }}
                        className={`w-full px-4 py-2 rounded-lg border focus:outline-none focus:ring-2 ${errors.time ? 'border-red-300 focus:ring-red-500' : 'border-slate-300 focus:ring-slate-500'
                            }`}
                    />
                    {errors.time && <p className="mt-1 text-sm text-red-600">{errors.time}</p>}
                </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Tipi</label>
                    <select
                        value={formData.type}
                        onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                        className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-500"
                    >
                        <option value="viewing">Shikim</option>
                        <option value="meeting">Takim</option>
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Statusi</label>
                    <select
                        value={formData.status}
                        onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                        className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-500"
                    >
                        <option value="scheduled">E Planifikuar</option>
                        <option value="completed">E Përfunduar</option>
                        <option value="cancelled">Anuluar</option>
                    </select>
                </div>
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

export default Appointments;

