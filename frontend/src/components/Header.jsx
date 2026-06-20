import React from 'react';
import { RefreshCw, Radio, HardDrive } from 'lucide-react';

export default function Header({ isWatching, watchedFilePath, serverOnline }) {
  const fileName = watchedFilePath ? watchedFilePath.split(/[\\/]/).pop() : null;

  return (
    <header className="glass-card" style={{ padding: '1rem 1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <div style={{ 
          background: 'linear-gradient(135deg, var(--color-primary), var(--color-success))', 
          width: '40px', 
          height: '40px', 
          borderRadius: '10px', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center',
          boxShadow: '0 4px 12px rgba(59, 130, 246, 0.3)'
        }}>
          <RefreshCw size={20} color="white" />
        </div>
        <div>
          <h1 style={{ fontSize: '1.25rem', fontWeight: 700, letterSpacing: '-0.025em', background: 'linear-gradient(90deg, #ffffff, #94a3b8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            PDF Updates
          </h1>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Automated DOCX to PDF Router</p>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        {/* Server Connection Badge */}
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: '0.5rem', 
          background: 'rgba(255, 255, 255, 0.03)', 
          padding: '0.4rem 0.8rem', 
          borderRadius: '20px',
          border: '1px solid rgba(255, 255, 255, 0.05)',
          fontSize: '0.8rem'
        }}>
          <div style={{ 
            width: '8px', 
            height: '8px', 
            borderRadius: '50%', 
            backgroundColor: serverOnline ? 'var(--color-success)' : 'var(--color-danger)'
          }} className={serverOnline ? 'animate-pulse-teal' : ''} />
          <span style={{ color: 'var(--text-muted)' }}>Server:</span>
          <span style={{ fontWeight: 600, color: serverOnline ? '#ffffff' : 'var(--text-dark)' }}>
            {serverOnline ? 'Online' : 'Offline'}
          </span>
        </div>

        {/* Watcher Status Badge */}
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: '0.5rem', 
          background: isWatching ? 'rgba(16, 185, 129, 0.06)' : 'rgba(255, 255, 255, 0.03)', 
          padding: '0.4rem 0.8rem', 
          borderRadius: '20px',
          border: isWatching ? '1px solid rgba(16, 185, 129, 0.15)' : '1px solid rgba(255, 255, 255, 0.05)',
          fontSize: '0.8rem'
        }}>
          <Radio size={14} className={isWatching ? 'animate-pulse-teal' : ''} style={{ color: isWatching ? 'var(--color-success)' : 'var(--text-muted)' }} />
          <span style={{ color: 'var(--text-muted)' }}>Auto-Sync:</span>
          <span style={{ fontWeight: 600, color: isWatching ? 'var(--color-success)' : 'var(--text-dark)' }}>
            {isWatching ? 'Active' : 'Idle'}
          </span>
        </div>

        {isWatching && fileName && (
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '0.35rem', 
            background: 'rgba(59, 130, 246, 0.06)', 
            padding: '0.4rem 0.8rem', 
            borderRadius: '20px',
            border: '1px solid rgba(59, 130, 246, 0.15)',
            fontSize: '0.8rem',
            maxWidth: '240px',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap'
          }}>
            <HardDrive size={14} style={{ color: 'var(--color-primary)' }} />
            <span style={{ color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              Watching: <strong style={{ color: '#ffffff' }}>{fileName}</strong>
            </span>
          </div>
        )}
      </div>
    </header>
  );
}
