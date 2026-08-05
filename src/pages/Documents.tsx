import React, { useState } from 'react';
import { 
  FileText, 
  Upload, 
  Trash2, 
  Download, 
  Cloud, 
  Lock, 
  Eye, 
  Folder, 
  Award,
  BookOpen, 
  ShieldAlert, 
  Activity
} from 'lucide-react';
import type { LifeOSData } from '../db/db';

interface DocumentsProps {
  data: LifeOSData;
  setData: (data: LifeOSData) => void;
  awardXp: (xp: number, message: string) => void;
}

interface DocumentItem {
  id: string;
  name: string;
  category: 'resume' | 'certificate' | 'marksheet' | 'identity' | 'medical';
  uploadedAt: string;
  size: string;
  locked: boolean;
}

export const Documents: React.FC<DocumentsProps> = ({ data, setData, awardXp }) => {
  const todayStr = new Date().toISOString().split('T')[0];

  // Initial document vault state
  const [documents, setDocuments] = useState<DocumentItem[]>([
    { id: 'doc_1', name: 'Software_Engineer_Internship_Resume_v4.pdf', category: 'resume', uploadedAt: todayStr, size: '240 KB', locked: false },
    { id: 'doc_2', name: 'AWS_Solutions_Architect_Certificate.pdf', category: 'certificate', uploadedAt: todayStr, size: '1.2 MB', locked: true },
    { id: 'doc_3', name: 'Master_Computer_Applications_Semester_1.pdf', category: 'marksheet', uploadedAt: '2026-06-15', size: '3.4 MB', locked: true },
    { id: 'doc_4', name: 'Government_National_Identity_Card.pdf', category: 'identity', uploadedAt: '2026-05-10', size: '512 KB', locked: true },
    { id: 'doc_5', name: 'Biometrics_Thyroid_Blood_Report.pdf', category: 'medical', uploadedAt: '2026-07-20', size: '1.5 MB', locked: false }
  ]);

  const [activeFilter, setActiveFilter] = useState<DocumentItem['category'] | 'all'>('all');
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [docName, setDocName] = useState('');
  const [docCat, setDocCat] = useState<DocumentItem['category']>('resume');
  const [isSecure, setIsSecure] = useState(true);

  // Storage metrics (simulated)
  const totalStorageGb = 15;
  const usedStorageGb = 4.2;
  const storagePercent = Math.round((usedStorageGb / totalStorageGb) * 100);

  // Filter documents
  const filteredDocs = activeFilter === 'all' 
    ? documents 
    : documents.filter(d => d.category === activeFilter);

  // Upload document handler
  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!docName.trim()) return;

    const newDoc: DocumentItem = {
      id: `doc_${Date.now()}`,
      name: docName.endsWith('.pdf') ? docName : `${docName}.pdf`,
      category: docCat,
      uploadedAt: todayStr,
      size: `${Math.round(Math.random() * 4 + 1)} MB`,
      locked: isSecure
    };

    setDocuments(prev => [newDoc, ...prev]);
    setShowUploadModal(false);
    setDocName('');
    awardXp(25, `Uploaded new vault document: ${docName}`);
  };

  // Delete document handler
  const handleDeleteDoc = (id: string, name: string) => {
    setDocuments(prev => prev.filter(d => d.id !== id));
    awardXp(10, `Removed document: ${name}`);
  };

  // Get icon based on category
  const getDocCatIcon = (cat: DocumentItem['category']) => {
    switch (cat) {
      case 'resume': return <FileText size={18} color="var(--primary)" />;
      case 'certificate': return <Award size={18} color="var(--secondary)" />;
      case 'marksheet': return <BookOpen size={18} color="var(--warning)" />;
      case 'identity': return <ShieldAlert size={18} color="var(--accent)" />;
      case 'medical': return <Activity size={18} color="var(--danger)" />;
      default: return <Folder size={18} color="#fff" />;
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* Header Banner */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: 800 }}>Documents Vault</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Securely encrypt and index academic, medical, and personal cloud storage
          </p>
        </div>

        <button 
          onClick={() => setShowUploadModal(true)}
          className="btn btn-primary hover-lift"
          style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
        >
          <Upload size={16} />
          <span>Upload Document</span>
        </button>
      </div>

      {/* Cloud Storage Telemetry Card */}
      <div className="glass-card" style={{ padding: '20px', border: '1px solid rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', gap: '24px' }}>
        <div style={{
          width: '56px', height: '56px', borderRadius: '50%', background: 'rgba(59,130,246,0.1)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid rgba(59,130,246,0.2)'
        }}>
          <Cloud size={28} color="var(--primary)" />
        </div>
        
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '8px' }}>
            <span>Cloud Vault Storage Telemetry</span>
            <strong>{usedStorageGb} GB of {totalStorageGb} GB used ({storagePercent}%)</strong>
          </div>
          <div style={{ height: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px', overflow: 'hidden' }}>
            <div style={{ width: `${storagePercent}%`, height: '100%', background: 'var(--grad-primary)', borderRadius: '4px' }} />
          </div>
        </div>
      </div>

      {/* Filter Categories */}
      <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '4px' }}>
        {[
          { id: 'all', label: 'All Vault' },
          { id: 'resume', label: 'Resumes' },
          { id: 'certificate', label: 'Certificates' },
          { id: 'marksheet', label: 'Mark Sheets' },
          { id: 'identity', label: 'Identities' },
          { id: 'medical', label: 'Medical Reports' }
        ].map(filter => (
          <button
            key={filter.id}
            onClick={() => setActiveFilter(filter.id as any)}
            className={`btn ${activeFilter === filter.id ? 'btn-primary' : 'btn-secondary'}`}
            style={{ padding: '8px 16px', borderRadius: '8px', fontSize: '0.8rem' }}
          >
            {filter.label}
          </button>
        ))}
      </div>

      {/* Vault Grid */}
      <div className="grid-2">
        {filteredDocs.map(doc => (
          <div 
            key={doc.id} 
            className="glass-card hover-lift" 
            style={{
              padding: '16px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              border: '1px solid rgba(255,255,255,0.03)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', maxWidth: '75%' }}>
              {getDocCatIcon(doc.category)}
              <div style={{ overflow: 'hidden' }}>
                <strong style={{ fontSize: '0.875rem', display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{doc.name}</strong>
                <div style={{ display: 'flex', gap: '10px', fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                  <span>{doc.size}</span>
                  <span>•</span>
                  <span>Uploaded {doc.uploadedAt}</span>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
              {doc.locked && (
                <span style={{ cursor: 'help' }} title="AES-256 Encrypted Vault">
                  <Lock size={14} color="var(--warning)" />
                </span>
              )}
              <button 
                onClick={() => awardXp(5, `Downloaded document: ${doc.name}`)}
                style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
                className="hover-white"
              >
                <Download size={16} />
              </button>
              <button 
                onClick={() => handleDeleteDoc(doc.id, doc.name)}
                style={{ background: 'none', border: 'none', color: 'rgba(239, 68, 68, 0.6)', cursor: 'pointer' }}
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        ))}

        {filteredDocs.length === 0 && (
          <div style={{ gridColumn: 'span 2', textAlign: 'center', padding: '60px', color: 'var(--text-muted)' }}>
            No documents found in selected category.
          </div>
        )}
      </div>

      {/* Upload Document Modal */}
      {showUploadModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(10,11,16,0.92)', backdropFilter: 'blur(8px)',
          zIndex: 10000, display: 'flex', justifyContent: 'center', alignItems: 'center',
          padding: '24px'
        }}>
          <div className="glass-card glow-violet" style={{ width: '420px', padding: '32px', border: '1px solid var(--border-color-hover)' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '20px' }}>Upload Vault Document</h3>
            
            <form onSubmit={handleUploadSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label className="label-text">Document Name</label>
                <input 
                  type="text" 
                  value={docName} 
                  onChange={e => setDocName(e.target.value)} 
                  placeholder="e.g. MCA_Degree_Certificate"
                  className="input-field"
                  required
                />
              </div>

              <div>
                <label className="label-text">Document Category</label>
                <select 
                  value={docCat} 
                  onChange={e => setDocCat(e.target.value as any)} 
                  className="input-field"
                  style={{ background: 'rgba(17,19,31,0.9)' }}
                >
                  <option value="resume">Resume / Career profile</option>
                  <option value="certificate">Certification award</option>
                  <option value="marksheet">Academic Mark Sheet</option>
                  <option value="identity">Identity / Passport / ID</option>
                  <option value="medical">Medical / Blood Report</option>
                </select>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', background: 'rgba(255,255,255,0.01)', padding: '10px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.03)' }}>
                <input 
                  type="checkbox" 
                  id="lockcheck"
                  checked={isSecure}
                  onChange={e => setIsSecure(e.target.checked)}
                  style={{ cursor: 'pointer', accentColor: 'var(--secondary)' }}
                />
                <label htmlFor="lockcheck" style={{ fontSize: '0.8rem', cursor: 'pointer' }}>
                  Enable local client AES-256 vault encryption keys
                </label>
              </div>

              <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                  Deploy Upload
                </button>
                <button 
                  type="button" 
                  onClick={() => setShowUploadModal(false)} 
                  className="btn btn-secondary" 
                  style={{ flex: 1 }}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Documents;
