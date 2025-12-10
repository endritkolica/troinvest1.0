import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import LoadingSpinner, { LoadingPage } from '../LoadingSpinner';
import Tooltip from '../Tooltip';

const Card = ({ children, className = "" }) => (
    <div className={`bg-background rounded-2xl shadow-neumorphic p-6 ${className}`}>
        {children}
    </div>
);

const OnlineReports = () => {
    const { data, loading } = useData();
    const { info } = useToast();

    if (loading) return <LoadingPage />;
    if (!data) return <div className="p-10">Nuk u gjetën të dhëna.</div>;

    const reports = data.reports || [];

    return (
        <div className="flex-1 h-screen overflow-y-auto bg-background p-8">
            <div className="flex justify-between items-center mb-8">
                <div className="flex items-center space-x-4">
                    <img 
                        src="/logo.png" 
                        alt="TROI INVEST Logo" 
                        className="h-10 w-auto object-contain"
                    />
                    <h1 className="text-3xl font-bold text-slate-800">Raportet Online</h1>
                </div>
                <div className="flex space-x-2">
                    <Tooltip text="Filtro raportet">
                        <button 
                            onClick={() => info('Funksioni i filtrit do të shtohet së shpejti')}
                            className="px-4 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition-colors"
                        >
                            Filtro
                        </button>
                    </Tooltip>
                    <Tooltip text="Gjenero raport të ri">
                        <button 
                            onClick={() => info('Zgjidhni llojin e raportit nga lista më poshtë')}
                            className="px-4 py-2 bg-slate-700 text-white rounded-lg shadow-neumorphic hover:shadow-neumorphic-inset transition-all"
                        >
                            + Gjenero Raport
                        </button>
                    </Tooltip>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                <Card>
                    <h3 className="text-sm font-bold text-slate-700 uppercase mb-4">Total Raporte</h3>
                    <div className="text-4xl font-bold text-slate-800">{reports.length}</div>
                </Card>
                <Card>
                    <h3 className="text-sm font-bold text-slate-700 uppercase mb-4">Kjo muaj</h3>
                    <div className="text-4xl font-bold text-slate-800">3</div>
                </Card>
                <Card>
                    <h3 className="text-sm font-bold text-slate-700 uppercase mb-4">Madhësia Totale</h3>
                    <div className="text-4xl font-bold text-slate-800">12.5</div>
                    <p className="text-sm text-slate-600 mt-2">MB</p>
                </Card>
                <Card>
                    <h3 className="text-sm font-bold text-slate-700 uppercase mb-4">Raportet e Reja</h3>
                    <div className="text-4xl font-bold text-slate-800">2</div>
                </Card>
            </div>

            <Card>
                <h2 className="text-xl font-bold text-slate-800 mb-6">Raportet e Disponueshme</h2>
                <div className="space-y-3">
                    {reports.map((report) => (
                        <div key={report.id} className="flex items-center justify-between p-4 rounded-lg bg-slate-50 hover:shadow-neumorphic-inset transition-all">
                            <div className="flex items-center space-x-4">
                                <div className="w-12 h-12 rounded-lg bg-slate-700 flex items-center justify-center text-white text-xl">
                                    📊
                                </div>
                                <div>
                                    <h3 className="font-semibold text-slate-800">{report.title}</h3>
                                    <div className="flex items-center space-x-4 text-sm text-slate-600 mt-1">
                                        <span>{report.date}</span>
                                        <span>•</span>
                                        <span>{report.size}</span>
                                        <span>•</span>
                                        <span className="capitalize">{report.type}</span>
                                    </div>
                                </div>
                            </div>
                            <div className="flex space-x-2">
                                <Tooltip text="Shkarko raportin">
                                    <button 
                                        onClick={() => info(`Shkarkimi i raportit "${report.title}" do të fillojë së shpejti`)}
                                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
                                    >
                                        Shkarko
                                    </button>
                                </Tooltip>
                                <Tooltip text="Shiko raportin">
                                    <button 
                                        onClick={() => info(`Shikimi i raportit "${report.title}"`)}
                                        className="px-4 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition-colors text-sm"
                                    >
                                        Shiko
                                    </button>
                                </Tooltip>
                            </div>
                        </div>
                    ))}
                </div>
            </Card>

            <Card className="mt-6">
                <h2 className="text-xl font-bold text-slate-800 mb-6">Gjenero Raport të Ri</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Tooltip text="Gjenero raport për shitjet">
                        <div 
                            onClick={() => info('Gjenerimi i Raportit të Shitjeve do të fillojë së shpejti')}
                            className="p-4 border-2 border-dashed border-slate-300 rounded-lg hover:border-slate-400 transition-colors cursor-pointer"
                        >
                            <div className="text-3xl mb-2">📈</div>
                            <h3 className="font-semibold text-slate-800 mb-1">Raporti i Shitjeve</h3>
                            <p className="text-sm text-slate-600">Gjenero raport të detajuar për shitjet</p>
                        </div>
                    </Tooltip>
                    <Tooltip text="Gjenero raport për stokun">
                        <div 
                            onClick={() => info('Gjenerimi i Raportit të Stokut do të fillojë së shpejti')}
                            className="p-4 border-2 border-dashed border-slate-300 rounded-lg hover:border-slate-400 transition-colors cursor-pointer"
                        >
                            <div className="text-3xl mb-2">🧊</div>
                            <h3 className="font-semibold text-slate-800 mb-1">Raporti i Stokut</h3>
                            <p className="text-sm text-slate-600">Gjenero raport për gjendjen e stokut</p>
                        </div>
                    </Tooltip>
                    <Tooltip text="Gjenero raport për klientët">
                        <div 
                            onClick={() => info('Gjenerimi i Raportit të Klientëve do të fillojë së shpejti')}
                            className="p-4 border-2 border-dashed border-slate-300 rounded-lg hover:border-slate-400 transition-colors cursor-pointer"
                        >
                            <div className="text-3xl mb-2">👥</div>
                            <h3 className="font-semibold text-slate-800 mb-1">Raporti i Klientëve</h3>
                            <p className="text-sm text-slate-600">Gjenero raport për klientët</p>
                        </div>
                    </Tooltip>
                    <Tooltip text="Gjenero raport financiar">
                        <div 
                            onClick={() => info('Gjenerimi i Raportit Financiar do të fillojë së shpejti')}
                            className="p-4 border-2 border-dashed border-slate-300 rounded-lg hover:border-slate-400 transition-colors cursor-pointer"
                        >
                            <div className="text-3xl mb-2">💰</div>
                            <h3 className="font-semibold text-slate-800 mb-1">Raporti Financiar</h3>
                            <p className="text-sm text-slate-600">Gjenero raport financiar</p>
                        </div>
                    </Tooltip>
                </div>
            </Card>
        </div>
    );
};

export default OnlineReports;

