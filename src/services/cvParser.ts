import * as pdfjs from 'pdfjs-dist';
import mammoth from 'mammoth';

// Load pdfjs worker from CDN (client-side only, never bundled into main JS)
pdfjs.GlobalWorkerOptions.workerSrc =
  `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

// ─────────────────────────────────────────────────────────────────────────────
// TYPES
// ─────────────────────────────────────────────────────────────────────────────
export interface BasicAnalysis {
  wordCount: number;
  charCount: number;
  pageEstimate: number;
  contactInfo: {
    email?: string;
    phone?: string;
    linkedin?: string;
    github?: string;
    website?: string;
  };
  sections: {
    experience: boolean;
    education: boolean;
    skills: boolean;
    projects: boolean;
    summary: boolean;
    certifications: boolean;
    languages: boolean;
  };
  detectedSkills: string[];
  offlineScore: number;
  /** Deterministic hash of the full extracted text for change detection */
  textHash: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// PARSERS
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Extracts text from a PDF ArrayBuffer. Preserves line breaks between items
 * so that section headings are separated from body text, which significantly
 * improves heading detection accuracy.
 */
export async function parsePdf(arrayBuffer: ArrayBuffer): Promise<string> {
  try {
    const loadingTask = pdfjs.getDocument({ data: new Uint8Array(arrayBuffer) });
    const pdf = await loadingTask.promise;
    const pages: string[] = [];

    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();

      // Group items by Y-position (same line) so words on the same line are
      // joined with a space and different lines get a newline between them.
      const lineMap = new Map<number, string[]>();
      for (const item of content.items as any[]) {
        if (!item.str) continue;
        // Round Y coordinate to nearest 2 px to bucket items on the same line
        const y = Math.round(item.transform[5] / 2) * 2;
        if (!lineMap.has(y)) lineMap.set(y, []);
        lineMap.get(y)!.push(item.str);
      }

      // Sort by descending Y (top of page first) then join
      const sortedYs = Array.from(lineMap.keys()).sort((a, b) => b - a);
      const pageText = sortedYs
        .map(y => lineMap.get(y)!.join(' ').trim())
        .filter(line => line.length > 0)
        .join('\n');

      pages.push(pageText);
    }

    return pages.join('\n\n');
  } catch (error) {
    console.error('PDF parsing error:', error);
    throw new Error(
      'Failed to read the PDF. Make sure the file is not password-protected or image-only (scanned).'
    );
  }
}

/**
 * Extracts text from a DOCX ArrayBuffer via mammoth.
 */
export async function parseDocx(arrayBuffer: ArrayBuffer): Promise<string> {
  try {
    const result = await mammoth.extractRawText({ arrayBuffer });
    return result.value;
  } catch (error) {
    console.error('DOCX parsing error:', error);
    throw new Error('Failed to read the Word document. Make sure the file is not corrupted.');
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// UTILITIES
// ─────────────────────────────────────────────────────────────────────────────

/** Escape all regex metacharacters so skill strings can be used in RegExp() */
function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Simple, fast deterministic hash (djb2) for change detection.
 * Returns a fixed-length hex string. Same text always → same hash.
 */
export function hashText(text: string): string {
  let h = 5381;
  for (let i = 0; i < text.length; i++) {
    h = ((h << 5) + h) ^ text.charCodeAt(i);
    h = h >>> 0; // keep unsigned 32-bit
  }
  return h.toString(16).padStart(8, '0');
}

/**
 * Returns a case-insensitive pattern that matches the skill as a complete token.
 * Handles special chars (c++, .net, c#, ci/cd, rest api).
 */
function skillPattern(skill: string): RegExp {
  const esc = escapeRegex(skill);
  // Use lookahead/lookbehind instead of \b because \b doesn't work next to
  // non-word characters like + or #.
  return new RegExp(`(?<![A-Za-z0-9])${esc}(?![A-Za-z0-9])`, 'i');
}

// ─────────────────────────────────────────────────────────────────────────────
// SKILLS DATABASE
// ─────────────────────────────────────────────────────────────────────────────
const COMMON_SKILLS: string[] = [
  // Frontend
  'javascript', 'typescript', 'react', 'react native', 'next.js', 'nextjs',
  'vue', 'vue.js', 'angular', 'svelte', 'html', 'css', 'sass', 'scss',
  'tailwind', 'bootstrap', 'webpack', 'vite', 'babel',
  // Backend
  'node.js', 'nodejs', 'express', 'fastify', 'nestjs', 'django', 'flask',
  'fastapi', 'spring', 'spring boot', 'laravel', 'rails', 'asp.net',
  // Languages
  'python', 'java', 'kotlin', 'scala', 'c++', 'c#', '.net', 'rust',
  'go', 'golang', 'ruby', 'php', 'swift', 'dart', 'r',
  // Databases
  'sql', 'postgresql', 'mysql', 'sqlite', 'mongodb', 'redis', 'elasticsearch',
  'dynamodb', 'firestore', 'cassandra', 'oracle',
  // Cloud & DevOps
  'aws', 'azure', 'gcp', 'google cloud', 'docker', 'kubernetes', 'helm',
  'terraform', 'ansible', 'jenkins', 'github actions', 'gitlab ci', 'ci/cd',
  'linux', 'bash', 'shell scripting',
  // APIs & Architecture
  'graphql', 'rest api', 'restful', 'grpc', 'microservices', 'websockets',
  'oauth', 'jwt', 'openapi', 'swagger',
  // Tools & Practices
  'git', 'github', 'gitlab', 'jira', 'confluence', 'agile', 'scrum',
  'kanban', 'tdd', 'bdd', 'testing', 'jest', 'cypress', 'selenium',
  'pytest', 'junit', 'mocha', 'postman',
  // Data / AI
  'machine learning', 'deep learning', 'tensorflow', 'pytorch', 'pandas',
  'numpy', 'scikit-learn', 'data analysis', 'power bi', 'tableau',
  // Mobile
  'flutter', 'android', 'ios', 'react native',
];

// ─────────────────────────────────────────────────────────────────────────────
// SECTION DETECTION
// Each section has multiple trigger keywords to handle varied CV formats.
// ─────────────────────────────────────────────────────────────────────────────
const SECTION_PATTERNS: Record<keyof BasicAnalysis['sections'], RegExp> = {
  experience: /\b(work\s+experience|experience|employment(\s+history)?|professional\s+(background|experience)|career\s+history|positions?\s+held|work\s+history|job\s+history)\b/i,
  education: /\b(education|academic(\s+background)?|qualifications?|degrees?|university|college|schooling|training(\s+&?\s*education)?)\b/i,
  skills: /\b(skills|technical\s+skills?|core\s+(skills?|competencies)|technologies|tools?\s+&?\s+technologies|areas?\s+of\s+expertise|proficiencies|expertise)\b/i,
  projects: /\b(projects?|personal\s+projects?|side\s+projects?|portfolio|open[\s-]source|academic\s+projects?|key\s+projects?)\b/i,
  summary: /\b(summary|professional\s+summary|objective|career\s+objective|about\s+me|personal\s+statement|profile|overview)\b/i,
  certifications: /\b(certifications?|licenses?|accreditations?|credentials?|courses?|awards?)\b/i,
  languages: /\b(languages?|spoken\s+languages?|language\s+proficiency)\b/i,
};

// ─────────────────────────────────────────────────────────────────────────────
// MAIN ANALYSIS FUNCTION
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Analyzes extracted resume text. Fully deterministic — same input always
 * produces the same score and the same textHash, so the UI can detect when
 * a new/changed document has been uploaded.
 */
export function analyzeCvLocally(text: string, jobDescription?: string): BasicAnalysis {
  // ── Normalise ──────────────────────────────────────────────────────────────
  const normalized = text.toLowerCase();

  // ── Word / char counts ────────────────────────────────────────────────────
  const words = text.trim().split(/\s+/).filter(w => w.length > 0);
  const wordCount = words.length;
  const charCount = text.replace(/\s/g, '').length;
  // Estimate pages: ~400 words/page (standard resume density)
  const pageEstimate = Math.max(1, Math.round(wordCount / 400));

  // ── Change-detection hash ─────────────────────────────────────────────────
  const textHash = hashText(text.trim());

  // ── Contact Info ──────────────────────────────────────────────────────────
  const emailMatch   = text.match(/[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}/);
  // Supports +254…, 07…, (555) 555-5555, international formats
  const phoneMatch   = text.match(/(\+?\d{1,4}[\s\-.]?)?\(?\d{2,4}\)?[\s\-.]?\d{3,4}[\s\-.]?\d{3,4}/);
  const linkedinMatch = text.match(/linkedin\.com\/in\/[a-zA-Z0-9_\-]+/i);
  const githubMatch  = text.match(/github\.com\/[a-zA-Z0-9_\-]+/i);

  // Website: anything that looks like a URL but isn't email/linkedin/github
  let website: string | undefined;
  const urlMatches = text.match(/(?:https?:\/\/)?(?:www\.)[a-zA-Z0-9\-]+\.[a-zA-Z]{2,}(?:\/[^\s]*)?\b/g);
  if (urlMatches) {
    const exclude = ['linkedin.com', 'github.com'];
    website = urlMatches.find(u => !exclude.some(e => u.toLowerCase().includes(e)));
  }

  const contactInfo = {
    email:   emailMatch    ? emailMatch[0]    : undefined,
    phone:   phoneMatch    ? phoneMatch[0]    : undefined,
    linkedin: linkedinMatch ? linkedinMatch[0] : undefined,
    github:  githubMatch   ? githubMatch[0]   : undefined,
    website,
  };

  // ── Sections ──────────────────────────────────────────────────────────────
  const sections = {
    experience:     SECTION_PATTERNS.experience.test(text),
    education:      SECTION_PATTERNS.education.test(text),
    skills:         SECTION_PATTERNS.skills.test(text),
    projects:       SECTION_PATTERNS.projects.test(text),
    summary:        SECTION_PATTERNS.summary.test(text),
    certifications: SECTION_PATTERNS.certifications.test(text),
    languages:      SECTION_PATTERNS.languages.test(text),
  };

  // ── Skills detection ──────────────────────────────────────────────────────
  const detectedSkills: string[] = [];
  for (const skill of COMMON_SKILLS) {
    if (skillPattern(skill).test(normalized)) {
      // Title-case display name
      const display = skill
        .split(' ')
        .map(w => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ');
      if (!detectedSkills.includes(display)) detectedSkills.push(display);
    }
  }

  // ── Scoring (deterministic, 0–100) ────────────────────────────────────────
  // Points breakdown:
  //   Base text presence      : 10
  //   Sections (up to 5 core) : 5 pts each  → max 25
  //   Extra sections (2 bonus): 2.5 pts each → max 5
  //   Contact info            : 5 pts each  → max 20
  //   Word count range        : 0/10/15
  //   Skill breadth           : 0/5/10
  //   JD keyword match        : 0–15
  // Max possible: 10 + 25 + 5 + 20 + 15 + 10 + 15 = 100

  let score = 10;

  // Core sections
  const CORE: (keyof typeof sections)[] = ['summary', 'experience', 'skills', 'education', 'projects'];
  CORE.forEach(s => { if (sections[s]) score += 5; });

  // Bonus sections
  if (sections.certifications) score += 2;
  if (sections.languages)      score += 2;

  // Contact info
  if (contactInfo.email)    score += 5;
  if (contactInfo.phone)    score += 5;
  if (contactInfo.linkedin) score += 5;
  if (contactInfo.github || contactInfo.website) score += 5;

  // Word count
  if (wordCount >= 300 && wordCount <= 1000)        score += 15;
  else if (wordCount > 1000 && wordCount <= 1500)   score += 10;
  else if (wordCount > 150 && wordCount < 300)      score += 5;
  // < 150 or > 1500: 0

  // Skill breadth
  if (detectedSkills.length >= 10)     score += 10;
  else if (detectedSkills.length >= 5) score += 5;

  // JD keyword alignment
  if (jobDescription && jobDescription.trim().length > 0) {
    const jdNorm = jobDescription.toLowerCase();
    const jdSkills = COMMON_SKILLS.filter(sk => skillPattern(sk).test(jdNorm));
    if (jdSkills.length > 0) {
      const matched = jdSkills.filter(sk => skillPattern(sk).test(normalized));
      const ratio = matched.length / jdSkills.length;
      score += Math.round(ratio * 15);
    } else {
      // JD provided but no known skills found in it — give a small neutral bonus
      score += 5;
    }
  }

  const offlineScore = Math.max(0, Math.min(100, score));

  return {
    wordCount,
    charCount,
    pageEstimate,
    contactInfo,
    sections,
    detectedSkills,
    offlineScore,
    textHash,
  };
}
