import { useState, useRef } from 'react';
import type { DragEvent, ChangeEvent } from 'react';
import { Upload, FileText, X } from 'lucide-react';
import { parsePdf, parseDocx, analyzeCvLocally } from '../services/cvParser';
import type { BasicAnalysis } from '../services/cvParser';

interface ResumeAnalyzerProps {
  onAnalysisComplete: (filename: string, text: string, basic: BasicAnalysis, jdText: string) => void;
  isLoading: boolean;
  setIsLoading: (val: boolean) => void;
  targetJobDescription: string;
  setTargetJobDescription: (val: string) => void;
}

interface LogLine {
  text: string;
  type: 'info' | 'success' | 'warning' | 'error';
  timestamp: string;
}

export function ResumeAnalyzer({
  onAnalysisComplete,
  isLoading,
  setIsLoading,
  targetJobDescription,
  setTargetJobDescription
}: ResumeAnalyzerProps) {
  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [logs, setLogs] = useState<LogLine[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const addLog = (text: string, type: 'info' | 'success' | 'warning' | 'error' = 'info') => {
    const time = new Date().toLocaleTimeString(undefined, { hour12: false });
    setLogs(prev => [...prev, { text, type, timestamp: time }]);
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => setIsDragging(false);

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const validateAndSetFile = (uploadedFile: File) => {
    const ext = uploadedFile.name.split('.').pop()?.toLowerCase();
    if (ext !== 'pdf' && ext !== 'docx') {
      addLog(`Unsupported format: .${ext}. Please upload a PDF or DOCX file.`, 'error');
      return;
    }
    if (uploadedFile.size > 10 * 1024 * 1024) {
      addLog('File exceeds the 10 MB size limit.', 'error');
      return;
    }
    setFile(uploadedFile);
    setLogs([]);
    addLog(`Loaded: ${uploadedFile.name} (${(uploadedFile.size / 1024).toFixed(1)} KB)`, 'success');
  };

  const handleRemoveFile = (e: React.MouseEvent) => {
    e.stopPropagation();
    setFile(null);
    setLogs([]);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const runAnalysis = async () => {
    if (!file) return;
    setIsLoading(true);
    setLogs([]);
    addLog('Starting client-side document extraction...', 'info');

    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const buffer = e.target?.result as ArrayBuffer;
        const ext = file.name.split('.').pop()?.toLowerCase();
        let text = '';

        if (ext === 'pdf') {
          addLog('Reading PDF content via local pdfjs engine...', 'info');
          text = await parsePdf(buffer);
        } else {
          addLog('Reading Word document via local mammoth engine...', 'info');
          text = await parseDocx(buffer);
        }

        if (!text || text.trim().length < 30) {
          throw new Error('Could not extract readable text. Make sure the file is not a scanned image PDF.');
        }

        addLog(`Extracted ${text.trim().split(/\s+/).length} words successfully.`, 'success');
        addLog('Running ATS heuristic analysis...', 'info');

        const analysis = analyzeCvLocally(text, targetJobDescription);

        addLog(`Offline ATS score: ${analysis.offlineScore}%. Opening report...`, 'success');

        setTimeout(() => {
          setIsLoading(false);
          onAnalysisComplete(file.name, text, analysis, targetJobDescription);
        }, 800);

      } catch (err: any) {
        addLog(err.message || 'Analysis failed. Please try again.', 'error');
        setIsLoading(false);
      }
    };

    reader.onerror = () => {
      addLog('Failed to read the file buffer.', 'error');
      setIsLoading(false);
    };

    reader.readAsArrayBuffer(file);
  };

  const canAnalyze = !!file && !isLoading;

  return (
    <div className="grid-2" style={{ alignItems: 'start' }}>
      {/* ── LEFT: Upload ──────────────────── */}
      <div>
        <div className="card">
          <div className="card-header">
            <span className="card-title">Resume Document</span>
          </div>

          <div
            className={`upload-zone ${isDragging ? 'dragging' : ''}`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.docx"
              onChange={handleFileChange}
              style={{ display: 'none' }}
            />

            <div className="upload-zone-icon">
              <Upload size={24} />
            </div>

            {file ? (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                <div className="file-chip">
                  <FileText size={14} />
                  <span>{file.name}</span>
                  <button className="file-chip-remove" onClick={handleRemoveFile}>
                    <X size={14} />
                  </button>
                </div>
                <span className="upload-hint">Click or drag to replace</span>
              </div>
            ) : (
              <>
                <span className="upload-text">Drag your resume here, or click to browse</span>
                <span className="upload-hint">PDF and Word (.docx) supported — up to 10 MB</span>
              </>
            )}
          </div>

          {/* Parser Log */}
          {logs.length > 0 && (
            <div className="log-box">
              {logs.map((log, i) => (
                <div key={i} className={`log-line ${log.type}`}>
                  [{log.timestamp}] {log.text}
                </div>
              ))}
            </div>
          )}

          <button
            className="btn btn-primary"
            onClick={runAnalysis}
            disabled={!canAnalyze}
            style={{ width: '100%', marginTop: '20px' }}
          >
            {isLoading ? 'Processing...' : 'Analyze Resume'}
          </button>

          {!file && (
            <p style={{ fontSize: '12px', color: 'var(--gray-400)', textAlign: 'center', marginTop: '12px' }}>
              Your file is never uploaded to any server. Processing happens entirely in your browser.
            </p>
          )}
        </div>
      </div>

      {/* ── RIGHT: Job Description ──────── */}
      <div>
        <div className="card" style={{ display: 'flex', flexDirection: 'column' }}>
          <div className="card-header">
            <span className="card-title">Target Job Description</span>
            {targetJobDescription && (
              <span className="status-pill pill-green">
                {targetJobDescription.trim().split(/\s+/).length} words
              </span>
            )}
          </div>

          <p style={{ fontSize: '13.5px', color: 'var(--gray-500)', marginBottom: '16px', lineHeight: '1.6' }}>
            Paste the complete job description from any job board or company careers page. The more detail you include, the more accurate the keyword gap analysis will be.
          </p>

          <textarea
            className="form-textarea"
            placeholder="Paste the full job description here — requirements, responsibilities, qualifications, and skills..."
            value={targetJobDescription}
            onChange={e => setTargetJobDescription(e.target.value)}
            style={{ minHeight: '320px', flexGrow: 1 }}
          />

          {targetJobDescription.trim() === '' && (
            <p style={{ fontSize: '12px', color: 'var(--gray-400)', marginTop: '10px' }}>
              A job description is required for keyword matching and AI recommendations. Basic scoring still works without one.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
