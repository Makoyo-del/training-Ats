import { 
  FileText, 
  Zap, 
  Target, 
  BarChart2, 
  ShieldCheck, 
  CheckCircle2,
  ArrowRight
} from 'lucide-react';

interface LandingPageProps {
  onLaunchTool: () => void;
}

export function LandingPage({ onLaunchTool }: LandingPageProps) {
  return (
    <>
      {/* ── HERO ────────────────────────────────── */}
      <section className="hero">
        <div className="hero-inner">
          <div className="hero-badge">
            <span style={{ width: 7, height: 7, background: '#5b4cf5', borderRadius: '50%', display: 'inline-block' }}></span>
            AI-Powered ATS Analysis
          </div>

          <h1>
            Know your score<br />
            <span>before you apply</span>
          </h1>

          <p className="hero-sub">
            Upload your resume, paste the job description, and get an instant ATS compatibility score with actionable recommendations powered by Gemini AI.
          </p>

          <div className="hero-actions">
            <button className="btn btn-primary btn-lg" onClick={onLaunchTool}>
              Analyze My Resume
              <ArrowRight size={18} />
            </button>
            <button className="btn btn-ghost btn-lg" onClick={onLaunchTool}>
              See How It Works
            </button>
          </div>

          <div className="hero-trust">
            <div className="trust-item">
              <span className="trust-dot"></span>
              100% Client-Side Processing
            </div>
            <div className="trust-item">
              <span className="trust-dot"></span>
              PDF and DOCX Support
            </div>
            <div className="trust-item">
              <span className="trust-dot"></span>
              Gemini AI Recommendations
            </div>
            <div className="trust-item">
              <span className="trust-dot"></span>
              No Account Required
            </div>
          </div>
        </div>
      </section>

      {/* ── FEATURES ────────────────────────────── */}
      <section className="section">
        <div className="section-inner">
          <div className="section-label">What We Do</div>
          <h2 className="section-title">Everything you need to pass the first screen</h2>
          <p className="section-desc">
            Most resumes never reach a human. Our tool mimics the ATS algorithms companies use, so you can fix issues before they cost you the opportunity.
          </p>

          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">
                <FileText size={22} />
              </div>
              <h3>Document Parsing</h3>
              <p>
                Extracts and reads your resume text directly in the browser. Supports multi-page PDFs and Word documents with no file size restriction imposed by our servers.
              </p>
            </div>

            <div className="feature-card">
              <div className="feature-icon">
                <Target size={22} />
              </div>
              <h3>Keyword Gap Analysis</h3>
              <p>
                Compares your resume against the exact job description you paste. Identifies critical missing terms that ATS systems use as their first filter.
              </p>
            </div>

            <div className="feature-card">
              <div className="feature-icon">
                <BarChart2 size={22} />
              </div>
              <h3>ATS Compatibility Score</h3>
              <p>
                Generates a composite score based on section coverage, contact details, keyword density, and document length — exactly the signals real ATS systems evaluate.
              </p>
            </div>

            <div className="feature-card">
              <div className="feature-icon">
                <Zap size={22} />
              </div>
              <h3>AI Bullet-Point Rewrites</h3>
              <p>
                Gemini AI rewrites weak experience bullets using action-verb plus metric formatting, turning vague task descriptions into measurable accomplishments.
              </p>
            </div>

            <div className="feature-card">
              <div className="feature-icon">
                <CheckCircle2 size={22} />
              </div>
              <h3>Section Checklist</h3>
              <p>
                Verifies all critical resume sections are present: Summary, Work Experience, Skills, Education, and contact credentials including email, phone, and LinkedIn.
              </p>
            </div>

            <div className="feature-card">
              <div className="feature-icon">
                <ShieldCheck size={22} />
              </div>
              <h3>Complete Privacy</h3>
              <p>
                Your resume never leaves your computer. All text extraction is performed locally in your browser. AI queries go directly to Google Gemini — never through our servers.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ──────────────────────── */}
      <section className="section how-it-works">
        <div className="section-inner">
          <div className="section-label">The Process</div>
          <h2 className="section-title">Three steps to a stronger application</h2>
          <p className="section-desc">
            No sign-up, no waiting. Results in under 30 seconds.
          </p>

          <div className="steps-grid">
            <div className="step">
              <div className="step-number">1</div>
              <h3>Upload Your Resume</h3>
              <p>
                Drag and drop your PDF or Word document. Text is extracted immediately in your browser — your file is never sent to any server.
              </p>
            </div>

            <div className="step">
              <div className="step-number">2</div>
              <h3>Paste the Job Description</h3>
              <p>
                Copy the full job posting from any platform — LinkedIn, company career pages, job boards — and paste it into the analysis field.
              </p>
            </div>

            <div className="step">
              <div className="step-number">3</div>
              <h3>Review and Act</h3>
              <p>
                Get your ATS score, a keyword gap report, section health check, and Gemini AI recommendations ready to implement before you submit.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA ─────────────────────────────────── */}
      <section className="cta-section">
        <h2>Ready to pass the ATS filter?</h2>
        <p>
          Stop guessing why your applications go silent. Analyze your resume against the job in under a minute.
        </p>
        <button className="btn btn-white btn-lg" onClick={onLaunchTool}>
          Analyze My Resume Free
          <ArrowRight size={18} />
        </button>
      </section>
    </>
  );
}
