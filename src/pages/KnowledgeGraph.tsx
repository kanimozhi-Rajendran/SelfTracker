import React, { useState } from 'react';
import { Brain, Sparkles, Filter, HelpCircle } from 'lucide-react';
import type { LifeOSData } from '../db/db';

interface KnowledgeGraphProps {
  data: LifeOSData;
}

interface GraphNode {
  id: string;
  label: string;
  category: 'user' | 'habit' | 'goal' | 'skill' | 'reflection';
  x: number;
  y: number;
  description: string;
  stats: string;
}

interface GraphLink {
  source: string;
  target: string;
  strength: number; // percentage connection strength
  reason: string;
}

export const KnowledgeGraph: React.FC<KnowledgeGraphProps> = ({ data }) => {
  const [selectedNode, setSelectedNode] = useState<string | null>('user');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  // Compute dynamic nodes based on user's active goals, habits, and skills
  const nodes: GraphNode[] = [
    { 
      id: 'user', 
      label: 'Digital Twin Center', 
      category: 'user', 
      x: 300, 
      y: 190, 
      description: `Core neural anchor representing ${data.user.name}'s unified LifeOS parameters.`, 
      stats: `Unified Level ${data.user.level}` 
    }
  ];

  const links: GraphLink[] = [];

  // 1. Skill Nodes: top semi-circle placement
  data.skills.forEach((s, idx) => {
    const total = data.skills.length;
    const angle = total > 1 
      ? -Math.PI + (idx * Math.PI) / (total - 1)
      : -Math.PI / 2;
    const radius = 130;
    const nodeId = s.id;
    
    nodes.push({
      id: nodeId,
      label: s.label,
      category: 'skill',
      x: Math.round(300 + radius * Math.cos(angle)),
      y: Math.round(190 + radius * Math.sin(angle) * 0.8),
      description: `Cognitive skill mapping node for ${s.label}. Practicing topics and completing quizzes increases mastery.`,
      stats: `Level ${s.level} (${s.xp}% XP)`
    });

    links.push({
      source: 'user',
      target: nodeId,
      strength: 70 + s.level * 3,
      reason: `Direct skill dependency mapping. Level ${s.level} stability.`
    });
  });

  // 2. Habit Nodes: bottom semi-circle placement
  data.habits.forEach((h, idx) => {
    const total = data.habits.length;
    const angle = total > 1
      ? (idx * Math.PI) / (total - 1)
      : Math.PI / 2;
    const radius = 120;
    const nodeId = h.id;

    nodes.push({
      id: nodeId,
      label: h.label,
      category: 'habit',
      x: Math.round(300 + radius * Math.cos(angle)),
      y: Math.round(190 + radius * Math.sin(angle) * 0.8),
      description: `Behavioral feedback loops representing: ${h.label}. Frequency: ${h.frequency}.`,
      stats: `Streak: ${h.streak} days (Best: ${h.bestStreak}d)`
    });

    links.push({
      source: 'user',
      target: nodeId,
      strength: Math.min(95, 60 + h.streak * 4),
      reason: `Habit compliance streak triggers direct lifestyle stability updates.`
    });
  });

  // 3. Goal Nodes: outer left & right placement
  data.goals.forEach((g, idx) => {
    const isLeft = idx % 2 === 0;
    const nodeId = g.id;
    
    nodes.push({
      id: nodeId,
      label: g.label,
      category: 'goal',
      x: isLeft ? 80 : 520,
      y: 90 + idx * 80,
      description: `Target goal: ${g.label}. Milestones: ${g.milestones.filter(m => m.completed).length}/${g.milestones.length}. Target date: ${g.targetDate}.`,
      stats: `${g.progress}% completed (Success probability: ${g.successProbability}%)`
    });

    links.push({
      source: 'user',
      target: nodeId,
      strength: g.progress,
      reason: `Objective target validation. Direct alignment to user core strategy.`
    });

    // Sub-link habits and skills of matching categories to this goal
    data.habits.forEach(h => {
      if (h.category === g.category || (h.category === 'wellness' && g.category === 'fitness')) {
        links.push({
          source: h.id,
          target: nodeId,
          strength: 85,
          reason: `Habit feedback fuels milestone progress for target goal.`
        });
      }
    });

    data.skills.forEach(s => {
      if (s.category.toLowerCase().includes(g.category) || g.category.toLowerCase().includes(s.category.toLowerCase())) {
        links.push({
          source: s.id,
          target: nodeId,
          strength: 90,
          reason: `Acquired cognitive mastery directly unlocks goal milestones.`
        });
      }
    });
  });

  // 4. Reflection Nodes: journal snapshots near the center
  const recentDays = Object.keys(data.journals).slice(0, 2);
  recentDays.forEach((dStr, idx) => {
    const journal = data.journals[dStr];
    const nodeId = `reflection_${dStr}`;
    nodes.push({
      id: nodeId,
      label: `Reflection ${dStr}`,
      category: 'reflection',
      x: 230 + idx * 140,
      y: 190 + (idx === 0 ? -40 : 40),
      description: `Reflective journal log: "${journal.entry.slice(0, 100)}..."`,
      stats: `Mood: ${journal.mood} (Energy index: ${journal.energy}/10)`
    });

    links.push({
      source: 'user',
      target: nodeId,
      strength: 75,
      reason: `Subjective mood parameter mapping from daily reflections.`
    });
  });

  const handleNodeClick = (nodeId: string) => {
    setSelectedNode(nodeId);
  };

  const activeLinks = selectedNode 
    ? links.filter(l => l.source === selectedNode || l.target === selectedNode)
    : [];

  const currentNode = nodes.find(n => n.id === selectedNode);

  const getCategoryColor = (cat: GraphNode['category']) => {
    switch (cat) {
      case 'user': return '#a78bfa'; // purple
      case 'habit': return '#2dd4bf'; // teal
      case 'goal': return '#60a5fa'; // blue
      case 'skill': return '#f43f5e'; // rose
      case 'reflection': return '#fbbf24'; // amber
    }
  };

  return (
    <div>
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '4px' }}>Personal Knowledge Graph</h1>
        <p style={{ color: 'var(--text-muted)' }}>Interactive connection vector mapping of routines, goals, skill expansion assets, and daily reflections.</p>
      </div>

      <div className="grid-2">
        {/* Interactive SVG Canvas */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', height: '480px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Brain color="var(--secondary)" size={20} /> Connection Vector Map
            </h3>
            <div style={{ display: 'flex', gap: '6px' }}>
              {['all', 'habit', 'goal', 'skill', 'reflection'].map(cat => (
                <button
                  key={cat}
                  onClick={() => setCategoryFilter(cat)}
                  style={{
                    padding: '4px 10px',
                    borderRadius: '4px',
                    background: categoryFilter === cat ? 'rgba(139,92,246,0.15)' : 'rgba(255,255,255,0.03)',
                    border: '1px solid',
                    borderColor: categoryFilter === cat ? 'var(--secondary)' : 'var(--border-color)',
                    color: categoryFilter === cat ? '#fff' : 'var(--text-muted)',
                    fontSize: '0.75rem',
                    cursor: 'pointer',
                    textTransform: 'capitalize'
                  }}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div style={{ flex: 1, position: 'relative', border: '1px solid var(--border-color)', borderRadius: '10px', overflow: 'hidden', background: 'rgba(10,11,16,0.5)' }}>
            <svg width="100%" height="100%" viewBox="0 0 600 380" style={{ overflow: 'visible' }}>
              {/* Draw Connection Links */}
              {links.map((link, idx) => {
                const sourceNode = nodes.find(n => n.id === link.source);
                const targetNode = nodes.find(n => n.id === link.target);
                if (!sourceNode || !targetNode) return null;

                // Check filters
                if (categoryFilter !== 'all' && 
                    sourceNode.category !== categoryFilter && 
                    targetNode.category !== categoryFilter) {
                  return null;
                }

                const isHighlight = selectedNode === link.source || selectedNode === link.target;

                return (
                  <line
                    key={idx}
                    x1={sourceNode.x}
                    y1={sourceNode.y}
                    x2={targetNode.x}
                    y2={targetNode.y}
                    stroke={isHighlight ? 'var(--secondary)' : 'rgba(255,255,255,0.06)'}
                    strokeWidth={isHighlight ? '2.5' : '1'}
                    strokeDasharray={isHighlight ? 'none' : '4 4'}
                    style={{ transition: 'all 0.3s ease' }}
                  />
                );
              })}

              {/* Draw Nodes */}
              {nodes.map((node) => {
                // Check filters
                if (categoryFilter !== 'all' && node.category !== 'user' && node.category !== categoryFilter) {
                  return null;
                }

                const isSelected = selectedNode === node.id;
                const color = getCategoryColor(node.category);

                return (
                  <g 
                    key={node.id} 
                    transform={`translate(${node.x},${node.y})`} 
                    style={{ cursor: 'pointer' }}
                    onClick={() => handleNodeClick(node.id)}
                  >
                    {isSelected && (
                      <circle 
                        r="24" 
                        fill={color} 
                        opacity="0.15" 
                        style={{ animation: 'pulseGlow 2s infinite ease-in-out' }}
                      />
                    )}
                    <circle
                      r={node.category === 'user' ? '14' : '10'}
                      fill={color}
                      stroke={isSelected ? '#fff' : 'rgba(10,11,16,0.8)'}
                      strokeWidth={isSelected ? '2' : '1.5'}
                      style={{ transition: 'all 0.3s ease' }}
                    />
                    <text
                      y={node.category === 'user' ? '28' : '22'}
                      textAnchor="middle"
                      fill={isSelected ? '#fff' : 'var(--text-muted)'}
                      fontSize="9.5"
                      fontWeight={isSelected ? 'bold' : '500'}
                      style={{ transition: 'all 0.3s ease', textShadow: '0 2px 4px rgba(0,0,0,0.8)' }}
                    >
                      {node.label.length > 18 ? node.label.slice(0, 15) + '...' : node.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Selected Node Details Panel */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', height: '480px', overflowY: 'auto' }}>
          <div>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Sparkles color="var(--accent)" size={20} /> Synergy Diagnostics
            </h3>

            {currentNode ? (
              <div>
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center', marginBottom: '14px' }}>
                  <span className="pill" style={{ background: getCategoryColor(currentNode.category) + '22', color: getCategoryColor(currentNode.category) }}>
                    {currentNode.category}
                  </span>
                  <h4 style={{ fontSize: '1.15rem', fontWeight: 'bold' }}>{currentNode.label}</h4>
                </div>
                
                <p style={{ fontSize: '0.85rem', color: 'var(--text-main)', marginBottom: '16px', lineHeight: '1.4' }}>
                  {currentNode.description}
                </p>

                <div style={{ background: 'rgba(255,255,255,0.02)', padding: '12px 16px', border: '1px solid var(--border-color)', borderRadius: '8px', marginBottom: '20px' }}>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', marginBottom: '2px' }}>CURRENT VECTOR STATS</span>
                  <span style={{ fontSize: '1rem', fontWeight: 'bold', color: 'var(--accent)' }}>{currentNode.stats}</span>
                </div>

                <div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', marginBottom: '10px' }}>ACTIVE SYNERGY PATHS</span>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {activeLinks.map((l, idx) => {
                      const oppositeNode = nodes.find(n => n.id === (l.source === selectedNode ? l.target : l.source));
                      if (!oppositeNode) return null;

                      return (
                        <div key={idx} style={{ padding: '10px 14px', background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)', borderRadius: '8px' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                            <span style={{ fontSize: '0.8rem', fontWeight: 'bold' }}>⚡ Synergy with {oppositeNode.label}</span>
                            <span style={{ fontSize: '0.8rem', fontWeight: 'bold', color: 'var(--secondary)' }}>{l.strength}%</span>
                          </div>
                          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', lineHeight: '1.3' }}>{l.reason}</p>
                        </div>
                      );
                    })}
                    {!activeLinks.length && (
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-sub)' }}>No secondary links detected for this focus node.</span>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--text-muted)' }}>
                <HelpCircle size={32} style={{ marginBottom: '12px', opacity: 0.5 }} />
                <p>Select any node on the connection vector map to read synergy data.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
export default KnowledgeGraph;
