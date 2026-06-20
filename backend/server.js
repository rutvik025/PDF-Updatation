const express = require('express');
const cors = require('cors');
const multer = require('multer');
const chokidar = require('chokidar');
const path = require('path');
const fs = require('fs');
const { exec } = require('child_process');

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS so our frontend can access the API
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type']
}));

app.use(express.json());

// Ensure directories exist
const UPLOADS_DIR = path.join(__dirname, 'uploads');
const SHARED_DIR = path.join(__dirname, 'shared');

if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}
if (!fs.existsSync(SHARED_DIR)) {
  fs.mkdirSync(SHARED_DIR, { recursive: true });
}

// Multer storage for manually uploaded DOCX files (saved directly to workspace root)
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const workspaceRoot = path.resolve(path.join(__dirname, '..'));
    cb(null, workspaceRoot);
  },
  filename: (req, file, cb) => {
    // Save with the original filename so it stays in the root directory
    cb(null, file.originalname);
  }
});

const upload = multer({
  storage: storage,
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (ext !== '.docx') {
      return cb(new Error('Only Microsoft Word (.docx) files are allowed.'));
    }
    cb(null, true);
  }
});

// App State
let activeWatcher = null;
let watchedFilePath = null;
let lastUpdatedTime = null;
let systemLogs = [];

function addLog(message, type = 'info') {
  const timestamp = new Date().toLocaleTimeString();
  const logEntry = { timestamp, message, type };
  systemLogs.unshift(logEntry); // Newest logs first
  if (systemLogs.length > 100) {
    systemLogs.pop();
  }
  console.log(`[${timestamp}] [${type.toUpperCase()}] ${message}`);
}

addLog('Backend server starting up...');

// PDF Converter Helper
function convertDocxToPdf(inputPath, outputPath) {
  return new Promise((resolve, reject) => {
    addLog(`Initiating PDF conversion for: ${path.basename(inputPath)}...`, 'info');
    
    // Check for virtual environment python executable
    let pythonExecutable = 'python';
    const venvPythonPath = path.resolve(path.join(__dirname, '..', '.venv', 'Scripts', 'python.exe'));
    if (fs.existsSync(venvPythonPath)) {
      pythonExecutable = `"${venvPythonPath}"`;
    } else {
      addLog('Virtual environment python.exe not found at root, using system python', 'warning');
    }
    
    // Command to execute python converter script
    const cmd = `${pythonExecutable} "${path.join(__dirname, 'converter.py')}" "${inputPath}" "${outputPath}"`;
    
    exec(cmd, (error, stdout, stderr) => {
      if (error) {
        addLog(`Python script returned exit code: ${error.code}`, 'error');
        addLog(`Stderr: ${stderr || 'No stderr stream'}`, 'error');
        addLog(`Stdout: ${stdout}`, 'error');
        return reject(new Error(stdout || stderr || 'Python execution failed'));
      }
      
      if (stdout.includes('CONVERSION_SUCCESS')) {
        addLog(`Successfully converted to PDF: ${path.basename(outputPath)}`, 'success');
        lastUpdatedTime = new Date().toISOString();
        resolve(outputPath);
      } else {
        addLog(`Conversion completed but success marker missing. Output: ${stdout}`, 'warning');
        reject(new Error(stdout));
      }
    });
  });
}

// 1. Manual upload endpoint
app.post('/api/upload', upload.single('file'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded or file format invalid.' });
  }

  addLog(`Manual upload received: ${req.file.originalname}`, 'info');
  const docxPath = req.file.path;
  const pdfPath = path.join(SHARED_DIR, 'latest.pdf');

  try {
    await convertDocxToPdf(docxPath, pdfPath);
    addLog(`Manually uploaded document saved to root: ${req.file.originalname}`, 'info');
    
    res.json({ 
      success: true, 
      message: 'File uploaded and converted successfully!', 
      updatedAt: lastUpdatedTime 
    });
  } catch (err) {
    // Cleanup on failure
    fs.unlink(docxPath, () => {});
    res.status(500).json({ 
      error: 'Conversion failed.', 
      details: err.message 
    });
  }
});

// 2. Start File Watcher endpoint
app.post('/api/watch/start', (req, res) => {
  const { filePath } = req.body;

  if (!filePath) {
    return res.status(400).json({ error: 'filePath parameter is required.' });
  }

  let normalizedPath = path.resolve(filePath);
  
  // Robust check: if the path doesn't exist relative to CWD, try resolving from the workspace root
  if (!fs.existsSync(normalizedPath)) {
    const workspaceRoot = path.resolve(path.join(__dirname, '..'));
    const altPath = path.resolve(workspaceRoot, filePath);
    if (fs.existsSync(altPath)) {
      normalizedPath = altPath;
    }
  }

  addLog(`Request to watch file: ${normalizedPath}`, 'info');

  if (!fs.existsSync(normalizedPath)) {
    addLog(`File path does not exist: ${normalizedPath}`, 'error');
    return res.status(404).json({ error: `File not found at: ${normalizedPath}` });
  }

  const ext = path.extname(normalizedPath).toLowerCase();
  if (ext !== '.docx') {
    addLog(`File is not a .docx: ${normalizedPath}`, 'error');
    return res.status(400).json({ error: 'Only .docx files can be monitored.' });
  }

  // Stop current watcher if active
  if (activeWatcher) {
    addLog('Stopping current watcher...', 'info');
    activeWatcher.close();
  }

  watchedFilePath = normalizedPath;
  addLog(`Initializing watch on: ${path.basename(normalizedPath)}`, 'info');

  // Initialize chokidar watcher
  activeWatcher = chokidar.watch(normalizedPath, {
    persistent: true,
    ignoreInitial: true, // Don't trigger watcher conversion immediately on start
    awaitWriteFinish: {
      stabilityThreshold: 1000, // Wait 1s after file size stabilizes (Word does multiple saves)
      pollInterval: 100
    }
  });

  // On file change, trigger conversion
  activeWatcher.on('change', async (filePathChanged) => {
    addLog(`File change detected: ${path.basename(filePathChanged)}`, 'info');
    const pdfPath = path.join(SHARED_DIR, 'latest.pdf');
    try {
      await convertDocxToPdf(filePathChanged, pdfPath);
    } catch (err) {
      addLog(`Watcher conversion error: ${err.message}`, 'error');
    }
  });

  activeWatcher.on('error', (err) => {
    addLog(`Watcher error: ${err.message}`, 'error');
  });

  // Trigger initial background conversion immediately so the user gets an instant preview
  const pdfPath = path.join(SHARED_DIR, 'latest.pdf');
  convertDocxToPdf(normalizedPath, pdfPath).catch(err => {
    addLog(`Initial watch conversion error: ${err.message}`, 'error');
  });

  addLog(`Auto-sync active. Watching for saves in Microsoft Word.`, 'success');
  res.json({ success: true, message: `Watching ${path.basename(normalizedPath)}`, path: normalizedPath });
});

// 3. Stop File Watcher endpoint
app.post('/api/watch/stop', (req, res) => {
  if (activeWatcher) {
    activeWatcher.close();
    activeWatcher = null;
    addLog(`Stopped watching: ${watchedFilePath ? path.basename(watchedFilePath) : 'file'}`, 'info');
    watchedFilePath = null;
    return res.json({ success: true, message: 'Watcher stopped.' });
  }
  res.json({ success: true, message: 'No active watcher to stop.' });
});

// 4. Status endpoint
app.get('/api/status', (req, res) => {
  res.json({
    isWatching: activeWatcher !== null,
    watchedFilePath: watchedFilePath,
    lastUpdated: lastUpdatedTime,
    pdfExists: fs.existsSync(path.join(SHARED_DIR, 'latest.pdf'))
  });
});

// 4.5. List DOCX files in workspace root
app.get('/api/documents', (req, res) => {
  const workspaceRoot = path.resolve(path.join(__dirname, '..'));
  try {
    const files = fs.readdirSync(workspaceRoot);
    const docxFiles = files.filter(file => {
      const ext = path.extname(file).toLowerCase();
      const isFile = fs.statSync(path.join(workspaceRoot, file)).isFile();
      return isFile && ext === '.docx';
    });
    res.json({ files: docxFiles });
  } catch (err) {
    addLog(`Failed to list documents: ${err.message}`, 'error');
    res.status(500).json({ error: 'Failed to list documents' });
  }
});

// 5. Logs endpoint
app.get('/api/logs', (req, res) => {
  res.json({ logs: systemLogs });
});

// 6. Clear Logs endpoint
app.post('/api/logs/clear', (req, res) => {
  systemLogs = [];
  addLog('Logs cleared by user.');
  res.json({ success: true });
});

// 7. Serve latest PDF with cache disabled
app.get('/api/pdf/latest', (req, res) => {
  const pdfPath = path.join(SHARED_DIR, 'latest.pdf');

  if (!fs.existsSync(pdfPath)) {
    return res.status(404).send('No PDF generated yet. Please upload a DOCX file or configure the watcher.');
  }

  // Force browser NOT to cache this PDF so that changes are immediately visible
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  res.setHeader('Surrogate-Control', 'no-store');
  res.setHeader('Content-Type', 'application/pdf');

  res.sendFile(pdfPath);
});

// Serve mobile-optimized live auto-refreshing PDF viewer at the root route
app.get('/', (req, res) => {
  res.send(`
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Live PDF Updates | Mobile View</title>
  <style>
    body {
      margin: 0;
      padding: 0;
      background-color: #080c14;
      color: #f8fafc;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      display: flex;
      flex-direction: column;
      height: 100vh;
      overflow: hidden;
    }
    header {
      background-color: rgba(15, 23, 42, 0.85);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      padding: 12px 16px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 1px solid rgba(255, 255, 255, 0.08);
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.4);
      z-index: 10;
    }
    .title-group {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }
    .title {
      font-size: 13px;
      font-weight: 700;
      letter-spacing: -0.01em;
      color: #ffffff;
    }
    .sync-time {
      font-size: 10px;
      color: #94a3b8;
    }
    .status {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 11px;
      font-weight: 600;
      background: rgba(16, 185, 129, 0.08);
      border: 1px solid rgba(16, 185, 129, 0.15);
      padding: 4px 10px;
      border-radius: 12px;
    }
    .dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background-color: #10b981;
    }
    .dot.pulsing {
      animation: pulse 2s infinite;
    }
    @keyframes pulse {
      0%, 100% { transform: scale(1); opacity: 1; box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.7); }
      50% { transform: scale(1.3); opacity: 0.8; box-shadow: 0 0 6px 2px rgba(16, 185, 129, 0.3); }
    }
    iframe {
      flex-grow: 1;
      border: none;
      background-color: #1e1e1e;
    }
    .error-banner {
      background-color: #ef4444;
      color: white;
      text-align: center;
      padding: 6px;
      font-size: 11px;
      font-weight: 600;
      display: none;
      z-index: 20;
    }
  </style>
</head>
<body>
  <div class="error-banner" id="errorBanner">⚠️ Connection to server lost. Reconnecting...</div>
  <header>
    <div class="title-group">
      <div class="title" id="docTitle">document.pdf</div>
      <div class="sync-time" id="syncTime">Synced: Never</div>
    </div>
    <div class="status" id="statusBadge">
      <div class="dot pulsing" id="statusDot"></div>
      <span id="statusText">Live Sync</span>
    </div>
  </header>
  <iframe id="pdfIframe" src="/api/pdf/latest"></iframe>

  <script>
    let lastUpdated = null;
    let pdfKey = 0;
    const iframe = document.getElementById('pdfIframe');
    const docTitle = document.getElementById('docTitle');
    const syncTime = document.getElementById('syncTime');
    const statusDot = document.getElementById('statusDot');
    const statusText = document.getElementById('statusText');
    const statusBadge = document.getElementById('statusBadge');
    const errorBanner = document.getElementById('errorBanner');

    async function checkStatus() {
      try {
        const res = await fetch('/api/status');
        if (!res.ok) throw new Error();
        const data = await res.json();
        
        errorBanner.style.display = 'none';
        statusDot.style.backgroundColor = '#10b981';
        statusDot.classList.add('pulsing');
        statusText.innerText = 'Live Sync';
        statusBadge.style.background = 'rgba(16, 185, 129, 0.08)';
        statusBadge.style.borderColor = 'rgba(16, 185, 129, 0.15)';
        statusBadge.style.color = '#34d399';

        if (data.watchedFilePath) {
          docTitle.innerText = data.watchedFilePath.split(/[\\\\/]/).pop().replace('.docx', '.pdf');
        } else {
          docTitle.innerText = 'latest.pdf';
        }

        if (data.lastUpdated) {
          const date = new Date(data.lastUpdated);
          syncTime.innerText = 'Synced: ' + date.toLocaleTimeString();
          
          if (lastUpdated && data.lastUpdated !== lastUpdated) {
            // Flash blue visual indicator on update
            statusDot.style.backgroundColor = '#3b82f6';
            setTimeout(() => statusDot.style.backgroundColor = '#10b981', 1000);
            
            // Reload PDF with cache-busting key
            pdfKey++;
            iframe.src = '/api/pdf/latest?k=' + pdfKey;
          }
          lastUpdated = data.lastUpdated;
        }
      } catch (err) {
        errorBanner.style.display = 'block';
        statusDot.style.backgroundColor = '#ef4444';
        statusDot.classList.remove('pulsing');
        statusText.innerText = 'Offline';
        statusBadge.style.background = 'rgba(239, 68, 68, 0.08)';
        statusBadge.style.borderColor = 'rgba(239, 68, 68, 0.15)';
        statusBadge.style.color = '#fca5a5';
      }
    }

    setInterval(checkStatus, 2000);
    checkStatus();
  </script>
</body>
</html>
  `);
});

// Handle 404
app.use((req, res) => {
  res.status(404).json({ error: 'API route not found' });
});

// Start Server
app.listen(PORT, () => {
  addLog(`Express Server running on port ${PORT}`, 'success');
});
