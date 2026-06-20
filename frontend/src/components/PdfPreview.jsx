import React, { useState } from 'react';
import { FileText, Copy, Check, Download, ExternalLink, RefreshCcw, Loader } from 'lucide-react';

export default function PdfPreview({ pdfExists, lastUpdated, pdfKey, reloadPdf, apiBase, watchedFilePath }) {
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const shareableUrl = `${apiBase}/api/pdf/latest`;

  const copyShareableLink = () => {
    navigator.clipboard.writeText(shareableUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getFormattedTime = (isoString) => {
    if (!isoString) return 'Never';
    const date = new Date(isoString);
    return date.toLocaleTimeString() + ' (' + date.toLocaleDateString() + ')';
  };

  const handleDownload = async () => {
    const docName = watchedFilePath 
      ? watchedFilePath.split(/[\\/]/).pop().replace('.docx', '.pdf') 
      : 'latest.pdf';

    setDownloading(true);
    
    // Check if the browser supports the modern File System Access API
    if ('showSaveFilePicker' in window) {
      try {
        console.log(`[Frontend] Fetching PDF data for download: ${shareableUrl}`);
        const response = await fetch(`${shareableUrl}?k=${pdfKey}`);
        if (!response.ok) throw new Error('Failed to download PDF stream');
        const blob = await response.blob();

        console.log('[Frontend] Opening native save file picker...');
        const handle = await window.showSaveFilePicker({
          suggestedName: docName,
          types: [{
            description: 'PDF Document',
            accept: { 'application/pdf': ['.pdf'] }
          }]
        });

        console.log('[Frontend] Writing PDF data to destination...');
        const writable = await handle.createWritable();
        await writable.write(blob);
        await writable.close();
        console.log('[Frontend] Overwritten / saved successfully.');
      } catch (err) {
        if (err.name !== 'AbortError') {
          console.error('File System Access API failed, falling back:', err);
          // Fallback to standard anchor download in a new window
          window.open(`${shareableUrl}?download=true&k=${pdfKey}`, '_blank');
        } else {
          console.log('[Frontend] User cancelled the save operation.');
        }
      } finally {
        setDownloading(false);
      }
    } else {
      // Standard browser download fallback
      console.log('[Frontend] File System Access API not supported, falling back to standard download.');
      const link = document.createElement('a');
      link.href = `${shareableUrl}?download=true&k=${pdfKey}`;
      link.download = docName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setDownloading(false);
    }
  };

  return (
    <div className="glass-card" style={{ height: '100%', display: 'flex', flexDirection: 'column', gap: '1rem', minHeight: '600px' }}>
      
      {/* Header Info */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255, 255, 255, 0.05)', paddingBottom: '0.75rem' }}>
        <div>
          <h2 style={{ fontSize: '1rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <FileText size={18} style={{ color: 'var(--color-primary)' }} />
            Active PDF Viewport
          </h2>
          <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
            Last Synced: <strong style={{ color: '#ffffff' }}>{getFormattedTime(lastUpdated)}</strong>
          </span>
        </div>

        {pdfExists && (
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button 
              onClick={reloadPdf}
              style={{
                background: 'rgba(255, 255, 255, 0.05)',
                border: 'none',
                borderRadius: '6px',
                width: '32px',
                height: '32px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                color: 'var(--text-muted)'
              }}
              title="Refresh Viewer"
              onMouseEnter={(e) => e.target.style.color = '#ffffff'}
              onMouseLeave={(e) => e.target.style.color = 'var(--text-muted)'}
            >
              <RefreshCcw size={14} />
            </button>
            <button 
              onClick={copyShareableLink}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
                fontSize: '0.75rem',
                padding: '0 0.75rem',
                borderRadius: '6px',
                border: '1px solid rgba(59, 130, 246, 0.2)',
                backgroundColor: copied ? 'rgba(16, 185, 129, 0.1)' : 'rgba(59, 130, 246, 0.06)',
                color: copied ? 'var(--color-success)' : 'var(--color-primary)',
                cursor: 'pointer',
                fontWeight: 600
              }}
            >
              {copied ? (
                <>
                  <Check size={12} /> Copied!
                </>
              ) : (
                <>
                  <Copy size={12} /> Copy Shareable Link
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {/* Main Viewport Content */}
      <div style={{ flexGrow: 1, position: 'relative', display: 'flex', flexDirection: 'column', backgroundColor: '#030712', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.05)', overflow: 'hidden' }}>
        {pdfExists ? (
          <iframe
            key={pdfKey} // Triggers iframe reload when key increments
            src={`${shareableUrl}?k=${pdfKey}`}
            style={{
              width: '100%',
              height: '100%',
              border: 'none',
              backgroundColor: '#1e1e1e'
            }}
            title="Latest Converted PDF"
          />
        ) : (
          <div style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '1rem',
            padding: '2rem',
            textAlign: 'center'
          }}>
            <div style={{
              width: '64px',
              height: '64px',
              borderRadius: '50%',
              backgroundColor: 'rgba(255, 255, 255, 0.02)',
              border: '1px dashed rgba(255, 255, 255, 0.1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--text-dark)',
              marginBottom: '0.5rem'
            }}>
              <FileText size={28} />
            </div>
            <div>
              <h3 style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-main)' }}>No PDF Document Active</h3>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px', maxWidth: '280px', margin: '4px auto 0 auto', lineHeight: 1.4 }}>
                Watch a local Word document or upload a DOCX file to compile and host your first PDF.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Footer Actions */}
      {pdfExists && (
        <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.25rem' }}>
          <button 
            onClick={handleDownload}
            disabled={downloading}
            className="btn btn-secondary" 
            style={{ flexGrow: 1 }}
          >
            {downloading ? (
              <Loader className="animate-spin" size={14} style={{ animation: 'spin 1.5s linear infinite' }} />
            ) : (
              <Download size={14} />
            )}
            {downloading ? 'Saving File...' : 'Download PDF File'}
          </button>
          <a 
            href={shareableUrl} 
            target="_blank" 
            rel="noopener noreferrer" 
            className="btn btn-secondary" 
            style={{ textDecoration: 'none', width: 'auto', padding: '0.75rem' }}
          >
            <ExternalLink size={14} />
          </a>
        </div>
      )}
    </div>
  );
}
