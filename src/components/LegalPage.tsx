import { useState } from 'react';

type LegalTab = 'terms' | 'privacy' | 'cookies';

export function LegalPage() {
  const [tab, setTab] = useState<LegalTab>('terms');

  return (
    <div>
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '20px', fontWeight: 800, letterSpacing: '-0.5px', marginBottom: '4px' }}>
          Legal Information
        </h1>
        <p style={{ fontSize: '13.5px', color: 'var(--gray-500)' }}>
          Terms of service, data handling, and compliance policies.
        </p>
      </div>

      <div className="tool-tabs" style={{ marginBottom: '24px' }}>
        <button className={`tool-tab ${tab === 'terms' ? 'active' : ''}`} onClick={() => setTab('terms')}>
          Terms of Service
        </button>
        <button className={`tool-tab ${tab === 'privacy' ? 'active' : ''}`} onClick={() => setTab('privacy')}>
          Privacy Policy
        </button>
        <button className={`tool-tab ${tab === 'cookies' ? 'active' : ''}`} onClick={() => setTab('cookies')}>
          Cookie Policy
        </button>
      </div>

      <div className="card">
        {tab === 'terms' && (
          <div className="legal-body">
            <h1>Terms of Service</h1>
            <p className="last-updated">Last updated: June 30, 2026</p>

            <h2>1. Acceptance of Terms</h2>
            <p>By accessing and using the ResumeATS application, you agree to be bound by these Terms of Service. If you do not agree with any part of these terms, you may not use the application.</p>

            <h2>2. Description of Service</h2>
            <p>ResumeATS is a browser-based tool that helps job seekers evaluate the compatibility of their resume against a target job description using heuristic analysis and AI-powered recommendations. The service operates entirely client-side — uploaded documents are processed in your browser and are never transmitted to our servers.</p>

            <h2>3. AI-Generated Content Disclaimer</h2>
            <p>Analysis scores, keyword suggestions, bullet-point rewrites, and recommendations are generated automatically by algorithmic models and Google Gemini AI. These outputs:</p>
            <ul>
              <li>Are informational only and do not guarantee job application success.</li>
              <li>Do not represent the actual screening criteria of any specific employer or ATS platform.</li>
              <li>Should be reviewed critically before applying to any position.</li>
            </ul>

            <h2>4. Privacy and Data Processing</h2>
            <p>Your resume documents and job description text are processed entirely within your web browser. We do not collect, store, or transmit your personal data or document content to our servers. AI queries are sent directly from your browser to Google Gemini APIs using your own API credentials.</p>

            <h2>5. Modifications to Service</h2>
            <p>We reserve the right to modify, update, or discontinue the service at any time without notice. We are not liable to you or any third party for changes, suspension, or termination of the service.</p>

            <h2>6. Limitation of Liability</h2>
            <p>To the maximum extent permitted by law, ResumeATS shall not be liable for any indirect, incidental, special, or consequential damages arising from use of this service, including lost job opportunities or employment decisions made by third parties.</p>
          </div>
        )}

        {tab === 'privacy' && (
          <div className="legal-body">
            <h1>Privacy Policy</h1>
            <p className="last-updated">Last updated: June 30, 2026</p>

            <h2>1. Information We Do Not Collect</h2>
            <p>We do not collect, store, process, or transmit to our own servers:</p>
            <ul>
              <li>Your resume or CV files in any format.</li>
              <li>Extracted resume text or personal information therein.</li>
              <li>Job description text you provide for analysis.</li>
              <li>Your name, email address, or any personally identifiable information.</li>
            </ul>

            <h2>2. Local Browser Storage</h2>
            <p>The application uses browser Local Storage solely for the following purposes:</p>
            <ul>
              <li><strong>Gemini API Key:</strong> If you enter a custom API key in the settings, it is stored in your browser's local storage. It is sent only to Google Gemini API endpoints and never to our servers.</li>
              <li><strong>Scan History:</strong> Summary metadata from previous analyses (filename, scores, dates) is stored locally for your convenience. Full document text is held only in session memory and is cleared when you close the browser tab.</li>
            </ul>

            <h2>3. Third-Party Services</h2>
            <p>When you enable AI analysis, extracted resume text and job description content are transmitted directly from your browser to Google's Gemini API. By using the AI features, you also agree to Google's applicable API Terms of Service and Privacy Policies.</p>

            <h2>4. Your Control Over Data</h2>
            <p>You can delete all locally stored data at any time by using the "Clear All" option in the Scan History tab, or by clearing your browser's local storage through the browser developer tools.</p>
          </div>
        )}

        {tab === 'cookies' && (
          <div className="legal-body">
            <h1>Cookie Policy</h1>
            <p className="last-updated">Last updated: June 30, 2026</p>

            <h2>1. We Do Not Use Tracking Cookies</h2>
            <p>ResumeATS does not use cookies for tracking, analytics, advertising, or any third-party profiling purposes.</p>

            <h2>2. Browser Local Storage</h2>
            <p>Instead of cookies, we use browser Local Storage for essential application functionality:</p>
            <ul>
              <li>Storing your custom Gemini API key so you do not need to re-enter it on each visit.</li>
              <li>Persisting your scan history so you can revisit previous analysis reports.</li>
            </ul>

            <h2>3. Controlling Local Storage</h2>
            <p>You can clear all application data stored in your browser at any time. Open your browser's developer tools, navigate to Application &gt; Local Storage, and delete the relevant entries — or use the in-app "Clear All" button in the Scan History section.</p>

            <h2>4. Updates to This Policy</h2>
            <p>If our use of local storage or cookies changes, we will update this policy and revise the date above accordingly.</p>
          </div>
        )}
      </div>
    </div>
  );
}
