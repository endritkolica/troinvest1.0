import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

const Login = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [showWelcome, setShowWelcome] = useState(false);
    const { login } = useAuth();

    const handleSubmit = (e) => {
        e.preventDefault();
        setError('');

        if (username === 'admin' && password === 'admin123') {
            setShowWelcome(true);
            setTimeout(() => {
                login(username, password);
            }, 2000); // Wait for animation
        } else {
            setError('Emri i përdoruesit ose fjalëkalimi është i pasaktë.');
        }
    };

    if (showWelcome) {
        return (
            <div className="fixed inset-0 bg-slate-900 flex flex-col items-center justify-center z-50 text-white transition-opacity duration-1000">
                <div className="animate-bounce mb-8">
                    <div className="w-24 h-24 bg-blue-600 rounded-full flex items-center justify-center shadow-lg shadow-blue-500/50">
                        <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                    </div>
                </div>
                <h1 className="text-4xl font-bold animate-pulse">Mirësevini, Administrator!</h1>
                <p className="text-slate-400 mt-4 text-lg">Po ngarkohet sistemi...</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
            <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md border border-slate-100">
                <div className="text-center mb-8">
                    <div className="inline-flex justify-center items-center w-20 h-20 bg-slate-50 rounded-full mb-4 ring-8 ring-slate-50">
                        <img src="./logo.png" alt="Logo" className="w-16 h-16 object-contain opacity-80" />
                    </div>
                    <h1 className="text-2xl font-bold text-slate-800">Identifikimi</h1>
                    <p className="text-slate-500 mt-2">Ju lutem shkruani kredencialet tuaja</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">Përdoruesi</label>
                        <input
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-500 transition-all font-medium text-slate-700 placeholder-slate-400 bg-slate-50 focus:bg-white"
                            placeholder="Shkruani emrin e përdoruesit"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">Fjalëkalimi</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-500 transition-all font-medium text-slate-700 placeholder-slate-400 bg-slate-50 focus:bg-white"
                            placeholder="Shkruani fjalëkalimin"
                        />
                    </div>

                    {error && (
                        <div className="p-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-100 flex items-center gap-2">
                            <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            {error}
                        </div>
                    )}

                    <button
                        type="submit"
                        className="w-full bg-slate-800 text-white font-bold py-3.5 rounded-xl hover:bg-slate-700 active:transform active:scale-95 transition-all shadow-lg hover:shadow-xl"
                    >
                        Hyni në Sistem
                    </button>
                </form>

                <div className="mt-8 text-center text-xs text-slate-400">
                    &copy; {new Date().getFullYear()} Troi Invest. Të gjitha të drejtat e rezervuara.
                </div>
            </div>
        </div>
    );
};

export default Login;
