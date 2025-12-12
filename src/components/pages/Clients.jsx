import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import Modal from '../Modal';
import LoadingSpinner, { LoadingPage } from '../LoadingSpinner';
import EmptyState from '../EmptyState';
import Tooltip from '../Tooltip';
import ConfirmDialog from '../ConfirmDialog';

const Card = ({ children, className = "" }) => (
    <div className={`bg-background rounded-2xl shadow-neumorphic p-6 ${className}`}>
        {children}
    </div>
);

const Clients = () => {
    const { data, loading, updateData, deleteClient, getClientProperties, getClientAppointments } = useData();
    const { success, error, info } = useToast();
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [selectedClient, setSelectedClient] = useState(null);
    const [showDetails, setShowDetails] = useState(false);
    const [typeFilter, setTypeFilter] = useState('all'); // 'all', 'buyer', 'seller', 'renter', 'landlord'

    if (loading) return <LoadingPage />;
    if (!data) return <div className="p-10">Nuk u gjetën të dhëna.</div>;

    const clients = data.clients || [];

    // Filter clients based on type
    const filteredClients = typeFilter === 'all'
        ? clients
        : clients.filter(c => c.type === typeFilter);

    const handleAdd = () => setIsAddModalOpen(true);
    const handleEdit = (client) => {
        setSelectedClient(client);
        setIsEditModalOpen(true);
    };

    const handleDetails = (client) => {
        setSelectedClient(client);
        setShowDetails(true);
    };

    const handleSave = async (formData) => {
        try {
            if (selectedClient) {
                const updatedClients = clients.map(c =>
                    c.id === selectedClient.id ? { ...c, ...formData } : c
                );
                await updateData('clients', updatedClients);
                setIsEditModalOpen(false);
                success('Klienti u përditësua me sukses!');
            } else {
                await updateData('clients', [...clients, { id: Date.now(), ...formData, properties: 0 }]);
                setIsAddModalOpen(false);
                success('Klienti u shtua me sukses!');
            }
            setSelectedClient(null);
        } catch (err) {
            error('Gabim gjatë ruajtjes së klientit');
        }
    };

    const handleDelete = async () => {
        try {
            await deleteClient(selectedClient.id);
            setIsDeleteDialogOpen(false);
            setSelectedClient(null);
            success('Klienti u fshi me sukses!');
        } catch (err) {
            error('Gabim gjatë fshirjes së klientit');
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
                    <h1 className="text-3xl font-bold text-slate-800">Klientët</h1>
                </div>
                <Tooltip text="Shto klient të ri">
                    <button
                        onClick={handleAdd}
                        className="px-4 py-2 bg-slate-700 text-white rounded-lg shadow-neumorphic hover:shadow-neumorphic-inset transition-all"
                    >
                        + Shto Klient
                    </button>
                </Tooltip>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <Card>
                    <h3 className="text-sm font-bold text-slate-700 uppercase mb-4">Total Klientë</h3>
                    <div className="text-4xl font-bold text-slate-800">{clients.length}</div>
                </Card>
                <Card>
                    <h3 className="text-sm font-bold text-slate-700 uppercase mb-4">Blerës</h3>
                    <div className="text-4xl font-bold text-blue-600">
                        {clients.filter(c => c.type === 'buyer').length}
                    </div>
                </Card>
                <Card>
                    <h3 className="text-sm font-bold text-slate-700 uppercase mb-4">Qiramarrës</h3>
                    <div className="text-4xl font-bold text-green-600">
                        {clients.filter(c => c.type === 'renter').length}
                    </div>
                </Card>
            </div>

            <Card>
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-bold text-slate-800">Lista e Klientëve</h2>
                    <select
                        value={typeFilter}
                        onChange={(e) => setTypeFilter(e.target.value)}
                        className="px-4 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-500"
                    >
                        <option value="all">Të gjithë</option>
                        <option value="buyer">Blerës</option>
                        <option value="seller">Shitës</option>
                        <option value="renter">Qiramarrës</option>
                        <option value="landlord">Qiradhënës</option>
                    </select>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-slate-200">
                                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Emri</th>
                                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Email</th>
                                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Telefoni</th>
                                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Tipi</th>
                                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Prona</th>
                                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Statusi</th>
                                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Veprime</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredClients.map((client) => (
                                <tr key={client.id} className="border-b border-slate-100 hover:bg-slate-50">
                                    <td className="py-4 px-4 text-slate-700 font-medium">{client.name}</td>
                                    <td className="py-4 px-4 text-slate-600">{client.email}</td>
                                    <td className="py-4 px-4 text-slate-600">{client.phone}</td>
                                    <td className="py-4 px-4">
                                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${client.type === 'buyer' ? 'bg-blue-100 text-blue-700' :
                                            client.type === 'seller' ? 'bg-purple-100 text-purple-700' :
                                                client.type === 'landlord' ? 'bg-yellow-100 text-yellow-700' :
                                                    'bg-green-100 text-green-700'
                                            }`}>
                                            {client.type === 'buyer' ? 'Blerës' :
                                                client.type === 'seller' ? 'Shitës' :
                                                    client.type === 'landlord' ? 'Qiradhënës' : 'Qiramarrës'}
                                        </span>
                                    </td>
                                    <td className="py-4 px-4 text-slate-600 font-bold">
                                        {getClientProperties(client.id).length}
                                    </td>
                                    <td className="py-4 px-4">
                                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${client.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                                            }`}>
                                            {client.status === 'active' ? 'Aktiv' : 'Jo Aktiv'}
                                        </span>
                                    </td>
                                    <td className="py-4 px-4">
                                        <div className="flex space-x-2">
                                            <Tooltip text="Shiko detajet">
                                                <button
                                                    onClick={() => handleDetails(client)}
                                                    className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                                                >
                                                    Detaje
                                                </button>
                                            </Tooltip>
                                            <Tooltip text="Edito klient">
                                                <button
                                                    onClick={() => handleEdit(client)}
                                                    className="text-slate-600 hover:text-slate-800 text-sm font-medium"
                                                >
                                                    Edito
                                                </button>
                                            </Tooltip>
                                            <Tooltip text="Fshi klient">
                                                <button
                                                    onClick={() => {
                                                        setSelectedClient(client);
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
                    setSelectedClient(null);
                }}
                title={selectedClient ? 'Edito Klient' : 'Shto Klient të Ri'}
            >
                <ClientForm
                    client={selectedClient}
                    onSave={handleSave}
                    onCancel={() => {
                        setIsAddModalOpen(false);
                        setIsEditModalOpen(false);
                        setSelectedClient(null);
                    }}
                />
            </Modal>

            {/* Client Details Modal */}
            <Modal
                isOpen={showDetails}
                onClose={() => {
                    setShowDetails(false);
                    setSelectedClient(null);
                }}
                title={`Detajet e Klientit: ${selectedClient?.name}`}
            >
                {selectedClient && (
                    <div className="space-y-6">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <h4 className="text-sm font-bold text-slate-500 uppercase">Informacione Personale</h4>
                                <p className="text-slate-800 mt-1"><span className="font-semibold">Email:</span> {selectedClient.email}</p>
                                <p className="text-slate-800"><span className="font-semibold">Tel:</span> {selectedClient.phone}</p>
                                <p className="text-slate-800"><span className="font-semibold">Tipi:</span> {selectedClient.type === 'buyer' ? 'Blerës' : selectedClient.type === 'seller' ? 'Shitës' : selectedClient.type === 'landlord' ? 'Qiradhënës' : 'Qiramarrës'}</p>
                            </div>
                            <div>
                                <h4 className="text-sm font-bold text-slate-500 uppercase">Statusi</h4>
                                <span className={`inline-block mt-1 px-3 py-1 rounded-full text-xs font-semibold ${selectedClient.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                                    }`}>
                                    {selectedClient.status === 'active' ? 'Aktiv' : 'Jo Aktiv'}
                                </span>
                            </div>
                        </div>

                        <div>
                            <h4 className="text-sm font-bold text-slate-500 uppercase mb-2">Pronat e Ndërlidhura ({getClientProperties(selectedClient.id).length})</h4>
                            {getClientProperties(selectedClient.id).length > 0 ? (
                                <ul className="space-y-2">
                                    {getClientProperties(selectedClient.id).map(p => (
                                        <li key={p.id} className="bg-slate-50 p-2 rounded text-sm text-slate-700">
                                            {p.address} ({p.type})
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <p className="text-sm text-slate-400 italic">Nuk ka prona të ndërlidhura.</p>
                            )}
                        </div>

                        <div>
                            <h4 className="text-sm font-bold text-slate-500 uppercase mb-2">Takimet e Ardhshme ({getClientAppointments(selectedClient.id).length})</h4>
                            {getClientAppointments(selectedClient.id).length > 0 ? (
                                <ul className="space-y-2">
                                    {getClientAppointments(selectedClient.id).map(apt => (
                                        <li key={apt.id} className="bg-slate-50 p-2 rounded text-sm text-slate-700 flex justify-between">
                                            <span>{apt.date} - {apt.time}</span>
                                            <span className="font-medium">{apt.type === 'viewing' ? 'Shikim' : 'Takim'}</span>
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <p className="text-sm text-slate-400 italic">Nuk ka takime të planifikuara.</p>
                            )}
                        </div>
                    </div>
                )}
            </Modal>

            <ConfirmDialog
                isOpen={isDeleteDialogOpen}
                onClose={() => {
                    setIsDeleteDialogOpen(false);
                    setSelectedClient(null);
                }}
                onConfirm={handleDelete}
                title="Fshi Klient"
                message={`A jeni të sigurt që dëshironi të fshini klientin "${selectedClient?.name}"? Kjo do të fshijë gjithashtu të gjitha takimet dhe lidhjet me pronat e këtij klienti.`}
                confirmText="Fshi"
                cancelText="Anulo"
                type="danger"
            />
        </div>
    );
};

const ClientForm = ({ client, onSave, onCancel }) => {
    const [formData, setFormData] = useState({
        name: client?.name || '',
        email: client?.email || '',
        phone: client?.phone || '',
        type: client?.type || 'buyer',
        status: client?.status || 'active',
    });
    const [errors, setErrors] = useState({});

    const validate = () => {
        const newErrors = {};
        if (!formData.name.trim()) newErrors.name = 'Emri është i detyrueshëm';
        if (!formData.email.trim()) newErrors.email = 'Email është i detyrueshëm';
        if (!formData.phone.trim()) newErrors.phone = 'Telefoni është i detyrueshëm';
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
                <label className="block text-sm font-medium text-slate-700 mb-2">Emri dhe Mbiemri</label>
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
            <div className="grid grid-cols-2 gap-4">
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
            </div>
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Tipi</label>
                    <select
                        value={formData.type}
                        onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                        className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-500"
                    >
                        <option value="buyer">Blerës</option>
                        <option value="seller">Shitës</option>
                        <option value="renter">Qiramarrës</option>
                        <option value="landlord">Qiradhënës</option>
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Statusi</label>
                    <select
                        value={formData.status}
                        onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                        className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-500"
                    >
                        <option value="active">Aktiv</option>
                        <option value="inactive">Jo Aktiv</option>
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

export default Clients;
