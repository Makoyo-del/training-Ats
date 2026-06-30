import type { BasicAnalysis } from '../services/cvParser';
import type { GeminiAnalysisResult } from '../services/gemini';
import { FileText, Trash2, ArrowRight, History } from 'lucide-react';

export interface HistoryItem {
  id: string;
  filename: string;
  jobTitle: string;
  timestamp: string;
  basicAnalysis: BasicAnalysis;
  geminiAnalysis: GeminiAnalysisResult | null;
}

interface HistoryListProps {
  items: HistoryItem[];
  onSelectItem: (item: HistoryItem) => void;
  onDeleteItem: (id: string) => void;
  onClearHistory: () => void;
}

export function HistoryList({ items, onSelectItem, onDeleteItem, onClearHistory }: HistoryListProps) {
  const fmt = (iso: string) => {
    try {
      return new Date(iso).toLocaleDateString(undefined, {
        year: 'numeric', month: 'short', day: 'numeric',
        hour: '2-digit', minute: '2-digit'
      });
    } catch { return iso; }
  };

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontSize: '20px', fontWeight: 800, letterSpacing: '-0.5px', marginBottom: '4px' }}>
            Scan History
          </h1>
          <p style={{ fontSize: '13.5px', color: 'var(--gray-500)' }}>
            Previous resume analyses saved in your browser.
          </p>
        </div>
        {items.length > 0 && (
          <button className="btn btn-ghost btn-sm" onClick={onClearHistory}
            style={{ color: 'var(--danger)', borderColor: '#fca5a5' }}>
            Clear All
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="empty-state">
          <History size={48} style={{ margin: '0 auto', color: 'var(--gray-300)' }} />
          <h3>No scans yet</h3>
          <p>Analyze a resume in the tool and the results will appear here automatically.</p>
        </div>
      ) : (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <table className="history-table">
            <thead>
              <tr>
                <th>Document</th>
                <th>Target Role</th>
                <th>Date</th>
                <th>Score</th>
                <th>AI Match</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {items.map(item => (
                <tr key={item.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 600 }}>
                      <FileText size={15} style={{ color: 'var(--brand)', flexShrink: 0 }} />
                      {item.filename}
                    </div>
                  </td>
                  <td style={{ color: 'var(--gray-500)', fontSize: '13px' }}>
                    {item.jobTitle || '—'}
                  </td>
                  <td style={{ color: 'var(--gray-500)', fontSize: '13px', whiteSpace: 'nowrap' }}>
                    {fmt(item.timestamp)}
                  </td>
                  <td>
                    <span className="status-pill pill-gray">{item.basicAnalysis.offlineScore}%</span>
                  </td>
                  <td>
                    {item.geminiAnalysis ? (
                      <span className={`status-pill ${
                        item.geminiAnalysis.matchPercentage >= 75 ? 'pill-green' :
                        item.geminiAnalysis.matchPercentage >= 50 ? 'pill-orange' : 'pill-gray'
                      }`}>
                        {item.geminiAnalysis.matchPercentage}%
                      </span>
                    ) : (
                      <span style={{ fontSize: '12.5px', color: 'var(--gray-400)' }}>Offline only</span>
                    )}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                      <button className="btn btn-ghost btn-sm" onClick={() => onSelectItem(item)}
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                        View <ArrowRight size={13} />
                      </button>
                      <button className="btn btn-sm" onClick={() => onDeleteItem(item.id)}
                        style={{ background: 'transparent', border: '1px solid #fca5a5', color: 'var(--danger)', borderRadius: 'var(--radius-sm)', cursor: 'pointer', padding: '6px 8px', display: 'flex', alignItems: 'center' }}>
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
