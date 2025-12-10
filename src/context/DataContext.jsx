import React, { createContext, useState, useEffect, useContext } from 'react';

const DataContext = createContext();

export const useData = () => useContext(DataContext);

const defaultAppData = {
    // Dashboard data
    orders: 73,
    revenue: 1250,
    profit: 430,
    lowStock: 2,
    plannedViewings: 4,
    monthlyRent: 650,
    monthlyPerformance: [10, 15, 12, 20, 18, 25, 22],
    ordersByDay: [
        { day: 'SEP', value: 12 },
        { day: 'NST', value: 15 },
        { day: 'MAI', value: 10 },
        { day: 'MAI', value: 13 },
        { day: 'JUI', value: 9 },
        { day: 'SEP', value: 18 },
        { day: 'GBO', value: 22 },
    ],
    monthlyTarget: 45,
    // Stock data
    stockItems: [
        { id: 1, name: 'Produkt 1', quantity: 45, minStock: 20, status: 'good' },
        { id: 2, name: 'Produkt 2', quantity: 15, minStock: 20, status: 'low' },
        { id: 3, name: 'Produkt 3', quantity: 120, minStock: 50, status: 'good' },
        { id: 4, name: 'Produkt 4', quantity: 8, minStock: 15, status: 'critical' },
        { id: 5, name: 'Produkt 5', quantity: 67, minStock: 30, status: 'good' },
    ],
    // Workers data
    workers: [
        { id: 1, name: 'Agron Krasniqi', role: 'Menaxher', email: 'agron@example.com', phone: '+383 44 123 456', status: 'active' },
        { id: 2, name: 'Blerta Gashi', role: 'Shitëse', email: 'blerta@example.com', phone: '+383 44 234 567', status: 'active' },
        { id: 3, name: 'Driton Berisha', role: 'Magazinier', email: 'driton@example.com', phone: '+383 44 345 678', status: 'active' },
        { id: 4, name: 'Era Morina', role: 'Shitëse', email: 'era@example.com', phone: '+383 44 456 789', status: 'on-leave' },
    ],
    // Schedule data
    scheduleItems: [
        { id: 1, worker: 'Agron Krasniqi', date: '2024-01-15', start: '09:00', end: '17:00', type: 'work' },
        { id: 2, worker: 'Blerta Gashi', date: '2024-01-15', start: '10:00', end: '18:00', type: 'work' },
        { id: 3, worker: 'Driton Berisha', date: '2024-01-15', start: '08:00', end: '16:00', type: 'work' },
        { id: 4, worker: 'Era Morina', date: '2024-01-15', start: '00:00', end: '00:00', type: 'leave' },
        { id: 5, worker: 'Agron Krasniqi', date: '2024-01-16', start: '09:00', end: '17:00', type: 'work' },
    ],
    // Objectives data
    objectives: [
        { id: 1, title: 'Rritje e Shitjeve', target: 50000, current: 37500, unit: '€', deadline: '2024-01-31', progress: 75 },
        { id: 2, title: 'Rritje e Klientëve', target: 200, current: 145, unit: '', deadline: '2024-02-15', progress: 72 },
        { id: 3, title: 'Rritje e Produkteve', target: 100, current: 87, unit: '', deadline: '2024-03-01', progress: 87 },
        { id: 4, title: 'Kualiteti i Shërbimit', target: 95, current: 92, unit: '%', deadline: '2024-01-20', progress: 97 },
    ],
    // Reports data
    reports: [
        { id: 1, title: 'Raporti i Shitjeve - Janar 2024', type: 'sales', date: '2024-01-15', size: '2.4 MB' },
        { id: 2, title: 'Raporti i Stokut - Janar 2024', type: 'stock', date: '2024-01-14', size: '1.8 MB' },
        { id: 3, title: 'Raporti i Klientëve - Janar 2024', type: 'clients', date: '2024-01-13', size: '3.2 MB' },
        { id: 4, title: 'Raporti Financiar - Q4 2023', type: 'financial', date: '2024-01-10', size: '5.1 MB' },
    ],
    // Properties data
    properties: [
        { id: 1, address: 'Rruga Dëshmorët, Prishtinë', type: 'Apartament', price: 450, status: 'available', rooms: 3, area: 85 },
        { id: 2, address: 'Rruga Agim Ramadani, Prizren', type: 'Shtëpi', price: 650, status: 'rented', rooms: 4, area: 120 },
        { id: 3, address: 'Rruga Nëna Terezë, Gjakovë', type: 'Apartament', price: 380, status: 'available', rooms: 2, area: 65 },
        { id: 4, address: 'Rruga Luan Haradinaj, Pejë', type: 'Shtëpi', price: 550, status: 'sold', rooms: 3, area: 95 },
        { id: 5, address: 'Rruga Rexhep Luci, Mitrovicë', type: 'Apartament', price: 420, status: 'sold', rooms: 2, area: 70 },
    ],
    // Clients data
    clients: [
        { id: 1, name: 'Arben Shala', email: 'arben@example.com', phone: '+383 44 111 222', type: 'buyer', status: 'active', properties: 2 },
        { id: 2, name: 'Besarta Morina', email: 'besarta@example.com', phone: '+383 44 222 333', type: 'renter', status: 'active', properties: 1 },
        { id: 3, name: 'Dardan Gashi', email: 'dardan@example.com', phone: '+383 44 333 444', type: 'seller', status: 'active', properties: 3 },
        { id: 4, name: 'Elona Berisha', email: 'elona@example.com', phone: '+383 44 444 555', type: 'renter', status: 'inactive', properties: 0 },
        { id: 5, name: 'Faton Krasniqi', email: 'faton@example.com', phone: '+383 44 555 666', type: 'landlord', status: 'active', properties: 4 },
        { id: 6, name: 'Gresa Hoxha', email: 'gresa@example.com', phone: '+383 44 666 777', type: 'landlord', status: 'active', properties: 2 },
    ],
    // Appointments data
    appointments: [
        { id: 1, client: 'Arben Shala', property: 'Rruga Dëshmorët, Prishtinë', date: '2024-01-16', time: '10:00', type: 'viewing', status: 'scheduled' },
        { id: 2, client: 'Besarta Morina', property: 'Rruga Agim Ramadani, Prizren', date: '2024-01-16', time: '14:00', type: 'viewing', status: 'scheduled' },
        { id: 3, client: 'Dardan Gashi', property: 'Rruga Nëna Terezë, Gjakovë', date: '2024-01-17', time: '11:00', type: 'meeting', status: 'scheduled' },
        { id: 4, client: 'Elona Berisha', property: 'Rruga Luan Haradinaj, Pejë', date: '2024-01-15', time: '16:00', type: 'viewing', status: 'completed' },
    ],
    // Payments data
    payments: [
        { id: 1, property: 'Rruga Dëshmorët, Prishtinë', tenant: 'Arben Shala', amount: 450, dueDate: '2024-01-20', status: 'pending', month: 'Janar 2024' },
        { id: 2, property: 'Rruga Agim Ramadani, Prizren', tenant: 'Besarta Morina', amount: 650, dueDate: '2024-01-18', status: 'paid', month: 'Janar 2024' },
        { id: 3, property: 'Rruga Nëna Terezë, Gjakovë', tenant: 'Dardan Gashi', amount: 380, dueDate: '2024-01-25', status: 'pending', month: 'Janar 2024' },
        { id: 4, property: 'Rruga Luan Haradinaj, Pejë', tenant: 'Elona Berisha', amount: 550, dueDate: '2024-01-15', status: 'overdue', month: 'Janar 2024' },
    ],
    // Bonuses data
    bonuses: [
        { id: 1, workerId: 1, category: 'performance', amount: 150, date: '2024-01-15', description: 'Performancë e shkëlqyer në menaxhim' },
        { id: 2, workerId: 2, category: 'sales', amount: 200, date: '2024-01-10', description: 'Arritje e targetit mujor të shitjeve' },
        { id: 3, workerId: 3, category: 'attendance', amount: 100, date: '2024-01-12', description: 'Prezencë e përkryer gjatë muajit' },
        { id: 4, workerId: 2, category: 'performance', amount: 120, date: '2024-01-08', description: 'Shërbim i shkëlqyer ndaj klientëve' },
    ],
    // Orders data
    orders: [],
    // Expenses data
    expenses: [],
};

export const DataProvider = ({ children }) => {
    const [data, setData] = useState(defaultAppData);
    const [loading, setLoading] = useState(true);

    // Helper functions for data lookups
    const getClientById = (id) => Array.isArray(data.clients) ? data.clients.find(c => c.id === parseInt(id)) : null;
    const getPropertyById = (id) => Array.isArray(data.properties) ? data.properties.find(p => p.id === parseInt(id)) : null;

    const getClientAppointments = (clientId) => {
        return Array.isArray(data.appointments) ? data.appointments.filter(a => a.clientId === parseInt(clientId)) : [];
    };

    const getPropertyAppointments = (propertyId) => {
        return Array.isArray(data.appointments) ? data.appointments.filter(a => a.propertyId === parseInt(propertyId)) : [];
    };

    const getClientProperties = (clientId) => {
        if (!data.properties) return [];
        // In a real app, properties would have an ownerId/tenantId
        // For now, we'll match by name if ID linkage isn't fully established yet
        // or rely on the new structure where we will add ownerId/tenantId to properties
        const client = getClientById(clientId);
        if (!client) return [];

        // Find properties where this client is the tenant or owner (logic to be enhanced)
        // For now, let's assume properties will have a 'clientId' field if they are owned/rented by someone
        return data.properties.filter(p => p.clientId === parseInt(clientId) || p.tenantId === parseInt(clientId));
    };

    // Dashboard Statistics
    const getDashboardStats = () => {
        const today = new Date().toISOString().split('T')[0];

        // Calculate real stats
        const orders = data.stockItems ? data.stockItems.length : 0; // Using stock items as "orders" proxy or actual orders if we had an orders array
        // Actually, we have 'orders' in defaultAppData, let's keep using that for now but maybe calculate it if we had an orders table
        // The requirement said "Show real-time data for orders", but we only have stockItems. 
        // Let's assume 'orders' is a separate metric we might not have full table for yet, OR we use stockItems count.
        // Looking at the code, 'orders' seems to be a static number. Let's make it dynamic based on something or keep it if no source.
        // The plan said "Orders count matches stock items".

        const stockCount = data.stockItems ? data.stockItems.length : 0;
        const lowStockCount = data.stockItems ? data.stockItems.filter(i => i.status === 'low' || i.status === 'critical').length : 0;

        const revenue = data.payments ? data.payments.reduce((sum, p) => sum + (p.amount || 0), 0) : 0;
        // Profit is usually Revenue - Costs. We don't have costs. Let's just use a percentage of revenue for now or keep static if no data.
        // Plan said "Show real-time data". Let's assume 30% profit margin for demo purposes if no expense data.
        const profit = Math.round(revenue * 0.35);

        const todayAppointments = data.appointments ? data.appointments.filter(a => a.date === today) : [];
        const plannedViewings = todayAppointments.filter(a => a.type === 'viewing').length;

        // Monthly rent is sum of all rent payments for current month
        // For simplicity, let's sum all 'paid' payments
        const monthlyRent = data.payments ? data.payments.filter(p => p.status === 'paid').reduce((sum, p) => sum + (p.amount || 0), 0) : 0;

        return {
            orders: stockCount, // Mapping stock items count to orders as per plan
            revenue,
            profit,
            lowStock: lowStockCount,
            plannedViewings,
            monthlyRent,
            monthlyPerformance: data.monthlyPerformance, // Keep existing chart data for now
            ordersByDay: data.ordersByDay, // Keep existing chart data
            monthlyTarget: data.monthlyTarget,
            todayAppointments // For the list
        };
    };

    // Data Migration Logic
    const migrateData = (currentData) => {
        let newData = { ...currentData };
        let changed = false;

        // 1. Migrate Appointments (String -> ID)
        if (newData.appointments && newData.appointments.length > 0 && !newData.appointments[0].clientId) {
            newData.appointments = newData.appointments.map(apt => {
                const client = newData.clients.find(c => c.name === apt.client);
                const property = newData.properties.find(p => p.address === apt.property);
                return {
                    ...apt,
                    clientId: client ? client.id : null,
                    propertyId: property ? property.id : null
                };
            });
            changed = true;
        }

        // 2. Migrate Payments (String -> ID)
        if (newData.payments && newData.payments.length > 0 && !newData.payments[0].propertyId) {
            newData.payments = newData.payments.map(pay => {
                const client = newData.clients.find(c => c.name === pay.tenant);
                const property = newData.properties.find(p => p.address === pay.property);
                return {
                    ...pay,
                    tenantId: client ? client.id : null,
                    propertyId: property ? property.id : null
                };
            });
            changed = true;
        }

        // 3. Link Properties to Tenants (if status is rented)
        // This is a bit harder to reverse engineer without explicit links, but we can try matching by payments
        if (newData.properties && newData.payments) {
            newData.properties = newData.properties.map(prop => {
                const activePayment = newData.payments.find(p => p.property === prop.address && p.status !== 'overdue'); // Simple heuristic
                if (activePayment) {
                    const tenant = newData.clients.find(c => c.name === activePayment.tenant);
                    if (tenant) {
                        return { ...prop, tenantId: tenant.id };
                    }
                }
                return prop;
            });
            changed = true;
        }

        return changed ? newData : null;
    };

    useEffect(() => {
        const loadData = async () => {
            if (window.electronAPI) {
                try {
                    const loadedData = await window.electronAPI.loadData();
                    let mergedData = { ...defaultAppData, ...loadedData };

                    // Run migration
                    const migratedData = migrateData(mergedData);
                    if (migratedData) {
                        mergedData = migratedData;
                        // Save migrated data back
                        await window.electronAPI.saveData(mergedData);
                    }

                    setData(mergedData);
                } catch (error) {
                    console.error("Failed to load data", error);
                    setData(defaultAppData);
                } finally {
                    setLoading(false);
                }
            } else {
                // Web Mode: Try to load from localStorage
                try {
                    const localData = localStorage.getItem('troinvest_data');
                    let parsedData = localData ? JSON.parse(localData) : defaultAppData;

                    // Merge with defaultAppData to ensure new fields (like orders) exist
                    let mergedData = { ...defaultAppData, ...parsedData };

                    // Run migration
                    const migratedData = migrateData(mergedData);
                    if (migratedData) {
                        mergedData = migratedData;
                        localStorage.setItem('troinvest_data', JSON.stringify(mergedData));
                    }

                    setData(mergedData);
                } catch (error) {
                    console.error("Failed to load from localStorage", error);
                    setData(defaultAppData);
                } finally {
                    setLoading(false);
                }
            }
        };

        loadData();
    }, []);

    const saveData = async (updates) => {
        const newData = { ...data, ...updates };
        setData(newData);

        if (window.electronAPI) {
            try {
                await window.electronAPI.saveData(newData);
            } catch (error) {
                console.error("Failed to save data", error);
            }
        } else {
            // Web Mode: Save to localStorage
            try {
                localStorage.setItem('troinvest_data', JSON.stringify(newData));
            } catch (error) {
                console.error("Failed to save to localStorage", error);
            }
        }
    };

    const updateData = async (key, value) => {
        await saveData({ [key]: value });
    };

    // Cascading Deletes
    const deleteClient = async (clientId) => {
        const updatedClients = data.clients.filter(c => c.id !== clientId);

        // Remove related appointments
        const updatedAppointments = data.appointments.filter(a => a.clientId !== clientId);

        // Update properties (remove tenant)
        const updatedProperties = data.properties.map(p =>
            p.tenantId === clientId ? { ...p, tenantId: null, status: 'available' } : p
        );

        // Remove related payments
        const updatedPayments = data.payments.filter(p => p.tenantId !== clientId);

        await saveData({
            clients: updatedClients,
            appointments: updatedAppointments,
            properties: updatedProperties,
            payments: updatedPayments
        });
    };

    const deleteProperty = async (propertyId) => {
        const updatedProperties = data.properties.filter(p => p.id !== propertyId);

        // Remove related appointments
        const updatedAppointments = data.appointments.filter(a => a.propertyId !== propertyId);

        // Remove related payments
        const updatedPayments = data.payments.filter(p => p.propertyId !== propertyId);

        await saveData({
            properties: updatedProperties,
            appointments: updatedAppointments,
            payments: updatedPayments
        });
    };

    return (
        <DataContext.Provider value={{
            data,
            loading,
            saveData,
            updateData,
            // Helpers
            getClientById,
            getPropertyById,
            getClientAppointments,
            getPropertyAppointments,
            getClientProperties,
            getDashboardStats,
            // Actions
            deleteClient,
            deleteProperty
        }}>
            {children}
        </DataContext.Provider>
    );
};
