import React, { useState } from 'react';
import { useData } from '../../context/DataContext';

const Reports = () => {
    const { data } = useData();

    // Default to current month
    const today = new Date();
    const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);

    const [startDate, setStartDate] = useState(firstDay.toISOString().split('T')[0]);
    const [endDate, setEndDate] = useState(today.toISOString().split('T')[0]);

    // --- Helpers ---

    const filterByDate = (items, dateField = 'date') => {
        if (!items) return [];
        return items.filter(item => {
            const itemDate = item[dateField];
            if (!itemDate) return false;
            return itemDate >= startDate && itemDate <= endDate;
        });
    };

    const formatCurrency = (val) => {
        const num = parseFloat(val) || 0;
        return num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
    };

    // --- CSV Download Logic ---
    const downloadCSV = (headers, rows, fileName) => {
        const BOM = "\uFEFF";
        const csvContent = [
            headers.join(','),
            ...rows.map(row => row.map(cell => {
                // Escape quotes and wrap in quotes if string contains comma
                const str = String(cell).replace(/"/g, '""');
                return /[",\n]/.test(str) ? `"${str}"` : str;
            }).join(','))
        ].join('\n');

        const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement("a");
        if (link.download !== undefined) {
            const url = URL.createObjectURL(blob);
            link.setAttribute("href", url);
            link.setAttribute("download", fileName);
            link.style.visibility = 'hidden';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }
    };

    // --- Print / View Window Logic ---
    const openReportWindow = (title, subtitle, headers, rows, summary, autoPrint = false) => {
        const printWindow = window.open('', '_blank', 'height=900,width=1200');
        if (!printWindow) { alert('Ju lutem lejoni pop-ups.'); return; }

        const htmlContent = `
            <!DOCTYPE html>
            <html lang="sq">
            <head>
                <title>${title}</title>
                <meta charset="UTF-8">
                <style>
                    @page { size: A4; margin: 2cm; }
                    body { font-family: 'Helvetica', 'Arial', sans-serif; color: #1e293b; line-height: 1.5; padding: 20px; }
                    .header { text-align: center; margin-bottom: 40px; border-bottom: 2px solid #e2e8f0; padding-bottom: 20px; }
                    .logo { font-size: 24px; font-weight: bold; color: #0f172a; text-transform: uppercase; letter-spacing: 2px; }
                    .title { font-size: 20px; font-weight: bold; margin: 10px 0; color: #334155; }
                    .subtitle { font-size: 14px; color: #64748b; }
                    .meta { display: flex; justify-content: space-between; margin-bottom: 20px; font-size: 12px; color: #64748b; background: #f8fafc; padding: 10px; border-radius: 6px; }
                    
                    table { width: 100%; border-collapse: collapse; margin-bottom: 30px; font-size: 12px; }
                    th { background-color: #f1f5f9; color: #475569; font-weight: bold; text-align: left; padding: 12px 8px; border-bottom: 2px solid #e2e8f0; }
                    td { padding: 10px 8px; border-bottom: 1px solid #e2e8f0; color: #334155; }
                    tr:nth-child(even) { background-color: #f8fafc; }
                    
                    .summary-box { background: #f8fafc; border: 1px solid #e2e8f0; padding: 20px; border-radius: 8px; margin-top: 20px; break-inside: avoid; }
                    .summary-title { font-weight: bold; margin-bottom: 10px; font-size: 14px; }
                    .summary-row { display: flex; justify-content: space-between; margin-bottom: 5px; font-size: 13px; }
                    .summary-total { border-top: 1px solid #cbd5e1; margin-top: 10px; padding-top: 10px; font-weight: bold; font-size: 16px; }
                    
                    .footer { margin-top: 50px; text-align: center; font-size: 10px; color: #94a3b8; border-top: 1px solid #e2e8f0; padding-top: 10px; }
                    
                    .badge { display: inline-block; padding: 2px 8px; border-radius: 10px; font-size: 10px; font-weight: bold; }
                    .badge-green { background: #dcfce7; color: #166534; }
                    .badge-red { background: #fee2e2; color: #991b1b; }
                    .badge-blue { background: #dbeafe; color: #1e40af; }
                    .badge-gray { background: #f1f5f9; color: #475569; }

                    .action-bar { text-align: right; margin-bottom: 20px; }
                    .btn-print { background: #0f172a; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; font-size: 14px; }
                    .btn-print:hover { background: #334155; }
                    @media print { .action-bar { display: none; } }
                </style>
            </head>
            <body>
                 <div class="action-bar">
                    <button class="btn-print" onclick="window.print()">🖨️ Printo / Ruaj PDF</button>
                </div>

                <div class="header">
                    <div class="logo">TROI INVEST</div>
                    <div class="title">${title}</div>
                    <div class="subtitle">${subtitle}</div>
                </div>

                <div class="meta">
                    <span>Periudha: <strong>${startDate}</strong> deri <strong>${endDate}</strong></span>
                    <span>Gjeneruar më: <strong>${new Date().toLocaleDateString('sq-AL')}</strong></span>
                </div>

                <table>
                    <thead>
                        <tr>${headers.map(h => `<th>${h}</th>`).join('')}</tr>
                    </thead>
                    <tbody>
                        ${rows.map(row => `<tr>${row.map(cell => `<td>${cell}</td>`).join('')}</tr>`).join('')}
                    </tbody>
                </table>

                ${summary ? `
                    <div class="summary-box">
                        <div class="summary-title">PËRMBLEDHJE</div>
                        ${summary.map(item => `
                            <div class="summary-row ${item.isTotal ? 'summary-total' : ''}">
                                <span>${item.label}</span>
                                <span>${item.value}</span>
                            </div>
                        `).join('')}
                    </div>
                ` : ''}

                <div class="footer">
                    Raport i gjeneruar nga Troinvest Dashboard.
                </div>
                ${autoPrint ? '<script>window.onload = function() { window.print(); }</script>' : ''}
            </body>
            </html>
        `;
        printWindow.document.write(htmlContent);
        printWindow.document.close();
    };

    // --- Core Logic for Processing Data ---

    const processFinancials = () => {
        const payments = filterByDate(data.payments || []);
        const expenses = filterByDate(data.expenses || []);
        const bonuses = filterByDate(data.bonuses || []);
        const orders = filterByDate(data.orders || []);

        // Active salaries are monthly obligations, but for "filtered" report we might just 
        // list them as "projected". For simplicity, let's include only ACTUAL transactions in range.

        let all = [];
        let income = 0;
        let outcome = 0;

        payments.forEach(p => {
            if (p.status === 'paid') {
                all.push({ date: p.date, type: 'Hyrje', cat: 'Qira', desc: p.property, val: p.amount });
                income += p.amount;
            }
        });
        orders.forEach(o => {
            all.push({ date: o.date, type: 'Hyrje', cat: 'Shitje', desc: o.clientName, val: o.totalPrice });
            income += o.totalPrice;
        });
        expenses.forEach(e => {
            all.push({ date: e.date, type: 'Dalje', cat: 'Shpenzim', desc: e.category, val: -parseFloat(e.amount) });
            outcome += parseFloat(e.amount);
        });
        bonuses.forEach(b => {
            all.push({ date: b.date, type: 'Dalje', cat: 'Bonus', desc: b.description, val: -parseFloat(b.amount) });
            outcome += parseFloat(b.amount);
        });

        all.sort((a, b) => new Date(b.date) - new Date(a.date));

        return {
            title: 'Raporti Financiar',
            subtitle: 'Pasqyra e transaksioneve financiare për periudhën e zgjedhur',
            headers: ['Data', 'Lloji', 'Kategoria', 'Përshkrimi', 'Vlera'],
            dataRows: all.map(x => [
                x.date,
                `<span class="badge ${x.type === 'Hyrje' ? 'badge-green' : 'badge-red'}">${x.type}</span>`,
                x.cat,
                x.desc,
                `<strong style="color:${x.val > 0 ? '#166534' : '#991b1b'}">${formatCurrency(x.val)}</strong>`
            ]),
            csvHeaders: ['Data', 'Lloji', 'Kategoria', 'Pershkrimi', 'Vlera'],
            csvRows: all.map(x => [x.date, x.type, x.cat, x.desc, x.val]),
            summary: [
                { label: 'Totali Hyrje', value: formatCurrency(income) },
                { label: 'Totali Dalje', value: formatCurrency(outcome) },
                { label: 'Bilanci i Periudhës', value: formatCurrency(income - outcome), isTotal: true }
            ]
        };
    };

    const processOrders = () => {
        const orders = filterByDate(data.orders || []);
        const total = orders.reduce((s, o) => s + parseFloat(o.totalPrice || 0), 0);

        return {
            title: 'Raporti i Porosive',
            subtitle: 'Lista e detajuar e porosive dhe dërgesave',
            headers: ['Data', 'Klienti', 'Adresa', 'Platforma', 'Shuma'],
            dataRows: orders.map(o => [
                o.date,
                `<strong>${o.customerName} ${o.customerSurname}</strong><br>${o.phone || ''}`,
                `${o.address}, ${o.country}`,
                `<span class="badge ${o.source === 'facebook' ? 'badge-blue' : 'badge-gray'}">${o.source?.toUpperCase() || '-'}</span>`,
                `<strong>${formatCurrency(o.totalPrice)}</strong>`
            ]),
            csvHeaders: ['Data', 'Klienti', 'Telefoni', 'Adresa', 'Platforma', 'Shuma'],
            csvRows: orders.map(o => [o.date, `${o.customerName} ${o.customerSurname}`, o.phone || '', o.address, o.source, o.totalPrice]),
            summary: [
                { label: 'Numri i Porosive', value: orders.length },
                { label: 'Vlera Totale', value: formatCurrency(total), isTotal: true }
            ]
        };
    };

    const processProperties = () => {
        // Properties usually aren't filtered by date unless 'sold date', but we show status.
        // We will ignore date filter for Properties Inventory, but subtitle says "Inventari Aktual"
        const props = data.properties || [];
        const totalVal = props.reduce((s, p) => s + parseFloat(p.price || 0), 0);

        return {
            title: 'Inventari i Pronave',
            subtitle: 'Lista e plotë e pronave (Statusi Aktual)',
            headers: ['Adresa', 'Tipi', 'Statusi', 'Konfigurimi', 'Çmimi'],
            dataRows: props.map(p => [
                p.address,
                p.type,
                `<span class="badge ${p.status === 'rented' ? 'badge-blue' : (p.status === 'sold' ? 'badge-red' : 'badge-green')}">${p.status}</span>`,
                `${p.rooms} dhoma, ${p.area} m²`,
                formatCurrency(p.price)
            ]),
            csvHeaders: ['Adresa', 'Tipi', 'Statusi', 'Dhoma', 'Area', 'Cmimi'],
            csvRows: props.map(p => [p.address, p.type, p.status, p.rooms, p.area, p.price]),
            summary: [
                { label: 'Totali i Pronave', value: props.length },
                { label: 'Vlera e Portofolit', value: formatCurrency(totalVal), isTotal: true }
            ]
        };
    };

    const processWorkers = () => {
        // Workers also ignored date filter usually, snapshot of current team.
        const workers = data.workers || [];
        const wageBill = workers.filter(w => w.status === 'active').reduce((s, w) => s + parseFloat(w.salary || 0), 0);

        return {
            title: 'Raporti i Stafit',
            subtitle: 'Pasqyra e burimeve njerëzore dhe pagave',
            headers: ['Emri', 'Roli', 'Statusi', 'Kontrata', 'Paga'],
            dataRows: workers.map(w => [
                w.name, w.role,
                `<span class="badge ${w.status === 'active' ? 'badge-green' : 'badge-gray'}">${w.status}</span>`,
                w.contract ? '✔' : '✖',
                formatCurrency(w.salary)
            ]),
            csvHeaders: ['Emri', 'Roli', 'Email', 'Telefon', 'Statusi', 'Paga'],
            csvRows: workers.map(w => [w.name, w.role, w.email, w.phone, w.status, w.salary]),
            summary: [
                { label: 'Numri i Stafit', value: workers.length },
                { label: 'Detyrimi Mujor Pagave', value: formatCurrency(wageBill), isTotal: true }
            ]
        };
    };

    // --- Main Handlers ---

    const handleAction = (type, action) => {
        if (!data) { alert('Prisni të dhënat...'); return; }

        let result;
        switch (type) {
            case 'financial': result = processFinancials(); break;
            case 'orders': result = processOrders(); break;
            case 'properties': result = processProperties(); break;
            case 'workers': result = processWorkers(); break;
            default: return;
        }

        if (action === 'view') {
            openReportWindow(result.title, result.subtitle, result.headers, result.dataRows, result.summary, false);
        } else if (action === 'print') {
            openReportWindow(result.title, result.subtitle, result.headers, result.dataRows, result.summary, true);
        } else if (action === 'download') {
            downloadCSV(result.csvHeaders, result.csvRows, `${result.title}_${startDate}_${endDate}.csv`);
        }
    };

    return (
        <div className="flex-1 h-screen overflow-y-auto bg-background p-8">
            {/* Header & Filter */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-800">Raportet</h1>
                    <p className="text-slate-500">Gjenero, shiko dhe shkarko raporte të detajuara.</p>
                </div>

                <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex items-center space-x-4">
                    <div className="flex flex-col">
                        <label className="text-xs font-bold text-slate-400 uppercase">Data Fillimit</label>
                        <input
                            type="date"
                            value={startDate}
                            onChange={e => setStartDate(e.target.value)}
                            className="text-sm font-semibold text-slate-700 bg-transparent outline-none cursor-pointer"
                        />
                    </div>
                    <div className="h-8 w-px bg-slate-200"></div>
                    <div className="flex flex-col">
                        <label className="text-xs font-bold text-slate-400 uppercase">Data Mbarimit</label>
                        <input
                            type="date"
                            value={endDate}
                            onChange={e => setEndDate(e.target.value)}
                            className="text-sm font-semibold text-slate-700 bg-transparent outline-none cursor-pointer"
                        />
                    </div>
                </div>
            </div>

            {/* Reports Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

                {/* Financial Card */}
                <ReportCard
                    title="Financat"
                    desc="Hyrje, Dalje, Bilanci, Shpenzime"
                    iconColor="green"
                    onView={() => handleAction('financial', 'view')}
                    onDownload={() => handleAction('financial', 'download')}
                    onPrint={() => handleAction('financial', 'print')}
                />

                {/* Orders Card */}
                <ReportCard
                    title="Porositë"
                    desc="Lista e shitjeve dhe klientëve"
                    iconColor="blue"
                    onView={() => handleAction('orders', 'view')}
                    onDownload={() => handleAction('orders', 'download')}
                    onPrint={() => handleAction('orders', 'print')}
                />

                {/* Properties Card */}
                <ReportCard
                    title="Pronat"
                    desc="Inventari i portofolit të pasurive"
                    iconColor="purple"
                    onView={() => handleAction('properties', 'view')}
                    onDownload={() => handleAction('properties', 'download')}
                    onPrint={() => handleAction('properties', 'print')}
                />

                {/* Workers Card */}
                <ReportCard
                    title="Stafi"
                    desc="Pagat dhe Kontratat"
                    iconColor="orange"
                    onView={() => handleAction('workers', 'view')}
                    onDownload={() => handleAction('workers', 'download')}
                    onPrint={() => handleAction('workers', 'print')}
                />
            </div>
            <div className="mt-8 text-center text-xs text-slate-400">
                Data Filter aplikohet vetëm për raportet Financiare dhe Porositë. Raportet e Pronave dhe Stafit tregojnë gjendjen aktuale.
            </div>
        </div>
    );
};

// Reusable Card Component
const ReportCard = ({ title, desc, iconColor, onView, onDownload, onPrint }) => {
    // Basic color mapping
    const colors = {
        green: 'bg-green-100 text-green-600',
        blue: 'bg-blue-100 text-blue-600',
        purple: 'bg-purple-100 text-purple-600',
        orange: 'bg-orange-100 text-orange-600',
    };

    return (
        <div className="bg-white rounded-2xl shadow-neumorphic p-6 border border-slate-100 flex flex-col justify-between hover:shadow-lg transition-all">
            <div className="flex items-start justify-between mb-4">
                <div>
                    <h2 className="text-xl font-bold text-slate-800">{title}</h2>
                    <p className="text-sm text-slate-500 mt-1">{desc}</p>
                </div>
                <div className={`p-3 rounded-xl ${colors[iconColor]}`}>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                </div>
            </div>

            <div className="flex items-center space-x-2 mt-4 pt-4 border-t border-slate-50">
                {/* View Button */}
                <button onClick={onView} className="flex-1 py-2 rounded-lg bg-slate-50 text-slate-600 hover:bg-slate-100 font-medium text-sm flex items-center justify-center space-x-1 transition-colors" title="Shiko Raportin">
                    <span>👁️</span> <span>Shiko</span>
                </button>

                {/* Download Button */}
                <button onClick={onDownload} className="flex-1 py-2 rounded-lg bg-slate-50 text-slate-600 hover:bg-slate-100 font-medium text-sm flex items-center justify-center space-x-1 transition-colors" title="Shkarko CSV">
                    <span>⬇️</span> <span>Shkarko</span>
                </button>

                {/* Print Button */}
                <button onClick={onPrint} className="flex-1 py-2 rounded-lg bg-slate-800 text-white hover:bg-slate-900 font-medium text-sm flex items-center justify-center space-x-1 transition-colors" title="Printo PDF">
                    <span>🖨️</span> <span>Printo</span>
                </button>
            </div>
        </div>
    );
};

export default Reports;
