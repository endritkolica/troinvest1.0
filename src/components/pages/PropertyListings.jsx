import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import Card from '../Card';
import Modal from '../Modal';
import ConfirmDialog from '../ConfirmDialog';
import Tooltip from '../Tooltip';

const PropertyListings = () => {
    const { data, updateData, deleteProperty, getClientById, getPropertyAppointments } = useData();

    // Defensive check
    if (!data) return <div className="p-8 text-center text-slate-500">Duke ngarkuar të dhënat...</div>;

    const properties = Array.isArray(data.properties) ? data.properties : [];
    const clients = Array.isArray(data.clients) ? data.clients : [];
    const { success, error } = useToast();

    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [selectedProperty, setSelectedProperty] = useState(null);
    const [showDetails, setShowDetails] = useState(false);

    // Filter State
    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const [filterStatus, setFilterStatus] = useState('all');
    const [filterType, setFilterType] = useState('all');
    const [filterPriceMin, setFilterPriceMin] = useState('');
    const [filterPriceMax, setFilterPriceMax] = useState('');
    const [filterRooms, setFilterRooms] = useState('');

    // Filter Logic
    const filteredProperties = properties.filter(p => {
        // Status
        if (filterStatus !== 'all' && p.status !== filterStatus) return false;

        // Type
        if (filterType !== 'all' && p.type !== filterType) return false;

        // Price
        if (filterPriceMin && p.price < parseFloat(filterPriceMin)) return false;
        if (filterPriceMax && p.price > parseFloat(filterPriceMax)) return false;

        // Rooms (exact match if specified)
        if (filterRooms && p.rooms !== parseInt(filterRooms)) return false;

        return true;
    });

    // Active filters count for badge
    const activeFiltersCount = [
        filterStatus !== 'all',
        filterType !== 'all',
        filterPriceMin !== '',
        filterPriceMax !== '',
        filterRooms !== ''
    ].filter(Boolean).length;

    const handleAdd = () => {
        setSelectedProperty(null);
        setIsAddModalOpen(true);
    };

    const handleEdit = (property) => {
        setSelectedProperty(property);
        setIsEditModalOpen(true);
    };

    const handleDetails = (property) => {
        setSelectedProperty(property);
        setShowDetails(true);
    };

    const handleSave = async (formData) => {
        try {
            if (selectedProperty) {
                const updatedProperties = properties.map(p =>
                    p.id === selectedProperty.id ? { ...p, ...formData } : p
                );
                await updateData('properties', updatedProperties);
                setIsEditModalOpen(false);
                success('Prona u përditësua me sukses!');
            } else {
                await updateData('properties', [...properties, { id: Date.now(), ...formData }]);
                setIsAddModalOpen(false);
                success('Prona u shtua me sukses!');
            }
            setSelectedProperty(null);
        } catch (err) {
            error('Gabim gjatë ruajtjes së pronës');
        }
    };

    const handleDelete = async () => {
        try {
            await deleteProperty(selectedProperty.id);
            setIsDeleteDialogOpen(false);
            setSelectedProperty(null);
            success('Prona u fshi me sukses!');
        } catch (err) {
            error('Gabim gjatë fshirjes së pronës');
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
                    <h1 className="text-3xl font-bold text-slate-800">Pronat</h1>
                </div>
                <Tooltip text="Shto pronë të re">
                    <button
                        onClick={handleAdd}
                        className="px-4 py-2 bg-slate-700 text-white rounded-lg shadow-neumorphic hover:shadow-neumorphic-inset transition-all"
                    >
                        + Shto Pronë
                    </button>
                </Tooltip>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <Card>
                    <h3 className="text-sm font-bold text-slate-700 uppercase mb-4">Total Prona</h3>
                    <div className="text-4xl font-bold text-slate-800">{properties.length}</div>
                </Card>
                <Card>
                    <h3 className="text-sm font-bold text-slate-700 uppercase mb-4">Të Lira</h3>
                    <div className="text-4xl font-bold text-green-600">
                        {properties.filter(p => p.status === 'available').length}
                    </div>
                </Card>
                <Card>
                    <h3 className="text-sm font-bold text-slate-700 uppercase mb-4">Të Filtruara</h3>
                    <div className="text-4xl font-bold text-blue-600">
                        {filteredProperties.length}
                    </div>
                </Card>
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
                            <h3 className="text-lg font-bold text-slate-800">Filtrat e Kërkimit</h3>
                            <p className="text-sm text-slate-500">
                                {filterStatus === 'all' && filterType === 'all' && !filterPriceMin && !filterPriceMax && !filterRooms ? 'Të gjitha pronat' : 'Filtra aktivë: '}
                                {filterStatus !== 'all' && <span className="mr-2 font-medium">• {filterStatus === 'available' ? 'E Lirë' : filterStatus === 'rented' ? 'Me Qira' : 'E Shitur'}</span>}
                                {filterType !== 'all' && <span className="mr-2 font-medium">• {filterType}</span>}
                                {(filterPriceMin || filterPriceMax) && <span className="mr-2 font-medium">• Çmimi</span>}
                                {filterRooms && <span className="mr-2 font-medium">• {filterRooms} Dhoma</span>}
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        {activeFiltersCount > 0 && (
                            <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-semibold">
                                {activeFiltersCount} aktiv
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
                        {/* Status Filter */}
                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-3">🔖 Statusi</label>
                            <div className="flex gap-2 flex-wrap">
                                <button
                                    onClick={() => setFilterStatus('all')}
                                    className={`px-5 py-2.5 rounded-lg font-medium transition-all ${filterStatus === 'all'
                                        ? 'bg-slate-700 text-white shadow-md'
                                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                                        }`}
                                >
                                    Të Gjitha
                                </button>
                                <button
                                    onClick={() => setFilterStatus('available')}
                                    className={`px-5 py-2.5 rounded-lg font-medium transition-all ${filterStatus === 'available'
                                        ? 'bg-green-600 text-white shadow-md'
                                        : 'bg-green-50 text-green-700 hover:bg-green-100'
                                        }`}
                                >
                                    Të Lira
                                </button>
                                <button
                                    onClick={() => setFilterStatus('rented')}
                                    className={`px-5 py-2.5 rounded-lg font-medium transition-all ${filterStatus === 'rented'
                                        ? 'bg-blue-600 text-white shadow-md'
                                        : 'bg-blue-50 text-blue-700 hover:bg-blue-100'
                                        }`}
                                >
                                    Me Qira
                                </button>
                                <button
                                    onClick={() => setFilterStatus('sold')}
                                    className={`px-5 py-2.5 rounded-lg font-medium transition-all ${filterStatus === 'sold'
                                        ? 'bg-red-600 text-white shadow-md'
                                        : 'bg-red-50 text-red-700 hover:bg-red-100'
                                        }`}
                                >
                                    Të Shitura
                                </button>
                            </div>
                        </div>

                        {/* Type Filter */}
                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-3">🏠 Lloji i Pronës</label>
                            <div className="flex gap-2 flex-wrap">
                                <button
                                    onClick={() => setFilterType('all')}
                                    className={`px-5 py-2.5 rounded-lg font-medium transition-all ${filterType === 'all'
                                        ? 'bg-slate-700 text-white shadow-md'
                                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                                        }`}
                                >
                                    Të Gjitha
                                </button>
                                {['Apartament', 'Shtëpi', 'Zyre', 'Tokë'].map(type => (
                                    <button
                                        key={type}
                                        onClick={() => setFilterType(type)}
                                        className={`px-5 py-2.5 rounded-lg font-medium transition-all ${filterType === type
                                            ? 'bg-slate-600 text-white shadow-md'
                                            : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                                            }`}
                                    >
                                        {type}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Price */}
                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-3">💰 Çmimi (€)</label>
                            <div className="flex items-center gap-3">
                                <input
                                    type="number"
                                    placeholder="Min"
                                    value={filterPriceMin}
                                    onChange={(e) => setFilterPriceMin(e.target.value)}
                                    className="flex-1 px-4 py-2.5 rounded-lg border-2 border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                                />
                                <span className="text-slate-400 font-bold">-</span>
                                <input
                                    type="number"
                                    placeholder="Max"
                                    value={filterPriceMax}
                                    onChange={(e) => setFilterPriceMax(e.target.value)}
                                    className="flex-1 px-4 py-2.5 rounded-lg border-2 border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                                />
                            </div>
                        </div>

                        {/* Rooms - New Paragraph */}
                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-3">🛏️ Numri i Dhomave</label>
                            <div className="flex gap-2">
                                <button
                                    onClick={() => setFilterRooms('')}
                                    className={`flex-1 px-4 py-2.5 rounded-lg font-medium transition-all ${filterRooms === ''
                                            ? 'bg-slate-700 text-white shadow-md'
                                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                                        }`}
                                >
                                    Të gjitha
                                </button>
                                {[1, 2, 3, 4, 5].map(num => (
                                    <button
                                        key={num}
                                        onClick={() => setFilterRooms(num)}
                                        className={`flex-1 px-4 py-2.5 rounded-lg font-medium transition-all ${filterRooms === num
                                                ? 'bg-blue-600 text-white shadow-md'
                                                : 'bg-blue-50 text-blue-700 hover:bg-blue-100'
                                            }`}
                                    >
                                        {num}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Reset Button */}
                        {activeFiltersCount > 0 && (
                            <div className="pt-2 border-t border-slate-200">
                                <button
                                    onClick={() => {
                                        setFilterStatus('all');
                                        setFilterType('all');
                                        setFilterPriceMin('');
                                        setFilterPriceMax('');
                                        setFilterRooms('');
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

            <Card>
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-bold text-slate-800">Lista e Pronave</h2>
                    <div className="text-sm text-slate-500 italic">
                        Duke shfaqur {filteredProperties.length} nga {properties.length} prona
                    </div>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full table-fixed">
                        <thead>
                            <tr className="border-b border-slate-200">
                                <th className="text-left py-3 px-2 text-sm font-semibold text-slate-700 w-[18%]">Adresa</th>
                                <th className="text-left py-3 px-2 text-sm font-semibold text-slate-700 w-[9%]">Tipi</th>
                                <th className="text-left py-3 px-2 text-sm font-semibold text-slate-700 w-[9%]">Çmimi</th>
                                <th className="text-left py-3 px-2 text-sm font-semibold text-slate-700 w-[7%]">Dhoma</th>
                                <th className="text-left py-3 px-2 text-sm font-semibold text-slate-700 w-[9%]">Sipërfaqja</th>
                                <th className="text-left py-3 px-2 text-sm font-semibold text-slate-700 w-[12%]">Pronari</th>
                                <th className="text-left py-3 px-2 text-sm font-semibold text-slate-700 w-[12%]">Shfrytëzuesi</th>
                                <th className="text-left py-3 px-2 text-sm font-semibold text-slate-700 w-[14%]">Statusi</th>
                                <th className="text-left py-3 px-2 text-sm font-semibold text-slate-700 w-[10%]">Veprime</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredProperties.map((property) => (
                                <tr key={property.id} className="border-b border-slate-100 hover:bg-slate-50">
                                    <td className="py-4 px-2 text-slate-700 font-medium truncate" title={property.address}>
                                        {property.address}
                                    </td>
                                    <td className="py-4 px-2 text-slate-600 truncate">{property.type}</td>
                                    <td className="py-4 px-2 text-slate-800 font-semibold truncate">€{property.price}</td>
                                    <td className="py-4 px-2 text-slate-600 text-center">{property.rooms}</td>
                                    <td className="py-4 px-2 text-slate-600 truncate">{property.area} m²</td>
                                    <td className="py-4 px-2 text-slate-600 truncate" title={property.ownerId ? getClientById(property.ownerId)?.name : ''}>
                                        {property.ownerId ? getClientById(property.ownerId)?.name || 'I panjohur' : '-'}
                                    </td>
                                    <td className="py-4 px-2 text-slate-600 truncate" title={property.userId ? getClientById(property.userId)?.name : ''}>
                                        {property.userId ? getClientById(property.userId)?.name || 'I panjohur' : '-'}
                                    </td>
                                    <td className="py-4 px-2">
                                        <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider whitespace-nowrap ${property.status === 'available' ? 'bg-green-100 text-green-700' :
                                            property.status === 'rented' ? 'bg-blue-100 text-blue-700' :
                                                'bg-red-100 text-red-700'
                                            }`}>
                                            {property.status === 'available' ? 'E Lirë' :
                                                property.status === 'rented' ? 'E Dhënë me Qira' : 'E Shitur'}
                                        </span>
                                    </td>
                                    <td className="py-4 px-2">
                                        <div className="flex space-x-1">
                                            <Tooltip text="Shiko detajet">
                                                <button
                                                    onClick={() => handleDetails(property)}
                                                    className="p-1 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded transition-colors"
                                                >
                                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                    </svg>
                                                </button>
                                            </Tooltip>
                                            <Tooltip text="Edito pronë">
                                                <button
                                                    onClick={() => handleEdit(property)}
                                                    className="p-1 text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded transition-colors"
                                                >
                                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                                    </svg>
                                                </button>
                                            </Tooltip>
                                            <Tooltip text="Fshi pronë">
                                                <button
                                                    onClick={() => {
                                                        setSelectedProperty(property);
                                                        setIsDeleteDialogOpen(true);
                                                    }}
                                                    className="p-1 text-red-600 hover:text-red-800 hover:bg-red-50 rounded transition-colors"
                                                >
                                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                    </svg>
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
                    setSelectedProperty(null);
                }}
                title={selectedProperty ? 'Edito Pronë' : 'Shto Pronë të Re'}
            >
                <PropertyForm
                    property={selectedProperty}
                    clients={clients}
                    onSave={handleSave}
                    onCancel={() => {
                        setIsAddModalOpen(false);
                        setIsEditModalOpen(false);
                        setSelectedProperty(null);
                    }}
                />
            </Modal>

            {/* Property Details Modal */}
            <Modal
                isOpen={showDetails}
                onClose={() => {
                    setShowDetails(false);
                    setSelectedProperty(null);
                }}
                title={`Detajet e Pronës: ${selectedProperty?.address}`}
            >
                {selectedProperty && (
                    <div className="space-y-6">
                        {selectedProperty.image && (
                            <div className="w-full h-48 bg-slate-50 rounded-xl overflow-hidden mb-4 border border-slate-200 shadow-sm flex items-center justify-center p-2">
                                <img
                                    src={selectedProperty.image}
                                    alt={selectedProperty.address}
                                    className="max-w-full max-h-full object-contain rounded-lg"
                                />
                            </div>
                        )}
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <h4 className="text-sm font-bold text-slate-500 uppercase">Informacione Bazë</h4>
                                <p className="text-slate-800 mt-1"><span className="font-semibold">Tipi:</span> {selectedProperty.type}</p>
                                <p className="text-slate-800"><span className="font-semibold">Çmimi:</span> €{selectedProperty.price}</p>
                                <p className="text-slate-800"><span className="font-semibold">Dhoma:</span> {selectedProperty.rooms}</p>
                                <p className="text-slate-800"><span className="font-semibold">Sipërfaqja:</span> {selectedProperty.area} m²</p>
                            </div>
                            <div>
                                <h4 className="text-sm font-bold text-slate-500 uppercase">Statusi & Pronësia</h4>
                                <span className={`inline-block mt-1 px-3 py-1 rounded-full text-xs font-semibold ${selectedProperty.status === 'available' ? 'bg-green-100 text-green-700' :
                                    selectedProperty.status === 'rented' ? 'bg-blue-100 text-blue-700' :
                                        'bg-red-100 text-red-700'
                                    }`}>
                                    {selectedProperty.status === 'available' ? 'E Lirë' :
                                        selectedProperty.status === 'rented' ? 'E Dhënë me Qira' : 'E Shitur'}
                                </span>
                                <div className="mt-3">
                                    <p className="text-slate-800"><span className="font-semibold">Pronari:</span> {selectedProperty.ownerId ? getClientById(selectedProperty.ownerId)?.name || 'I panjohur' : '-'}</p>
                                    <p className="text-slate-800"><span className="font-semibold">Shfrytëzuesi:</span> {selectedProperty.userId ? getClientById(selectedProperty.userId)?.name || 'I panjohur' : '-'}</p>
                                </div>
                                {selectedProperty.status === 'rented' && selectedProperty.tenantId && (
                                    <div className="mt-2">
                                        <p className="text-xs text-slate-500 uppercase font-bold">Qiramarrësi</p>
                                        <p className="text-slate-800">{getClientById(selectedProperty.tenantId)?.name || 'I panjohur'}</p>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div>
                            <h4 className="text-sm font-bold text-slate-500 uppercase mb-2">Takimet e Ardhshme ({getPropertyAppointments(selectedProperty.id).length})</h4>
                            {getPropertyAppointments(selectedProperty.id).length > 0 ? (
                                <ul className="space-y-2">
                                    {getPropertyAppointments(selectedProperty.id).map(apt => (
                                        <li key={apt.id} className="bg-slate-50 p-2 rounded text-sm text-slate-700 flex justify-between items-center">
                                            <div>
                                                <span className="font-semibold">{apt.client}</span>
                                                <span className="text-xs text-slate-500 block">{apt.date} - {apt.time}</span>
                                            </div>
                                            <span className="px-2 py-1 bg-white rounded text-xs border border-slate-200">
                                                {apt.type === 'viewing' ? 'Shikim' : 'Takim'}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <p className="text-sm text-slate-400 italic">Nuk ka takime të planifikuara për këtë pronë.</p>
                            )}
                        </div>
                    </div>
                )}
            </Modal>

            <ConfirmDialog
                isOpen={isDeleteDialogOpen}
                onClose={() => {
                    setIsDeleteDialogOpen(false);
                    setSelectedProperty(null);
                }}
                onConfirm={handleDelete}
                title="Fshi Pronë"
                message={`A jeni të sigurt që dëshironi të fshini pronën "${selectedProperty?.address}"? Kjo do të fshijë gjithashtu të gjitha takimet dhe pagesat e lidhura me këtë pronë.`}
                confirmText="Fshi"
                cancelText="Anulo"
                type="danger"
            />
        </div>
    );
};

const PropertyForm = ({ property, clients, onSave, onCancel }) => {
    const [formData, setFormData] = useState({
        address: property?.address || '',
        type: property?.type || 'Apartament',
        price: property?.price || '',
        rooms: property?.rooms || '',
        area: property?.area || '',
        status: property?.status || 'available',
        tenantId: property?.tenantId || '',
        ownerId: property?.ownerId || '',
        userId: property?.userId || '',
        image: property?.image || null,
    });
    const [errors, setErrors] = useState({});

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setFormData({ ...formData, image: reader.result });
            };
            reader.readAsDataURL(file);
        }
    };

    const validate = () => {
        const newErrors = {};
        if (!formData.address.trim()) newErrors.address = 'Adresa është e detyrueshme';
        if (!formData.price) newErrors.price = 'Çmimi është i detyrueshëm';
        if (['Apartament', 'Shtëpi'].includes(formData.type) && !formData.rooms) newErrors.rooms = 'Numri i dhomave është i detyrueshëm';
        if (!formData.area) newErrors.area = 'Sipërfaqja është e detyrueshme';
        if (!formData.ownerId) newErrors.ownerId = 'Pronari është i detyrueshëm';
        if (formData.status === 'rented' && !formData.tenantId) newErrors.tenantId = 'Qiramarrësi është i detyrueshëm';
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (validate()) {
            onSave({
                ...formData,
                price: parseFloat(formData.price),
                rooms: ['Apartament', 'Shtëpi'].includes(formData.type) ? parseInt(formData.rooms) : null,
                area: parseFloat(formData.area),
                ownerId: formData.ownerId ? parseInt(formData.ownerId) : null,
                userId: formData.userId ? parseInt(formData.userId) : null,
                tenantId: formData.status === 'rented' ? formData.tenantId : null
            });
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Adresa</label>
                <input
                    type="text"
                    value={formData.address}
                    onChange={(e) => {
                        setFormData({ ...formData, address: e.target.value });
                        if (errors.address) setErrors({ ...errors, address: null });
                    }}
                    className={`w-full px-4 py-2 rounded-lg border focus:outline-none focus:ring-2 ${errors.address ? 'border-red-300 focus:ring-red-500' : 'border-slate-300 focus:ring-slate-500'
                        }`}
                />
                {errors.address && <p className="mt-1 text-sm text-red-600">{errors.address}</p>}
            </div>
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Tipi</label>
                    <select
                        value={formData.type}
                        onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                        className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-500"
                    >
                        <option value="Apartament">Apartament</option>
                        <option value="Shtëpi">Shtëpi</option>
                        <option value="Zyre">Zyre</option>
                        <option value="Tokë">Tokë</option>
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Statusi</label>
                    <select
                        value={formData.status}
                        onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                        className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-500"
                    >
                        <option value="available">E Lirë</option>
                        <option value="rented">E Dhënë me Qira</option>
                        <option value="sold">E Shitur</option>
                    </select>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Pronari <span className="text-red-500">*</span></label>
                    <select
                        value={formData.ownerId}
                        onChange={(e) => {
                            setFormData({ ...formData, ownerId: parseInt(e.target.value) });
                            if (errors.ownerId) setErrors({ ...errors, ownerId: null });
                        }}
                        className={`w-full px-4 py-2 rounded-lg border focus:outline-none focus:ring-2 ${errors.ownerId ? 'border-red-300 focus:ring-red-500' : 'border-slate-300 focus:ring-slate-500'
                            }`}
                    >
                        <option value="">Zgjidh pronarin...</option>
                        {clients.map(client => (
                            <option key={client.id} value={client.id}>{client.name}</option>
                        ))}
                    </select>
                    {errors.ownerId && <p className="mt-1 text-sm text-red-600">{errors.ownerId}</p>}
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                        {formData.status === 'sold' ? 'Pronar i ri' : 'Shfrytëzuesi'} <span className="text-slate-400 text-xs">(Opsional)</span>
                    </label>
                    <select
                        value={formData.userId}
                        onChange={(e) => {
                            setFormData({ ...formData, userId: parseInt(e.target.value) || '' });
                        }}
                        className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-500"
                    >
                        <option value="">Zgjidh {formData.status === 'sold' ? 'pronarin e ri' : 'shfrytëzuesin'}...</option>
                        {clients.map(client => (
                            <option key={client.id} value={client.id}>{client.name}</option>
                        ))}
                    </select>
                </div>
            </div>

            {formData.status === 'rented' && (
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
                        <option value="">Zgjidh qiramarrës...</option>
                        {clients.filter(c => c.type === 'renter').map(client => (
                            <option key={client.id} value={client.id}>{client.name}</option>
                        ))}
                    </select>
                    {errors.tenantId && <p className="mt-1 text-sm text-red-600">{errors.tenantId}</p>}
                </div>
            )}

            <div className="grid grid-cols-3 gap-4">
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Çmimi (€)</label>
                    <input
                        type="number"
                        value={formData.price}
                        onChange={(e) => {
                            setFormData({ ...formData, price: e.target.value });
                            if (errors.price) setErrors({ ...errors, price: null });
                        }}
                        className={`w-full px-4 py-2 rounded-lg border focus:outline-none focus:ring-2 ${errors.price ? 'border-red-300 focus:ring-red-500' : 'border-slate-300 focus:ring-slate-500'
                            }`}
                    />
                    {errors.price && <p className="mt-1 text-sm text-red-600">{errors.price}</p>}
                </div>

                {['Apartament', 'Shtëpi'].includes(formData.type) && (
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">Dhoma</label>
                        <input
                            type="number"
                            value={formData.rooms}
                            onChange={(e) => {
                                setFormData({ ...formData, rooms: e.target.value });
                                if (errors.rooms) setErrors({ ...errors, rooms: null });
                            }}
                            className={`w-full px-4 py-2 rounded-lg border focus:outline-none focus:ring-2 ${errors.rooms ? 'border-red-300 focus:ring-red-500' : 'border-slate-300 focus:ring-slate-500'
                                }`}
                        />
                        {errors.rooms && <p className="mt-1 text-sm text-red-600">{errors.rooms}</p>}
                    </div>
                )}

                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Sipërfaqja (m²)</label>
                    <input
                        type="number"
                        value={formData.area}
                        onChange={(e) => {
                            setFormData({ ...formData, area: e.target.value });
                            if (errors.area) setErrors({ ...errors, area: null });
                        }}
                        className={`w-full px-4 py-2 rounded-lg border focus:outline-none focus:ring-2 ${errors.area ? 'border-red-300 focus:ring-red-500' : 'border-slate-300 focus:ring-slate-500'
                            }`}
                    />
                    {errors.area && <p className="mt-1 text-sm text-red-600">{errors.area}</p>}
                </div>
            </div>

            <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Foto e Pronës</label>
                <div className="flex items-start space-x-4">
                    <div className="flex-1">
                        <input
                            type="file"
                            accept="image/*"
                            onChange={handleImageChange}
                            className="block w-full text-sm text-slate-500
                                file:mr-4 file:py-2 file:px-4
                                file:rounded-full file:border-0
                                file:text-sm file:font-semibold
                                file:bg-slate-100 file:text-slate-700
                                hover:file:bg-slate-200
                            "
                        />
                        <p className="mt-1 text-xs text-slate-500">PNG, JPG deri në 5MB</p>
                    </div>
                    {formData.image && (
                        <div className="relative">
                            <img src={formData.image} alt="Preview" className="h-20 w-20 object-cover rounded-lg border border-slate-200" />
                            <button
                                type="button"
                                onClick={() => setFormData({ ...formData, image: null })}
                                className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                                title="Hiq foton"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" viewBox="0 0 20 20" fill="currentColor">
                                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                                </svg>
                            </button>
                        </div>
                    )}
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

export default PropertyListings;
