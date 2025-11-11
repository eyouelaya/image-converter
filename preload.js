const { contextBridge, ipcRenderer, webUtils } = require('electron');

contextBridge.exposeInMainWorld('api', {
    getFilePath: (file) => {
        try {
            return webUtils.getPathForFile(file); // Use webUtils to get the file path
        } catch (err) {
            console.error('Error retrieving file path:', err);
            throw err;
        }
    },
    convertImage: (data) => ipcRenderer.invoke('convert-image', data), // Handle image conversion
    showSaveDialog: (options) => ipcRenderer.invoke('show-save-dialog', options), // Show save dialog
    getPath: (name) => ipcRenderer.invoke('get-path', name), // Get system paths
});