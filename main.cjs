const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs-extra');

const DATA_DIR = path.join(app.getPath('documents'), 'BusinessDashboard');
const DATA_FILE = path.join(DATA_DIR, 'data.json');

// Ensure data directory exists
fs.ensureDirSync(DATA_DIR);

// Default data if file doesn't exist
const defaultData = {
    orders: [],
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
    properties: [],
    clients: [],
    appointments: [],
    payments: [],
    bonuses: [],
    expenses: [],
    workers: [],
    stockItems: []
};

function createWindow() {
    const win = new BrowserWindow({
        width: 1200,
        height: 800,
        icon: path.join(__dirname, 'public', 'taskbar.png'),
        webPreferences: {
            preload: path.join(__dirname, 'preload.cjs'),
            nodeIntegration: false,
            contextIsolation: true,
        },
        autoHideMenuBar: true,
    });

    // In production, load the built file. In dev, load localhost.
    const isDev = !app.isPackaged;
    if (isDev) {
        win.loadURL('http://localhost:5173');
        win.webContents.openDevTools();
    } else {
        win.loadFile(path.join(__dirname, 'dist', 'index.html'));
    }
}

// Set app icon for taskbar/dock
if (process.platform === 'win32') {
    app.setAppUserModelId('com.troiinvest.dashboard');
}

app.whenReady().then(() => {
    createWindow();

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }
    });
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});

// IPC Handlers
ipcMain.handle('load-data', async () => {
    try {
        if (await fs.pathExists(DATA_FILE)) {
            const data = await fs.readJson(DATA_FILE);
            return data;
        } else {
            await fs.writeJson(DATA_FILE, defaultData);
            return defaultData;
        }
    } catch (error) {
        console.error('Failed to load data:', error);
        return defaultData;
    }
});

ipcMain.handle('save-data', async (event, data) => {
    try {
        await fs.writeJson(DATA_FILE, data);
        return { success: true };
    } catch (error) {
        console.error('Failed to save data:', error);
        return { success: false, error: error.message };
    }
});
