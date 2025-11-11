// main.js
const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const sharp = require('sharp'); // For image format conversion
const fs = require('fs'); // Node.js file system module
const fsPromises = require('fs').promises; // Promise-based fs methods
const fsExtra = require('fs-extra'); // For easier file system operations, especially temp directories
const convertHeic = require('heic-convert'); // For converting HEIC to other formats
const { convert, sizes } = require('image-to-pdf'); // Corrected: Destructure 'convert' and 'sizes'
 


// Function to create the main application window
function createWindow() {
  const win = new BrowserWindow({
    width: 800,
    height: 600,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'), // Path to your preload script
      nodeIntegration: false, // It's safer to keep nodeIntegration off
      contextIsolation: true, // And use contextIsolation for security
    },
    icon: path.join(__dirname, 'build/icons/app_icon.icns')
  });

  // Load your HTML file
  win.loadFile('index.html');
}

// Electron app lifecycle events
app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    // On macOS, it's common to re-create a window in the app when
    // the dock icon is clicked and there are no other windows open.
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  // Quit when all windows are closed, except on macOS. There, it's common
  // for applications and their menu bar to stay active until the user quits
  // explicitly with Cmd + Q.
  if (process.platform !== 'darwin') app.quit();
});

// IPC handler to show save dialog
ipcMain.handle('show-save-dialog', async (event, { defaultPath, filters }) => {
    const result = await dialog.showSaveDialog({
        defaultPath,
        filters
    });
    return result.filePath; // Returns undefined if user cancels
});

// IPC handler to get system paths
ipcMain.handle('get-path', async (event, name) => {
    return app.getPath(name);
});

// IPC Main handler for image conversion requests from the renderer process
ipcMain.handle('convert-image', async (event, { inputPath, outputPath, format }) => {
    // Generate a unique temporary directory for this specific conversion task.
    // This helps isolate files and ensures robust cleanup.
    // Use app.getPath('temp') instead of __dirname to avoid writing inside asar in production
    const tempDir = path.join(app.getPath('temp'), 'image-converter-temp', Date.now().toString());

    try {
        // Ensure the temporary directory exists before proceeding
        await fsExtra.ensureDir(tempDir);
        console.log(`Temporary directory created at: ${tempDir}`);

        const pathsToProcess = Array.isArray(inputPath) ? inputPath : [inputPath];

        if (format === 'pdf') {
             console.log('Initiating PDF conversion process...');
            const tempJpegPaths = []; // To store paths of processed JPEG images for PDF generation

            for (const [index, currentInputPath] of pathsToProcess.entries()) {
                // Generate a unique temporary file name for each image
                const tempJpegFileName = `temp_image_${index}_${Date.now()}.jpeg`;
                const currentTempJpegPath = path.join(tempDir, tempJpegFileName);

                console.log(`Processing image for PDF inclusion: ${currentInputPath}`);

                const currentImageBuffer = await fsPromises.readFile(currentInputPath);

                // Convert HEIC to JPEG or ensure other formats are converted to JPEG
                if (currentInputPath.toLowerCase().endsWith('.heic')) {
                    console.log(`Converting HEIC to JPEG for PDF inclusion: ${currentInputPath}`);
                    const heicConvertedBuffer = await convertHeic({
                        buffer: currentImageBuffer,
                        format: "JPEG",
                        quality: 1 // Use highest quality for intermediate JPEG to retain data
                    });
                    await fsPromises.writeFile(currentTempJpegPath, heicConvertedBuffer);
                } else {
                    console.log(`Ensuring JPEG format for PDF inclusion: ${currentInputPath}`);
                    await sharp(currentImageBuffer)
                        .toFormat("jpeg")
                        .toFile(currentTempJpegPath);
                }

                tempJpegPaths.push(currentTempJpegPath); // Add the path of the temporary JPEG
            }

            console.log(`All images processed into temporary JPEGs for PDF: ${tempJpegPaths.length} files.`);
            console.log('Generating PDF from temporary JPEG files...');

            // Convert all temporary JPEG images to a single PDF
            // FIX: Pass 'A4' as a string for the size option, as image-to-pdf expects string names.
            const pdfStream = convert(tempJpegPaths, 
                  sizes.A4 // Corrected: Use the string 'A4'
            );

            // Create a writable stream for the output PDF file
            const writeStream = fs.createWriteStream(outputPath);

            // Pipe the PDF stream to the output file
            pdfStream.pipe(writeStream);

            // Wait for the PDF stream to finish writing to ensure the file is complete
            await new Promise((resolve, reject) => {
                writeStream.on('finish', resolve);
                writeStream.on('error', reject);
            });

            console.log(`PDF successfully created at: ${outputPath}`);
        } else {
            console.log('Initiating individual file conversion process...');
            const results = [];

            for (const [index, currentInputPath] of pathsToProcess.entries()) {
                const inputBuffer = await fsPromises.readFile(currentInputPath);
                let processedBuffer = inputBuffer;

                // Convert HEIC to intermediate JPEG for Sharp processing
                if (currentInputPath.toLowerCase().endsWith('.heic')) {
                    console.log(`Converting HEIC to intermediate JPEG for Sharp processing: ${currentInputPath}`);
                    processedBuffer = await convertHeic({
                        buffer: inputBuffer,
                        format: "JPEG", // Use JPEG as an intermediate format for sharp
                        quality: 1 // Max quality for intermediate JPEG
                    });
                }

                // Determine the output path for individual file conversions
                // If outputPath is an array, use the corresponding index
                // If outputPath is a string, use it directly (single file case)
                const currentOutputPath = Array.isArray(outputPath) 
                    ? outputPath[index]
                    : outputPath;

                console.log(`Converting image to ${format.toUpperCase()} using Sharp: ${currentInputPath}`);
                console.log(`Output will be saved to: ${currentOutputPath}`);
                await sharp(processedBuffer)
                    .toFormat(format) // Convert to the desired final format (e.g., 'jpeg', 'png', 'webp')
                    .toFile(currentOutputPath);

                console.log(`Image successfully converted to ${format.toUpperCase()} at: ${currentOutputPath}`);
                results.push(currentOutputPath);
            }

            console.log('All files successfully converted.');
            // For single file conversion, return the specific outputPath.
            // For multiple files, return the list of converted paths.
            return { success: true, convertedFiles: results };
        }

        return { success: true };
    } catch (err) {
        console.error('Error during image conversion:', err);
        return { success: false, error: err.message };
    } finally {
        // Clean up the temporary directory and all its contents
        if (await fsExtra.pathExists(tempDir)) {
            await fsExtra.remove(tempDir);
            console.log(`Temporary directory cleaned up: ${tempDir}`);
        }
    }
});
