import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import FileControl from './components/FileControl';
import PdfPreview from './components/PdfPreview';
import Simulators from './components/Simulators';

// Dynamically determine the backend API URL based on where the page is loaded.
const API_BASE = `http://${window.location.hostname}:5000`;

export default function App() {
  const [serverOnline, setServerOnline] = useState(false);
  const [isWatching, setIsWatching] = useState(false);
  const [watchedFilePath, setWatchedFilePath] = useState('');
  const [pdfExists, setPdfExists] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [pdfKey, setPdfKey] = useState(0);

  // Fetch status of the backend
  const checkStatus = async () => {
    try {
      const response = await fetch(`${API_BASE}/api/status`);
      if (!response.ok) throw new Error('Status HTTP ' + response.status);
      
      const data = await response.json();
      if (!serverOnline) {
        console.log(`%c[Frontend] Connection established with backend server at ${API_BASE}!`, 'color: #10b981; font-weight: bold;');
      }
      setServerOnline(true);
      setIsWatching(data.isWatching);
      setWatchedFilePath(data.watchedFilePath || '');
      setPdfExists(data.pdfExists);
      
      // If the PDF was updated, increment pdfKey to force iframe to reload
      if (data.lastUpdated && data.lastUpdated !== lastUpdated) {
        console.log(`%c[Frontend] PDF update detected! Old timestamp: ${lastUpdated} -> New: ${data.lastUpdated}. Cache-busting PDF iframe.`, 'color: #3b82f6; font-weight: 500;');
        setLastUpdated(data.lastUpdated);
        setPdfKey(prev => prev + 1);
      }
    } catch (err) {
      if (serverOnline) {
        console.error('%c[Frontend] Lost connection to backend server!', 'color: #ef4444; font-weight: bold;', err.message);
      }
      setServerOnline(false);
      setIsWatching(false);
    }
  };

  // Start the file watcher
  const startWatcher = async (filePath) => {
    console.log(`[Frontend] Sending request to START auto-sync watcher for path: "${filePath}"`);
    try {
      const response = await fetch(`${API_BASE}/api/watch/start`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ filePath })
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to start watcher');
      }
      console.log('%c[Frontend] Watcher started successfully on backend! Log: ' + data.message, 'color: #10b981;');
      await checkStatus();
    } catch (err) {
      console.error('[Frontend] Failed to start watcher on backend:', err.message);
      alert(`Error starting watcher: ${err.message}`);
    }
  };

  // Stop the file watcher
  const stopWatcher = async () => {
    console.log('[Frontend] Sending request to STOP active watcher...');
    try {
      const response = await fetch(`${API_BASE}/api/watch/stop`, {
        method: 'POST'
      });
      if (!response.ok) throw new Error('Failed to stop watcher');
      console.log('%c[Frontend] Watcher stopped successfully on backend.', 'color: #f59e0b;');
      await checkStatus();
    } catch (err) {
      console.error('[Frontend] Failed to stop watcher:', err.message);
      alert(`Error stopping watcher: ${err.message}`);
    }
  };

  // Manual trigger to reload PDF iframe
  const reloadPdf = () => {
    console.log('[Frontend] Manual PDF iframe refresh triggered. Cache-busting key incremented.');
    setPdfKey(prev => prev + 1);
  };

  // Handlers for successful upload
  const handleUploadSuccess = () => {
    console.log('%c[Frontend] Manual upload completed. Updating viewport status.', 'color: #10b981;');
    checkStatus();
  };

  // On mount: Check status immediately, then set interval
  useEffect(() => {
    checkStatus();

    console.log(`[Frontend] Initialized backend status polling to ${API_BASE} (every 2000ms)`);
    const statusInterval = setInterval(() => {
      checkStatus();
    }, 2000); // Poll status every 2 seconds

    return () => {
      console.log('[Frontend] Cleaning up backend status polling loop');
      clearInterval(statusInterval);
    };
  }, [lastUpdated]); // Include lastUpdated so the closure updates its reference

  return (
    <div className="app-container">
      {/* Top Header */}
      <Header 
        isWatching={isWatching} 
        watchedFilePath={watchedFilePath} 
        serverOnline={serverOnline} 
      />

      {/* Connection Offline Indicator */}
      {!serverOnline && (
        <div style={{
          backgroundColor: 'rgba(239, 68, 68, 0.1)',
          border: '1px solid rgba(239, 68, 68, 0.3)',
          borderRadius: '8px',
          padding: '0.75rem 1rem',
          fontSize: '0.8rem',
          color: '#fca5a5',
          textAlign: 'center',
          fontWeight: 500
        }}>
          ⚠️ Backend server disconnected. Make sure backend is running (`npm start` inside `backend/` folder on port 5000).
        </div>
      )}

      {/* Main Grid Dashboard */}
      <main className="dashboard-grid">
        {/* Left Column - Controls & Upload */}
        <section style={{ display: 'flex', flexDirection: 'column' }}>
          <FileControl
            isWatching={isWatching}
            watchedFilePath={watchedFilePath}
            startWatcher={startWatcher}
            stopWatcher={stopWatcher}
            serverOnline={serverOnline}
            onUploadSuccess={handleUploadSuccess}
            apiBase={API_BASE}
          />
        </section>

        {/* Center Column - PDF Viewport */}
        <section className="pdf-preview-col">
          <PdfPreview
            pdfExists={pdfExists}
            lastUpdated={lastUpdated}
            pdfKey={pdfKey}
            reloadPdf={reloadPdf}
            apiBase={API_BASE}
            watchedFilePath={watchedFilePath}
          />
        </section>

        {/* Right Column - Social Feed Mockups */}
        <section>
          <Simulators
            isWatching={isWatching}
            watchedFilePath={watchedFilePath}
            lastUpdated={lastUpdated}
            pdfExists={pdfExists}
            apiBase={API_BASE}
          />
        </section>
      </main>
    </div>
  );
}
