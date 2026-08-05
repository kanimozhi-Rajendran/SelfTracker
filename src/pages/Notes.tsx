import React, { useState, useRef, useEffect } from 'react';
import { 
  FileText, 
  Edit3, 
  Sparkles, 
  Trash2, 
  Plus, 
  Save, 
  Download, 
  PenTool, 
  Layers,
  HelpCircle,
  RefreshCw,
  FolderOpen
} from 'lucide-react';
import type { LifeOSData } from '../db/db';

interface NotesProps {
  data: LifeOSData;
  setData: (data: LifeOSData) => void;
  awardXp: (xp: number, message: string) => void;
}

interface NoteItem {
  id: string;
  title: string;
  content: string;
  lastUpdated: string;
  summary?: string;
  flashcards?: Array<{ front: string; back: string }>;
}

export const Notes: React.FC<NotesProps> = ({ data, setData, awardXp }) => {
  const todayStr = new Date().toISOString().split('T')[0];

  // Mock initial notes list
  const [notes, setNotes] = useState<NoteItem[]>([
    {
      id: 'note_1',
      title: 'Vite & TypeScript Performance Audits',
      content: '# Optimization Guidelines\n\n1. Ensure code-splitting is enabled for lazy load views.\n2. Utilize `react-router-dom` dynamic import overlays.\n3. Verify bundle size maps are kept below 500kB.',
      lastUpdated: todayStr,
      summary: 'Guidelines to optimize Vite and TypeScript builds emphasizing bundle size limits and lazy loading.',
      flashcards: [
        { front: "What is the recommended bundle size limit?", back: "Keep maps below 500kB." },
        { front: "Which routing optimization is suggested?", back: "Dynamic lazy loading imports." }
      ]
    },
    {
      id: 'note_2',
      title: 'Mindfulness & Stoic Daily Mantras',
      content: '## Morning Affirmations\n- Control what you can control. Let go of secondary external anomalies.\n- Focus on core energy reserves.\n- Maintain absolute daily consistency in parameters.',
      lastUpdated: todayStr
    }
  ]);

  const [activeNoteId, setActiveNoteId] = useState<string>('note_1');
  const [activeTab, setActiveTab] = useState<'editor' | 'sketch' | 'flashcards'>('editor');
  
  // Note editing state
  const activeNote = notes.find(n => n.id === activeNoteId) || notes[0];
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');

  // Sync state on note switch
  useEffect(() => {
    if (activeNote) {
      setTitle(activeNote.title);
      setContent(activeNote.content);
    }
  }, [activeNoteId]);

  // Save Note changes
  const handleSaveNote = () => {
    setNotes(prev => prev.map(n => {
      if (n.id !== activeNoteId) return n;
      return { ...n, title, content, lastUpdated: todayStr };
    }));
    awardXp(15, `Saved note: ${title}`);
  };

  // Create Note
  const handleCreateNote = () => {
    const newNote: NoteItem = {
      id: `note_${Date.now()}`,
      title: 'Untitled Note',
      content: '',
      lastUpdated: todayStr
    };
    setNotes(prev => [...prev, newNote]);
    setActiveNoteId(newNote.id);
    awardXp(10, 'Created a new note template.');
  };

  // Delete Note
  const handleDeleteNote = (id: string, name: string) => {
    if (notes.length <= 1) return;
    setNotes(prev => prev.filter(n => n.id !== id));
    setActiveNoteId(notes.find(n => n.id !== id)?.id || '');
    awardXp(10, `Removed note: ${name}`);
  };

  // Simulated AI Note Summary & Flashcard generator
  const [isSummarizing, setIsSummarizing] = useState(false);
  const handleAiSummarize = () => {
    setIsSummarizing(true);
    setTimeout(() => {
      setNotes(prev => prev.map(n => {
        if (n.id !== activeNoteId) return n;
        return {
          ...n,
          summary: `Summary of '${n.title}': Focuses on core parameters detailing development steps, workflow optimizations, and tracking milestones.`,
          flashcards: [
            { front: `Core Topic of ${n.title}`, back: "Defined inside the main text outline." },
            { front: "Key Takeaway", back: "Execute daily consistency targets for optimal level scaling." }
          ]
        };
      }));
      setIsSummarizing(false);
      awardXp(40, `AI compiled note summary and flashcards for: ${title}`);
    }, 1200);
  };

  // Drawing Canvas setup
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [color, setColor] = useState('#8b5cf6');
  const [brushSize, setBrushSize] = useState(5);

  const startDrawing = (e: React.MouseEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    ctx.beginPath();
    ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
    setIsDrawing(true);
  };

  const draw = (e: React.MouseEvent) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    ctx.strokeStyle = color;
    ctx.lineWidth = brushSize;
    ctx.lineCap = 'round';
    ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    awardXp(5, "Cleared vector sketch canvas.");
  };

  // Simulated File Dropzone
  const [uploadMsg, setUploadMsg] = useState('Drag & Drop PDF or Image here to parse via AI');
  const [uploadingFile, setUploadingFile] = useState(false);

  const handleSimulatedUpload = () => {
    setUploadingFile(true);
    setUploadMsg('Uploading & analyzing PDF structures...');

    setTimeout(() => {
      setUploadingFile(false);
      setUploadMsg('Upload completed successfully!');
      // Append upload note
      const parsedNote: NoteItem = {
        id: `note_${Date.now()}`,
        title: 'Parsed Medical Report Document',
        content: '# AI Parsed Health Telemetry\n\n1. Biometrics checked: Vital metrics mapped within safe thresholds.\n2. Diet recommendation: High protein macro splits.\n3. Exercise blocks: Increase physical activity velocity.',
        lastUpdated: todayStr,
        summary: 'AI parsed summary of uploaded medical report highlighting biometric safety and fitness recommendations.'
      };
      setNotes(prev => [...prev, parsedNote]);
      setActiveNoteId(parsedNote.id);
      awardXp(50, "Uploaded and parsed document: Parsed Medical Report.");
    }, 1500);
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr', gap: '24px' }}>
      
      {/* Left Sidebar: Notes Navigator */}
      <div className="glass-card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px', border: '1px solid rgba(255,255,255,0.05)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <strong style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Documents & Notes</strong>
          <button onClick={handleCreateNote} style={{ background: 'none', border: 'none', color: 'var(--secondary)', cursor: 'pointer' }} className="hover-lift">
            <Plus size={18} />
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: 1, overflowY: 'auto' }}>
          {notes.map(n => (
            <button
              key={n.id}
              onClick={() => setActiveNoteId(n.id)}
              style={{
                width: '100%', padding: '10px 12px', border: '1px solid',
                borderColor: activeNoteId === n.id ? 'var(--secondary)' : 'transparent',
                borderRadius: '8px', background: activeNoteId === n.id ? 'rgba(139,92,246,0.08)' : 'rgba(255,255,255,0.01)',
                color: activeNoteId === n.id ? '#fff' : 'var(--text-muted)', textAlign: 'left',
                cursor: 'pointer', transition: 'var(--transition)', fontSize: '0.85rem'
              }}
            >
              <div style={{ fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{n.title}</div>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-sub)' }}>{n.lastUpdated}</span>
            </button>
          ))}
        </div>

        {/* Drag & Drop File Zone */}
        <div 
          onClick={handleSimulatedUpload}
          style={{
            border: '2px dashed rgba(139,92,246,0.3)', borderRadius: '12px',
            padding: '16px 12px', textAlign: 'center', cursor: 'pointer',
            background: 'rgba(139,92,246,0.02)', transition: 'var(--transition)'
          }}
          onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--secondary)'}
          onMouseLeave={e => e.currentTarget.style.borderColor = 'rgba(139,92,246,0.3)'}
        >
          <FolderOpen size={24} color="var(--secondary)" style={{ margin: '0 auto 8px' }} />
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', lineHeight: 1.4 }}>
            {uploadMsg}
          </span>
        </div>
      </div>

      {/* Right Column: Active Note Workspace */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        
        {/* Navigation tabs */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', gap: '8px', background: 'rgba(255,255,255,0.02)', padding: '4px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
            <button 
              onClick={() => setActiveTab('editor')}
              style={{ background: activeTab === 'editor' ? 'rgba(255,255,255,0.06)' : 'none', border: 'none', color: '#fff', fontSize: '0.8rem', fontWeight: 600, padding: '6px 12px', borderRadius: '6px', cursor: 'pointer' }}
            >
              Editor View
            </button>
            <button 
              onClick={() => setActiveTab('sketch')}
              style={{ background: activeTab === 'sketch' ? 'rgba(255,255,255,0.06)' : 'none', border: 'none', color: '#fff', fontSize: '0.8rem', fontWeight: 600, padding: '6px 12px', borderRadius: '6px', cursor: 'pointer' }}
            >
              Sketchpad Draw
            </button>
            <button 
              onClick={() => setActiveTab('flashcards')}
              style={{ background: activeTab === 'flashcards' ? 'rgba(255,255,255,0.06)' : 'none', border: 'none', color: '#fff', fontSize: '0.8rem', fontWeight: 600, padding: '6px 12px', borderRadius: '6px', cursor: 'pointer' }}
            >
              AI Flashcards ({activeNote?.flashcards?.length || 0})
            </button>
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <button 
              onClick={handleAiSummarize}
              className="btn btn-secondary hover-lift"
              style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--secondary)', border: '1px solid rgba(139,92,246,0.3)' }}
            >
              <Sparkles size={14} color="var(--secondary)" />
              <span>AI Summarize</span>
            </button>
            <button 
              onClick={handleSaveNote}
              className="btn btn-primary hover-lift"
              style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
            >
              <Save size={14} />
              <span>Save Note</span>
            </button>
            <button 
              onClick={() => handleDeleteNote(activeNote.id, activeNote.title)}
              className="btn btn-danger hover-lift"
              style={{ padding: '8px 12px' }}
            >
              <Trash2 size={14} />
            </button>
          </div>
        </div>

        {/* ======================================================= */}
        {/* 1. EDITOR VIEW */}
        {/* ======================================================= */}
        {activeTab === 'editor' && (
          <div className="glass-card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px', border: '1px solid rgba(255,255,255,0.05)', flex: 1 }}>
            <input 
              type="text" 
              value={title} 
              onChange={e => setTitle(e.target.value)} 
              className="input-field" 
              style={{ fontSize: '1.4rem', fontWeight: 800, padding: '0 0 12px', background: 'none', border: 'none', borderBottom: '1px solid rgba(255,255,255,0.05)', borderRadius: 0 }}
            />
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', minHeight: '380px' }}>
              {/* Write area */}
              <textarea
                value={content}
                onChange={e => setContent(e.target.value)}
                placeholder="Write rich markdown notes here..."
                style={{
                  width: '100%', height: '100%', padding: '12px', background: 'none',
                  border: 'none', color: '#fff', fontSize: '0.95rem', resize: 'none',
                  fontFamily: 'monospace', outline: 'none', lineHeight: 1.6
                }}
              />
              {/* Preview Markdown area */}
              <div style={{ borderLeft: '1px solid rgba(255,255,255,0.05)', paddingLeft: '20px', overflowY: 'auto' }}>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-sub)', textTransform: 'uppercase', display: 'block', marginBottom: '8px' }}>Live Markdown Preview</span>
                <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                  {content ? (
                    <div style={{ whiteSpace: 'pre-wrap' }}>{content}</div>
                  ) : (
                    <span style={{ fontStyle: 'italic' }}>Preview display empty. Start writing parameters.</span>
                  )}
                </div>
              </div>
            </div>

            {/* AI Summary overlay block */}
            {activeNote.summary && (
              <div style={{ marginTop: '16px', background: 'rgba(255,255,255,0.01)', border: '1px solid rgba(255,255,255,0.04)', padding: '16px', borderRadius: '10px' }}>
                <strong style={{ fontSize: '0.8rem', color: 'var(--secondary)', display: 'block', textTransform: 'uppercase', marginBottom: '6px' }}>AI Note Summary</strong>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>{activeNote.summary}</p>
              </div>
            )}
          </div>
        )}

        {/* ======================================================= */}
        {/* 2. CANVAS DRAW SKETCHPAD */}
        {/* ======================================================= */}
        {activeTab === 'sketch' && (
          <div className="glass-card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px', border: '1px solid rgba(255,255,255,0.05)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>Stroke Color:</span>
                <div style={{ display: 'flex', gap: '6px' }}>
                  {['#8b5cf6', '#3b82f6', '#14b8a6', '#ef4444', '#f59e0b', '#fff'].map(c => (
                    <button
                      key={c}
                      onClick={() => setColor(c)}
                      style={{
                        width: '20px', height: '20px', borderRadius: '50%', background: c,
                        border: color === c ? '2px solid #fff' : '1px solid rgba(0,0,0,0.5)',
                        cursor: 'pointer', transition: 'var(--transition)'
                      }}
                    />
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>Brush:</span>
                <input 
                  type="range" 
                  min="2" max="20" 
                  value={brushSize} 
                  onChange={e => setBrushSize(parseInt(e.target.value))} 
                  style={{ accentColor: 'var(--secondary)', width: '80px' }}
                />
                <button onClick={clearCanvas} className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '0.75rem' }}>Clear Screen</button>
              </div>
            </div>

            <canvas
              ref={canvasRef}
              width={650}
              height={400}
              onMouseDown={startDrawing}
              onMouseMove={draw}
              onMouseUp={stopDrawing}
              onMouseLeave={stopDrawing}
              className="drawing-canvas"
            />
          </div>
        )}

        {/* ======================================================= */}
        {/* 3. AI FLASHCARDS VIEW */}
        {/* ======================================================= */}
        {activeTab === 'flashcards' && (
          <div className="glass-card" style={{ padding: '24px', border: '1px solid rgba(255,255,255,0.05)', minHeight: '360px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            {!activeNote.flashcards ? (
              <div style={{ textAlign: 'center', padding: '60px' }}>
                <span style={{ fontSize: '2rem', display: 'block', marginBottom: '12px' }}>🗃️</span>
                <strong style={{ fontSize: '1rem', display: 'block', marginBottom: '8px' }}>No Flashcards Synced</strong>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '20px' }}>
                  Click the **AI Summarize** button at the top header to compile card decks from note structures automatically.
                </p>
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                {activeNote.flashcards.map((card, idx) => (
                  <div 
                    key={idx} 
                    className="glass-panel" 
                    style={{
                      padding: '20px', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '12px',
                      background: 'rgba(255,255,255,0.01)', display: 'flex', flexDirection: 'column', gap: '10px'
                    }}
                  >
                    <div>
                      <span style={{ fontSize: '0.7rem', color: 'var(--secondary)', display: 'block', textTransform: 'uppercase', fontWeight: 700 }}>Front Side</span>
                      <strong style={{ fontSize: '0.9rem' }}>{card.front}</strong>
                    </div>
                    <hr style={{ borderColor: 'rgba(255,255,255,0.03)' }} />
                    <div>
                      <span style={{ fontSize: '0.7rem', color: 'var(--accent)', display: 'block', textTransform: 'uppercase', fontWeight: 700 }}>Back Solution</span>
                      <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{card.back}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

    </div>
  );
};

export default Notes;
