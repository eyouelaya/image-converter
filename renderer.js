let selectedFiles = []; // Global variable to store selected files

// Drag-and-Drop Area
const dropZone = document.getElementById('dropZone');
dropZone.addEventListener('dragover', (event) => {
    event.preventDefault();
    dropZone.style.backgroundColor = '#e0e0e0'; // Highlight drop zone
});

dropZone.addEventListener('dragleave', () => {
    dropZone.style.backgroundColor = ''; // Reset drop zone style
});

dropZone.addEventListener('drop', (event) => {
    event.preventDefault();
    dropZone.style.backgroundColor = ''; // Reset drop zone style

    const files = Array.from(event.dataTransfer.files); // Get dropped files
    addFiles(files);
});

// File Input for Multiple Files
document.getElementById('inputPath').addEventListener('change', (event) => {
    const files = Array.from(event.target.files); // Get selected files
    addFiles(files);
});

// Add Files to Global Variable and Update File List
function addFiles(files) {
    selectedFiles = [...selectedFiles, ...files]; // Append files to the global variable
    console.log('Selected Files:', selectedFiles); // Debug log
    updateFileList(); // Update the file list in the DOM 
}

// Update File List in the DOM
function updateFileList() {
    const fileList = document.getElementById('fileList');
    fileList.innerHTML = ''; // Clear the current list

    selectedFiles.forEach((file, index) => {
        const listItem = document.createElement('li');
        listItem.textContent = `${index + 1}. ${file.name}`; // Display file name
        fileList.appendChild(listItem);
    });
}

// Convert Button
document.getElementById('convertBtn').addEventListener('click', async () => {
    const format = document.getElementById('format').value;
    console.log('Selected Format:', format);

    if (selectedFiles.length === 0) {
        alert('Please select or drag files to convert.');
        return;
    }

    try {
        // Collect all file paths
        const filePaths = await Promise.all(
            selectedFiles.map(file => window.api.getFilePath(file))
        );

        // Define a single output path for the PDF or other formats
        const outputPath = format === 'pdf'
            ? '/Users/eyouelkenfu/Downloads/output.pdf' // Example output path for PDF
            : filePaths.map(filePath => filePath.replace(/\.\w+$/, `.${format}`));

        console.log('Input Paths:', filePaths);
        console.log('Output Path:', outputPath);

        // Send all file paths in a single request
        const result = await window.api.convertImage({
            inputPath: filePaths, // Pass all file paths as an array
            outputPath,
            format,
        });

        if (!result.success) {
            console.error('Error converting files:', result.error);
            alert(`Failed to convert files: ${result.error}`);
        } else {
            alert('Conversion completed!');
            updateConvertedList(selectedFiles, format); // Update the converted files list
            selectedFiles = []; // Clear selected files after conversion
            updateFileList(); // Clear the file list in the DOM
        }
    } catch (err) {
        console.error('Error:', err);
        alert(`Failed to convert files: ${err.message}`);
    }
});

function updateConvertedList(selectedFiles, format) {
    console.log('Updating converted list with files:', selectedFiles); // Debug log

    // Create an array with updated file names
    const convertedFiles = selectedFiles.map(file => {
        const fileNameWithoutExtension = file.name.replace(/\.\w+$/, ''); // Remove the original extension
        return `${fileNameWithoutExtension}.${format}`; // Add the new format
    });

    console.log('Converted Files:', convertedFiles); // Debug log

    // Update the DOM to display the converted file names
    const convertedList = document.getElementById('convertedList');
    convertedList.innerHTML = ''; // Clear the current list

    convertedFiles.forEach((fileName, index) => {
        const listItem = document.createElement('li');
        listItem.textContent = `${index + 1}. ${fileName}`; // Display updated file name
        convertedList.appendChild(listItem);
    });
}


document.getElementById('clearBtn').addEventListener('click', () => {
    // Clear the file list
    const fileList = document.getElementById('fileList');
    fileList.innerHTML = '';
  
    // Clear the converted list
    const convertedList = document.getElementById('convertedList');
    convertedList.innerHTML = '';
  
    // Optionally, reset the file input
    const fileInput = document.getElementById('inputPath');
    fileInput.value = '';
    selectedFiles = []; // Clear the global variable
  
    console.log('Lists cleared!');
  });