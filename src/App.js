/**
 * ProResume Studio — Guided Corporate & MBA Resume Builder
 * ---------------------------------------------------------
 * Single-file React version (polished UI).
 *
 * Setup: `npm install lucide-react` — that's the only required package.
 * Tailwind: NO setup needed in your project. All utilities used by this
 * file — including every responsive breakpoint (400/480/640/768/1024/
 * 1280px) — are pre-compiled and embedded in the internal CSS at the
 * bottom of this file, so the UI is styled and responsive on any device
 * from the first paint, whether or not the host project (Vite, Vercel,
 * anything) has Tailwind configured. If it does, the identical rules
 * coexist harmlessly.
 * PDF/DOCX import & export libraries are also loaded on demand from CDN
 * inside this file, so no other packages are needed.
 * Styling = Tailwind utility classes + internal CSS (<style> below).
 *
 * Features preserved from the original:
 * 8-step guided wizard · import old resume (PDF/DOCX) with in-browser
 * parsing · missing-details audit with quick-jump badges · sample data ·
 * ephemeral session storage (refresh = clean start) · A4 preview ·
 * Download PDF · Download DOCX · Print.
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle, ArrowLeft, ArrowRight, Award, Briefcase, Check, CheckCircle2,
  Download, Eye, FileDown, FileText, FileUp, FolderKanban, GraduationCap,
  Languages, Link2, Loader2, Mail, MapPin, Phone, Plus, Printer, ShieldCheck,
  Sparkles, Target, Trash2, Trophy, Upload, User, Wand2, Wrench, X,
} from 'lucide-react';

/**
 * Viewport meta — CRITICAL for responsiveness on phones/tablets.
 * Without <meta name="viewport" content="width=device-width, …"> in
 * index.html, mobile browsers assume the page is ~980px wide and shrink
 * the DESKTOP layout to fit the screen: two-column forms, side-by-side
 * hero, tiny text — no responsive breakpoint ever triggers. Since this
 * is a single-file component, inject/fix the tag here at import time
 * (before first render) so it works even if index.html is missing it.
 * Adding the same tag directly to index.html is still the cleanest
 * permanent fix; this makes the file correct either way.
 */
function ensureViewportMeta() {
  if (typeof document === 'undefined') return;
  let meta = document.querySelector('meta[name="viewport"]');
  if (!meta) {
    meta = document.createElement('meta');
    meta.name = 'viewport';
    document.head.appendChild(meta);
  }
  const desired = 'width=device-width, initial-scale=1.0, viewport-fit=cover';
  if (meta.getAttribute('content') !== desired) meta.setAttribute('content', desired);
}
ensureViewportMeta();

/* ============================================================================
   1. CONSTANTS, STATE SHAPES & SAMPLE DATA
   ============================================================================ */

const STORAGE_KEY = 'proresume_ephemeral_session_v1';

const STEPS = [
  { id: 1, short: 'Header', title: 'Header & Contact Information', icon: User, hint: 'Who you are and how recruiters reach you' },
  { id: 2, short: 'Objective', title: 'Career Objective', icon: Target, hint: 'Your target role in 2–3 sharp lines' },
  { id: 3, short: 'Skills', title: 'Key Skills', icon: Sparkles, hint: 'Functional strengths, tools and languages' },
  { id: 4, short: 'Education', title: 'Education History', icon: GraduationCap, hint: 'MBA → Graduation → HSC → SSC' },
  { id: 5, short: 'Experience', title: 'Internships & Work Experience', icon: Briefcase, hint: 'Roles with quantified impact bullets' },
  { id: 6, short: 'Projects', title: 'Academic & Live Projects', icon: FolderKanban, hint: 'Live, capstone and research projects' },
  { id: 7, short: 'Leadership', title: 'Leadership & Achievements', icon: Trophy, hint: 'Positions of responsibility and wins' },
  { id: 8, short: 'Certs & Interests', title: 'Certifications & Interests', icon: Award, hint: 'Credentials and what you enjoy' },
];

const getEmptyState = () => ({
  header: { fullName: '', headline: '', specializations: '', location: '', phone: '', email: '', linkedin: '' },
  objective: '',
  skills: { functional: '', tools: '', languages: '' },
  education: [{ degreeAndInst: '', score: '', year: '' }],
  experience: { totalExperience: '', items: [{ roleAndCompany: '', duration: '', bullets: [''] }] },
  projects: [{ title: '', duration: '', bullets: [''] }],
  leadership: [''],
  certifications: [{ nameAndIssuer: '', date: '' }],
  interests: '',
});

const getSampleState = () => ({
  header: {
    fullName: 'FIRSTNAME LASTNAME',
    headline: 'MBA, Marketing',
    specializations: 'Brand Management · Market Research · Sales Strategy',
    location: 'Mumbai, Maharashtra',
    phone: '+91 XXXXX XXXXX',
    email: 'firstname.lastname@email.com',
    linkedin: 'linkedin.com/in/yourname',
  },
  objective: 'To secure a Brand Management Trainee role in the FMCG sector, leveraging my market research and consumer insight skills to drive brand growth and market share.',
  skills: {
    functional: 'Brand management, market research, consumer insights, sales and distribution',
    tools: 'Advanced Excel, Power BI, SPSS, Google Analytics, Canva',
    languages: 'English, Hindi, Marathi',
  },
  education: [
    { degreeAndInst: 'MBA, Marketing, ABC Institute of Management, University of Mumbai', score: 'CGPA 8.2', year: '2025 – 2027' },
    { degreeAndInst: 'BBA, XYZ College, University of Mumbai', score: 'CGPA 8.5', year: '2025' },
    { degreeAndInst: 'HSC, Commerce, Maharashtra State Board', score: '82%', year: '2022' },
    { degreeAndInst: 'SSC, Maharashtra State Board', score: '88%', year: '2020' },
  ],
  experience: {
    totalExperience: '24 months',
    items: [
      {
        roleAndCompany: 'Summer Intern, Marketing, ABC Consumer Products Ltd, Mumbai',
        duration: 'Apr 2026 – Jun 2026',
        bullets: [
          'Analysed 12 months of sales data across 40 distributors to flag 3 underperforming territories',
          'Surveyed 150 retailers; recommendations adopted in the Q3 trade scheme',
        ],
      },
      {
        roleAndCompany: 'Sales Executive, XYZ Paints Ltd, Pune',
        duration: 'Jul 2023 – Jun 2025',
        bullets: [
          'Managed 25 dealer accounts worth ₹40 lakh a month; achieved 112% of the annual target',
          'Onboarded 8 new dealers in 2 untapped districts, adding ₹6 lakh in monthly sales',
        ],
      },
    ],
  },
  projects: [
    {
      title: 'Live Project: Go-to-market plan for a new snack brand',
      duration: 'Sep 2026 – Nov 2026',
      bullets: ['Built the launch plan from 200 consumer responses and a map of 6 competitors'],
    },
  ],
  leadership: [
    'Marketing Club Member: organised 3 industry talks with 200+ attendees',
    'Winner, inter B-school case competition 2026, among 60 teams',
    'Placement Committee Representative: coordinated 15+ recruiter visits for a batch of 120',
  ],
  certifications: [
    { nameAndIssuer: 'Google Analytics Certification, Google', date: 'Jan 2026' },
    { nameAndIssuer: 'Power BI Data Analyst, Microsoft', date: 'Mar 2026' },
  ],
  interests: 'Trekking, reading business biographies, chess',
});

/* ============================================================================
   2. MISSING-DETAILS AUDIT ENGINE (pure — same rules as the original)
   ============================================================================ */

function auditResume(state) {
  const missing = [];
  const { header, objective, skills, education, experience, projects, leadership, certifications, interests } = state;
  const blank = (v) => !String(v || '').trim();

  if (blank(header.fullName)) missing.push({ step: 1, label: 'Full Name' });
  if (blank(header.headline)) missing.push({ step: 1, label: 'Degree / Headline' });
  if (blank(header.specializations)) missing.push({ step: 1, label: 'Core Focus Areas' });
  if (blank(header.location)) missing.push({ step: 1, label: 'City, State' });
  if (blank(header.phone)) missing.push({ step: 1, label: 'Phone Number' });
  if (blank(header.email)) missing.push({ step: 1, label: 'Email Address' });
  if (blank(header.linkedin)) missing.push({ step: 1, label: 'LinkedIn URL' });
  if (blank(objective)) missing.push({ step: 2, label: 'Career Objective' });
  if (blank(skills.functional)) missing.push({ step: 3, label: 'Functional Skills' });
  if (blank(skills.tools)) missing.push({ step: 3, label: 'Tools & Software' });
  if (blank(skills.languages)) missing.push({ step: 3, label: 'Languages Known' });

  const validEdu = education.filter((e) => e.degreeAndInst.trim() || e.score.trim() || e.year.trim());
  if (validEdu.length === 0) missing.push({ step: 4, label: 'Education History' });
  else if (validEdu.some((e) => !e.score.trim() || !e.year.trim()))
    missing.push({ step: 4, label: 'Education CGPA/% or Year' });

  const validExp = experience.items.filter((e) => e.roleAndCompany.trim() || e.bullets.some((b) => b.trim()));
  if (validExp.length === 0) missing.push({ step: 5, label: 'Internships / Work Experience' });
  else if (validExp.some((e) => !e.duration.trim()))
    missing.push({ step: 5, label: 'Experience Dates/Duration' });

  if (!projects.some((p) => p.title.trim() || p.bullets.some((b) => b.trim())))
    missing.push({ step: 6, label: 'Projects' });
  if (!leadership.some((l) => l.trim())) missing.push({ step: 7, label: 'Leadership & Achievements' });
  if (!certifications.some((c) => c.nameAndIssuer.trim() || c.date.trim()))
    missing.push({ step: 8, label: 'Certifications' });
  if (blank(interests)) missing.push({ step: 8, label: 'Interests & Hobbies' });

  return missing;
}
const TOTAL_CHECKS = 18; // max audit entries — drives the completeness meter

/* ============================================================================
   3. HEURISTIC RESUME PARSER (imported PDF/DOCX text → template sections)
   ============================================================================ */

function parseResumeRawText(rawText) {
  const state = getEmptyState();
  const lines = rawText.split(/\r?\n/).map((l) => l.replace(/ /g, ' ').trim()).filter(Boolean);

  const SECTION_RULES = [
    { key: 'objective', regex: /^(career\s*objective|objective|professional\s*summary|executive\s*summary|summary|profile|about\s*me)\b[:\-]?$/i },
    { key: 'skills', regex: /^(key\s*skills|core\s*skills|technical\s*skills|skills|core\s*competencies|areas\s*of\s*expertise|skills\s*&\s*competencies)\b[:\-]?$/i },
    { key: 'education', regex: /^(education|academic\s*qualification|academic\s*qualifications|educational\s*qualification|academic\s*background|academics)\b[:\-]?$/i },
    { key: 'experience', regex: /^(internships?\s*(&|and)?\s*work\s*experience|work\s*experience|professional\s*experience|experience|employment\s*history|internships?|summer\s*internship)\b[:\-]?$/i },
    { key: 'projects', regex: /^(projects|academic\s*projects|live\s*projects|key\s*projects|research\s*projects)\b[:\-]?$/i },
    { key: 'leadership', regex: /^(leadership\s*(&|and)?\s*achievements?|positions?\s*of\s*responsibility|extra[\s-]*curricular(\s*activities)?|achievements?|awards?\s*(&|and)?\s*achievements?|honors?\s*(&|and)?\s*awards?)\b[:\-]?$/i },
    { key: 'certifications', regex: /^(certifications?|courses?\s*(&|and)?\s*certifications?|licenses?\s*(&|and)?\s*certifications?|professional\s*certifications?)\b[:\-]?$/i },
    { key: 'interests', regex: /^(interests?|hobbies|interests?\s*(&|and)?\s*hobbies|personal\s*interests?)\b[:\-]?$/i },
  ];
  const detectSection = (line) => {
    const clean = line.replace(/[:\-–—|]+$/, '').trim();
    if (clean.length > 55) return null;
    const rule = SECTION_RULES.find((r) => r.regex.test(clean));
    return rule ? rule.key : null;
  };

  const buckets = { header: [], objective: [], skills: [], education: [], experience: [], projects: [], leadership: [], certifications: [], interests: [] };
  let current = 'header';
  for (const line of lines) {
    const matched = detectSection(line);
    if (matched) current = matched;
    else buckets[current].push(line);
  }

  /* Header & contact */
  const top = lines.slice(0, 12).join(' | ');
  const email = top.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  if (email) state.header.email = email[0];
  const phone = top.match(/(?:\+91[\s-]?)?(?:\d[\s-]?){10,12}/);
  if (phone && phone[0].replace(/\D/g, '').length >= 10) state.header.phone = phone[0].trim();
  const linkedin = top.match(/(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/[a-zA-Z0-9_-]+/i);
  if (linkedin) state.header.linkedin = linkedin[0].replace(/^https?:\/\/(www\.)?/i, '');

  const nonContact = [];
  (buckets.header.length ? buckets.header : lines.slice(0, 4)).forEach((line) => {
    const kept = [];
    line.split(/\s*\|\s*|\s*•\s*|\t+/).map((t) => t.trim()).filter(Boolean).forEach((tok) => {
      if (state.header.email && tok.includes(state.header.email)) return;
      if (state.header.phone && tok.includes(state.header.phone)) return;
      if (state.header.linkedin && tok.toLowerCase().includes('linkedin.com')) return;
      if (!state.header.location && /^[A-Z][a-zA-Z\s]+,\s*[A-Z][a-zA-Z\s]+$/.test(tok) &&
          !/(MBA|BBA|B\.Tech|B\.Com|Management|Marketing|Finance)/i.test(tok)) {
        state.header.location = tok;
        return;
      }
      kept.push(tok);
    });
    if (kept.length) nonContact.push(kept);
  });
  if (nonContact.length) {
    state.header.fullName = nonContact[0][0] || '';
    if (nonContact.length > 1) {
      state.header.headline = nonContact[1][0] || '';
      if (nonContact[1].length > 1) state.header.specializations = nonContact[1].slice(1).join(' · ');
    }
  }

  if (buckets.objective.length) state.objective = buckets.objective.join(' ').replace(/\s+/g, ' ').trim();

  /* Skills */
  if (buckets.skills.length) {
    let categorized = false;
    const rest = [];
    buckets.skills.forEach((line) => {
      const fn = line.match(/^(?:functional(?:\s*skills)?|domain(?:\s*skills)?|core\s*skills)\s*[:\-]\s*(.+)$/i);
      const tl = line.match(/^(?:tools?(?:\s*&\s*software)?|software|technical(?:\s*skills)?|technologies)\s*[:\-]\s*(.+)$/i);
      const lg = line.match(/^(?:languages?(?:\s*known)?)\s*[:\-]\s*(.+)$/i);
      if (fn) { state.skills.functional = fn[1].trim(); categorized = true; }
      else if (tl) { state.skills.tools = tl[1].trim(); categorized = true; }
      else if (lg) { state.skills.languages = lg[1].trim(); categorized = true; }
      else rest.push(line.replace(/^[•\-*▪]\s*/, ''));
    });
    if (rest.length && (!categorized || !state.skills.functional)) state.skills.functional = rest.join(', ');
  }

  const extractDateAndTitle = (line) => {
    const clean = line.replace(/^[•\-*▪]\s*/, '').trim();
    const m = clean.match(/((?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\.?\s*\d{4}\s*(?:[-–—to]+\s*(?:Present|Current|(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\.?\s*\d{4}))?|\b20\d{2}\s*[-–—]\s*(?:20\d{2}|Present|Current)\b|\b20\d{2}\b)$/i);
    return m
      ? { left: clean.slice(0, m.index).replace(/[\s|,\-–—]+$/, '').trim(), date: m[1].trim() }
      : { left: clean, date: '' };
  };

  /* Education */
  if (buckets.education.length) {
    const entries = [];
    buckets.education.forEach((line) => {
      const { left, date } = extractDateAndTitle(line);
      let degreeAndInst = left;
      let score = '';
      const sm = left.match(/(?:\|\s*)?((?:CGPA|GPA|Percentage|Marks)\s*[:\-]?\s*\d+(?:\.\d+)?%?|\b\d{2}(?:\.\d+)?%)/i);
      if (sm) {
        score = sm[1].trim();
        degreeAndInst = left.replace(sm[0], '').replace(/[\s|,\-–—]+$/, '').trim();
      }
      if (degreeAndInst || score || date) entries.push({ degreeAndInst, score, year: date });
    });
    if (entries.length) state.education = entries;
  }

  const parseItemized = (block) => {
    const items = [];
    let cur = null;
    block.forEach((line) => {
      const isBullet = /^[•\-*▪●◦]\s+/.test(line);
      const { left, date } = extractDateAndTitle(line);
      if (!isBullet && (date || !cur)) {
        if (cur) items.push(cur);
        cur = { title: left, duration: date, bullets: [] };
      } else if (cur) cur.bullets.push(line.replace(/^[•\-*▪●◦]\s*/, '').trim());
      else cur = { title: left, duration: date, bullets: [] };
    });
    if (cur) items.push(cur);
    return items;
  };

  /* Experience */
  if (buckets.experience.length) {
    const expLines = [];
    buckets.experience.forEach((line) => {
      const total = line.match(/^total\s*(?:work\s*)?experience\s*[:\-]\s*(.+)$/i);
      if (total) state.experience.totalExperience = total[1].trim();
      else expLines.push(line);
    });
    const parsed = parseItemized(expLines);
    if (parsed.length)
      state.experience.items = parsed.map((i) => ({
        roleAndCompany: i.title, duration: i.duration, bullets: i.bullets.length ? i.bullets : [''],
      }));
  }

  /* Projects / leadership / certifications / interests */
  if (buckets.projects.length) {
    const parsed = parseItemized(buckets.projects);
    if (parsed.length)
      state.projects = parsed.map((i) => ({ title: i.title, duration: i.duration, bullets: i.bullets.length ? i.bullets : [''] }));
  }
  if (buckets.leadership.length) {
    const items = buckets.leadership.map((l) => l.replace(/^[•\-*▪●◦]\s*/, '').trim()).filter(Boolean);
    if (items.length) state.leadership = items;
  }
  if (buckets.certifications.length) {
    const items = buckets.certifications
      .map((line) => { const { left, date } = extractDateAndTitle(line); return { nameAndIssuer: left, date }; })
      .filter((c) => c.nameAndIssuer || c.date);
    if (items.length) state.certifications = items;
  }
  if (buckets.interests.length)
    state.interests = buckets.interests.map((l) => l.replace(/^[•\-*▪●◦]\s*/, '').trim()).join(', ');

  return state;
}

/* ============================================================================
   4. ON-DEMAND CDN LIBRARIES (import parsers + exporters — no npm installs)
   ============================================================================ */

const CDN = {
  html2pdf: 'https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js',
  docx: 'https://unpkg.com/docx@8.5.0/build/index.umd.js',
  fileSaver: 'https://cdnjs.cloudflare.com/ajax/libs/FileSaver.js/2.0.5/FileSaver.min.js',
  pdfjs: 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js',
  pdfWorker: 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js',
  mammoth: 'https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.6.0/mammoth.browser.min.js',
};

const scriptCache = {};
function loadScript(src) {
  if (!scriptCache[src]) {
    scriptCache[src] = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = src;
      s.onload = resolve;
      s.onerror = () => reject(new Error('A helper library could not be loaded. Check your connection and try again.'));
      document.head.appendChild(s);
    });
  }
  return scriptCache[src];
}

async function extractTextFromPDF(file) {
  await loadScript(CDN.pdfjs);
  const pdfjsLib = window.pdfjsLib;
  pdfjsLib.GlobalWorkerOptions.workerSrc = CDN.pdfWorker;
  const pdf = await pdfjsLib.getDocument({ data: await file.arrayBuffer() }).promise;
  const fullLines = [];
  for (let p = 1; p <= pdf.numPages; p++) {
    const page = await pdf.getPage(p);
    const { items } = await page.getTextContent();
    const rows = [];
    items.forEach((item) => {
      const str = (item.str || '').trim();
      if (!str) return;
      const x = item.transform ? item.transform[4] : 0;
      const y = item.transform ? Math.round(item.transform[5] / 4) * 4 : 0;
      let row = rows.find((r) => Math.abs(r.y - y) <= 4);
      if (!row) { row = { y, parts: [] }; rows.push(row); }
      row.parts.push({ x, str });
    });
    rows.sort((a, b) => b.y - a.y);
    rows.forEach((row) => {
      row.parts.sort((a, b) => a.x - b.x);
      let line = '';
      row.parts.forEach((part, i) => {
        if (i > 0) {
          const prev = row.parts[i - 1];
          line += part.x - (prev.x + prev.str.length * 4.5) > 45 ? '   ' : ' ';
        }
        line += part.str;
      });
      if (line.trim()) fullLines.push(line.trim());
    });
  }
  return fullLines.join('\n');
}

async function extractTextFromDOCX(file) {
  await loadScript(CDN.mammoth);
  const result = await window.mammoth.extractRawText({ arrayBuffer: await file.arrayBuffer() });
  return result.value || '';
}

const safeFileName = (state, ext) => {
  const clean = (state.header.fullName || 'Resume').trim().replace(/[^a-zA-Z0-9_\-\s]/g, '').replace(/\s+/g, '_');
  return `${clean || 'Resume'}_CV.${ext}`;
};

async function exportPDF(element, state) {
  await loadScript(CDN.html2pdf);
  await window.html2pdf()
    .set({
      margin: 0,
      filename: safeFileName(state, 'pdf'),
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true, letterRendering: true },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
    })
    .from(element)
    .save();
}

async function exportDOCX(state) {
  await Promise.all([loadScript(CDN.docx), loadScript(CDN.fileSaver)]);
  const { Document, Packer, Paragraph, TextRun, BorderStyle, TabStopType, AlignmentType } = window.docx;
  const { header, objective, skills, education, experience, projects, leadership, certifications, interests } = state;
  const children = [];
  const run = (text, opts = {}) => new TextRun({ text, size: 21, font: 'Calibri', ...opts });
  const heading = (title) => new Paragraph({
    spacing: { before: 160, after: 60 },
    border: { bottom: { color: '1E293B', space: 2, style: BorderStyle.SINGLE, size: 8 } },
    children: [run(title, { bold: true, size: 22, color: '0F172A' })],
  });
  const splitRow = (leftRuns, rightText, boldRight = false) => new Paragraph({
    spacing: { before: 30, after: 30 },
    tabStops: [{ type: TabStopType.RIGHT, position: 10400 }],
    children: [...leftRuns, run(`\t${rightText || ''}`, { bold: boldRight })],
  });
  const bullet = (text) => new Paragraph({ bullet: { level: 0 }, spacing: { after: 20 }, children: [run(text)] });

  children.push(new Paragraph({
    spacing: { after: 30 },
    children: [run((header.fullName.trim() || 'FIRSTNAME LASTNAME').toUpperCase(), { bold: true, size: 36, color: '0F172A' })],
  }));
  const subtitle = [header.headline.trim(), header.specializations.trim()].filter(Boolean);
  if (subtitle.length)
    children.push(new Paragraph({ spacing: { after: 20 }, children: [run(subtitle.join('  |  '), { bold: true, color: '1E293B' })] }));
  const contact = [header.location.trim(), header.phone.trim(), header.email.trim(), header.linkedin.trim()].filter(Boolean);
  if (contact.length)
    children.push(new Paragraph({ spacing: { after: 60 }, children: [run(contact.join('  |  '), { size: 19, color: '334155' })] }));

  if (objective.trim()) {
    children.push(heading('CAREER OBJECTIVE'));
    children.push(new Paragraph({ alignment: AlignmentType.JUSTIFIED, spacing: { after: 60 }, children: [run(objective.trim())] }));
  }
  if (skills.functional.trim() || skills.tools.trim() || skills.languages.trim()) {
    children.push(heading('KEY SKILLS'));
    [['Functional', skills.functional], ['Tools', skills.tools], ['Languages', skills.languages]].forEach(([label, val]) => {
      if (val.trim())
        children.push(new Paragraph({ spacing: { after: 25 }, children: [run(`${label}: `, { bold: true }), run(val.trim())] }));
    });
  }
  const validEdu = education.filter((e) => e.degreeAndInst.trim() || e.score.trim() || e.year.trim());
  if (validEdu.length) {
    children.push(heading('EDUCATION'));
    validEdu.forEach((e) =>
      children.push(splitRow([run([e.degreeAndInst.trim(), e.score.trim()].filter(Boolean).join('  |  '))], e.year.trim(), true)));
  }
  const validExp = experience.items.filter((e) => e.roleAndCompany.trim() || e.bullets.some((b) => b.trim()));
  if (experience.totalExperience.trim() || validExp.length) {
    children.push(heading('INTERNSHIPS & WORK EXPERIENCE'));
    if (experience.totalExperience.trim())
      children.push(new Paragraph({ spacing: { after: 40 }, children: [run(`Total work experience: ${experience.totalExperience.trim()}`, { bold: true })] }));
    validExp.forEach((exp) => {
      children.push(splitRow([run(exp.roleAndCompany.trim(), { bold: true })], exp.duration.trim(), true));
      exp.bullets.filter((b) => b.trim()).forEach((b) => children.push(bullet(b.trim())));
    });
  }
  const validProjects = projects.filter((p) => p.title.trim() || p.bullets.some((b) => b.trim()));
  if (validProjects.length) {
    children.push(heading('PROJECTS'));
    validProjects.forEach((p) => {
      children.push(splitRow([run(p.title.trim(), { bold: true })], p.duration.trim(), true));
      p.bullets.filter((b) => b.trim()).forEach((b) => children.push(bullet(b.trim())));
    });
  }
  const validLeadership = leadership.filter((l) => l.trim());
  if (validLeadership.length) {
    children.push(heading('LEADERSHIP & ACHIEVEMENTS'));
    validLeadership.forEach((l) => children.push(bullet(l.trim())));
  }
  const validCerts = certifications.filter((c) => c.nameAndIssuer.trim() || c.date.trim());
  if (validCerts.length) {
    children.push(heading('CERTIFICATIONS'));
    validCerts.forEach((c) => children.push(splitRow([run(c.nameAndIssuer.trim())], c.date.trim())));
  }
  if (interests.trim()) {
    children.push(heading('INTERESTS'));
    children.push(new Paragraph({ spacing: { after: 30 }, children: [run(interests.trim())] }));
  }

  const doc = new Document({
    sections: [{ properties: { page: { margin: { top: 680, bottom: 680, left: 780, right: 780 } } }, children }],
  });
  window.saveAs(await Packer.toBlob(doc), safeFileName(state, 'docx'));
}

/* ============================================================================
   5. SMALL UI BUILDING BLOCKS
   ============================================================================ */

function MissingTag({ show, text = 'Not found in uploaded resume — please fill in' }) {
  if (!show) return null;
  return (
    <span className="ml-2 inline-flex items-center gap-1 rounded-md border border-amber-300 bg-amber-100/90 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
      <AlertTriangle className="h-3 w-3" /> {text}
    </span>
  );
}

const inputClass = (missing) =>
  `prs-input w-full rounded-xl border px-4 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 ${
    missing
      ? 'border-amber-400 bg-amber-50/50 focus:border-amber-500'
      : 'border-slate-300 bg-white focus:border-indigo-500'
  }`;

function Field({ label, icon: Icon, value, onChange, placeholder, type = 'text', audit = false, className = '' }) {
  const missing = audit && !String(value || '').trim();
  return (
    <div className={className}>
      <label className="mb-1.5 flex flex-wrap items-center text-sm font-semibold text-slate-700">
        {Icon && <Icon className="mr-1.5 h-4 w-4 text-indigo-500" />}
        {label}
        <MissingTag show={missing} />
      </label>
      <input type={type} value={value} placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)} className={inputClass(missing)} />
    </div>
  );
}

function AddButton({ onClick, children }) {
  return (
    <button type="button" onClick={onClick}
      className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100 active:scale-[.98]">
      <Plus className="h-3.5 w-3.5" /> {children}
    </button>
  );
}

function RemoveButton({ onClick, label = 'Remove' }) {
  return (
    <button type="button" onClick={onClick}
      className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-rose-500 transition hover:bg-rose-50 hover:text-rose-700">
      <Trash2 className="h-3.5 w-3.5" /> {label}
    </button>
  );
}

function AuditNotice({ show, children }) {
  if (!show) return null;
  return (
    <div className="flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs font-semibold text-amber-900">
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
      <span>{children}</span>
    </div>
  );
}

function BulletRows({ bullets, onChange, onAdd, onRemove, placeholder, label }) {
  return (
    <div className="space-y-2 pt-1">
      <div className="flex items-center justify-between">
        <label className="text-xs font-semibold text-slate-600">{label}</label>
        <button type="button" onClick={onAdd}
          className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 transition hover:text-indigo-800">
          <Plus className="h-3.5 w-3.5" /> Add Bullet
        </button>
      </div>
      {bullets.map((b, i) => (
        <div key={i} className="flex items-center gap-2">
          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-400" />
          <input value={b} placeholder={placeholder} onChange={(e) => onChange(i, e.target.value)}
            className="prs-input min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm placeholder:text-slate-400 focus:border-indigo-500" />
          {bullets.length > 1 && (
            <button type="button" onClick={() => onRemove(i)} title="Remove bullet"
              className="shrink-0 rounded-lg p-2.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600">
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      ))}
    </div>
  );
}

function ChipPreview({ value, tone = 'indigo' }) {
  const chips = String(value || '').split(',').map((c) => c.trim()).filter(Boolean);
  if (!chips.length) return null;
  const tones = {
    indigo: 'border-indigo-200 bg-indigo-50 text-indigo-700',
    violet: 'border-violet-200 bg-violet-50 text-violet-700',
    emerald: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  };
  return (
    <div className="mt-2 flex flex-wrap gap-1.5">
      {chips.map((c, i) => (
        <span key={i} className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${tones[tone]}`}>{c}</span>
      ))}
    </div>
  );
}

function Modal({ children, wide = false }) {
  return (
    <div className="prs-fade fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
      <div className={`prs-pop max-h-[92dvh] w-full overflow-y-auto ${wide ? 'max-w-lg' : 'max-w-md'} rounded-3xl border border-slate-200 bg-white p-5 shadow-2xl sm:p-6`}>
        {children}
      </div>
    </div>
  );
}

/* ============================================================================
   6. A4 RESUME SHEET (preview + PDF source — print-safe, Carlito/Calibri)
   ============================================================================ */

const ResumeSheet = React.forwardRef(function ResumeSheet({ state }, ref) {
  const { header, objective, skills, education, experience, projects, leadership, certifications, interests } = state;
  const subtitle = [header.headline.trim(), header.specializations.trim()].filter(Boolean);
  const contact = [header.location.trim(), header.phone.trim(), header.email.trim(), header.linkedin.trim()].filter(Boolean);
  const validEdu = education.filter((e) => e.degreeAndInst.trim() || e.score.trim() || e.year.trim());
  const validExp = experience.items.filter((e) => e.roleAndCompany.trim() || e.bullets.some((b) => b.trim()));
  const validProjects = projects.filter((p) => p.title.trim() || p.bullets.some((b) => b.trim()));
  const validLeadership = leadership.filter((l) => l.trim());
  const validCerts = certifications.filter((c) => c.nameAndIssuer.trim() || c.date.trim());
  const split = (left, right, bold = false) => (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 2, fontWeight: bold ? 700 : 400 }}>
      <span>{left}</span>
      <span style={{ whiteSpace: 'nowrap', marginLeft: 12, fontWeight: 600 }}>{right}</span>
    </div>
  );

  return (
    <div ref={ref} className="a4-sheet">
      <div style={{ marginBottom: 8 }}>
        <div style={{ fontSize: '20pt', fontWeight: 700, letterSpacing: '0.5px', color: '#0f172a', lineHeight: 1.15 }}>
          {header.fullName.trim() || 'FIRSTNAME LASTNAME'}
        </div>
        {subtitle.length > 0 && (
          <div style={{ fontSize: '10.5pt', fontWeight: 600, color: '#1e293b', marginTop: 2 }}>{subtitle.join('  |  ')}</div>
        )}
        {contact.length > 0 && (
          <div style={{ fontSize: '9.5pt', color: '#334155', marginTop: 2 }}>{contact.join('  |  ')}</div>
        )}
      </div>

      {objective.trim() && (
        <>
          <div className="resume-section-header">CAREER OBJECTIVE</div>
          <p style={{ margin: '0 0 4px', textAlign: 'justify' }}>{objective.trim()}</p>
        </>
      )}

      {(skills.functional.trim() || skills.tools.trim() || skills.languages.trim()) && (
        <>
          <div className="resume-section-header">KEY SKILLS</div>
          <div style={{ marginBottom: 4 }}>
            {skills.functional.trim() && <div><strong>Functional:</strong> {skills.functional.trim()}</div>}
            {skills.tools.trim() && <div><strong>Tools:</strong> {skills.tools.trim()}</div>}
            {skills.languages.trim() && <div><strong>Languages:</strong> {skills.languages.trim()}</div>}
          </div>
        </>
      )}

      {validEdu.length > 0 && (
        <>
          <div className="resume-section-header">EDUCATION</div>
          <div style={{ marginBottom: 4 }}>
            {validEdu.map((e, i) => (
              <React.Fragment key={i}>
                {split([e.degreeAndInst.trim(), e.score.trim()].filter(Boolean).join('  |  '), e.year.trim())}
              </React.Fragment>
            ))}
          </div>
        </>
      )}

      {(experience.totalExperience.trim() || validExp.length > 0) && (
        <>
          <div className="resume-section-header">INTERNSHIPS &amp; WORK EXPERIENCE</div>
          {experience.totalExperience.trim() && (
            <div style={{ fontWeight: 700, marginBottom: 3 }}>Total work experience: {experience.totalExperience.trim()}</div>
          )}
          {validExp.map((exp, i) => (
            <div key={i} style={{ marginBottom: 5 }}>
              {split(exp.roleAndCompany.trim(), exp.duration.trim(), true)}
              {exp.bullets.some((b) => b.trim()) && (
                <ul className="resume-bullet-list">
                  {exp.bullets.filter((b) => b.trim()).map((b, j) => <li key={j}>{b.trim()}</li>)}
                </ul>
              )}
            </div>
          ))}
        </>
      )}

      {validProjects.length > 0 && (
        <>
          <div className="resume-section-header">PROJECTS</div>
          {validProjects.map((p, i) => (
            <div key={i} style={{ marginBottom: 5 }}>
              {split(p.title.trim(), p.duration.trim(), true)}
              {p.bullets.some((b) => b.trim()) && (
                <ul className="resume-bullet-list">
                  {p.bullets.filter((b) => b.trim()).map((b, j) => <li key={j}>{b.trim()}</li>)}
                </ul>
              )}
            </div>
          ))}
        </>
      )}

      {validLeadership.length > 0 && (
        <>
          <div className="resume-section-header">LEADERSHIP &amp; ACHIEVEMENTS</div>
          <ul className="resume-bullet-list">
            {validLeadership.map((l, i) => <li key={i}>{l.trim()}</li>)}
          </ul>
        </>
      )}

      {validCerts.length > 0 && (
        <>
          <div className="resume-section-header">CERTIFICATIONS</div>
          <div style={{ marginBottom: 4 }}>
            {validCerts.map((c, i) => (
              <React.Fragment key={i}>{split(c.nameAndIssuer.trim(), c.date.trim())}</React.Fragment>
            ))}
          </div>
        </>
      )}

      {interests.trim() && (
        <>
          <div className="resume-section-header">INTERESTS</div>
          <p style={{ margin: 0 }}>{interests.trim()}</p>
        </>
      )}
    </div>
  );
});

/**
 * Responsive A4 preview: the sheet is a true 210mm page (~794px), which
 * would force sideways scrolling on phones/tablets. This wrapper measures
 * the available width and scales the sheet down to fit — like a PDF
 * viewer — while keeping it full-size on desktop. `unscaled` temporarily
 * restores 1:1 for PDF export so html2canvas captures at full quality.
 */
function ScaledResumePreview({ state, sheetRef, unscaled }) {
  const wrapRef = useRef(null);
  const [scale, setScale] = useState(1);
  const [boxHeight, setBoxHeight] = useState(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const sheet = sheetRef.current;
    if (!wrap || !sheet) return undefined;
    const measure = () => {
      const cs = window.getComputedStyle(wrap);
      const avail = wrap.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      const sheetW = sheet.offsetWidth || 794;
      const next = unscaled ? 1 : Math.min(1, avail / sheetW);
      setScale((prev) => (Math.abs(prev - next) < 0.001 ? prev : next));
      const h = sheet.offsetHeight * next;
      setBoxHeight((prev) => (prev !== null && Math.abs(prev - h) < 1 ? prev : h));
    };
    measure();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    if (ro) { ro.observe(wrap); ro.observe(sheet); }
    window.addEventListener('resize', measure);
    window.addEventListener('orientationchange', measure);
    return () => {
      if (ro) ro.disconnect();
      window.removeEventListener('resize', measure);
      window.removeEventListener('orientationchange', measure);
    };
  }, [sheetRef, unscaled, state]);

  return (
    <div ref={wrapRef}
      className="preview-scale-container overflow-hidden rounded-3xl border border-slate-300/70 bg-slate-200/70 p-2 sm:p-6"
      style={boxHeight ? { height: boxHeight + (window.innerWidth < 640 ? 16 : 48) } : undefined}>
      <div style={{
        width: '210mm', margin: '0 auto',
        transform: `scale(${scale})`, transformOrigin: 'top center',
        transition: unscaled ? 'none' : 'transform .25s ease',
      }}>
        <ResumeSheet ref={sheetRef} state={state} />
      </div>
    </div>
  );
}

/* ============================================================================
   7. MAIN APP
   ============================================================================ */

/**
 * Tailwind fallback: utility classes (flex, px-4, rounded-2xl, …) only
 * work if Tailwind is installed AND wired into the project's CSS. In a
 * fresh Vite/Vercel project without that setup the page renders almost
 * unstyled — only this file's internal CSS applies. So: probe whether a
 * utility class actually takes effect, and if not, load Tailwind's Play
 * CDN, which generates the utilities in the browser and watches for new
 * classes as steps/modals render.
 *
 * Prefer the proper production setup? Then this never triggers:
 *   npm install -D tailwindcss @tailwindcss/vite
 *   vite.config.js → import tailwindcss from '@tailwindcss/vite'
 *                    plugins: [react(), tailwindcss()]
 *   src/index.css  → @import "tailwindcss";
 *   src/main.jsx   → import './index.css'
 * (Tailwind v3 instead: @tailwind base/components/utilities directives
 * in index.css + content paths in tailwind.config.js.)
 */
function tailwindIsActive() {
  const probe = document.createElement('div');
  probe.className = 'hidden'; // Tailwind utility — internal CSS doesn't define it
  document.body.appendChild(probe);
  const active = window.getComputedStyle(probe).display === 'none';
  probe.remove();
  return active;
}

/**
 * Resolves once Tailwind utilities actually apply. The CDN script loads
 * asynchronously AFTER first paint, so without waiting, the page first
 * renders unstyled (only internal CSS) and only snaps into shape on the
 * next interaction/re-render. The app therefore shows a splash screen
 * (styled with inline CSS only) until this resolves — no click needed.
 */
function ensureTailwind() {
  if (typeof document === 'undefined') return Promise.resolve();
  if (tailwindIsActive()) return Promise.resolve(); // proper setup — instant

  return new Promise((resolve) => {
    let done = false;
    const finish = () => { if (!done) { done = true; resolve(); } };
    // Never trap the user on the splash if the CDN is blocked/offline.
    const timeout = setTimeout(finish, 4000);

    const onReady = () => {
      // Nudge the Play CDN's DOM observer, then wait until a utility
      // class verifiably applies before revealing the UI.
      document.documentElement.classList.add('prs-tailwind-loaded');
      let tries = 0;
      const check = () => {
        if (tailwindIsActive() || ++tries > 60) {
          clearTimeout(timeout);
          requestAnimationFrame(() => requestAnimationFrame(finish));
        } else {
          setTimeout(check, 50);
        }
      };
      check();
    };

    const existing = document.querySelector('script[data-prs-tailwind]');
    if (existing) {
      if (window.tailwind) onReady();
      else {
        existing.addEventListener('load', onReady);
        existing.addEventListener('error', finish);
      }
      return;
    }
    const s = document.createElement('script');
    s.src = 'https://cdn.tailwindcss.com';
    s.dataset.prsTailwind = 'true';
    s.onload = onReady;
    s.onerror = finish;
    document.head.appendChild(s);
  });
}

export default function App() {
  const [resume, setResume] = useState(getEmptyState);
  const [step, setStep] = useState(1);
  const [view, setView] = useState('wizard'); // 'wizard' | 'preview'
  const [importAudit, setImportAudit] = useState(false);
  const [missingDismissed, setMissingDismissed] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [parsing, setParsing] = useState(null); // status text while importing
  const [showReset, setShowReset] = useState(false);
  const [showIncomplete, setShowIncomplete] = useState(false);
  const [downloading, setDownloading] = useState(null); // 'pdf' | 'docx'
  const [toasts, setToasts] = useState([]);
  const [uiReady, setUiReady] = useState(false);
  const [previewUnscaled, setPreviewUnscaled] = useState(false);
  const fileRef = useRef(null);
  const sheetRef = useRef(null);

  /* Wait for Tailwind (project setup or CDN fallback) before first paint
     of the real UI, so it never flashes unstyled. */
  useEffect(() => {
    ensureViewportMeta();
    let cancelled = false;
    ensureTailwind().then(() => { if (!cancelled) setUiReady(true); });
    return () => { cancelled = true; };
  }, []);

  /* Ephemeral session: refresh starts clean, navigation auto-saves */
  useEffect(() => {
    try { sessionStorage.removeItem(STORAGE_KEY); } catch (e) { /* storage unavailable */ }
  }, []);
  useEffect(() => {
    try { sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ ...resume, currentStep: step })); } catch (e) { /* ignore */ }
  }, [resume, step]);

  const missing = useMemo(() => auditResume(resume), [resume]);
  const stepsWithMissing = useMemo(() => new Set(missing.map((m) => m.step)), [missing]);
  const completeness = Math.round(((TOTAL_CHECKS - missing.length) / TOTAL_CHECKS) * 100);
  const stepObj = STEPS[step - 1];

  const toast = (message, type = 'info') => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, message, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3400);
  };

  /* Immutable patch helper: patch(d => { d.header.fullName = v }) */
  const patch = (fn) =>
    setResume((prev) => {
      const draft = JSON.parse(JSON.stringify(prev));
      fn(draft);
      return draft;
    });

  const goToStep = (n) => {
    if (n < 1 || n > STEPS.length) return;
    setStep(n);
    setView('wizard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  /* ---- import ---- */
  const processFile = async (file) => {
    if (!file) return;
    const lower = (file.name || '').toLowerCase();
    const isPDF = lower.endsWith('.pdf') || file.type === 'application/pdf';
    const isDOCX = lower.endsWith('.docx') ||
      file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
    if (!isPDF && !isDOCX) {
      toast('Please upload a valid .pdf or .docx resume file.', 'warning');
      return;
    }
    try {
      setParsing(isPDF ? 'Reading PDF pages and line layout…' : 'Reading DOCX paragraphs and tables…');
      const rawText = isPDF ? await extractTextFromPDF(file) : await extractTextFromDOCX(file);
      if (!rawText || rawText.trim().length < 20)
        throw new Error('Could not extract readable text. If this is a scanned image PDF, please upload a text-based PDF or DOCX.');
      setParsing('Mapping extracted details to template sections…');
      const parsed = parseResumeRawText(rawText);
      const missingAfter = auditResume(parsed);
      setResume(parsed);
      setImportAudit(true);
      setMissingDismissed(false);
      setView('wizard');
      setStep(missingAfter.length ? missingAfter[0].step : 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      toast(
        missingAfter.length
          ? `Resume imported! ${missingAfter.length} missing detail(s) highlighted for you.`
          : 'Resume imported and all sections populated!',
        missingAfter.length ? 'warning' : 'success'
      );
    } catch (err) {
      console.error('Resume import error:', err);
      toast(err.message || 'Failed to parse resume file.', 'warning');
    } finally {
      setParsing(null);
    }
  };

  /* ---- actions ---- */
  const loadSample = () => {
    setResume(getSampleState());
    setImportAudit(false);
    setMissingDismissed(false);
    toast('Template sample data loaded into session!', 'success');
  };

  const executeReset = () => {
    setShowReset(false);
    try { sessionStorage.removeItem(STORAGE_KEY); } catch (e) { /* ignore */ }
    setResume(getEmptyState());
    setImportAudit(false);
    setMissingDismissed(false);
    setStep(1);
    setView('wizard');
    toast('All session data cleared.', 'warning');
  };

  const attemptBuild = () => {
    if (missing.length) setShowIncomplete(true);
    else { setView('preview'); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  };
  const forcePreview = () => {
    setShowIncomplete(false);
    setView('preview');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const jumpToMissing = () => {
    setShowIncomplete(false);
    setImportAudit(true);
    setMissingDismissed(false);
    goToStep(missing.length ? missing[0].step : 1);
  };

  const download = async (kind) => {
    setDownloading(kind);
    try {
      if (kind === 'pdf') {
        // Capture at true A4 size, not the phone-fitted scale.
        setPreviewUnscaled(true);
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        await new Promise((r) => setTimeout(r, 60));
        await exportPDF(sheetRef.current, resume);
        setPreviewUnscaled(false);
      }
      else await exportDOCX(resume);
      toast(`${kind.toUpperCase()} downloaded successfully!`, 'success');
    } catch (err) {
      console.error(`${kind} export error:`, err);
      toast(kind === 'pdf' ? 'PDF export hit an error. Try Print → Save as PDF.' : 'Failed to generate DOCX file.', 'warning');
    } finally {
      setPreviewUnscaled(false);
      setDownloading(null);
    }
  };

  /* ---- step forms ---- */
  const h = resume.header;
  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <div className="space-y-6">
            <div
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => { e.preventDefault(); setDragOver(false); processFile(e.dataTransfer?.files?.[0]); }}
              className={`flex flex-col items-center justify-between gap-4 rounded-2xl border-2 border-dashed p-5 transition sm:flex-row ${
                dragOver ? 'border-amber-500 bg-amber-50' : 'border-slate-300 bg-slate-50/80 hover:border-amber-400 hover:bg-amber-50/40'
              }`}
            >
              <div className="flex items-center gap-3.5 text-center sm:text-left">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-md shadow-amber-500/30">
                  <FileUp className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Already have an old resume? Auto-fill from PDF or DOCX</h3>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Drop your <strong>.pdf</strong> or <strong>.docx</strong> here — details are extracted in your browser and missing fields are flagged.
                  </p>
                </div>
              </div>
              <button type="button" onClick={() => fileRef.current?.click()}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-amber-500/30 transition hover:brightness-110 active:scale-[.98]">
                <Upload className="h-4 w-4" /> Upload PDF / DOCX
              </button>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <Field className="md:col-span-2" label="Full Name *" icon={User} audit={importAudit}
                value={h.fullName} placeholder="e.g., FIRSTNAME LASTNAME"
                onChange={(v) => patch((d) => { d.header.fullName = v; })} />
              <Field label="Degree / Primary Headline" icon={GraduationCap} audit={importAudit}
                value={h.headline} placeholder="e.g., MBA, Marketing"
                onChange={(v) => patch((d) => { d.header.headline = v; })} />
              <Field label="Core Focus Areas (separated by · )" icon={Sparkles} audit={importAudit}
                value={h.specializations} placeholder="e.g., Brand Management · Market Research · Sales Strategy"
                onChange={(v) => patch((d) => { d.header.specializations = v; })} />
              <Field label="City, State" icon={MapPin} audit={importAudit}
                value={h.location} placeholder="e.g., Mumbai, Maharashtra"
                onChange={(v) => patch((d) => { d.header.location = v; })} />
              <Field label="Phone Number" icon={Phone} audit={importAudit}
                value={h.phone} placeholder="e.g., +91 98765 43210"
                onChange={(v) => patch((d) => { d.header.phone = v; })} />
              <Field label="Email Address" icon={Mail} type="email" audit={importAudit}
                value={h.email} placeholder="e.g., firstname.lastname@email.com"
                onChange={(v) => patch((d) => { d.header.email = v; })} />
              <Field label="LinkedIn Profile URL" icon={Link2} audit={importAudit}
                value={h.linkedin} placeholder="e.g., linkedin.com/in/yourname"
                onChange={(v) => patch((d) => { d.header.linkedin = v; })} />
            </div>
          </div>
        );

      case 2: {
        const words = resume.objective.trim() ? resume.objective.trim().split(/\s+/).length : 0;
        const missingObj = importAudit && !resume.objective.trim();
        return (
          <div>
            <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
              <label className="flex items-center text-sm font-semibold text-slate-700">
                <Target className="mr-1.5 h-4 w-4 text-indigo-500" />
                Career Objective Statement <MissingTag show={missingObj} />
              </label>
              <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${words > 45 ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-500'}`}>
                {words} words · keep it to 2–3 lines
              </span>
            </div>
            <textarea rows={4} value={resume.objective}
              placeholder="e.g., To secure a Brand Management Trainee role in the FMCG sector, leveraging my market research and consumer insight skills to drive brand growth and market share."
              onChange={(e) => patch((d) => { d.objective = e.target.value; })}
              className={`${inputClass(missingObj)} leading-relaxed`} />
            <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-500">
              <Sparkles className="h-3.5 w-3.5 text-indigo-400" />
              Tip: mention your target role, industry sector, and top 2 functional strengths.
            </p>
          </div>
        );
      }

      case 3: {
        const s = resume.skills;
        return (
          <div className="space-y-5">
            <div>
              <Field label="Functional Skills" icon={Sparkles} audit={importAudit} value={s.functional}
                placeholder="e.g., Brand management, market research, consumer insights, sales and distribution"
                onChange={(v) => patch((d) => { d.skills.functional = v; })} />
              <ChipPreview value={s.functional} tone="indigo" />
            </div>
            <div>
              <Field label="Tools & Software" icon={Wrench} audit={importAudit} value={s.tools}
                placeholder="e.g., Advanced Excel, Power BI, SPSS, Google Analytics, Canva"
                onChange={(v) => patch((d) => { d.skills.tools = v; })} />
              <ChipPreview value={s.tools} tone="violet" />
            </div>
            <div>
              <Field label="Languages Known" icon={Languages} audit={importAudit} value={s.languages}
                placeholder="e.g., English, Hindi, Marathi"
                onChange={(v) => patch((d) => { d.skills.languages = v; })} />
              <ChipPreview value={s.languages} tone="emerald" />
            </div>
          </div>
        );
      }

      case 4:
        return (
          <div className="space-y-4">
            <AuditNotice show={importAudit && !resume.education.some((e) => e.degreeAndInst.trim() || e.score.trim() || e.year.trim())}>
              No Education entries were detected in your uploaded resume — please add your qualifications below.
            </AuditNotice>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-slate-600">Add degrees and schooling in reverse chronological order (MBA → Graduation → HSC → SSC).</p>
              <AddButton onClick={() => patch((d) => d.education.push({ degreeAndInst: '', score: '', year: '' }))}>Add Qualification</AddButton>
            </div>
            {resume.education.map((edu, i) => (
              <div key={i} className="prs-card space-y-3 rounded-2xl border border-slate-200 bg-slate-50/80 p-4">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                    <GraduationCap className="h-4 w-4 text-indigo-500" /> Qualification #{i + 1}
                  </span>
                  {resume.education.length > 1 && (
                    <RemoveButton onClick={() => patch((d) => d.education.splice(i, 1))} />
                  )}
                </div>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
                  <div className="md:col-span-6">
                    <label className="mb-1 block text-xs font-semibold text-slate-600">
                      Degree, Institution &amp; Board/University <MissingTag show={importAudit && !edu.degreeAndInst.trim()} text="Missing" />
                    </label>
                    <input value={edu.degreeAndInst} placeholder="e.g., MBA, Marketing, ABC Institute of Management, University of Mumbai"
                      onChange={(e) => patch((d) => { d.education[i].degreeAndInst = e.target.value; })}
                      className={inputClass(importAudit && !edu.degreeAndInst.trim())} />
                  </div>
                  <div className="md:col-span-3">
                    <label className="mb-1 block text-xs font-semibold text-slate-600">
                      CGPA / Percentage <MissingTag show={importAudit && !edu.score.trim()} text="Missing" />
                    </label>
                    <input value={edu.score} placeholder="e.g., CGPA 8.2 or 88%"
                      onChange={(e) => patch((d) => { d.education[i].score = e.target.value; })}
                      className={inputClass(importAudit && !edu.score.trim())} />
                  </div>
                  <div className="md:col-span-3">
                    <label className="mb-1 block text-xs font-semibold text-slate-600">
                      Year / Duration <MissingTag show={importAudit && !edu.year.trim()} text="Missing" />
                    </label>
                    <input value={edu.year} placeholder="e.g., 2025 – 2027"
                      onChange={(e) => patch((d) => { d.education[i].year = e.target.value; })}
                      className={inputClass(importAudit && !edu.year.trim())} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        );

      case 5:
        return (
          <div className="space-y-5">
            <AuditNotice show={importAudit && !resume.experience.items.some((e) => e.roleAndCompany.trim() || e.bullets.some((b) => b.trim()))}>
              No Internships or Work Experience entries were found in your uploaded resume — please add them below if applicable.
            </AuditNotice>
            <div className="rounded-2xl border border-indigo-100 bg-indigo-50/60 p-4">
              <label className="mb-1 flex items-center text-sm font-semibold text-slate-800">
                <Briefcase className="mr-1.5 h-4 w-4 text-indigo-500" /> Total Work Experience Summary (Optional)
              </label>
              <input value={resume.experience.totalExperience} placeholder="e.g., 24 months (leave blank if fresher)"
                onChange={(e) => patch((d) => { d.experience.totalExperience = e.target.value; })}
                className="prs-input w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm placeholder:text-slate-400 focus:border-indigo-500 sm:w-80" />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-sm font-semibold text-slate-700">Internships &amp; Full-Time Roles</span>
              <AddButton onClick={() => patch((d) => d.experience.items.push({ roleAndCompany: '', duration: '', bullets: [''] }))}>Add Role</AddButton>
            </div>
            {resume.experience.items.map((exp, i) => (
              <div key={i} className="prs-card space-y-3 rounded-2xl border border-slate-200 bg-slate-50/80 p-4">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                    <Briefcase className="h-4 w-4 text-indigo-500" /> Role #{i + 1}
                  </span>
                  {resume.experience.items.length > 1 && (
                    <RemoveButton label="Remove Role" onClick={() => patch((d) => d.experience.items.splice(i, 1))} />
                  )}
                </div>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
                  <div className="md:col-span-8">
                    <label className="mb-1 block text-xs font-semibold text-slate-600">
                      Role Title, Company &amp; City <MissingTag show={importAudit && !exp.roleAndCompany.trim()} text="Missing" />
                    </label>
                    <input value={exp.roleAndCompany} placeholder="e.g., Summer Intern, Marketing, ABC Consumer Products Ltd, Mumbai"
                      onChange={(e) => patch((d) => { d.experience.items[i].roleAndCompany = e.target.value; })}
                      className={inputClass(importAudit && !exp.roleAndCompany.trim())} />
                  </div>
                  <div className="md:col-span-4">
                    <label className="mb-1 block text-xs font-semibold text-slate-600">
                      Duration <MissingTag show={importAudit && !exp.duration.trim()} text="Missing" />
                    </label>
                    <input value={exp.duration} placeholder="e.g., Apr 2026 – Jun 2026"
                      onChange={(e) => patch((d) => { d.experience.items[i].duration = e.target.value; })}
                      className={inputClass(importAudit && !exp.duration.trim())} />
                  </div>
                </div>
                <BulletRows bullets={exp.bullets} label="Key Responsibilities & Quantified Impact Bullets"
                  placeholder="e.g., Analysed 12 months of sales data across 40 distributors…"
                  onChange={(j, v) => patch((d) => { d.experience.items[i].bullets[j] = v; })}
                  onAdd={() => patch((d) => d.experience.items[i].bullets.push(''))}
                  onRemove={(j) => patch((d) => d.experience.items[i].bullets.splice(j, 1))} />
              </div>
            ))}
          </div>
        );

      case 6:
        return (
          <div className="space-y-4">
            <AuditNotice show={importAudit && !resume.projects.some((p) => p.title.trim() || p.bullets.some((b) => b.trim()))}>
              No Projects were detected in your uploaded resume — please add your academic or live projects below.
            </AuditNotice>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-slate-600">Add live corporate projects, capstone studies, or research initiatives.</p>
              <AddButton onClick={() => patch((d) => d.projects.push({ title: '', duration: '', bullets: [''] }))}>Add Project</AddButton>
            </div>
            {resume.projects.map((proj, i) => (
              <div key={i} className="prs-card space-y-3 rounded-2xl border border-slate-200 bg-slate-50/80 p-4">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                    <FolderKanban className="h-4 w-4 text-indigo-500" /> Project #{i + 1}
                  </span>
                  {resume.projects.length > 1 && <RemoveButton onClick={() => patch((d) => d.projects.splice(i, 1))} />}
                </div>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
                  <div className="md:col-span-8">
                    <label className="mb-1 block text-xs font-semibold text-slate-600">
                      Project Title <MissingTag show={importAudit && !proj.title.trim()} text="Missing" />
                    </label>
                    <input value={proj.title} placeholder="e.g., Live Project: Go-to-market plan for a new snack brand"
                      onChange={(e) => patch((d) => { d.projects[i].title = e.target.value; })}
                      className={inputClass(importAudit && !proj.title.trim())} />
                  </div>
                  <div className="md:col-span-4">
                    <label className="mb-1 block text-xs font-semibold text-slate-600">Duration</label>
                    <input value={proj.duration} placeholder="e.g., Sep 2026 – Nov 2026"
                      onChange={(e) => patch((d) => { d.projects[i].duration = e.target.value; })}
                      className={inputClass(false)} />
                  </div>
                </div>
                <BulletRows bullets={proj.bullets} label="Project Outcome / Methodology Bullets"
                  placeholder="e.g., Built the launch plan from 200 consumer responses and a map of 6 competitors"
                  onChange={(j, v) => patch((d) => { d.projects[i].bullets[j] = v; })}
                  onAdd={() => patch((d) => d.projects[i].bullets.push(''))}
                  onRemove={(j) => patch((d) => d.projects[i].bullets.splice(j, 1))} />
              </div>
            ))}
          </div>
        );

      case 7:
        return (
          <div className="space-y-4">
            <AuditNotice show={importAudit && !resume.leadership.some((l) => l.trim())}>
              No Leadership roles or Achievements were found in your uploaded resume — please add your highlights below.
            </AuditNotice>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-slate-600">Add positions of responsibility, case competition wins, and club leadership highlights.</p>
              <AddButton onClick={() => patch((d) => d.leadership.push(''))}>Add Highlight</AddButton>
            </div>
            <div className="space-y-2.5">
              {resume.leadership.map((item, i) => (
                <div key={i} className="flex items-center gap-2.5">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-600">
                    <Trophy className="h-3.5 w-3.5" />
                  </span>
                  <input value={item} placeholder="e.g., Marketing Club Member: organised 3 industry talks with 200+ attendees"
                    onChange={(e) => patch((d) => { d.leadership[i] = e.target.value; })}
                    className={`${inputClass(importAudit && !item.trim())} min-w-0 flex-1`} />
                  {resume.leadership.length > 1 && (
                    <button type="button" onClick={() => patch((d) => d.leadership.splice(i, 1))}
                      className="shrink-0 rounded-lg p-2.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600">
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        );

      case 8: {
        const hasCert = resume.certifications.some((c) => c.nameAndIssuer.trim() || c.date.trim());
        return (
          <div className="space-y-6">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="flex items-center text-sm font-bold text-slate-800">
                  <Award className="mr-1.5 h-4 w-4 text-indigo-500" />
                  Certifications <MissingTag show={importAudit && !hasCert} />
                </label>
                <AddButton onClick={() => patch((d) => d.certifications.push({ nameAndIssuer: '', date: '' }))}>Add Certification</AddButton>
              </div>
              {resume.certifications.map((cert, i) => (
                <div key={i} className="grid grid-cols-1 items-center gap-2.5 rounded-2xl border border-slate-200 bg-slate-50/80 p-3 sm:grid-cols-12">
                  <div className="sm:col-span-8">
                    <input value={cert.nameAndIssuer} placeholder="e.g., Google Analytics Certification, Google"
                      onChange={(e) => patch((d) => { d.certifications[i].nameAndIssuer = e.target.value; })}
                      className={inputClass(importAudit && !cert.nameAndIssuer.trim())} />
                  </div>
                  <div className="sm:col-span-3">
                    <input value={cert.date} placeholder="e.g., Jan 2026"
                      onChange={(e) => patch((d) => { d.certifications[i].date = e.target.value; })}
                      className={inputClass(false)} />
                  </div>
                  <div className="text-right sm:col-span-1">
                    {resume.certifications.length > 1 && (
                      <button type="button" onClick={() => patch((d) => d.certifications.splice(i, 1))}
                        className="shrink-0 rounded-lg p-2.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600">
                        <X className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
            <div className="border-t border-slate-200 pt-5">
              <Field label="Interests & Hobbies" icon={Sparkles} audit={importAudit} value={resume.interests}
                placeholder="e.g., Trekking, reading business biographies, chess"
                onChange={(v) => patch((d) => { d.interests = v; })} />
              <ChipPreview value={resume.interests} tone="emerald" />
            </div>
          </div>
        );
      }

      default:
        return null;
    }
  };

  const ring = 2 * Math.PI * 26;

  /* Splash while Tailwind loads — inline styles only, zero utility
     classes, so it looks correct even before Tailwind arrives. With a
     proper Tailwind setup this resolves instantly and never shows. */
  if (!uiReady) {
    return (
      <div style={{
        minHeight: '100vh', display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center', gap: 16,
        fontFamily: "'Inter', system-ui, sans-serif", color: '#e0e7ff',
        background: 'linear-gradient(120deg, #0f172a 0%, #1e1b4b 46%, #312e81 100%)',
      }}>
        <style>{INTERNAL_CSS}</style>
        <div style={{
          width: 56, height: 56, borderRadius: 16, display: 'flex',
          alignItems: 'center', justifyContent: 'center', color: '#fff',
          background: 'linear-gradient(135deg, #6366f1, #a855f7, #d946ef)',
          boxShadow: '0 12px 32px -8px rgba(99,102,241,.55)',
        }}>
          <FileText size={26} />
        </div>
        <div style={{ fontSize: 20, fontWeight: 700, letterSpacing: '-0.02em', color: '#fff' }}>
          ProResume Studio
        </div>
        <Loader2 size={22} className="prs-spin" style={{ color: '#a5b4fc' }} />
        <div style={{ fontSize: 13, color: '#a5b4fc' }}>Loading your resume builder…</div>
      </div>
    );
  }

  return (
    <div className="prs-root min-h-screen min-h-[100dvh] font-sans text-slate-800">
      <style>{INTERNAL_CSS}</style>

      {/* ---------- Header ---------- */}
      <header className="no-print sticky top-0 z-30 border-b border-white/10 bg-slate-950/90 text-white shadow-lg shadow-slate-950/20 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-2 px-3 py-3 sm:gap-3 sm:px-6 sm:py-3.5 xl:max-w-7xl">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 via-violet-500 to-fuchsia-500 shadow-lg shadow-indigo-500/40">
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-bold leading-tight tracking-tight sm:text-lg">
                ProResume <span className="prs-gradient-text">Studio</span>
              </h1>
              <p className="text-xs text-slate-400">Executive &amp; MBA Single-Page Resume Builder</p>
            </div>
          </div>
          <div className="flex items-center gap-2 sm:gap-2.5">
            <span className="hidden items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-slate-300 lg:inline-flex">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
              Session Storage Active
            </span>
            <button type="button" onClick={() => fileRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 px-3 py-2 text-xs font-semibold text-white shadow-md shadow-amber-500/30 transition hover:brightness-110 active:scale-[.98] sm:text-sm">
              <Upload className="h-4 w-4" /> <span className="hidden min-[480px]:inline">Import Resume</span><span className="min-[480px]:hidden">Import</span>
            </button>
            <button type="button" onClick={loadSample}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-medium text-indigo-200 transition hover:bg-white/10 active:scale-[.98] sm:text-sm">
              <Wand2 className="h-4 w-4" /> <span className="hidden min-[400px]:inline">Load Sample</span><span className="min-[400px]:hidden">Sample</span>
            </button>
            <button type="button" onClick={() => setShowReset(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-200 transition hover:bg-rose-500/20 active:scale-[.98] sm:text-sm">
              <Trash2 className="h-4 w-4" /> <span className="hidden min-[480px]:inline">Clear Data</span><span className="min-[480px]:hidden">Clear</span>
            </button>
          </div>
        </div>
      </header>

      <input ref={fileRef} type="file" className="hidden"
        accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        onChange={(e) => { processFile(e.target.files?.[0]); e.target.value = ''; }} />

      <main className="mx-auto w-full max-w-6xl flex-1 px-3 py-4 sm:px-6 sm:py-8 xl:max-w-7xl">
        {view === 'wizard' ? (
          <div className="space-y-5">
            {/* ---------- Hero / progress ---------- */}
            <section className="prs-hero no-print relative overflow-hidden rounded-2xl text-white shadow-xl shadow-indigo-950/20 sm:rounded-3xl">
              <div className="relative flex flex-col gap-5 p-4 sm:p-7 md:flex-row md:items-center md:justify-between">
                <div className="max-w-xl">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-indigo-100">
                    <Sparkles className="h-3.5 w-3.5" /> Step {step} of {STEPS.length} · {stepObj.short}
                  </span>
                  <h2 className="mt-3 text-[clamp(1.35rem,5.5vw,1.875rem)] font-bold leading-tight tracking-tight">{stepObj.title}</h2>
                  <p className="mt-1 text-sm text-indigo-200">{stepObj.hint}. Data auto-saves for this session — a refresh starts clean.</p>
                  <div className="mt-4 h-2 w-full max-w-md overflow-hidden rounded-full bg-white/15">
                    <div className="h-full rounded-full bg-gradient-to-r from-emerald-300 via-teal-300 to-indigo-300 transition-all duration-500"
                      style={{ width: `${Math.round((step / STEPS.length) * 100)}%` }} />
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-4">
                  <div className="relative h-[72px] w-[72px] shrink-0">
                    <svg viewBox="0 0 64 64" className="h-full w-full -rotate-90">
                      <circle cx="32" cy="32" r="26" fill="none" stroke="rgba(255,255,255,.15)" strokeWidth="7" />
                      <circle cx="32" cy="32" r="26" fill="none" stroke="url(#prsRing)" strokeWidth="7" strokeLinecap="round"
                        strokeDasharray={ring} strokeDashoffset={ring - (ring * completeness) / 100}
                        style={{ transition: 'stroke-dashoffset .6s ease' }} />
                      <defs>
                        <linearGradient id="prsRing" x1="0" y1="0" x2="1" y2="1">
                          <stop offset="0%" stopColor="#6ee7b7" /><stop offset="100%" stopColor="#818cf8" />
                        </linearGradient>
                      </defs>
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center text-sm font-bold">{completeness}%</div>
                  </div>
                  <div className="text-sm">
                    <p className="font-semibold">Profile completeness</p>
                    <p className="text-indigo-200">
                      {missing.length === 0 ? 'Every section is filled — ready to build!' : `${missing.length} detail${missing.length > 1 ? 's' : ''} still missing`}
                    </p>
                    <p className="mt-1 inline-flex items-center gap-1 text-xs text-indigo-300">
                      <ShieldCheck className="h-3.5 w-3.5" /> Everything stays in your browser
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* ---------- Missing details panel ---------- */}
            {importAudit && !missingDismissed && missing.length > 0 && (
              <section className="prs-pop rounded-3xl border border-amber-300 bg-gradient-to-br from-amber-50 to-orange-50 p-4 shadow-sm sm:p-5">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                  <div className="flex items-start gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-500 text-white shadow-md shadow-amber-500/30">
                      <AlertTriangle className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-bold text-amber-950 sm:text-base">Missing Details Detected in Imported Resume</h3>
                        <span className="rounded-full bg-amber-200/80 px-2.5 py-0.5 text-xs font-bold text-amber-900">
                          {missing.length} field{missing.length > 1 ? 's' : ''} missing
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-amber-800 sm:text-sm">Click any missing item to jump straight to that step and fill it in:</p>
                    </div>
                  </div>
                  <button type="button" onClick={() => setMissingDismissed(true)}
                    className="self-end rounded-lg px-2.5 py-1 text-xs font-medium text-amber-800 transition hover:bg-amber-100 sm:self-start">
                    Dismiss
                  </button>
                </div>
                <div className="mt-3.5 flex flex-wrap gap-2">
                  {missing.map((m, i) => (
                    <button key={i} type="button" onClick={() => goToStep(m.step)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs font-semibold text-amber-900 shadow-sm transition hover:bg-amber-100 active:scale-[.98]">
                      <span className="h-1.5 w-1.5 rounded-full bg-amber-600" />
                      Step {m.step}: {m.label}
                      <ArrowRight className="h-3 w-3 text-amber-600" />
                    </button>
                  ))}
                </div>
              </section>
            )}

            {/* ---------- Step rail + form ---------- */}
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-[260px_1fr]">
              <nav className="no-print lg:sticky lg:top-24 lg:self-start">
                {/* Mobile / tablet pills */}
                <div className="prs-scroll -mx-3 flex snap-x gap-2 overflow-x-auto px-3 pb-1 sm:-mx-6 sm:px-6 lg:hidden">
                  {STEPS.map((s) => {
                    const Icon = s.icon;
                    const active = s.id === step;
                    const warn = importAudit && stepsWithMissing.has(s.id);
                    return (
                      <button key={s.id} type="button" onClick={() => goToStep(s.id)}
                        className={`inline-flex min-h-[40px] shrink-0 snap-start items-center gap-1.5 rounded-full border px-3.5 py-2.5 text-xs font-semibold transition active:scale-[.98] ${
                          active
                            ? 'border-indigo-600 bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                            : warn
                              ? 'border-amber-300 bg-amber-50 text-amber-900'
                              : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                        }`}>
                        <Icon className="h-3.5 w-3.5" /> {s.id}. {s.short}
                        {warn && <span className={`h-1.5 w-1.5 rounded-full ${active ? 'bg-amber-300' : 'bg-amber-600'}`} />}
                      </button>
                    );
                  })}
                </div>

                {/* Desktop rail */}
                <ol className="hidden space-y-1 rounded-3xl border border-slate-200/80 bg-white/90 p-3 shadow-sm backdrop-blur lg:block">
                  {STEPS.map((s) => {
                    const Icon = s.icon;
                    const active = s.id === step;
                    const warn = importAudit && stepsWithMissing.has(s.id);
                    const done = s.id < step && !warn;
                    return (
                      <li key={s.id}>
                        <button type="button" onClick={() => goToStep(s.id)}
                          className={`group flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition active:scale-[.99] ${
                            active ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-600/30' : 'hover:bg-slate-50'
                          }`}>
                          <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition ${
                            active ? 'bg-white/20 text-white' : done ? 'bg-emerald-100 text-emerald-600' : warn ? 'bg-amber-100 text-amber-600' : 'bg-slate-100 text-slate-500 group-hover:bg-indigo-50 group-hover:text-indigo-600'
                          }`}>
                            {done ? <Check className="h-4 w-4" /> : <Icon className="h-4 w-4" />}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className={`block truncate text-sm font-semibold ${active ? 'text-white' : 'text-slate-800'}`}>
                              {s.id}. {s.short}
                            </span>
                            <span className={`block truncate text-[11px] ${active ? 'text-indigo-200' : 'text-slate-400'}`}>{s.hint}</span>
                          </span>
                          {warn && <AlertTriangle className={`h-4 w-4 shrink-0 ${active ? 'text-amber-300' : 'text-amber-500'}`} />}
                        </button>
                      </li>
                    );
                  })}
                  <li className="px-3 pb-1 pt-3 text-[11px] leading-relaxed text-slate-400">
                    <ShieldCheck className="mr-1 inline h-3.5 w-3.5 text-emerald-500" />
                    Private by design — parsing and exports happen entirely on this device.
                  </li>
                </ol>
              </nav>

              <section key={step} className="prs-step min-w-0 rounded-2xl border border-slate-200/80 bg-white/95 p-4 shadow-sm backdrop-blur sm:rounded-3xl sm:p-8">
                <form onSubmit={(e) => { e.preventDefault(); if (step < STEPS.length) goToStep(step + 1); }}>
                  {renderStep()}
                  <div className="mt-8 flex flex-col-reverse gap-3 border-t border-slate-200 pt-6 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-4">
                    <button type="button" disabled={step === 1} onClick={() => goToStep(step - 1)}
                      className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-slate-100 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-200 active:scale-[.98] disabled:pointer-events-none disabled:opacity-40 sm:justify-start">
                      <ArrowLeft className="h-4 w-4" /> Previous
                    </button>
                    <div className="flex flex-wrap items-center gap-2.5 sm:ml-auto">
                      {step < STEPS.length && (
                        <button type="button" onClick={attemptBuild}
                          className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-sm font-semibold text-indigo-800 transition hover:bg-indigo-100 active:scale-[.98] sm:flex-none">
                          <Eye className="h-4 w-4" /> Preview Anytime
                        </button>
                      )}
                      {step < STEPS.length ? (
                        <button type="submit"
                          className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-6 py-2.5 text-sm font-semibold text-white shadow-md transition hover:bg-indigo-900 active:scale-[.98] sm:flex-none">
                          Save &amp; Next <ArrowRight className="h-4 w-4" />
                        </button>
                      ) : (
                        <button type="button" onClick={attemptBuild}
                          className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-6 py-2.5 text-sm font-bold text-white shadow-lg shadow-emerald-500/30 transition hover:brightness-110 active:scale-[.98] sm:w-auto">
                          <Sparkles className="h-4 w-4" /> Build Resume
                        </button>
                      )}
                    </div>
                  </div>
                </form>
              </section>
            </div>
          </div>
        ) : (
          /* ---------- Preview ---------- */
          <div className="prs-step space-y-5">
            <div className="no-print flex flex-col items-stretch justify-between gap-4 rounded-3xl border border-slate-200 bg-white/95 p-4 shadow-sm backdrop-blur sm:p-5 md:flex-row md:items-center">
              <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center">
                <button type="button" onClick={() => setView('wizard')}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-slate-100 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-200 active:scale-[.98]">
                  <ArrowLeft className="h-4 w-4" /> Edit Details
                </button>
                <div>
                  <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 sm:text-lg">
                    <CheckCircle2 className="h-5 w-5 text-emerald-500" /> Your Resume is Ready
                  </h2>
                  <p className="text-xs text-slate-500">Review the A4 layout below and export in your preferred format.</p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <button type="button" onClick={() => window.print()}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 active:scale-[.98] sm:flex-none">
                  <Printer className="h-4 w-4" /> Print
                </button>
                <button type="button" disabled={downloading === 'pdf'} onClick={() => download('pdf')}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-rose-500 to-red-500 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-rose-500/30 transition hover:brightness-110 active:scale-[.98] disabled:opacity-60 sm:flex-none">
                  {downloading === 'pdf' ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileDown className="h-4 w-4" />}
                  {downloading === 'pdf' ? 'Generating PDF…' : 'Download PDF'}
                </button>
                <button type="button" disabled={downloading === 'docx'} onClick={() => download('docx')}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-600/30 transition hover:brightness-110 active:scale-[.98] disabled:opacity-60 sm:flex-none">
                  {downloading === 'docx' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
                  {downloading === 'docx' ? 'Generating DOCX…' : 'Download DOCX'}
                </button>
              </div>
            </div>

            <ScaledResumePreview state={resume} sheetRef={sheetRef} unscaled={previewUnscaled} />
          </div>
        )}

        <footer className="no-print mt-8 text-center text-xs text-slate-400">
          ProResume Studio · Guided 8-step MBA &amp; corporate resume builder · Your data never leaves this browser session.
        </footer>
      </main>

      {/* ---------- Parsing overlay ---------- */}
      {parsing && (
        <Modal>
          <div className="text-center">
            <Loader2 className="mx-auto h-11 w-11 animate-spin text-amber-500" />
            <h3 className="mt-4 text-base font-bold text-slate-900">Extracting Text From Your Resume…</h3>
            <p className="mt-1.5 text-xs text-slate-500">{parsing}</p>
          </div>
        </Modal>
      )}

      {/* ---------- Incomplete warning ---------- */}
      {showIncomplete && (
        <Modal wide>
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-bold text-slate-900">Some Resume Details Are Still Missing</h3>
              <p className="mt-1 text-sm text-slate-600">
                The following fields are currently blank. Completing them will make your resume match the executive template:
              </p>
              <ul className="mt-3 max-h-48 space-y-1.5 overflow-y-auto rounded-xl border border-amber-200 bg-amber-50/80 p-3 text-xs text-amber-900">
                {missing.map((m, i) => (
                  <li key={i} className="flex items-center justify-between gap-2">
                    <span>• <strong>Step {m.step}:</strong> {m.label}</span>
                    <button type="button" onClick={() => { setShowIncomplete(false); goToStep(m.step); }}
                      className="font-semibold text-amber-700 underline transition hover:text-amber-950">
                      Edit
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="mt-6 flex flex-wrap justify-end gap-3">
            <button type="button" onClick={jumpToMissing}
              className="rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-amber-500/30 transition hover:brightness-110 active:scale-[.98]">
              Fill Missing Details
            </button>
            <button type="button" onClick={forcePreview}
              className="rounded-xl bg-slate-100 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-200 active:scale-[.98]">
              Build Anyway
            </button>
          </div>
        </Modal>
      )}

      {/* ---------- Reset confirmation ---------- */}
      {showReset && (
        <Modal>
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-rose-100 text-rose-600">
            <Trash2 className="h-5 w-5" />
          </div>
          <h3 className="mt-4 text-lg font-bold text-slate-900">Clear Session Data?</h3>
          <p className="mt-2 text-sm text-slate-600">
            This will erase all details currently stored in your temporary browser session and reset the builder to step 1.
          </p>
          <div className="mt-6 flex justify-end gap-3">
            <button type="button" onClick={() => setShowReset(false)}
              className="rounded-xl bg-slate-100 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-200 active:scale-[.98]">
              Cancel
            </button>
            <button type="button" onClick={executeReset}
              className="rounded-xl bg-gradient-to-r from-rose-500 to-red-500 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-rose-500/30 transition hover:brightness-110 active:scale-[.98]">
              Yes, Clear Everything
            </button>
          </div>
        </Modal>
      )}

      {/* ---------- Toasts ---------- */}
      <div className="prs-toasts pointer-events-none fixed inset-x-3 bottom-3 z-50 flex flex-col gap-2 sm:inset-x-auto sm:bottom-5 sm:right-5 sm:max-w-sm">
        {toasts.map((t) => (
          <div key={t.id}
            className={`prs-toast pointer-events-auto flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium text-white shadow-lg ${
              t.type === 'success'
                ? 'border-emerald-500 bg-emerald-600'
                : t.type === 'warning'
                  ? 'border-amber-500 bg-amber-600'
                  : 'border-slate-700 bg-slate-900'
            }`}>
            {t.type === 'success' ? <CheckCircle2 className="h-4 w-4 shrink-0" /> : t.type === 'warning' ? <AlertTriangle className="h-4 w-4 shrink-0" /> : <Sparkles className="h-4 w-4 shrink-0" />}
            {t.message}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ============================================================================
   8. INTERNAL CSS (fonts, ambient background, A4 sheet, motion, print)
   ============================================================================ */

const INTERNAL_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Carlito:ital,wght@0,400;0,700;1,400&family=Inter:wght@400;500;600;700;800&display=swap');

/* Compiled Tailwind utilities (incl. all responsive breakpoints:
   400 / 480 / 640 / 768 / 1024 / 1280px), embedded so this single file
   is fully styled and responsive on ANY device with zero Tailwind
   setup in the host project — no CDN generation, no first-paint flash.
   If your project also has Tailwind configured, these identical rules
   simply coexist harmlessly. */
*,:after,:before{--tw-border-spacing-x:0;--tw-border-spacing-y:0;--tw-translate-x:0;--tw-translate-y:0;--tw-rotate:0;--tw-skew-x:0;--tw-skew-y:0;--tw-scale-x:1;--tw-scale-y:1;--tw-pan-x: ;--tw-pan-y: ;--tw-pinch-zoom: ;--tw-scroll-snap-strictness:proximity;--tw-gradient-from-position: ;--tw-gradient-via-position: ;--tw-gradient-to-position: ;--tw-ordinal: ;--tw-slashed-zero: ;--tw-numeric-figure: ;--tw-numeric-spacing: ;--tw-numeric-fraction: ;--tw-ring-inset: ;--tw-ring-offset-width:0px;--tw-ring-offset-color:#fff;--tw-ring-color:rgba(59,130,246,.5);--tw-ring-offset-shadow:0 0 #0000;--tw-ring-shadow:0 0 #0000;--tw-shadow:0 0 #0000;--tw-shadow-colored:0 0 #0000;--tw-blur: ;--tw-brightness: ;--tw-contrast: ;--tw-grayscale: ;--tw-hue-rotate: ;--tw-invert: ;--tw-saturate: ;--tw-sepia: ;--tw-drop-shadow: ;--tw-backdrop-blur: ;--tw-backdrop-brightness: ;--tw-backdrop-contrast: ;--tw-backdrop-grayscale: ;--tw-backdrop-hue-rotate: ;--tw-backdrop-invert: ;--tw-backdrop-opacity: ;--tw-backdrop-saturate: ;--tw-backdrop-sepia: ;--tw-contain-size: ;--tw-contain-layout: ;--tw-contain-paint: ;--tw-contain-style: }::backdrop{--tw-border-spacing-x:0;--tw-border-spacing-y:0;--tw-translate-x:0;--tw-translate-y:0;--tw-rotate:0;--tw-skew-x:0;--tw-skew-y:0;--tw-scale-x:1;--tw-scale-y:1;--tw-pan-x: ;--tw-pan-y: ;--tw-pinch-zoom: ;--tw-scroll-snap-strictness:proximity;--tw-gradient-from-position: ;--tw-gradient-via-position: ;--tw-gradient-to-position: ;--tw-ordinal: ;--tw-slashed-zero: ;--tw-numeric-figure: ;--tw-numeric-spacing: ;--tw-numeric-fraction: ;--tw-ring-inset: ;--tw-ring-offset-width:0px;--tw-ring-offset-color:#fff;--tw-ring-color:rgba(59,130,246,.5);--tw-ring-offset-shadow:0 0 #0000;--tw-ring-shadow:0 0 #0000;--tw-shadow:0 0 #0000;--tw-shadow-colored:0 0 #0000;--tw-blur: ;--tw-brightness: ;--tw-contrast: ;--tw-grayscale: ;--tw-hue-rotate: ;--tw-invert: ;--tw-saturate: ;--tw-sepia: ;--tw-drop-shadow: ;--tw-backdrop-blur: ;--tw-backdrop-brightness: ;--tw-backdrop-contrast: ;--tw-backdrop-grayscale: ;--tw-backdrop-hue-rotate: ;--tw-backdrop-invert: ;--tw-backdrop-opacity: ;--tw-backdrop-saturate: ;--tw-backdrop-sepia: ;--tw-contain-size: ;--tw-contain-layout: ;--tw-contain-paint: ;--tw-contain-style: }/*! tailwindcss v3.4.17 | MIT License | https://tailwindcss.com*/*,:after,:before{box-sizing:border-box;border:0 solid #e5e7eb}:after,:before{--tw-content:""}:host,html{line-height:1.5;-webkit-text-size-adjust:100%;-moz-tab-size:4;-o-tab-size:4;tab-size:4;font-family:ui-sans-serif,system-ui,sans-serif,Apple Color Emoji,Segoe UI Emoji,Segoe UI Symbol,Noto Color Emoji;font-feature-settings:normal;font-variation-settings:normal;-webkit-tap-highlight-color:transparent}body{margin:0;line-height:inherit}hr{height:0;color:inherit;border-top-width:1px}abbr:where([title]){-webkit-text-decoration:underline dotted;text-decoration:underline dotted}h1,h2,h3,h4,h5,h6{font-size:inherit;font-weight:inherit}a{color:inherit;text-decoration:inherit}b,strong{font-weight:bolder}code,kbd,pre,samp{font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,Liberation Mono,Courier New,monospace;font-feature-settings:normal;font-variation-settings:normal;font-size:1em}small{font-size:80%}sub,sup{font-size:75%;line-height:0;position:relative;vertical-align:baseline}sub{bottom:-.25em}sup{top:-.5em}table{text-indent:0;border-color:inherit;border-collapse:collapse}button,input,optgroup,select,textarea{font-family:inherit;font-feature-settings:inherit;font-variation-settings:inherit;font-size:100%;font-weight:inherit;line-height:inherit;letter-spacing:inherit;color:inherit;margin:0;padding:0}button,select{text-transform:none}button,input:where([type=button]),input:where([type=reset]),input:where([type=submit]){-webkit-appearance:button;background-color:transparent;background-image:none}:-moz-focusring{outline:auto}:-moz-ui-invalid{box-shadow:none}progress{vertical-align:baseline}::-webkit-inner-spin-button,::-webkit-outer-spin-button{height:auto}[type=search]{-webkit-appearance:textfield;outline-offset:-2px}::-webkit-search-decoration{-webkit-appearance:none}::-webkit-file-upload-button{-webkit-appearance:button;font:inherit}summary{display:list-item}blockquote,dd,dl,figure,h1,h2,h3,h4,h5,h6,hr,p,pre{margin:0}fieldset{margin:0}fieldset,legend{padding:0}menu,ol,ul{list-style:none;margin:0;padding:0}dialog{padding:0}textarea{resize:vertical}input::-moz-placeholder,textarea::-moz-placeholder{opacity:1;color:#9ca3af}input::placeholder,textarea::placeholder{opacity:1;color:#9ca3af}[role=button],button{cursor:pointer}:disabled{cursor:default}audio,canvas,embed,iframe,img,object,svg,video{display:block;vertical-align:middle}img,video{max-width:100%;height:auto}[hidden]:where(:not([hidden=until-found])){display:none}.pointer-events-none{pointer-events:none}.pointer-events-auto{pointer-events:auto}.visible{visibility:visible}.fixed{position:fixed}.absolute{position:absolute}.relative{position:relative}.sticky{position:sticky}.inset-0{inset:0}.inset-x-3{left:.75rem;right:.75rem}.bottom-3{bottom:.75rem}.top-0{top:0}.z-30{z-index:30}.z-50{z-index:50}.-mx-3{margin-left:-.75rem;margin-right:-.75rem}.mx-auto{margin-left:auto;margin-right:auto}.mb-1{margin-bottom:.25rem}.mb-1\\.5{margin-bottom:.375rem}.ml-2{margin-left:.5rem}.mr-1{margin-right:.25rem}.mr-1\\.5{margin-right:.375rem}.mt-0\\.5{margin-top:.125rem}.mt-1{margin-top:.25rem}.mt-1\\.5{margin-top:.375rem}.mt-2{margin-top:.5rem}.mt-3{margin-top:.75rem}.mt-3\\.5{margin-top:.875rem}.mt-4{margin-top:1rem}.mt-6{margin-top:1.5rem}.mt-8{margin-top:2rem}.block{display:block}.inline{display:inline}.flex{display:flex}.inline-flex{display:inline-flex}.grid{display:grid}.hidden{display:none}.h-1\\.5{height:.375rem}.h-10{height:2.5rem}.h-11{height:2.75rem}.h-2{height:.5rem}.h-3{height:.75rem}.h-3\\.5{height:.875rem}.h-4{height:1rem}.h-5{height:1.25rem}.h-7{height:1.75rem}.h-9{height:2.25rem}.h-\\[72px\\]{height:72px}.h-full{height:100%}.max-h-48{max-height:12rem}.max-h-\\[92dvh\\]{max-height:92dvh}.min-h-\\[100dvh\\]{min-height:100dvh}.min-h-\\[40px\\]{min-height:40px}.min-h-\\[44px\\]{min-height:44px}.min-h-screen{min-height:100vh}.w-1\\.5{width:.375rem}.w-10{width:2.5rem}.w-11{width:2.75rem}.w-2{width:.5rem}.w-3{width:.75rem}.w-3\\.5{width:.875rem}.w-4{width:1rem}.w-5{width:1.25rem}.w-7{width:1.75rem}.w-9{width:2.25rem}.w-\\[72px\\]{width:72px}.w-full{width:100%}.min-w-0{min-width:0}.max-w-6xl{max-width:72rem}.max-w-lg{max-width:32rem}.max-w-md{max-width:28rem}.max-w-xl{max-width:36rem}.flex-1{flex:1 1 0%}.shrink-0{flex-shrink:0}.-rotate-90{--tw-rotate:-90deg}.-rotate-90,.transform{transform:translate(var(--tw-translate-x),var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y))}@keyframes pulse{50%{opacity:.5}}.animate-pulse{animation:pulse 2s cubic-bezier(.4,0,.6,1) infinite}@keyframes spin{to{transform:rotate(1turn)}}.animate-spin{animation:spin 1s linear infinite}.resize{resize:both}.snap-x{scroll-snap-type:x var(--tw-scroll-snap-strictness)}.snap-start{scroll-snap-align:start}.grid-cols-1{grid-template-columns:repeat(1,minmax(0,1fr))}.flex-col{flex-direction:column}.flex-col-reverse{flex-direction:column-reverse}.flex-wrap{flex-wrap:wrap}.items-start{align-items:flex-start}.items-center{align-items:center}.items-stretch{align-items:stretch}.justify-end{justify-content:flex-end}.justify-center{justify-content:center}.justify-between{justify-content:space-between}.gap-1{gap:.25rem}.gap-1\\.5{gap:.375rem}.gap-2{gap:.5rem}.gap-2\\.5{gap:.625rem}.gap-3{gap:.75rem}.gap-3\\.5{gap:.875rem}.gap-4{gap:1rem}.gap-5{gap:1.25rem}.space-y-1>:not([hidden])~:not([hidden]){--tw-space-y-reverse:0;margin-top:calc(.25rem*(1 - var(--tw-space-y-reverse)));margin-bottom:calc(.25rem*var(--tw-space-y-reverse))}.space-y-1\\.5>:not([hidden])~:not([hidden]){--tw-space-y-reverse:0;margin-top:calc(.375rem*(1 - var(--tw-space-y-reverse)));margin-bottom:calc(.375rem*var(--tw-space-y-reverse))}.space-y-2>:not([hidden])~:not([hidden]){--tw-space-y-reverse:0;margin-top:calc(.5rem*(1 - var(--tw-space-y-reverse)));margin-bottom:calc(.5rem*var(--tw-space-y-reverse))}.space-y-2\\.5>:not([hidden])~:not([hidden]){--tw-space-y-reverse:0;margin-top:calc(.625rem*(1 - var(--tw-space-y-reverse)));margin-bottom:calc(.625rem*var(--tw-space-y-reverse))}.space-y-3>:not([hidden])~:not([hidden]){--tw-space-y-reverse:0;margin-top:calc(.75rem*(1 - var(--tw-space-y-reverse)));margin-bottom:calc(.75rem*var(--tw-space-y-reverse))}.space-y-4>:not([hidden])~:not([hidden]){--tw-space-y-reverse:0;margin-top:calc(1rem*(1 - var(--tw-space-y-reverse)));margin-bottom:calc(1rem*var(--tw-space-y-reverse))}.space-y-5>:not([hidden])~:not([hidden]){--tw-space-y-reverse:0;margin-top:calc(1.25rem*(1 - var(--tw-space-y-reverse)));margin-bottom:calc(1.25rem*var(--tw-space-y-reverse))}.space-y-6>:not([hidden])~:not([hidden]){--tw-space-y-reverse:0;margin-top:calc(1.5rem*(1 - var(--tw-space-y-reverse)));margin-bottom:calc(1.5rem*var(--tw-space-y-reverse))}.self-end{align-self:flex-end}.overflow-hidden{overflow:hidden}.overflow-x-auto{overflow-x:auto}.overflow-y-auto{overflow-y:auto}.truncate{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.rounded-2xl{border-radius:1rem}.rounded-3xl{border-radius:1.5rem}.rounded-full{border-radius:9999px}.rounded-lg{border-radius:.5rem}.rounded-md{border-radius:.375rem}.rounded-xl{border-radius:.75rem}.border{border-width:1px}.border-2{border-width:2px}.border-b{border-bottom-width:1px}.border-t{border-top-width:1px}.border-dashed{border-style:dashed}.border-amber-200{--tw-border-opacity:1;border-color:rgb(253 230 138/var(--tw-border-opacity,1))}.border-amber-300{--tw-border-opacity:1;border-color:rgb(252 211 77/var(--tw-border-opacity,1))}.border-amber-400{--tw-border-opacity:1;border-color:rgb(251 191 36/var(--tw-border-opacity,1))}.border-amber-500{--tw-border-opacity:1;border-color:rgb(245 158 11/var(--tw-border-opacity,1))}.border-emerald-200{--tw-border-opacity:1;border-color:rgb(167 243 208/var(--tw-border-opacity,1))}.border-emerald-500{--tw-border-opacity:1;border-color:rgb(16 185 129/var(--tw-border-opacity,1))}.border-indigo-100{--tw-border-opacity:1;border-color:rgb(224 231 255/var(--tw-border-opacity,1))}.border-indigo-200{--tw-border-opacity:1;border-color:rgb(199 210 254/var(--tw-border-opacity,1))}.border-indigo-600{--tw-border-opacity:1;border-color:rgb(79 70 229/var(--tw-border-opacity,1))}.border-rose-500\\/30{border-color:rgba(244,63,94,.3)}.border-slate-200{--tw-border-opacity:1;border-color:rgb(226 232 240/var(--tw-border-opacity,1))}.border-slate-200\\/80{border-color:rgba(226,232,240,.8)}.border-slate-300{--tw-border-opacity:1;border-color:rgb(203 213 225/var(--tw-border-opacity,1))}.border-slate-300\\/70{border-color:rgba(203,213,225,.7)}.border-slate-700{--tw-border-opacity:1;border-color:rgb(51 65 85/var(--tw-border-opacity,1))}.border-violet-200{--tw-border-opacity:1;border-color:rgb(221 214 254/var(--tw-border-opacity,1))}.border-white\\/10{border-color:hsla(0,0%,100%,.1)}.border-white\\/20{border-color:hsla(0,0%,100%,.2)}.bg-amber-100{--tw-bg-opacity:1;background-color:rgb(254 243 199/var(--tw-bg-opacity,1))}.bg-amber-100\\/90{background-color:hsla(48,96%,89%,.9)}.bg-amber-200\\/80{background-color:hsla(48,97%,77%,.8)}.bg-amber-300{--tw-bg-opacity:1;background-color:rgb(252 211 77/var(--tw-bg-opacity,1))}.bg-amber-50{--tw-bg-opacity:1;background-color:rgb(255 251 235/var(--tw-bg-opacity,1))}.bg-amber-50\\/50{background-color:rgba(255,251,235,.5)}.bg-amber-50\\/80{background-color:rgba(255,251,235,.8)}.bg-amber-500{--tw-bg-opacity:1;background-color:rgb(245 158 11/var(--tw-bg-opacity,1))}.bg-amber-600{--tw-bg-opacity:1;background-color:rgb(217 119 6/var(--tw-bg-opacity,1))}.bg-emerald-100{--tw-bg-opacity:1;background-color:rgb(209 250 229/var(--tw-bg-opacity,1))}.bg-emerald-400{--tw-bg-opacity:1;background-color:rgb(52 211 153/var(--tw-bg-opacity,1))}.bg-emerald-50{--tw-bg-opacity:1;background-color:rgb(236 253 245/var(--tw-bg-opacity,1))}.bg-emerald-600{--tw-bg-opacity:1;background-color:rgb(5 150 105/var(--tw-bg-opacity,1))}.bg-indigo-400{--tw-bg-opacity:1;background-color:rgb(129 140 248/var(--tw-bg-opacity,1))}.bg-indigo-50{--tw-bg-opacity:1;background-color:rgb(238 242 255/var(--tw-bg-opacity,1))}.bg-indigo-50\\/60{background-color:rgba(238,242,255,.6)}.bg-indigo-600{--tw-bg-opacity:1;background-color:rgb(79 70 229/var(--tw-bg-opacity,1))}.bg-rose-100{--tw-bg-opacity:1;background-color:rgb(255 228 230/var(--tw-bg-opacity,1))}.bg-rose-500\\/10{background-color:rgba(244,63,94,.1)}.bg-slate-100{--tw-bg-opacity:1;background-color:rgb(241 245 249/var(--tw-bg-opacity,1))}.bg-slate-200\\/70{background-color:rgba(226,232,240,.7)}.bg-slate-50\\/80{background-color:rgba(248,250,252,.8)}.bg-slate-900{--tw-bg-opacity:1;background-color:rgb(15 23 42/var(--tw-bg-opacity,1))}.bg-slate-950\\/60{background-color:rgba(2,6,23,.6)}.bg-slate-950\\/90{background-color:rgba(2,6,23,.9)}.bg-violet-50{--tw-bg-opacity:1;background-color:rgb(245 243 255/var(--tw-bg-opacity,1))}.bg-white{--tw-bg-opacity:1;background-color:rgb(255 255 255/var(--tw-bg-opacity,1))}.bg-white\\/10{background-color:hsla(0,0%,100%,.1)}.bg-white\\/15{background-color:hsla(0,0%,100%,.15)}.bg-white\\/20{background-color:hsla(0,0%,100%,.2)}.bg-white\\/5{background-color:hsla(0,0%,100%,.05)}.bg-white\\/90{background-color:hsla(0,0%,100%,.9)}.bg-white\\/95{background-color:hsla(0,0%,100%,.95)}.bg-gradient-to-br{background-image:linear-gradient(to bottom right,var(--tw-gradient-stops))}.bg-gradient-to-r{background-image:linear-gradient(to right,var(--tw-gradient-stops))}.from-amber-400{--tw-gradient-from:#fbbf24 var(--tw-gradient-from-position);--tw-gradient-to:rgba(251,191,36,0) var(--tw-gradient-to-position);--tw-gradient-stops:var(--tw-gradient-from),var(--tw-gradient-to)}.from-amber-50{--tw-gradient-from:#fffbeb var(--tw-gradient-from-position);--tw-gradient-to:rgba(255,251,235,0) var(--tw-gradient-to-position);--tw-gradient-stops:var(--tw-gradient-from),var(--tw-gradient-to)}.from-amber-500{--tw-gradient-from:#f59e0b var(--tw-gradient-from-position);--tw-gradient-to:rgba(245,158,11,0) var(--tw-gradient-to-position);--tw-gradient-stops:var(--tw-gradient-from),var(--tw-gradient-to)}.from-emerald-300{--tw-gradient-from:#6ee7b7 var(--tw-gradient-from-position);--tw-gradient-to:rgba(110,231,183,0) var(--tw-gradient-to-position);--tw-gradient-stops:var(--tw-gradient-from),var(--tw-gradient-to)}.from-emerald-500{--tw-gradient-from:#10b981 var(--tw-gradient-from-position);--tw-gradient-to:rgba(16,185,129,0) var(--tw-gradient-to-position);--tw-gradient-stops:var(--tw-gradient-from),var(--tw-gradient-to)}.from-indigo-500{--tw-gradient-from:#6366f1 var(--tw-gradient-from-position);--tw-gradient-to:rgba(99,102,241,0) var(--tw-gradient-to-position);--tw-gradient-stops:var(--tw-gradient-from),var(--tw-gradient-to)}.from-indigo-600{--tw-gradient-from:#4f46e5 var(--tw-gradient-from-position);--tw-gradient-to:rgba(79,70,229,0) var(--tw-gradient-to-position);--tw-gradient-stops:var(--tw-gradient-from),var(--tw-gradient-to)}.from-rose-500{--tw-gradient-from:#f43f5e var(--tw-gradient-from-position);--tw-gradient-to:rgba(244,63,94,0) var(--tw-gradient-to-position);--tw-gradient-stops:var(--tw-gradient-from),var(--tw-gradient-to)}.via-teal-300{--tw-gradient-to:rgba(94,234,212,0) var(--tw-gradient-to-position);--tw-gradient-stops:var(--tw-gradient-from),#5eead4 var(--tw-gradient-via-position),var(--tw-gradient-to)}.via-violet-500{--tw-gradient-to:rgba(139,92,246,0) var(--tw-gradient-to-position);--tw-gradient-stops:var(--tw-gradient-from),#8b5cf6 var(--tw-gradient-via-position),var(--tw-gradient-to)}.to-blue-600{--tw-gradient-to:#2563eb var(--tw-gradient-to-position)}.to-fuchsia-500{--tw-gradient-to:#d946ef var(--tw-gradient-to-position)}.to-indigo-300{--tw-gradient-to:#a5b4fc var(--tw-gradient-to-position)}.to-orange-50{--tw-gradient-to:#fff7ed var(--tw-gradient-to-position)}.to-orange-500{--tw-gradient-to:#f97316 var(--tw-gradient-to-position)}.to-red-500{--tw-gradient-to:#ef4444 var(--tw-gradient-to-position)}.to-teal-500{--tw-gradient-to:#14b8a6 var(--tw-gradient-to-position)}.to-violet-600{--tw-gradient-to:#7c3aed var(--tw-gradient-to-position)}.p-2{padding:.5rem}.p-2\\.5{padding:.625rem}.p-3{padding:.75rem}.p-3\\.5{padding:.875rem}.p-4{padding:1rem}.p-5{padding:1.25rem}.px-2{padding-left:.5rem;padding-right:.5rem}.px-2\\.5{padding-left:.625rem;padding-right:.625rem}.px-3{padding-left:.75rem;padding-right:.75rem}.px-3\\.5{padding-left:.875rem;padding-right:.875rem}.px-4{padding-left:1rem;padding-right:1rem}.px-5{padding-left:1.25rem;padding-right:1.25rem}.px-6{padding-left:1.5rem;padding-right:1.5rem}.py-0\\.5{padding-top:.125rem;padding-bottom:.125rem}.py-1{padding-top:.25rem;padding-bottom:.25rem}.py-1\\.5{padding-top:.375rem;padding-bottom:.375rem}.py-2{padding-top:.5rem;padding-bottom:.5rem}.py-2\\.5{padding-top:.625rem;padding-bottom:.625rem}.py-3{padding-top:.75rem;padding-bottom:.75rem}.py-4{padding-top:1rem;padding-bottom:1rem}.pb-1{padding-bottom:.25rem}.pt-1{padding-top:.25rem}.pt-3{padding-top:.75rem}.pt-5{padding-top:1.25rem}.pt-6{padding-top:1.5rem}.text-left{text-align:left}.text-center{text-align:center}.text-right{text-align:right}.font-sans{font-family:ui-sans-serif,system-ui,sans-serif,Apple Color Emoji,Segoe UI Emoji,Segoe UI Symbol,Noto Color Emoji}.text-\\[11px\\]{font-size:11px}.text-\\[clamp\\(1\\.35rem\\2c 5\\.5vw\\2c 1\\.875rem\\)\\]{font-size:clamp(1.35rem,5.5vw,1.875rem)}.text-base{font-size:1rem;line-height:1.5rem}.text-lg{font-size:1.125rem;line-height:1.75rem}.text-sm{font-size:.875rem;line-height:1.25rem}.text-xs{font-size:.75rem;line-height:1rem}.font-bold{font-weight:700}.font-medium{font-weight:500}.font-semibold{font-weight:600}.uppercase{text-transform:uppercase}.leading-relaxed{line-height:1.625}.leading-tight{line-height:1.25}.tracking-tight{letter-spacing:-.025em}.tracking-wider{letter-spacing:.05em}.text-amber-300{--tw-text-opacity:1;color:rgb(252 211 77/var(--tw-text-opacity,1))}.text-amber-500{--tw-text-opacity:1;color:rgb(245 158 11/var(--tw-text-opacity,1))}.text-amber-600{--tw-text-opacity:1;color:rgb(217 119 6/var(--tw-text-opacity,1))}.text-amber-700{--tw-text-opacity:1;color:rgb(180 83 9/var(--tw-text-opacity,1))}.text-amber-800{--tw-text-opacity:1;color:rgb(146 64 14/var(--tw-text-opacity,1))}.text-amber-900{--tw-text-opacity:1;color:rgb(120 53 15/var(--tw-text-opacity,1))}.text-amber-950{--tw-text-opacity:1;color:rgb(69 26 3/var(--tw-text-opacity,1))}.text-emerald-500{--tw-text-opacity:1;color:rgb(16 185 129/var(--tw-text-opacity,1))}.text-emerald-600{--tw-text-opacity:1;color:rgb(5 150 105/var(--tw-text-opacity,1))}.text-emerald-700{--tw-text-opacity:1;color:rgb(4 120 87/var(--tw-text-opacity,1))}.text-indigo-100{--tw-text-opacity:1;color:rgb(224 231 255/var(--tw-text-opacity,1))}.text-indigo-200{--tw-text-opacity:1;color:rgb(199 210 254/var(--tw-text-opacity,1))}.text-indigo-300{--tw-text-opacity:1;color:rgb(165 180 252/var(--tw-text-opacity,1))}.text-indigo-400{--tw-text-opacity:1;color:rgb(129 140 248/var(--tw-text-opacity,1))}.text-indigo-500{--tw-text-opacity:1;color:rgb(99 102 241/var(--tw-text-opacity,1))}.text-indigo-600{--tw-text-opacity:1;color:rgb(79 70 229/var(--tw-text-opacity,1))}.text-indigo-700{--tw-text-opacity:1;color:rgb(67 56 202/var(--tw-text-opacity,1))}.text-indigo-800{--tw-text-opacity:1;color:rgb(55 48 163/var(--tw-text-opacity,1))}.text-rose-200{--tw-text-opacity:1;color:rgb(254 205 211/var(--tw-text-opacity,1))}.text-rose-500{--tw-text-opacity:1;color:rgb(244 63 94/var(--tw-text-opacity,1))}.text-rose-600{--tw-text-opacity:1;color:rgb(225 29 72/var(--tw-text-opacity,1))}.text-slate-300{--tw-text-opacity:1;color:rgb(203 213 225/var(--tw-text-opacity,1))}.text-slate-400{--tw-text-opacity:1;color:rgb(148 163 184/var(--tw-text-opacity,1))}.text-slate-500{--tw-text-opacity:1;color:rgb(100 116 139/var(--tw-text-opacity,1))}.text-slate-600{--tw-text-opacity:1;color:rgb(71 85 105/var(--tw-text-opacity,1))}.text-slate-700{--tw-text-opacity:1;color:rgb(51 65 85/var(--tw-text-opacity,1))}.text-slate-800{--tw-text-opacity:1;color:rgb(30 41 59/var(--tw-text-opacity,1))}.text-slate-900{--tw-text-opacity:1;color:rgb(15 23 42/var(--tw-text-opacity,1))}.text-violet-700{--tw-text-opacity:1;color:rgb(109 40 217/var(--tw-text-opacity,1))}.text-white{--tw-text-opacity:1;color:rgb(255 255 255/var(--tw-text-opacity,1))}.underline{text-decoration-line:underline}.shadow-2xl{--tw-shadow:0 25px 50px -12px rgba(0,0,0,.25);--tw-shadow-colored:0 25px 50px -12px var(--tw-shadow-color)}.shadow-2xl,.shadow-lg{box-shadow:var(--tw-ring-offset-shadow,0 0 #0000),var(--tw-ring-shadow,0 0 #0000),var(--tw-shadow)}.shadow-lg{--tw-shadow:0 10px 15px -3px rgba(0,0,0,.1),0 4px 6px -4px rgba(0,0,0,.1);--tw-shadow-colored:0 10px 15px -3px var(--tw-shadow-color),0 4px 6px -4px var(--tw-shadow-color)}.shadow-md{--tw-shadow:0 4px 6px -1px rgba(0,0,0,.1),0 2px 4px -2px rgba(0,0,0,.1);--tw-shadow-colored:0 4px 6px -1px var(--tw-shadow-color),0 2px 4px -2px var(--tw-shadow-color)}.shadow-md,.shadow-sm{box-shadow:var(--tw-ring-offset-shadow,0 0 #0000),var(--tw-ring-shadow,0 0 #0000),var(--tw-shadow)}.shadow-sm{--tw-shadow:0 1px 2px 0 rgba(0,0,0,.05);--tw-shadow-colored:0 1px 2px 0 var(--tw-shadow-color)}.shadow-xl{--tw-shadow:0 20px 25px -5px rgba(0,0,0,.1),0 8px 10px -6px rgba(0,0,0,.1);--tw-shadow-colored:0 20px 25px -5px var(--tw-shadow-color),0 8px 10px -6px var(--tw-shadow-color);box-shadow:var(--tw-ring-offset-shadow,0 0 #0000),var(--tw-ring-shadow,0 0 #0000),var(--tw-shadow)}.shadow-amber-500\\/30{--tw-shadow-color:rgba(245,158,11,.3);--tw-shadow:var(--tw-shadow-colored)}.shadow-emerald-500\\/30{--tw-shadow-color:rgba(16,185,129,.3);--tw-shadow:var(--tw-shadow-colored)}.shadow-indigo-500\\/40{--tw-shadow-color:rgba(99,102,241,.4);--tw-shadow:var(--tw-shadow-colored)}.shadow-indigo-600\\/30{--tw-shadow-color:rgba(79,70,229,.3);--tw-shadow:var(--tw-shadow-colored)}.shadow-indigo-950\\/20{--tw-shadow-color:rgba(30,27,75,.2);--tw-shadow:var(--tw-shadow-colored)}.shadow-rose-500\\/30{--tw-shadow-color:rgba(244,63,94,.3);--tw-shadow:var(--tw-shadow-colored)}.shadow-slate-950\\/20{--tw-shadow-color:rgba(2,6,23,.2);--tw-shadow:var(--tw-shadow-colored)}.outline{outline-style:solid}.ring{--tw-ring-offset-shadow:var(--tw-ring-inset) 0 0 0 var(--tw-ring-offset-width) var(--tw-ring-offset-color);--tw-ring-shadow:var(--tw-ring-inset) 0 0 0 calc(3px + var(--tw-ring-offset-width)) var(--tw-ring-color);box-shadow:var(--tw-ring-offset-shadow),var(--tw-ring-shadow),var(--tw-shadow,0 0 #0000)}.filter{filter:var(--tw-blur) var(--tw-brightness) var(--tw-contrast) var(--tw-grayscale) var(--tw-hue-rotate) var(--tw-invert) var(--tw-saturate) var(--tw-sepia) var(--tw-drop-shadow)}.backdrop-blur{--tw-backdrop-blur:blur(8px)}.backdrop-blur,.backdrop-blur-md{-webkit-backdrop-filter:var(--tw-backdrop-blur) var(--tw-backdrop-brightness) var(--tw-backdrop-contrast) var(--tw-backdrop-grayscale) var(--tw-backdrop-hue-rotate) var(--tw-backdrop-invert) var(--tw-backdrop-opacity) var(--tw-backdrop-saturate) var(--tw-backdrop-sepia);backdrop-filter:var(--tw-backdrop-blur) var(--tw-backdrop-brightness) var(--tw-backdrop-contrast) var(--tw-backdrop-grayscale) var(--tw-backdrop-hue-rotate) var(--tw-backdrop-invert) var(--tw-backdrop-opacity) var(--tw-backdrop-saturate) var(--tw-backdrop-sepia)}.backdrop-blur-md{--tw-backdrop-blur:blur(12px)}.backdrop-blur-sm{--tw-backdrop-blur:blur(4px);-webkit-backdrop-filter:var(--tw-backdrop-blur) var(--tw-backdrop-brightness) var(--tw-backdrop-contrast) var(--tw-backdrop-grayscale) var(--tw-backdrop-hue-rotate) var(--tw-backdrop-invert) var(--tw-backdrop-opacity) var(--tw-backdrop-saturate) var(--tw-backdrop-sepia);backdrop-filter:var(--tw-backdrop-blur) var(--tw-backdrop-brightness) var(--tw-backdrop-contrast) var(--tw-backdrop-grayscale) var(--tw-backdrop-hue-rotate) var(--tw-backdrop-invert) var(--tw-backdrop-opacity) var(--tw-backdrop-saturate) var(--tw-backdrop-sepia)}.transition{transition-property:color,background-color,border-color,text-decoration-color,fill,stroke,opacity,box-shadow,transform,filter,-webkit-backdrop-filter;transition-property:color,background-color,border-color,text-decoration-color,fill,stroke,opacity,box-shadow,transform,filter,backdrop-filter;transition-property:color,background-color,border-color,text-decoration-color,fill,stroke,opacity,box-shadow,transform,filter,backdrop-filter,-webkit-backdrop-filter;transition-timing-function:cubic-bezier(.4,0,.2,1);transition-duration:.15s}.transition-all{transition-property:all;transition-timing-function:cubic-bezier(.4,0,.2,1);transition-duration:.15s}.duration-500{transition-duration:.5s}.placeholder\\:text-slate-400::-moz-placeholder{--tw-text-opacity:1;color:rgb(148 163 184/var(--tw-text-opacity,1))}.placeholder\\:text-slate-400::placeholder{--tw-text-opacity:1;color:rgb(148 163 184/var(--tw-text-opacity,1))}.hover\\:border-amber-400:hover{--tw-border-opacity:1;border-color:rgb(251 191 36/var(--tw-border-opacity,1))}.hover\\:bg-amber-100:hover{--tw-bg-opacity:1;background-color:rgb(254 243 199/var(--tw-bg-opacity,1))}.hover\\:bg-amber-50\\/40:hover{background-color:rgba(255,251,235,.4)}.hover\\:bg-indigo-100:hover{--tw-bg-opacity:1;background-color:rgb(224 231 255/var(--tw-bg-opacity,1))}.hover\\:bg-indigo-900:hover{--tw-bg-opacity:1;background-color:rgb(49 46 129/var(--tw-bg-opacity,1))}.hover\\:bg-rose-50:hover{--tw-bg-opacity:1;background-color:rgb(255 241 242/var(--tw-bg-opacity,1))}.hover\\:bg-rose-500\\/20:hover{background-color:rgba(244,63,94,.2)}.hover\\:bg-slate-200:hover{--tw-bg-opacity:1;background-color:rgb(226 232 240/var(--tw-bg-opacity,1))}.hover\\:bg-slate-50:hover{--tw-bg-opacity:1;background-color:rgb(248 250 252/var(--tw-bg-opacity,1))}.hover\\:bg-white\\/10:hover{background-color:hsla(0,0%,100%,.1)}.hover\\:text-amber-950:hover{--tw-text-opacity:1;color:rgb(69 26 3/var(--tw-text-opacity,1))}.hover\\:text-indigo-800:hover{--tw-text-opacity:1;color:rgb(55 48 163/var(--tw-text-opacity,1))}.hover\\:text-rose-600:hover{--tw-text-opacity:1;color:rgb(225 29 72/var(--tw-text-opacity,1))}.hover\\:text-rose-700:hover{--tw-text-opacity:1;color:rgb(190 18 60/var(--tw-text-opacity,1))}.hover\\:brightness-110:hover{--tw-brightness:brightness(1.1);filter:var(--tw-blur) var(--tw-brightness) var(--tw-contrast) var(--tw-grayscale) var(--tw-hue-rotate) var(--tw-invert) var(--tw-saturate) var(--tw-sepia) var(--tw-drop-shadow)}.focus\\:border-amber-500:focus{--tw-border-opacity:1;border-color:rgb(245 158 11/var(--tw-border-opacity,1))}.focus\\:border-indigo-500:focus{--tw-border-opacity:1;border-color:rgb(99 102 241/var(--tw-border-opacity,1))}.active\\:scale-\\[\\.98\\]:active{--tw-scale-x:.98;--tw-scale-y:.98}.active\\:scale-\\[\\.98\\]:active,.active\\:scale-\\[\\.99\\]:active{transform:translate(var(--tw-translate-x),var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y))}.active\\:scale-\\[\\.99\\]:active{--tw-scale-x:.99;--tw-scale-y:.99}.disabled\\:pointer-events-none:disabled{pointer-events:none}.disabled\\:opacity-40:disabled{opacity:.4}.disabled\\:opacity-60:disabled{opacity:.6}.group:hover .group-hover\\:bg-indigo-50{--tw-bg-opacity:1;background-color:rgb(238 242 255/var(--tw-bg-opacity,1))}.group:hover .group-hover\\:text-indigo-600{--tw-text-opacity:1;color:rgb(79 70 229/var(--tw-text-opacity,1))}@media (min-width:400px){.min-\\[400px\\]\\:inline{display:inline}.min-\\[400px\\]\\:hidden{display:none}}@media (min-width:480px){.min-\\[480px\\]\\:inline{display:inline}.min-\\[480px\\]\\:hidden{display:none}}@media (min-width:640px){.sm\\:inset-x-auto{left:auto;right:auto}.sm\\:bottom-5{bottom:1.25rem}.sm\\:right-5{right:1.25rem}.sm\\:col-span-1{grid-column:span 1/span 1}.sm\\:col-span-3{grid-column:span 3/span 3}.sm\\:col-span-8{grid-column:span 8/span 8}.sm\\:-mx-6{margin-left:-1.5rem;margin-right:-1.5rem}.sm\\:ml-auto{margin-left:auto}.sm\\:w-80{width:20rem}.sm\\:w-auto{width:auto}.sm\\:max-w-sm{max-width:24rem}.sm\\:flex-none{flex:none}.sm\\:grid-cols-12{grid-template-columns:repeat(12,minmax(0,1fr))}.sm\\:flex-row{flex-direction:row}.sm\\:flex-wrap{flex-wrap:wrap}.sm\\:items-start{align-items:flex-start}.sm\\:items-center{align-items:center}.sm\\:justify-start{justify-content:flex-start}.sm\\:justify-between{justify-content:space-between}.sm\\:gap-2\\.5{gap:.625rem}.sm\\:gap-3{gap:.75rem}.sm\\:gap-4{gap:1rem}.sm\\:self-start{align-self:flex-start}.sm\\:rounded-3xl{border-radius:1.5rem}.sm\\:p-5{padding:1.25rem}.sm\\:p-6{padding:1.5rem}.sm\\:p-7{padding:1.75rem}.sm\\:p-8{padding:2rem}.sm\\:px-6{padding-left:1.5rem;padding-right:1.5rem}.sm\\:py-3\\.5{padding-top:.875rem;padding-bottom:.875rem}.sm\\:py-8{padding-top:2rem;padding-bottom:2rem}.sm\\:text-left{text-align:left}.sm\\:text-base{font-size:1rem;line-height:1.5rem}.sm\\:text-lg{font-size:1.125rem;line-height:1.75rem}.sm\\:text-sm{font-size:.875rem;line-height:1.25rem}}@media (min-width:768px){.md\\:col-span-2{grid-column:span 2/span 2}.md\\:col-span-3{grid-column:span 3/span 3}.md\\:col-span-4{grid-column:span 4/span 4}.md\\:col-span-6{grid-column:span 6/span 6}.md\\:col-span-8{grid-column:span 8/span 8}.md\\:grid-cols-12{grid-template-columns:repeat(12,minmax(0,1fr))}.md\\:grid-cols-2{grid-template-columns:repeat(2,minmax(0,1fr))}.md\\:flex-row{flex-direction:row}.md\\:items-center{align-items:center}.md\\:justify-between{justify-content:space-between}}@media (min-width:1024px){.lg\\:sticky{position:sticky}.lg\\:top-24{top:6rem}.lg\\:block{display:block}.lg\\:inline-flex{display:inline-flex}.lg\\:hidden{display:none}.lg\\:grid-cols-\\[260px_1fr\\]{grid-template-columns:260px 1fr}.lg\\:self-start{align-self:flex-start}}@media (min-width:1280px){.xl\\:max-w-7xl{max-width:80rem}}

.prs-root {
  font-family: 'Inter', system-ui, -apple-system, sans-serif;
  background:
    radial-gradient(900px 480px at 8% -5%, rgba(99,102,241,.20), transparent 60%),
    radial-gradient(800px 440px at 96% 0%, rgba(217,70,239,.14), transparent 60%),
    radial-gradient(700px 500px at 50% 115%, rgba(20,184,166,.14), transparent 60%),
    linear-gradient(180deg, #eef2ff 0%, #f1f5f9 42%, #f8fafc 100%);
  background-attachment: fixed;
}
.prs-hero {
  background:
    radial-gradient(560px 260px at 88% -30%, rgba(217,70,239,.45), transparent 62%),
    radial-gradient(520px 300px at -5% 120%, rgba(20,184,166,.40), transparent 62%),
    linear-gradient(120deg, #0f172a 0%, #1e1b4b 46%, #312e81 100%);
}
.prs-gradient-text {
  background: linear-gradient(90deg, #a5b4fc, #f0abfc, #5eead4);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}
.prs-input { outline: none; transition: border-color .18s ease, box-shadow .18s ease, background .18s ease; }
.prs-input:focus { box-shadow: 0 0 0 4px rgba(99,102,241,.16); }
.prs-card { transition: border-color .18s ease, box-shadow .18s ease; }
.prs-card:focus-within { border-color: #c7d2fe; box-shadow: 0 10px 28px -16px rgba(79,70,229,.35); }
.prs-scroll { scrollbar-width: none; }
.prs-scroll::-webkit-scrollbar { display: none; }

@keyframes prsFadeUp { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }
@keyframes prsPop { from { opacity: 0; transform: translateY(8px) scale(.98); } to { opacity: 1; transform: none; } }
@keyframes prsFade { from { opacity: 0; } to { opacity: 1; } }
@keyframes prsToast { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }
.prs-step { animation: prsFadeUp .38s ease both; }
.prs-pop { animation: prsPop .28s ease both; }
.prs-fade { animation: prsFade .22s ease both; }
.prs-toast { animation: prsToast .3s ease both; }
@keyframes prsSpin { to { transform: rotate(360deg); } }
.prs-spin { animation: prsSpin .9s linear infinite; }
@media (prefers-reduced-motion: reduce) {
  .prs-step, .prs-pop, .prs-fade, .prs-toast { animation: none; }
}

/* A4 resume sheet — crisp preview & PDF export */
.a4-sheet {
  width: 210mm;
  min-height: 297mm;
  padding: 12mm 14mm;
  margin: 0 auto;
  background: #ffffff;
  color: #000000;
  font-family: 'Carlito', 'Calibri', Arial, sans-serif;
  font-size: 10.5pt;
  line-height: 1.32;
  box-shadow: 0 18px 44px -12px rgba(15,23,42,.28);
  box-sizing: border-box;
}
.resume-section-header {
  font-size: 11pt;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: .4px;
  color: #0f172a;
  border-bottom: 1.25px solid #1e293b;
  padding-bottom: 2px;
  margin-top: 10px;
  margin-bottom: 5px;
}
.resume-bullet-list { list-style-type: disc; margin-left: 16px; margin-top: 2px; margin-bottom: 4px; }
.resume-bullet-list li { margin-bottom: 2px; padding-left: 2px; }

/* ---- Responsive safeguards (all devices) ---- */
.prs-root { overflow-x: clip; }
.prs-root img, .prs-root svg { max-width: 100%; }
.prs-toasts { padding-bottom: env(safe-area-inset-bottom, 0px); }
@media (max-width: 640px) {
  /* 16px inputs stop iOS Safari auto-zooming on focus */
  .prs-root .prs-input { font-size: 16px; }
}
@media (max-height: 500px) and (orientation: landscape) {
  /* Short landscape phones: keep the hero compact */
  .prs-hero h2 { font-size: 1.25rem; }
}
@media print {
  body { background: #ffffff !important; }
  .no-print { display: none !important; }
  .a4-sheet {
    box-shadow: none !important;
    margin: 0 !important;
    padding: 10mm 12mm !important;
    width: 100% !important;
    min-height: auto !important;
  }
  .preview-scale-container { background: none !important; border: none !important; padding: 0 !important; height: auto !important; overflow: visible !important; }
  .preview-scale-container > div { transform: none !important; width: 100% !important; }
}
`;
