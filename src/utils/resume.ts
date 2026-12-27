import {
  ACCENT_PRESETS,
  DEFAULT_SETTINGS,
  SAMPLE_RESUME,
  SKILL_CATEGORY_LABELS,
  SKILL_LEVEL_LABELS,
} from '../data/defaults';
import {
  AccentPreset,
  ResumeData,
  ResumeSettings,
  SkillCategory,
  SkillItem,
  ValidationErrors,
} from '../types/resume';

export const STORAGE_KEY = 'persian-resume-builder:v1';

export interface StoredState {
  data: ResumeData;
  settings: ResumeSettings;
}

export function createId(prefix = 'item'): string {
  const random = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now().toString(36)}-${random}`;
}

export function getAccentPreset(id: ResumeSettings['accent']): AccentPreset {
  return ACCENT_PRESETS.find((p) => p.id === id) ?? ACCENT_PRESETS[0];
}

export function escapeHtml(input: string): string {
  return input
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function sanitizeUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^javascript:/i.test(trimmed) || /^vbscript:/i.test(trimmed)) {
    return '';
  }
  if (/^https?:\/\//i.test(trimmed) || /^mailto:/i.test(trimmed) || /^tel:/i.test(trimmed)) {
    return trimmed;
  }
  if (trimmed.startsWith('data:image/')) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

export function displayUrl(raw: string): string {
  return raw
    .trim()
    .replace(/^https?:\/\//i, '')
    .replace(/\/$/, '');
}

export function parseBullets(text: string): string[] {
  return text
    .split('\n')
    .map((line) => line.trim().replace(/^[•\-–—*]\s*/, '').trim())
    .filter((line) => line.length > 0);
}

export function formatDateRange(
  startDate: string,
  endDate: string,
  isCurrent: boolean,
): string {
  const start = startDate.trim();
  const end = isCurrent ? 'تاکنون' : endDate.trim();
  if (start && end) return `${start} – ${end}`;
  if (start) return start;
  if (end) return end;
  return '';
}

export function groupSkillsByCategory(
  skills: SkillItem[],
): Record<SkillCategory, SkillItem[]> {
  return {
    technical: skills.filter((s) => s.category === 'technical'),
    software: skills.filter((s) => s.category === 'software'),
    soft: skills.filter((s) => s.category === 'soft'),
  };
}

export function moveItem<T>(items: T[], fromIndex: number, toIndex: number): T[] {
  if (
    fromIndex === toIndex ||
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= items.length ||
    toIndex >= items.length
  ) {
    return items;
  }
  const next = [...items];
  const [moved] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, moved);
  return next;
}

export function validateResume(data: ResumeData): {
  isValid: boolean;
  errors: ValidationErrors;
} {
  const errors: ValidationErrors = {};

  if (!data.personal.fullName.trim()) {
    errors.fullName = 'لطفاً نام و نام خانوادگی خود را وارد کنید.';
  }

  if (!data.personal.jobTitle.trim()) {
    errors.jobTitle = 'عنوان شغلی یا تخصص اصلی را وارد کنید.';
  }

  const email = data.personal.email.trim();
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = 'فرمت ایمیل واردشده معتبر نیست.';
  }

  const phone = data.personal.phone.trim();
  if (phone && !/^[0-9+\-\s()]{7,20}$/.test(phone)) {
    errors.phone = 'شماره تماس معتبر نیست (از ارقام انگلیسی استفاده کنید).';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validatePhotoFile(file: { type: string; size: number }): string | null {
  const allowed = ['image/jpeg', 'image/png', 'image/webp'];
  if (!allowed.includes(file.type)) {
    return 'فقط فرمت‌های JPG، PNG و WebP پشتیبانی می‌شوند.';
  }
  const maxBytes = 5 * 1024 * 1024;
  if (file.size > maxBytes) {
    return 'حجم عکس نباید بیشتر از ۵ مگابایت باشد.';
  }
  return null;
}

export function loadResumeFromStorage(): StoredState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { data: SAMPLE_RESUME, settings: DEFAULT_SETTINGS };
    }
    const parsed = JSON.parse(raw) as Partial<StoredState>;
    if (!parsed?.data?.personal || !parsed?.settings) {
      return { data: SAMPLE_RESUME, settings: DEFAULT_SETTINGS };
    }
    return {
      data: {
        personal: {
          ...SAMPLE_RESUME.personal,
          ...parsed.data.personal,
        },
        experiences: Array.isArray(parsed.data.experiences)
          ? parsed.data.experiences
          : [],
        educations: Array.isArray(parsed.data.educations)
          ? parsed.data.educations
          : [],
        skills: Array.isArray(parsed.data.skills) ? parsed.data.skills : [],
        languages: Array.isArray(parsed.data.languages)
          ? parsed.data.languages
          : [],
        projects: Array.isArray(parsed.data.projects) ? parsed.data.projects : [],
      },
      settings: {
        ...DEFAULT_SETTINGS,
        ...parsed.settings,
      },
    };
  } catch {
    return { data: SAMPLE_RESUME, settings: DEFAULT_SETTINGS };
  }
}

export function saveResumeToStorage(state: StoredState): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    // Gracefully handle quota exceeded (e.g., very large base64 photo)
    return false;
  }
}

export function buildPersonalMetaParts(personal: ResumeData['personal']): string[] {
  const parts: string[] = [];
  if (personal.city.trim()) parts.push(personal.city.trim());
  if (personal.birthYear.trim()) parts.push(`متولد ${personal.birthYear.trim()}`);
  if (personal.maritalStatus.trim()) parts.push(personal.maritalStatus.trim());
  if (personal.militaryStatus.trim()) parts.push(personal.militaryStatus.trim());
  return parts;
}

export function generateStandaloneHtml(
  data: ResumeData,
  settings: ResumeSettings,
  embeddedPhotoSrc?: string | null,
): string {
  const accent = getAccentPreset(settings.accent);
  const { personal, experiences, educations, skills, languages, projects } = data;
  const photoSrc =
    settings.showPhoto && (embeddedPhotoSrc ?? personal.photoDataUrl)
      ? sanitizeUrl((embeddedPhotoSrc ?? personal.photoDataUrl) as string)
      : '';

  const photoRadius =
    settings.photoShape === 'circle'
      ? '9999px'
      : settings.photoShape === 'square'
        ? '10px'
        : '4px';
  const photoSize =
    settings.photoShape === 'portrait'
      ? 'width:92px;height:118px;'
      : 'width:100px;height:100px;';

  const metaParts = buildPersonalMetaParts(personal);
  const grouped = groupSkillsByCategory(skills);

  const contactItems: string[] = [];
  if (personal.phone.trim()) {
    contactItems.push(
      `<span dir="ltr" class="tabular">${escapeHtml(personal.phone.trim())}</span>`,
    );
  }
  if (personal.email.trim()) {
    const safeMail = escapeHtml(personal.email.trim());
    contactItems.push(`<a dir="ltr" href="mailto:${safeMail}">${safeMail}</a>`);
  }
  if (personal.website.trim()) {
    const href = escapeHtml(sanitizeUrl(personal.website));
    contactItems.push(
      `<a dir="ltr" href="${href}" target="_blank" rel="noopener noreferrer">${escapeHtml(displayUrl(personal.website))}</a>`,
    );
  }
  if (personal.linkedin.trim()) {
    const href = escapeHtml(sanitizeUrl(personal.linkedin));
    contactItems.push(
      `<a dir="ltr" href="${href}" target="_blank" rel="noopener noreferrer">${escapeHtml(displayUrl(personal.linkedin))}</a>`,
    );
  }
  if (personal.github.trim()) {
    const href = escapeHtml(sanitizeUrl(personal.github));
    contactItems.push(
      `<a dir="ltr" href="${href}" target="_blank" rel="noopener noreferrer">${escapeHtml(displayUrl(personal.github))}</a>`,
    );
  }

  const renderExperiences = () => {
    if (!experiences.length) return '';
    return `
      <section class="section">
        <h2 class="section-title">سوابق کاری</h2>
        ${experiences
          .map((exp) => {
            const range = formatDateRange(exp.startDate, exp.endDate, exp.isCurrent);
            const bullets = parseBullets(exp.description);
            const subtitle = [exp.company.trim(), exp.location.trim()]
              .filter(Boolean)
              .map(escapeHtml)
              .join(' · ');
            return `
              <article class="entry avoid-break">
                <div class="entry-head">
                  <div>
                    <h3 class="entry-title">${escapeHtml(exp.role || 'عنوان شغلی')}</h3>
                    ${subtitle ? `<div class="entry-sub">${subtitle}</div>` : ''}
                  </div>
                  ${range ? `<div class="entry-date tabular">${escapeHtml(range)}</div>` : ''}
                </div>
                ${
                  bullets.length
                    ? `<ul class="bullets">${bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}</ul>`
                    : ''
                }
              </article>
            `;
          })
          .join('')}
      </section>
    `;
  };

  const renderEducations = () => {
    if (!educations.length) return '';
    return `
      <section class="section">
        <h2 class="section-title">تحصیلات</h2>
        ${educations
          .map((edu) => {
            const range = formatDateRange(edu.startDate, edu.endDate, false);
            const title = [edu.degree.trim(), edu.field.trim()]
              .filter(Boolean)
              .map(escapeHtml)
              .join(' ');
            const sub = [
              edu.institution.trim() ? escapeHtml(edu.institution.trim()) : '',
              edu.gpa.trim() ? `معدل: ${escapeHtml(edu.gpa.trim())}` : '',
            ]
              .filter(Boolean)
              .join(' · ');
            return `
              <article class="entry avoid-break">
                <div class="entry-head">
                  <div>
                    <h3 class="entry-title">${title || 'مدرک تحصیلی'}</h3>
                    ${sub ? `<div class="entry-sub">${sub}</div>` : ''}
                  </div>
                  ${range ? `<div class="entry-date tabular">${escapeHtml(range)}</div>` : ''}
                </div>
              </article>
            `;
          })
          .join('')}
      </section>
    `;
  };

  const renderProjects = () => {
    if (!projects.length) return '';
    return `
      <section class="section">
        <h2 class="section-title">پروژه‌ها و دستاوردها</h2>
        ${projects
          .map((prj) => {
            const sub = [prj.role.trim(), prj.link.trim() ? displayUrl(prj.link) : '']
              .filter(Boolean)
              .map(escapeHtml)
              .join(' · ');
            return `
              <article class="entry avoid-break">
                <div class="entry-head">
                  <div>
                    <h3 class="entry-title">${escapeHtml(prj.title)}</h3>
                    ${sub ? `<div class="entry-sub">${sub}</div>` : ''}
                  </div>
                  ${prj.year.trim() ? `<div class="entry-date tabular">${escapeHtml(prj.year.trim())}</div>` : ''}
                </div>
                ${prj.description.trim() ? `<p class="body-text">${escapeHtml(prj.description.trim())}</p>` : ''}
              </article>
            `;
          })
          .join('')}
      </section>
    `;
  };

  const renderSkillsHtml = (isSidebar: boolean) => {
    if (!skills.length) return '';
    const categories: SkillCategory[] = ['technical', 'software', 'soft'];
    return `
      <section class="section">
        <h2 class="section-title">مهارت‌ها</h2>
        ${categories
          .filter((cat) => grouped[cat].length > 0)
          .map((cat) => {
            if (isSidebar) {
              return `
                <div class="skill-group">
                  <div class="skill-cat">${escapeHtml(SKILL_CATEGORY_LABELS[cat])}</div>
                  ${grouped[cat]
                    .map(
                      (sk) => `
                        <div class="skill-bar-row">
                          <div class="skill-bar-label">
                            <span>${escapeHtml(sk.name)}</span>
                            <span class="skill-level-txt">${escapeHtml(SKILL_LEVEL_LABELS[sk.level])}</span>
                          </div>
                          <div class="bar-track"><div class="bar-fill" style="width:${sk.level * 20}%"></div></div>
                        </div>
                      `,
                    )
                    .join('')}
                </div>
              `;
            }
            return `
              <div class="skill-inline-row">
                <span class="skill-cat-inline">${escapeHtml(SKILL_CATEGORY_LABELS[cat])}:</span>
                <span class="skill-list-text">${grouped[cat]
                  .map((sk) => `${escapeHtml(sk.name)} (${escapeHtml(SKILL_LEVEL_LABELS[sk.level])})`)
                  .join(' · ')}</span>
              </div>
            `;
          })
          .join('')}
      </section>
    `;
  };

  const renderLanguagesHtml = () => {
    if (!languages.length) return '';
    return `
      <section class="section">
        <h2 class="section-title">زبان‌ها</h2>
        <div class="lang-list">
          ${languages
            .map(
              (lng) => `
                <div class="lang-row">
                  <span>${escapeHtml(lng.name)}</span>
                  <span class="muted">${escapeHtml(lng.level)}</span>
                </div>
              `,
            )
            .join('')}
        </div>
      </section>
    `;
  };

  const safeName = escapeHtml(personal.fullName.trim() || 'نام و نام خانوادگی');
  const safeTitle = escapeHtml(personal.jobTitle.trim() || '');
  const isSidebar = settings.template === 'sidebar';

  const bodyContent = isSidebar
    ? `
      <div class="sidebar-layout">
        <aside class="sidebar">
          ${photoSrc ? `<img class="photo" src="${photoSrc}" alt="${safeName}" />` : ''}
          <section class="section">
            <h2 class="section-title">اطلاعات تماس</h2>
            <div class="contact-col">
              ${contactItems.join('')}
            </div>
            ${metaParts.length ? `<div class="meta-col">${metaParts.map(escapeHtml).join(' · ')}</div>` : ''}
          </section>
          ${renderSkillsHtml(true)}
          ${renderLanguagesHtml()}
        </aside>
        <main class="main-col">
          <header class="main-header">
            <h1 class="name">${safeName}</h1>
            ${safeTitle ? `<p class="job-title">${safeTitle}</p>` : ''}
          </header>
          ${personal.summary.trim() ? `<section class="section"><h2 class="section-title">درباره من</h2><p class="body-text">${escapeHtml(personal.summary.trim())}</p></section>` : ''}
          ${renderExperiences()}
          ${renderEducations()}
          ${renderProjects()}
        </main>
      </div>
    `
    : `
      <div class="classic-layout">
        <header class="header">
          <div class="header-text">
            <h1 class="name">${safeName}</h1>
            ${safeTitle ? `<p class="job-title">${safeTitle}</p>` : ''}
            ${metaParts.length ? `<div class="meta-line">${metaParts.map(escapeHtml).join(' · ')}</div>` : ''}
            ${contactItems.length ? `<div class="contact-line">${contactItems.join(' <span class="sep">·</span> ')}</div>` : ''}
          </div>
          ${photoSrc ? `<img class="photo" src="${photoSrc}" alt="${safeName}" />` : ''}
        </header>
        ${personal.summary.trim() ? `<section class="section"><h2 class="section-title">درباره من</h2><p class="body-text">${escapeHtml(personal.summary.trim())}</p></section>` : ''}
        ${renderExperiences()}
        ${renderEducations()}
        ${renderSkillsHtml(false)}
        ${renderLanguagesHtml()}
        ${renderProjects()}
      </div>
    `;

  const padding =
    settings.density === 'compact'
      ? '14mm 15mm'
      : settings.density === 'spacious'
        ? '20mm 20mm'
        : '16mm 18mm';

  return `<!doctype html>
<html lang="fa" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>رزومه ${safeName}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Vazirmatn:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: "Vazirmatn", system-ui, -apple-system, sans-serif;
      background: #f1f3f5;
      color: #111827;
      line-height: 1.65;
      padding: 24px 12px;
    }
    .toolbar {
      max-width: 210mm;
      margin: 0 auto 16px;
      display: flex;
      justify-content: flex-end;
    }
    .print-btn {
      font-family: inherit;
      background: ${accent.primary};
      color: #fff;
      border: 0;
      padding: 8px 18px;
      border-radius: 6px;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
    }
    .sheet {
      width: 210mm;
      max-width: 100%;
      min-height: 297mm;
      margin: 0 auto;
      background: #fff;
      box-shadow: 0 12px 32px rgba(17,24,39,0.12);
      overflow: hidden;
    }
    .classic-layout { padding: ${padding}; }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 20px;
      padding-bottom: 18px;
      border-bottom: 2px solid ${accent.primary};
      margin-bottom: 20px;
    }
    .header-text { flex: 1; }
    .name {
      font-size: 26px;
      font-weight: 800;
      color: #111827;
      line-height: 1.3;
    }
    .job-title {
      font-size: 14px;
      font-weight: 600;
      color: ${accent.primary};
      margin-top: 4px;
    }
    .meta-line {
      font-size: 12px;
      color: #6b7280;
      margin-top: 10px;
    }
    .contact-line {
      display: flex;
      flex-wrap: wrap;
      gap: 6px 10px;
      font-size: 12px;
      color: #374151;
      margin-top: 6px;
    }
    .contact-line a, .contact-col a { color: inherit; text-decoration: none; }
    .sep { color: #9ca3af; }
    .photo {
      ${photoSize}
      object-fit: cover;
      border-radius: ${photoRadius};
      border: 1px solid #e5e7eb;
      flex-shrink: 0;
    }
    .section { margin-bottom: 18px; }
    .section-title {
      font-size: 13px;
      font-weight: 700;
      color: ${accent.primary};
      border-bottom: 1px solid #e5e7eb;
      padding-bottom: 5px;
      margin-bottom: 10px;
    }
    .body-text { font-size: 12.5px; color: #374151; text-align: justify; }
    .entry { margin-bottom: 12px; }
    .entry-head {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      gap: 12px;
    }
    .entry-title { font-size: 13px; font-weight: 700; color: #111827; }
    .entry-sub { font-size: 12px; color: #4b5563; margin-top: 1px; }
    .entry-date { font-size: 11.5px; color: #6b7280; white-space: nowrap; }
    .bullets { margin: 5px 16px 0 0; font-size: 12px; color: #374151; }
    .bullets li { margin-bottom: 3px; }
    .skill-inline-row { font-size: 12px; margin-bottom: 6px; }
    .skill-cat-inline { font-weight: 700; color: #111827; margin-left: 6px; }
    .skill-list-text { color: #374151; }
    .lang-list { display: flex; flex-wrap: wrap; gap: 10px 28px; font-size: 12px; }
    .lang-row { display: flex; gap: 8px; }
    .muted { color: #6b7280; }
    .tabular { font-variant-numeric: tabular-nums; }
    /* Sidebar template */
    .sidebar-layout { display: grid; grid-template-columns: 33% 67%; min-height: 297mm; }
    .sidebar {
      background: ${accent.primary};
      color: #f9fafb;
      padding: 20mm 12mm;
    }
    .sidebar .photo {
      display: block;
      margin: 0 auto 18px;
      border-color: rgba(255,255,255,0.28);
    }
    .sidebar .section-title {
      color: #ffffff;
      border-bottom-color: rgba(255,255,255,0.25);
    }
    .contact-col { display: flex; flex-direction: column; gap: 6px; font-size: 11.5px; color: #f3f4f6; }
    .meta-col { margin-top: 10px; font-size: 11px; color: rgba(255,255,255,0.78); }
    .skill-group { margin-bottom: 12px; }
    .skill-cat { font-size: 11px; font-weight: 700; color: rgba(255,255,255,0.85); margin-bottom: 6px; }
    .skill-bar-row { margin-bottom: 7px; }
    .skill-bar-label { display: flex; justify-content: space-between; font-size: 11px; margin-bottom: 3px; }
    .skill-level-txt { opacity: 0.78; font-size: 10px; }
    .bar-track { height: 4px; background: rgba(255,255,255,0.2); border-radius: 2px; overflow: hidden; }
    .bar-fill { height: 100%; background: #ffffff; border-radius: 2px; }
    .sidebar .lang-list { flex-direction: column; gap: 6px; }
    .sidebar .lang-row { justify-content: space-between; }
    .sidebar .muted { color: rgba(255,255,255,0.78); }
    .main-col { padding: 20mm 16mm; }
    .main-header { margin-bottom: 20px; border-bottom: 1px solid #e5e7eb; padding-bottom: 14px; }
    .avoid-break { break-inside: avoid; page-break-inside: avoid; }
    @media print {
      @page { size: A4 portrait; margin: 0; }
      body { background: #fff; padding: 0; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
      .toolbar { display: none !important; }
      .sheet { box-shadow: none; margin: 0; width: 210mm; min-height: 297mm; }
    }
  </style>
</head>
<body>
  <div class="toolbar">
    <button class="print-btn" onclick="window.print()">چاپ / ذخیره PDF</button>
  </div>
  <div class="sheet">${bodyContent}</div>
</body>
</html>`;
}
