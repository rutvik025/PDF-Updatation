import React, { useState, useRef, useEffect } from 'react';
import { Upload, HardDrive, Play, Square, CheckCircle2, AlertCircle, Loader, RefreshCw } from 'lucide-react';

export default function FileControl({ 
  isWatching, 
  watchedFilePath, 
  startWatcher, 
  stopWatcher, 
  serverOnline, 
  onUploadSuccess,
  apiBase
}) {
  const [filePathInput, setFilePathInput] = useState('');
  const [availableFiles, setAvailableFiles] = useState([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState(null);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [loadingFiles, setLoadingFiles] = useState(false);
  
  const fileInputRef = useRef(null);

  // Fetch DOCX files in workspace root
  const fetchAvailableDocs = async (silent = false) => {
    if (!serverOnline) return;
    if (!silent) setLoadingFiles(true);
    try {
      const response = await fetch(`${apiBase}/api/documents`);
      if (!response.ok) throw new Error('Failed to list files');
      const data = await response.json();
      const files = data.files || [];
      
      // Check if a new file has been added since our last check
      let newlyAdded = null;
      if (availableFiles.length > 0) {
        newlyAdded = files.find(file => !availableFiles.includes(file));
      }
      
      setAvailableFiles(files);
      
      if (newlyAdded) {
        console.log(`[Frontend] New document detected in folder: ${newlyAdded}. Selecting automatically.`);
        setFilePathInput(newlyAdded);
      } else if (files.length > 0) {
        // If currently watching a file, make sure it matches the selection
        if (isWatching && watchedFilePath) {
          const currentFileName = watchedFilePath.split(/[\\/]/).pop();
          if (files.includes(currentFileName)) {
            setFilePathInput(currentFileName);
            return;
          }
        }
        // Otherwise, if the state is empty or not in the list, select the first available
        if (!filePathInput || !files.includes(filePathInput)) {
          setFilePathInput(files[0]);
        }
      }
    } catch (err) {
      console.error('Error listing docx files:', err);
    } finally {
      if (!silent) setLoadingFiles(false);
    }
  };

  // Initial fetch on connection status change
  useEffect(() => {
    fetchAvailableDocs();
  }, [apiBase, serverOnline]);

  // Background polling loop (every 3 seconds) to detect new file additions automatically
  useEffect(() => {
    if (!serverOnline) return;
    
    const interval = setInterval(() => {
      // Pass true for silent fetch so it doesn't show loading spinner on background polls
      fetchAvailableDocs(true);
    }, 3000);

    return () => clearInterval(interval);
  }, [apiBase, serverOnline, availableFiles, filePathInput, isWatching, watchedFilePath]);

  // Sync selection with watchedFilePath if changed externally
  useEffect(() => {
    if (isWatching && watchedFilePath) {
      const currentFileName = watchedFilePath.split(/[\\/]/).pop();
      setFilePathInput(currentFileName);
    }
  }, [isWatching, watchedFilePath]);

  // Handle watch toggle
  const handleWatchToggle = async () => {
    if (isWatching) {
      await stopWatcher();
    } else {
      if (!filePathInput) {
        alert('Please select a valid .docx file from the list.');
        return;
      }
      await startWatcher(filePathInput);
    }
  };

  // Drag handlers
  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.name.endsWith('.docx')) {
        await handleFileUpload(file);
      } else {
        setUploadError('Only Microsoft Word (.docx) files are supported.');
      }
    }
  };

  const handleFileSelect = async (e) => {
    if (e.target.files && e.target.files[0]) {
      await handleFileUpload(e.target.files[0]);
    }
  };

  // Upload runner
  const handleFileUpload = async (file) => {
    setIsUploading(true);
    setUploadError(null);
    setUploadSuccess(false);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch(`${apiBase}/api/upload`, {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.details || data.error || 'Failed to convert document.');
      }

      setUploadSuccess(true);
      if (onUploadSuccess) onUploadSuccess();
      
      // Auto-refresh the dropdown list in case they uploaded a new document to the root directory
      fetchAvailableDocs();

      // Auto reset success state after 4s
      setTimeout(() => {
        setUploadSuccess(false);
      }, 4000);

    } catch (err) {
      setUploadError(err.message);
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      
      {/* 1. File Watcher Section */}
      <div className="glass-card">
        <h2 style={{ fontSize: '1rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.85rem' }}>
          <HardDrive size={18} style={{ color: 'var(--color-primary)' }} />
          Local Auto-Sync Watcher
        </h2>

        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.75rem', lineHeight: 1.4 }}>
          Select a Word file from the dropdown. The server monitors saves and automatically compiles to PDF in real-time.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1rem' }}>
          {/* Dropdown with Refresh button */}
          <div style={{ display: 'flex', gap: '0.5rem', width: '100%' }}>
            {availableFiles.length === 0 ? (
              <div style={{
                flexGrow: 1,
                padding: '0.75rem',
                borderRadius: '8px',
                backgroundColor: 'rgba(239, 68, 68, 0.05)',
                border: '1px solid rgba(239, 68, 68, 0.15)',
                color: '#fca5a5',
                fontSize: '0.8rem',
                textAlign: 'center'
              }}>
                No .docx files found in project root folder.
              </div>
            ) : (
              <select
                value={filePathInput}
                onChange={(e) => setFilePathInput(e.target.value)}
                disabled={isWatching || !serverOnline}
                style={{
                  flexGrow: 1,
                  padding: '0.75rem',
                  borderRadius: '8px',
                  backgroundColor: 'rgba(255, 255, 255, 0.03)',
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                  color: 'var(--text-main)',
                  fontSize: '0.85rem',
                  outline: 'none',
                  cursor: isWatching ? 'not-allowed' : 'pointer'
                }}
              >
                {availableFiles.map((file) => (
                  <option key={file} value={file} style={{ backgroundColor: '#0f172a', color: '#ffffff' }}>
                    {file}
                  </option>
                ))}
              </select>
            )}

            <button
              onClick={() => fetchAvailableDocs(false)}
              disabled={isWatching || !serverOnline || loadingFiles}
              style={{
                width: '42px',
                borderRadius: '8px',
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                color: 'var(--text-muted)',
                cursor: (isWatching || !serverOnline) ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}
              title="Scan project folder for files"
            >
              <RefreshCw size={14} className={loadingFiles ? 'animate-spin' : ''} style={{ animation: loadingFiles ? 'spin 1s linear infinite' : 'none' }} />
            </button>
          </div>

          {availableFiles.length === 0 && (
            <p style={{ fontSize: '0.65rem', color: 'var(--color-warning)', fontStyle: 'italic', marginTop: '-4px' }}>
              * Place your Word documents directly in the project folder <strong>D:\PDF_Updatation</strong> to list them here.
            </p>
          )}

          <button 
            onClick={handleWatchToggle}
            disabled={!serverOnline || availableFiles.length === 0}
            className={`btn ${isWatching ? 'btn-danger' : 'btn-primary'}`}
          >
            {isWatching ? (
              <>
                <Square size={16} fill="white" /> Stop Auto-Sync
              </>
            ) : (
              <>
                <Play size={16} fill="white" /> Start Auto-Sync
              </>
            )}
          </button>
        </div>
      </div>

      {/* 2. Manual Upload Section */}
      <div className="glass-card">
        <h2 style={{ fontSize: '1rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
          <Upload size={18} style={{ color: 'var(--color-success)' }} />
          Manual DOCX Upload
        </h2>

        <div 
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          onClick={() => !isUploading && fileInputRef.current.click()}
          style={{
            border: dragActive 
              ? '2px dashed var(--color-primary)' 
              : '1px dashed rgba(255, 255, 255, 0.15)',
            backgroundColor: dragActive 
              ? 'rgba(59, 130, 246, 0.03)' 
              : 'rgba(255, 255, 255, 0.01)',
            borderRadius: '12px',
            padding: '1.75rem 1rem',
            textAlign: 'center',
            cursor: isUploading ? 'not-allowed' : 'pointer',
            position: 'relative',
            overflow: 'hidden'
          }}
        >
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileSelect} 
            accept=".docx" 
            style={{ display: 'none' }} 
            disabled={isUploading || !serverOnline}
          />
          
          {isUploading ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
              <Loader className="animate-spin" size={24} style={{ color: 'var(--color-primary)', animation: 'spin 1.5s linear infinite' }} />
              <span style={{ fontSize: '0.8rem', fontWeight: 500 }}>Converting to PDF...</span>
            </div>
          ) : uploadSuccess ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.35rem' }}>
              <CheckCircle2 size={24} style={{ color: 'var(--color-success)' }} />
              <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-success)' }}>PDF Updated!</span>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
              <Upload size={24} style={{ color: 'var(--text-muted)' }} />
              <div>
                <p style={{ fontSize: '0.8rem', fontWeight: 500 }}>
                  Drag & Drop file or <span style={{ color: 'var(--color-primary)' }}>browse</span>
                </p>
                <p style={{ fontSize: '0.65rem', color: 'var(--text-dark)', marginTop: '4px' }}>Supports .docx (Word) files only</p>
              </div>
            </div>
          )}
        </div>

        {uploadError && (
          <div style={{ 
            marginTop: '0.75rem', 
            padding: '0.6rem 0.8rem', 
            borderRadius: '6px', 
            backgroundColor: 'rgba(239, 68, 68, 0.06)',
            border: '1px solid rgba(239, 68, 68, 0.15)',
            display: 'flex',
            alignItems: 'flex-start',
            gap: '0.5rem',
            fontSize: '0.75rem',
            color: '#fda4af'
          }}>
            <AlertCircle size={14} style={{ flexShrink: 0, marginTop: '2px', color: 'var(--color-danger)' }} />
            <span>{uploadError}</span>
          </div>
        )}
      </div>

      {/* CSS Spin definition */}
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
