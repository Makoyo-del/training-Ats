import { useState, useEffect } from 'react';
import {
  FileText,
  History,
  Menu,
  X,
  AlertTriangle,
  ArrowRight
} from 'lucide-react';
import { LandingPage } from './components/LandingPage';
import { ResumeAnalyzer } from './components/ResumeAnalyzer';
import { ATSReport } from './components/ATSReport';
import { HistoryList } from './components/HistoryList';
import type { HistoryItem } from './components/HistoryList';
import { LegalPage } from './components/LegalPage';
import type { BasicAnalysis } from './services/cvParser';
import {
  analyzeCvWithGemini,
  getGeminiApiKey
} from './services/gemini';

type Page = 'landing' | 'tool' | 'history' | 'legal' | 'report';
type ToolTab = 'analyzer' | 'history' | 'legal';

export default function App() {
  const [page, setPage] = useState<Page>('landing');
  const [toolTab, setToolTab] = useState<ToolTab>('analyzer');
  const [selectedItem, setSelectedItem] = useState<HistoryItem | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [targetJD, setTargetJD] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isGeminiLoading, setIsGeminiLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [hasApiKey, setHasApiKey] = useState(false);

  // Load stored data on mount
  useEffect(() => {
    const cached = localStorage.getItem('ats_scan_history');
    if (cached) {
      try { setHistory(JSON.parse(cached)); } catch { /* ignore */ }
    }
    setHasApiKey(!!getGeminiApiKey());
  }, []);

  const goTo = (p: Page, tab?: ToolTab) => {
    setPage(p);
    if (tab) setToolTab(tab);
    setMobileMenuOpen(false);
    setErrorMsg(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAnalysisComplete = (
    filename: string,
    text: string,
    basic: BasicAnalysis,
    jdText: string
  ) => {
    // Use the document text hash as part of the ID so the same file content
    // never silently overwrites a different version.
    const id = `${Date.now()}_${basic.textHash}`;
    const entry: HistoryItem = {
      id,
      filename,
      jobTitle: jdText ? jdText.split('\n')[0].slice(0, 50) : filename,
      timestamp: new Date().toISOString(),
      basicAnalysis: basic,
      geminiAnalysis: null
    };
    sessionStorage.setItem(`cv_text_${id}`, text);
    const updated = [entry, ...history];
    setHistory(updated);
    localStorage.setItem('ats_scan_history', JSON.stringify(updated));
    setSelectedItem(entry);
    setPage('report');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRunGemini = async () => {
    if (!selectedItem) return;
    const cvText = sessionStorage.getItem(`cv_text_${selectedItem.id}`);
    if (!cvText) {
      setErrorMsg('Resume text cleared from memory. Please upload the document again.');
      return;
    }
    setIsGeminiLoading(true);
    setErrorMsg(null);
    try {
      const result = await analyzeCvWithGemini(cvText, targetJD);
      const updatedItem = { ...selectedItem, geminiAnalysis: result };
      const updatedHistory = history.map(h => h.id === selectedItem.id ? updatedItem : h);
      setHistory(updatedHistory);
      localStorage.setItem('ats_scan_history', JSON.stringify(updatedHistory));
      setSelectedItem(updatedItem);
    } catch (err: any) {
      setErrorMsg(err.message || 'Gemini API request failed. Please try again.');
    } finally {
      setIsGeminiLoading(false);
    }
  };

  const handleDeleteItem = (id: string) => {
    const updated = history.filter(h => h.id !== id);
    setHistory(updated);
    localStorage.setItem('ats_scan_history', JSON.stringify(updated));
    sessionStorage.removeItem(`cv_text_${id}`);
  };

  const handleClearHistory = () => {
    if (window.confirm('Clear all scan history? This cannot be undone.')) {
      history.forEach(h => sessionStorage.removeItem(`cv_text_${h.id}`));
      setHistory([]);
      localStorage.removeItem('ats_scan_history');
    }
  };

  const handleSelectFromHistory = (item: HistoryItem) => {
    setSelectedItem(item);
    setPage('report');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // ── Header (visible on all pages) ───────────────────────
  const SiteHeader = () => (
    <header className="site-header">
      <div className="site-header-inner">
        {/* Logo */}
        <div className="logo" onClick={() => goTo('landing')}>
          <div className="logo-mark">
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <rect x="2" y="2" width="6" height="6" rx="1" fill="white" />
              <rect x="10" y="2" width="6" height="3" rx="1" fill="white" opacity="0.7" />
              <rect x="10" y="7" width="6" height="3" rx="1" fill="white" opacity="0.5" />
              <rect x="2" y="10" width="14" height="2.5" rx="1" fill="white" opacity="0.5" />
              <rect x="2" y="14" width="10" height="2" rx="1" fill="white" opacity="0.4" />
            </svg>
          </div>
          ResumeATS
        </div>

        {/* Desktop nav */}
        <nav className="header-nav">
          <button className="nav-link" onClick={() => goTo('landing')}>Home</button>
          <button className="nav-link" onClick={() => { goTo('tool'); setToolTab('history'); }}>
            History
            {history.length > 0 && (
              <span style={{ marginLeft: '6px', background: 'var(--brand-light)', color: 'var(--brand)', borderRadius: '100px', padding: '1px 7px', fontSize: '11px', fontWeight: 700 }}>
                {history.length}
              </span>
            )}
          </button>
          <button className="nav-link" onClick={() => { goTo('tool'); setToolTab('legal'); }}>Legal</button>
          <button className="btn btn-primary btn-sm" style={{ marginLeft: '8px' }} onClick={() => { goTo('tool'); setToolTab('analyzer'); }}>
            Analyze Resume <ArrowRight size={14} />
          </button>
        </nav>

        {/* Mobile menu toggle */}
        <button className="mobile-menu-btn" onClick={() => setMobileMenuOpen(o => !o)}>
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile menu overlay */}
      <nav className={`mobile-nav-overlay ${mobileMenuOpen ? 'open' : ''}`}>
        <button className="mobile-nav-link" onClick={() => goTo('landing')}>Home</button>
        <button className="mobile-nav-link" onClick={() => { goTo('tool'); setToolTab('analyzer'); }}>
          Analyze Resume
        </button>
        <button className="mobile-nav-link" onClick={() => { goTo('tool'); setToolTab('history'); }}>
          Scan History {history.length > 0 ? `(${history.length})` : ''}
        </button>
        <button className="mobile-nav-link" onClick={() => { goTo('tool'); setToolTab('legal'); }}>
          Legal
        </button>
      </nav>
    </header>
  );

  // ── Footer (visible on all pages) ────────────────────────
  const SiteFooter = () => (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <div className="footer-logo">
            <div className="logo-mark">
              <svg width="16" height="16" viewBox="0 0 18 18" fill="none">
                <rect x="2" y="2" width="6" height="6" rx="1" fill="white" />
                <rect x="10" y="2" width="6" height="3" rx="1" fill="white" opacity="0.7" />
                <rect x="10" y="7" width="6" height="3" rx="1" fill="white" opacity="0.5" />
                <rect x="2" y="10" width="14" height="2.5" rx="1" fill="white" opacity="0.5" />
                <rect x="2" y="14" width="10" height="2" rx="1" fill="white" opacity="0.4" />
              </svg>
            </div>
            ResumeATS
          </div>
          <p>
            A free, client-side ATS resume analyzer powered by Gemini AI. Your documents never leave your browser.
          </p>
        </div>

        <div className="footer-col">
          <h4>Tool</h4>
          <button onClick={() => { goTo('tool'); setToolTab('analyzer'); }}>Resume Analyzer</button>
          <button onClick={() => { goTo('tool'); setToolTab('history'); }}>Scan History</button>
        </div>

        <div className="footer-col">
          <h4>Legal</h4>
          <button onClick={() => { goTo('tool'); setToolTab('legal'); }}>Terms of Service</button>
          <button onClick={() => { goTo('tool'); setToolTab('legal'); }}>Privacy Policy</button>
          <button onClick={() => { goTo('tool'); setToolTab('legal'); }}>Cookie Policy</button>
        </div>
      </div>

      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} ResumeATS. All rights reserved.</span>
        <span>Processing is 100% client-side. No data is collected.</span>
      </div>
    </footer>
  );

  // ── RENDER ───────────────────────────────────────────────
  return (
    <>
      <SiteHeader />

      {/* LANDING PAGE */}
      {page === 'landing' && (
        <>
          <main>
            <LandingPage onLaunchTool={() => { goTo('tool'); setToolTab('analyzer'); }} />
          </main>
          <SiteFooter />
        </>
      )}

      {/* TOOL PAGE (analyzer / history / legal tabs) */}
      {(page === 'tool' || page === 'report') && (
        <>
          <div className="tool-page">
            {/* Tool header bar */}
            <div className="tool-header">
              <div className="tool-header-inner">
                <div>
                  <h1>
                    {page === 'report'
                      ? 'Analysis Report'
                      : toolTab === 'analyzer' ? 'Resume Analyzer'
                      : toolTab === 'history' ? 'Scan History'
                      : 'Legal Information'}
                  </h1>
                  <p>
                    {page === 'report'
                      ? 'View your ATS score, keyword gaps, and AI recommendations'
                      : toolTab === 'analyzer' ? 'Upload your resume and paste a job description to get started'
                      : toolTab === 'history' ? 'Previously analyzed resumes saved in your browser'
                      : 'Terms of service and data handling policies'}
                  </p>
                </div>

                {page === 'tool' && (
                  <div className="tool-tabs" style={{ margin: 0 }}>
                    <button
                      className={`tool-tab ${toolTab === 'analyzer' ? 'active' : ''}`}
                      onClick={() => setToolTab('analyzer')}
                    >
                      <FileText size={14} style={{ marginRight: '6px' }} />
                      Analyzer
                    </button>
                    <button
                      className={`tool-tab ${toolTab === 'history' ? 'active' : ''}`}
                      onClick={() => setToolTab('history')}
                    >
                      <History size={14} style={{ marginRight: '6px' }} />
                      History {history.length > 0 ? `(${history.length})` : ''}
                    </button>
                    <button
                      className={`tool-tab ${toolTab === 'legal' ? 'active' : ''}`}
                      onClick={() => setToolTab('legal')}
                    >
                      Legal
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Error Banner */}
            {errorMsg && (
              <div style={{ maxWidth: '1120px', margin: '24px auto 0', padding: '0 32px' }}>
                <div className="alert alert-warning">
                  <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: '1px' }} />
                  <div className="alert-content">
                    <div className="alert-title">Error</div>
                    <div style={{ fontSize: '13px' }}>{errorMsg}</div>
                  </div>
                  <button onClick={() => setErrorMsg(null)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'inherit' }}>
                    <X size={16} />
                  </button>
                </div>
              </div>
            )}

            {/* Tool Content */}
            <div className="tool-content">
              {page === 'tool' && toolTab === 'analyzer' && (
                <ResumeAnalyzer
                  onAnalysisComplete={handleAnalysisComplete}
                  isLoading={isLoading}
                  setIsLoading={setIsLoading}
                  targetJobDescription={targetJD}
                  setTargetJobDescription={setTargetJD}
                />
              )}

              {page === 'tool' && toolTab === 'history' && (
                <HistoryList
                  items={history}
                  onSelectItem={handleSelectFromHistory}
                  onDeleteItem={handleDeleteItem}
                  onClearHistory={handleClearHistory}
                />
              )}

              {page === 'tool' && toolTab === 'legal' && <LegalPage />}

              {page === 'report' && selectedItem && (
                <ATSReport
                  filename={selectedItem.filename}
                  basicAnalysis={selectedItem.basicAnalysis}
                  geminiAnalysis={selectedItem.geminiAnalysis}
                  targetJobDescription={targetJD}
                  onBack={() => { setPage('tool'); setToolTab('analyzer'); }}
                  onRunGemini={handleRunGemini}
                  isGeminiLoading={isGeminiLoading}
                  hasApiKey={hasApiKey}
                />
              )}
            </div>
          </div>

          <SiteFooter />
        </>
      )}
    </>
  );
}
