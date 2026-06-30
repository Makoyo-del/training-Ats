import { useState } from 'react';
import type { BasicAnalysis } from '../services/cvParser';
import type { GeminiAnalysisResult } from '../services/gemini';
import {
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  FileText,
  Sparkles,
  Check,
  AlertTriangle
} from 'lucide-react';

interface ATSReportProps {
  filename: string;
  basicAnalysis: BasicAnalysis;
  geminiAnalysis: GeminiAnalysisResult | null;
  targetJobDescription: string;
  onBack: () => void;
  onRunGemini: () => Promise<void>;
  isGeminiLoading: boolean;
  hasApiKey: boolean;
}

type Tab = 'overview' | 'keywords' | 'rewrites' | 'recommendations';

export function ATSReport({
  filename,
  basicAnalysis,
  geminiAnalysis,
  targetJobDescription,
  onBack,
  onRunGemini,
  isGeminiLoading,
  hasApiKey
}: ATSReportProps) {
  const [tab, setTab] = useState<Tab>('overview');

  const score = geminiAnalysis ? geminiAnalysis.atsScore : basicAnalysis.offlineScore;
  const matchPct = geminiAnalysis?.matchPercentage ?? null;

  /* ── Score Ring ───────────────────────── */
  const ScoreRing = ({ value, label, color }: { value: number; label: string; color: string }) => {
    const r = 58;
    const circ = 2 * Math.PI * r;
    const offset = circ - (value / 100) * circ;
    return (
      <div className="score-ring-wrapper">
        <div className="score-ring">
          <svg width="144" height="144">
            <circle cx="72" cy="72" r={r} fill="none" stroke="#e5e7eb" strokeWidth="9" />
            <circle
              cx="72" cy="72" r={r} fill="none"
              stroke={color} strokeWidth="9"
              strokeLinecap="round"
              strokeDasharray={circ}
              strokeDashoffset={offset}
              style={{ transition: 'stroke-dashoffset 0.5s ease', transform: 'rotate(-90deg)', transformOrigin: '50% 50%' }}
            />
          </svg>
          <div className="score-ring-val">
            <span className="score-ring-number">{value}</span>
            <span className="score-ring-pct">/ 100</span>
          </div>
        </div>
        <span className="score-ring-label">{label}</span>
      </div>
    );
  };

  /* ── Check Row ────────────────────────── */
  const CheckRow = ({ label, pass, value, subtext }: { label: string; pass: boolean; value: string; subtext?: string }) => (
    <div className="check-row">
      <div className="check-row-left">
        <span className={pass ? 'check-icon-pass' : 'check-icon-fail'}>
          {pass ? <CheckCircle2 size={17} /> : <AlertCircle size={17} />}
        </span>
        <div>
          <div className="check-row-label">{label}</div>
          {subtext && <div style={{ fontSize: '11.5px', color: 'var(--gray-400)', marginTop: '1px' }}>{subtext}</div>}
        </div>
      </div>
      <span className={`status-pill ${pass ? 'pill-green' : 'pill-red'}`}>{value}</span>
    </div>
  );

  const wc = basicAnalysis.wordCount;
  const wcGood = wc >= 300 && wc <= 1000;
  const wcLabel = wcGood ? 'Ideal' : wc < 300 ? 'Too Short' : 'Too Long';

  return (
    <div>
      {/* Back button */}
      <button className="btn btn-ghost btn-sm" onClick={onBack} style={{ marginBottom: '20px', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
        <ArrowLeft size={15} />
        Back to Analyzer
      </button>

      {/* Title */}
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '20px', fontWeight: 800, letterSpacing: '-0.5px', marginBottom: '4px' }}>
          Analysis Report
        </h1>
        <p style={{ fontSize: '13.5px', color: 'var(--gray-500)', display: 'flex', alignItems: 'center', gap: '6px' }}>
          <FileText size={14} />
          {filename}
        </p>
      </div>

      {/* ── Score Cards ─────────────────── */}
      <div className="grid-2" style={{ marginBottom: '24px' }}>
        {/* Rings */}
        <div className="card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '32px', flexWrap: 'wrap', paddingTop: '32px', paddingBottom: '32px' }}>
          <ScoreRing
            value={score}
            label={geminiAnalysis ? 'AI ATS Score' : 'Basic Score'}
            color="#5b4cf5"
          />
          {matchPct !== null && (
            <ScoreRing value={matchPct} label="JD Match" color="#10b981" />
          )}
          {!geminiAnalysis && (
            <p style={{ fontSize: '12px', color: 'var(--gray-400)', textAlign: 'center', width: '100%', marginTop: '4px' }}>
              Run AI analysis for full scoring and job match percentage.
            </p>
          )}
        </div>

        {/* AI panel */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
              <Sparkles size={17} style={{ color: 'var(--brand)' }} />
              <span style={{ fontSize: '15px', fontWeight: 700 }}>Gemini AI Analysis</span>
              {geminiAnalysis && (
                <span className="status-pill pill-green">Complete</span>
              )}
            </div>

            {geminiAnalysis ? (
              <p style={{ fontSize: '13.5px', color: 'var(--gray-500)', lineHeight: '1.65' }}>
                AI analysis is complete. Navigate the tabs below to see missing keywords, bullet-point rewrites, and strategic recommendations tailored to this job description.
              </p>
            ) : (
              <>
                <p style={{ fontSize: '13.5px', color: 'var(--gray-500)', lineHeight: '1.65', marginBottom: '12px' }}>
                  Generate AI-powered feedback: keyword gap identification, ATS score calibration against the job posting, and action-verb bullet-point rewrites.
                </p>

                {!targetJobDescription && (
                  <div className="alert alert-warning" style={{ marginBottom: '8px' }}>
                    <AlertTriangle size={16} style={{ marginTop: '1px', flexShrink: 0 }} />
                    <div className="alert-content">
                      <div className="alert-title" style={{ fontSize: '13px' }}>Job description required</div>
                      <div style={{ fontSize: '12.5px' }}>Go back and paste a job description to enable AI analysis.</div>
                    </div>
                  </div>
                )}

                {!hasApiKey && (
                  <div className="alert alert-warning" style={{ marginBottom: '8px' }}>
                    <AlertTriangle size={16} style={{ marginTop: '1px', flexShrink: 0 }} />
                    <div className="alert-content">
                      <div className="alert-title" style={{ fontSize: '13px' }}>API key not configured</div>
                      <div style={{ fontSize: '12.5px' }}>Set VITE_GEMINI_API_KEY in your .env file to enable AI features.</div>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          {!geminiAnalysis && (
            <button
              className="btn btn-primary"
              onClick={onRunGemini}
              disabled={isGeminiLoading || !targetJobDescription || !hasApiKey}
              style={{ marginTop: '20px', alignSelf: 'flex-start' }}
            >
              {isGeminiLoading ? 'Analyzing...' : 'Generate AI Report'}
            </button>
          )}
        </div>
      </div>

      {/* ── Tabs ──────────────────────────── */}
      <div className="tool-tabs">
        <button className={`tool-tab ${tab === 'overview' ? 'active' : ''}`} onClick={() => setTab('overview')}>
          Overview
        </button>
        <button className={`tool-tab ${tab === 'keywords' ? 'active' : ''}`} onClick={() => setTab('keywords')}>
          Keywords
        </button>
        <button
          className={`tool-tab ${tab === 'rewrites' ? 'active' : ''}`}
          onClick={() => setTab('rewrites')}
          disabled={!geminiAnalysis}
        >
          AI Rewrites
        </button>
        <button
          className={`tool-tab ${tab === 'recommendations' ? 'active' : ''}`}
          onClick={() => setTab('recommendations')}
          disabled={!geminiAnalysis}
        >
          Recommendations
        </button>
      </div>

      {/* ── Overview ──────────────────────── */}
      {tab === 'overview' && (
        <div className="grid-2">
          <div className="card">
            <div className="card-header">
              <span className="card-title">Resume Sections</span>
              <span className="status-pill pill-gray">
                {Object.values(basicAnalysis.sections).filter(Boolean).length} / {Object.keys(basicAnalysis.sections).length} found
              </span>
            </div>
            <CheckRow label="Professional Summary" pass={basicAnalysis.sections.summary} value={basicAnalysis.sections.summary ? 'Found' : 'Missing'} />
            <CheckRow label="Work Experience" pass={basicAnalysis.sections.experience} value={basicAnalysis.sections.experience ? 'Found' : 'Missing'} />
            <CheckRow label="Skills" pass={basicAnalysis.sections.skills} value={basicAnalysis.sections.skills ? 'Found' : 'Missing'} />
            <CheckRow label="Education" pass={basicAnalysis.sections.education} value={basicAnalysis.sections.education ? 'Found' : 'Missing'} />
            <CheckRow
              label="Projects"
              pass={basicAnalysis.sections.projects}
              value={basicAnalysis.sections.projects ? 'Found' : 'Optional'}
              subtext="Not required but strengthens ATS scoring"
            />
            <CheckRow
              label="Certifications / Awards"
              pass={basicAnalysis.sections.certifications}
              value={basicAnalysis.sections.certifications ? 'Found' : 'Optional'}
              subtext="Adds credibility and keyword opportunities"
            />
            <CheckRow
              label="Languages"
              pass={basicAnalysis.sections.languages}
              value={basicAnalysis.sections.languages ? 'Found' : 'Optional'}
              subtext="Relevant for international or multilingual roles"
            />
          </div>

          <div className="card">
            <div className="card-header">
              <span className="card-title">Document Details</span>
            </div>
            <CheckRow label="Email Address" pass={!!basicAnalysis.contactInfo.email} value={basicAnalysis.contactInfo.email || 'Not found'} />
            <CheckRow label="Phone Number" pass={!!basicAnalysis.contactInfo.phone} value={basicAnalysis.contactInfo.phone || 'Not found'} />
            <CheckRow label="LinkedIn Profile" pass={!!basicAnalysis.contactInfo.linkedin} value={basicAnalysis.contactInfo.linkedin ? 'Found' : 'Not found'} />
            <CheckRow
              label="GitHub / Portfolio"
              pass={!!basicAnalysis.contactInfo.github || !!basicAnalysis.contactInfo.website}
              value={basicAnalysis.contactInfo.github || basicAnalysis.contactInfo.website ? 'Found' : 'Not found'}
            />
            <CheckRow
              label="Document Length"
              pass={wcGood}
              value={`${wc} words — ${wcLabel}`}
              subtext="Ideal range is 300–1000 words"
            />
            <div className="check-row" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: '6px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                <span className="check-row-label" style={{ color: 'var(--gray-500)', fontSize: '13px' }}>Characters extracted</span>
                <span className="status-pill pill-gray">{(basicAnalysis.charCount ?? 0).toLocaleString()}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                <span className="check-row-label" style={{ color: 'var(--gray-500)', fontSize: '13px' }}>Estimated pages</span>
                <span className="status-pill pill-gray">{basicAnalysis.pageEstimate ?? 1}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                <span className="check-row-label" style={{ color: 'var(--gray-400)', fontSize: '12px', fontFamily: 'monospace' }}>Document fingerprint</span>
                <span style={{ fontSize: '11px', fontFamily: 'monospace', color: 'var(--gray-400)', background: 'var(--gray-100)', padding: '2px 8px', borderRadius: '4px' }}>
                  {basicAnalysis.textHash ?? '—'}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Keywords ──────────────────────── */}
      {tab === 'keywords' && (
        <div>
          {geminiAnalysis && geminiAnalysis.missingKeywords.length > 0 && (
            <div className="card" style={{ marginBottom: '20px' }}>
              <div className="card-header">
                <span className="card-title">Missing Keywords from Job Description</span>
                <span className="status-pill pill-red">{geminiAnalysis.missingKeywords.length} missing</span>
              </div>
              <p style={{ fontSize: '13.5px', color: 'var(--gray-500)', marginBottom: '16px', lineHeight: '1.6' }}>
                These terms appear in the target job description but were not detected — or are underrepresented — in your resume.
              </p>
              <div className="tags-area">
                {geminiAnalysis.missingKeywords.map((kw, i) => (
                  <span key={i} className="tag tag-missing">{kw}</span>
                ))}
              </div>
            </div>
          )}

          {geminiAnalysis && geminiAnalysis.missingKeywords.length === 0 && (
            <div className="alert alert-success">
              <Check size={16} style={{ marginTop: '1px' }} />
              <div className="alert-content">
                <div className="alert-title">Excellent keyword alignment</div>
                <div style={{ fontSize: '13px' }}>Your resume contains all critical keywords from the job description.</div>
              </div>
            </div>
          )}

          <div className="card">
            <div className="card-header">
              <span className="card-title">Detected Skills in Resume</span>
              <span className="status-pill pill-green">{basicAnalysis.detectedSkills.length} detected</span>
            </div>
            <p style={{ fontSize: '13.5px', color: 'var(--gray-500)', marginBottom: '16px', lineHeight: '1.6' }}>
              Technical skills and tools the parser identified from your document text.
            </p>
            {basicAnalysis.detectedSkills.length > 0 ? (
              <div className="tags-area">
                {basicAnalysis.detectedSkills.map((skill, i) => (
                  <span key={i} className="tag tag-found">{skill}</span>
                ))}
              </div>
            ) : (
              <p style={{ fontSize: '13.5px', color: 'var(--gray-400)', fontStyle: 'italic' }}>
                No standard technical keywords detected. Ensure your skills section uses recognized terminology.
              </p>
            )}
          </div>

          {!geminiAnalysis && (
            <div className="alert alert-info">
              <Sparkles size={16} style={{ marginTop: '1px' }} />
              <div className="alert-content">
                <div className="alert-title">Run AI analysis for full keyword gap report</div>
                <div style={{ fontSize: '13px' }}>The AI will compare your resume against the exact job description and identify missing terms.</div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── AI Rewrites ───────────────────── */}
      {tab === 'rewrites' && geminiAnalysis && (
        <div className="card">
          <div className="card-header">
            <span className="card-title">Bullet Point Rewrites</span>
          </div>
          <p style={{ fontSize: '13.5px', color: 'var(--gray-500)', marginBottom: '20px', lineHeight: '1.6' }}>
            The following bullet points have been restructured using action verbs and quantifiable metrics to increase ATS compatibility and recruiter impact.
          </p>

          {geminiAnalysis.bulletPointsFeedback.length > 0 ? (
            geminiAnalysis.bulletPointsFeedback.map((item, i) => (
              <div key={i} className="rewrite-card">
                <div className="rewrite-before">
                  <div className="rewrite-label">Original</div>
                  "{item.original}"
                </div>
                <div className="rewrite-after">
                  <div className="rewrite-label">Rewritten</div>
                  "{item.rewritten}"
                </div>
                <div className="rewrite-why">
                  <strong>Why this works: </strong>{item.explanation}
                </div>
              </div>
            ))
          ) : (
            <div className="alert alert-success">
              <Check size={16} />
              <div className="alert-content">
                <div className="alert-title">No rewrites needed</div>
                <div style={{ fontSize: '13px' }}>Your bullet points already use strong action verbs and clear descriptions.</div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── Recommendations ───────────────── */}
      {tab === 'recommendations' && geminiAnalysis && (
        <div className="grid-2">
          <div>
            <div className="card">
              <div className="card-header">
                <span className="card-title">Strengths</span>
              </div>
              {geminiAnalysis.strengths.map((s, i) => (
                <div key={i} className="feedback-item feedback-strength">{s}</div>
              ))}
            </div>

            <div className="card">
              <div className="card-header">
                <span className="card-title">Areas to Improve</span>
              </div>
              {geminiAnalysis.weaknesses.map((w, i) => (
                <div key={i} className="feedback-item feedback-weakness">{w}</div>
              ))}
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <span className="card-title">Strategic Recommendations</span>
            </div>
            <p style={{ fontSize: '13.5px', color: 'var(--gray-500)', marginBottom: '16px', lineHeight: '1.6' }}>
              Apply these changes before submitting your application to improve pass rates with company ATS systems.
            </p>
            {geminiAnalysis.generalRecommendations.map((r, i) => (
              <div key={i} className="feedback-item feedback-rec">{r}</div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
