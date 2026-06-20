# PDF Updates (PDF-Updatation) 🚀

A real-time, zero-cache web application that monitors a local Microsoft Word (`.docx`) file, automatically converts it to a high-fidelity PDF on save via the Word COM API, and live-syncs the document to a sleek web dashboard featuring live PDF previews and mock social media feeds (LinkedIn post & Email inbox).

---

## ✨ Features

- **🔄 Automatic Real-Time Sync**: Watch any `.docx` file in your workspace. Every time you save the file in MS Word, it automatically compiles to a PDF and updates the frontend within seconds—no manual browser refresh needed.
- **📂 Dynamic File Selector**: Dropdown menu in the UI polls for files in the workspace and automatically selects newly added/uploaded files.
- **💾 Native Overwrite Download**: Utilizes the modern browser **File System Access API (`showSaveFilePicker`)** to let you download/save the live PDF directly over your local files with overwrite prompts, preventing duplicate copies (e.g., `doc (1).pdf`).
- **📱 Live Mockup Simulators**:
  - **LinkedIn Feed Post**: Shows a mock post containing the synced PDF.
  - **Email Inbox**: Shows a simulated email notification featuring the updated document.
- **🌐 Offline & Online Accessibility**:
  - **Offline LAN**: Works entirely local/offline over your Wi-Fi network. Access from your phone/tablet by opening your computer's local IP address.
  - **Online Public Tunnel**: Expose your project securely to the internet via Localtunnel to share your updates with remote devices.

---

## 🛠️ Tech Stack

- **Frontend**: React, Vite, Lucide Icons, Glassmorphic CSS.
- **Backend**: Node.js, Express, Chokidar (file watcher), Multer.
- **PDF Compilation**: Python 3.11, `docx2pdf` (utilizes Microsoft Word's native COM interface for 100% accurate layout preservation).

---

## 📋 Prerequisites

To run this application, your computer must meet the following:
1. **Operating System**: Windows (required for Microsoft Word COM scripting).
2. **Microsoft Word**: Desktop version of MS Word installed and activated.
3. **Node.js**: Installed (version 18 or above recommended).
4. **Python**: Installed (version 3.10 or above).

---

## 🚀 Getting Started

### 1. Installation

Clone or download the project files to your system, then open a terminal in the root folder and perform the following installations:

#### Set Up Python Virtual Environment:
```powershell
# Recreate and clear the virtual environment
python -m venv .venv --clear

# Install required dependencies
.\.venv\Scripts\pip.exe install -r requirements.txt
```

#### Install Backend & Frontend Dependencies:
```powershell
# Install backend dependencies
cd backend
npm install
cd ..

# Install frontend dependencies
cd frontend
npm install
cd ..
```

---

### 2. Running the Application

You can start the development environment using either of the following launcher files in the root folder:

#### Option A: Local Dev Server (LAN & Offline)
Double-click **`start-dev.bat`** or run:
```powershell
.\start-dev.bat
```
- **Frontend Dashboard**: `http://localhost:5173`
- **Backend API**: `http://localhost:5000`
- *To access on a mobile device on the same Wi-Fi, open `http://<your-computer-ip>:5173`.*

#### Option B: Public Secure Tunnel (WAN & Cellular)
Double-click **`start-public-tunnel.bat`** or run:
```powershell
.\start-public-tunnel.bat
```
This launches the backend and opens a **Localtunnel** tunnel. Copy the generated URL and open it on any cellular device or share it with external users!

---

## 🖥️ How to Use

1. Start the application using **`start-dev.bat`**.
2. Open the web interface at `http://localhost:5173`.
3. In the workspace, open the template file **`test_document.docx`** using Microsoft Word.
4. On the web dashboard:
   - Select `test_document.docx` from the dropdown list.
   - Click **Start Auto-Sync**.
5. Edit `test_document.docx` inside MS Word and save it (`Ctrl + S`).
6. Notice the console logs on the backend converting the document and the web dashboard updating the PDF preview and LinkedIn/Email simulators immediately.

---

## 🔍 Troubleshooting

- **Word Lock Files (`~$*.docx`)**: Word creates hidden temporary lock files when a document is opened. The backend file watcher automatically ignores these so that they do not crash the conversion engine.
- **Port Collision**: If the backend fails to start, make sure port `5000` is free. Run `taskkill /F /IM node.exe` in cmd to kill any orphaned background node servers.
