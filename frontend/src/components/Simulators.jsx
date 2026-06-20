import React, { useState, useEffect } from 'react';
import { Send, FileText, Download, MessageSquare, Mail, CheckCircle2, ChevronRight, User } from 'lucide-react';

const LinkedinIcon = ({ size = 14, ...props }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    width={size} 
    height={size} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    {...props}
  >
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
    <rect width="4" height="12" x="2" y="9" />
    <circle cx="4" cy="4" r="2" />
  </svg>
);

export default function Simulators({ isWatching, watchedFilePath, lastUpdated, pdfExists, apiBase }) {
  const [activeTab, setActiveTab] = useState('linkedin');
  const [flash, setFlash] = useState(false);

  const docName = watchedFilePath 
    ? watchedFilePath.split(/[\\/]/).pop().replace('.docx', '.pdf') 
    : 'document.pdf';

  // Trigger flash effect when lastUpdated changes
  useEffect(() => {
    if (lastUpdated) {
      setFlash(true);
      const timer = setTimeout(() => setFlash(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [lastUpdated]);

  const getRelativeTime = (isoString) => {
    if (!isoString) return 'Just now';
    const date = new Date(isoString);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="glass-card" style={{ height: '100%', display: 'flex', flexDirection: 'column', gap: '1rem', minHeight: '600px' }}>
      
      {/* Header and Tab Buttons */}
      <div>
        <h2 style={{ fontSize: '1rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
          <MessageSquare size={18} style={{ color: 'var(--color-warning)' }} />
          Social Feed Simulators
        </h2>
        
        {/* Navigation Tabs */}
        <div style={{ 
          display: 'flex', 
          background: 'rgba(255, 255, 255, 0.03)', 
          padding: '4px', 
          borderRadius: '8px',
          border: '1px solid rgba(255, 255, 255, 0.05)'
        }}>
          <button 
            onClick={() => setActiveTab('linkedin')}
            style={{
              flexGrow: 1,
              padding: '0.5rem',
              borderRadius: '6px',
              border: 'none',
              cursor: 'pointer',
              fontWeight: 600,
              fontSize: '0.75rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.35rem',
              backgroundColor: activeTab === 'linkedin' ? '#0077b5' : 'transparent',
              color: activeTab === 'linkedin' ? '#ffffff' : 'var(--text-muted)'
            }}
          >
            <LinkedinIcon size={14} /> LinkedIn
          </button>
          <button 
            onClick={() => setActiveTab('email')}
            style={{
              flexGrow: 1,
              padding: '0.5rem',
              borderRadius: '6px',
              border: 'none',
              cursor: 'pointer',
              fontWeight: 600,
              fontSize: '0.75rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.35rem',
              backgroundColor: activeTab === 'email' ? 'var(--color-primary)' : 'transparent',
              color: activeTab === 'email' ? '#ffffff' : 'var(--text-muted)'
            }}
          >
            <Mail size={14} /> Email
          </button>
        </div>
      </div>

      {/* Simulator Viewport */}
      <div style={{ flexGrow: 1, display: 'flex', flexDirection: 'column', backgroundColor: '#070a13', borderRadius: '12px', border: '1px solid rgba(255, 255, 255, 0.05)', overflow: 'hidden' }}>
        
        {/* 2. LINKEDIN SIMULATOR */}
        {activeTab === 'linkedin' && (
          <div style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '1rem', flexGrow: 1, overflowY: 'auto' }}>
            
            {/* Post Wrapper */}
            <div style={{ 
              backgroundColor: '#1d2226', 
              borderRadius: '8px', 
              border: flash ? '2px solid #0077b5' : '1px solid rgba(255, 255, 255, 0.05)',
              padding: '0.85rem',
              boxShadow: flash ? '0 0 15px rgba(0, 119, 181, 0.4)' : 'none',
              transition: 'all 0.2s ease'
            }}
            className={flash ? 'flash-updated' : ''}
            >
              {/* Profile Card */}
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginBottom: '0.75rem' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: 'rgba(255, 255, 255, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', fontWeight: 'bold' }}>
                  ME
                </div>
                <div>
                  <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'white' }}>Your Name</div>
                  <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Software Engineer | Builder</div>
                  <div style={{ fontSize: '0.6rem', color: 'var(--text-dark)' }}>Live Sync Active • {getRelativeTime(lastUpdated)}</div>
                </div>
              </div>

              {/* Post Body Text */}
              <p style={{ fontSize: '0.75rem', color: '#e9edef', marginBottom: '0.75rem', lineHeight: 1.4 }}>
                🚀 I've set up my documentation so it stays synchronized in real time. Whenever I save my local Word file, the PDF at this link automatically updates!
                <br /><br />
                Check out the live document here: <span style={{ color: '#70b5f9', cursor: 'pointer' }}>{apiBase}/api/pdf/latest</span>
              </p>

              {/* LinkedIn Document Embed Card */}
              <div style={{ 
                border: '1px solid rgba(255, 255, 255, 0.08)', 
                borderRadius: '6px', 
                backgroundColor: '#15191c', 
                overflow: 'hidden' 
              }}>
                <div style={{ 
                  padding: '0.6rem 0.8rem', 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center',
                  borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
                  backgroundColor: '#1c2024'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', overflow: 'hidden' }}>
                    <FileText size={16} style={{ color: '#0077b5', flexShrink: 0 }} />
                    <span style={{ fontSize: '0.7rem', fontWeight: 600, color: 'white', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                      {pdfExists ? docName : 'Document-Awaiting-Upload.pdf'}
                    </span>
                  </div>
                  <span style={{ fontSize: '0.6rem', color: 'var(--text-dark)' }}>1 page</span>
                </div>
                
                {/* Visual mock showing a PDF thumbnail page */}
                <div style={{ height: '140px', backgroundColor: '#0d1117', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: '0.5rem', position: 'relative' }}>
                  {pdfExists ? (
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                      <div style={{ width: '45px', height: '60px', backgroundColor: 'white', borderRadius: '3px', boxShadow: '0 4px 8px rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <div style={{ width: '70%', height: '2px', backgroundColor: '#e2e8f0', margin: '2px 0' }} />
                        <div style={{ width: '50%', height: '2px', backgroundColor: '#e2e8f0', margin: '2px 0' }} />
                      </div>
                      <span style={{ fontSize: '0.65rem', color: '#10b981', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '2px', marginTop: '6px' }}>
                        <CheckCircle2 size={10} /> Live Copy Synced
                      </span>
                    </div>
                  ) : (
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-dark)', fontStyle: 'italic' }}>Awaiting PDF Conversion...</span>
                  )}
                  
                  {/* Hover Overlay download */}
                  <div style={{ position: 'absolute', bottom: '8px', right: '8px', width: '28px', height: '28px', borderRadius: '50%', backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', cursor: 'pointer' }}>
                    <Download size={12} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 3. EMAIL SIMULATOR */}
        {activeTab === 'email' && (
          <div style={{ display: 'flex', flexDirection: 'column', height: '100%', flexGrow: 1 }}>
            {/* Email Title Bar */}
            <div style={{ backgroundColor: '#181b22', padding: '0.75rem 1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255, 255, 255, 0.05)' }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'white' }}>Live Resume Link (Sent Email)</span>
              <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Inbox</span>
            </div>

            {/* Email Metadata */}
            <div style={{ padding: '0.75rem 1rem', borderBottom: '1px solid rgba(255, 255, 255, 0.03)', display: 'flex', flexDirection: 'column', gap: '0.35rem', fontSize: '0.7rem' }}>
              <div><span style={{ color: 'var(--text-dark)' }}>From:</span> <span style={{ color: 'white' }}>me@example.com</span></div>
              <div><span style={{ color: 'var(--text-dark)' }}>To:</span> <span style={{ color: 'white' }}>hr-recruiter@company.com</span></div>
              <div><span style={{ color: 'var(--text-dark)' }}>Subject:</span> <span style={{ color: '#ffffff', fontWeight: 600 }}>Updated Document - Live Router</span></div>
            </div>

            {/* Email Body */}
            <div style={{ 
              padding: '1rem', 
              flexGrow: 1, 
              fontSize: '0.75rem', 
              lineHeight: 1.5, 
              color: '#d1d5db',
              border: flash ? '2px solid var(--color-primary)' : '2px solid transparent',
              boxShadow: flash ? '0 0 15px rgba(59, 130, 246, 0.4)' : 'none',
              transition: 'all 0.2s ease',
              backgroundColor: '#0a0d16'
            }}
            className={flash ? 'flash-updated' : ''}
            >
              <p style={{ marginBottom: '0.75rem' }}>Hi Team,</p>
              
              <p style={{ marginBottom: '0.75rem' }}>
                I have updated my portfolio details. Please check the latest PDF file directly using the following live-updating link. This link is connected to my auto-sync router, so it will always fetch my most recent saves:
              </p>
              
              <p style={{ marginBottom: '1.25rem' }}>
                🔗 Live Link: <a href={`${apiBase}/api/pdf/latest`} target="_blank" rel="noreferrer" style={{ color: 'var(--color-primary)', textDecoration: 'none', fontWeight: 600 }}>{apiBase}/api/pdf/latest</a>
              </p>

              {/* Dynamic Email Link Preview Box */}
              <div style={{ 
                border: '1px solid rgba(255, 255, 255, 0.05)', 
                borderRadius: '6px', 
                padding: '0.5rem', 
                display: 'inline-flex', 
                alignItems: 'center', 
                gap: '0.75rem',
                backgroundColor: 'rgba(255,255,255,0.02)',
                maxWidth: '300px'
              }}>
                <div style={{ width: '32px', height: '32px', backgroundColor: '#e24c3b', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <FileText size={16} color="white" />
                </div>
                <div style={{ overflow: 'hidden' }}>
                  <div style={{ fontWeight: 600, color: 'white', fontSize: '0.7rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {pdfExists ? docName : 'Document-Awaiting-Upload.pdf'}
                  </div>
                  <div style={{ color: 'var(--text-dark)', fontSize: '0.6rem' }}>
                    {pdfExists ? '124 KB • Dynamic Link' : 'No upload yet'}
                  </div>
                </div>
              </div>

              <p style={{ marginTop: '1.25rem' }}>Best regards,<br />Candidate</p>
            </div>
          </div>
        )}
      </div>

      <div style={{ padding: '0 0.5rem', fontSize: '0.65rem', color: 'var(--text-dark)', display: 'flex', alignItems: 'center', gap: '4px' }}>
        <span>* Simulators reflect changes via link updates in real-time.</span>
      </div>
    </div>
  );
}
