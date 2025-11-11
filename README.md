# Image Converter

Image Converter is an Electron-based application that allows users to convert images between different formats and merge multiple images into a single PDF.

---

## Features

- Convert images to formats like JPEG, PNG, WEBP, TIFF, and PDF.
- Merge multiple images into a single PDF.
- Drag-and-drop functionality for easy file selection.

---

## Prerequisites

Before starting the app, ensure you have the following installed:

- **Node.js** (v16 or later)
- **npm** (comes with Node.js)

---

## Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/image-converter.git
cd image-converter
```

2. Install Dependencies
   Run the following command to install the required dependencies:

```bash
npm install
```

3. Start the App
   To start the app in development mode, run:

```bash
npm start
```

---

## Building a Redistributable

### Build for Distribution

To create a distributable package (DMG installer for macOS):

```bash
npm run make
```

This command will:

- Package the application with all dependencies
- Create a DMG installer
- Generate a standalone `.app` file

### Output Locations

After building, you'll find the distributable files in:

- **DMG Installer**: `out/make/image-converter-1.0.0-arm64.dmg`
  - This is the installer you can share with users
  - Users can drag the app to their Applications folder
- **Standalone App**: `out/image-converter-darwin-arm64/image-converter.app`
  - This is the packaged application
  - Can be run directly without installation

### Package Only (No Installer)

To package the app without creating a DMG installer:

```bash
npm run package
```

This creates only the `.app` file in `out/image-converter-darwin-arm64/`.

---

## Development Scripts

- `npm start` - Start the app in development mode
- `npm run dev` - Start with auto-reload on file changes
- `npm run package` - Package the app (no installer)
- `npm run make` - Build distributable DMG installer

---
