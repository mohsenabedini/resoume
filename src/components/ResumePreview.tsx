import { useEffect, useState } from 'react';
import {
  Globe,
  Linkedin,
  Github,
  Mail,
  Phone,
  User,
} from 'lucide-react';
import {
  SKILL_CATEGORY_LABELS,
  SKILL_LEVEL_LABELS,
} from '../data/defaults';
import {
  ResumeData,
  ResumeSettings,
  SkillCategory,
} from '../types/resume';
import {
  buildPersonalMetaParts,
  displayUrl,
  formatDateRange,
  getAccentPreset,
  groupSkillsByCategory,
  parseBullets,
  sanitizeUrl,
} from '../utils/resume';

interface ResumePreviewProps {
  data: ResumeData;
  settings: ResumeSettings;
  id?: string;
}

export function ResumePreview({ data, settings, id }: ResumePreviewProps) {
  const [imgError, setImgError] = useState(false);
  const accent = getAccentPreset(settings.accent);
  const { personal, experiences, educations, skills, languages, projects } = data;
  const metaParts = buildPersonalMetaParts(personal);
  const groupedSkills = groupSkillsByCategory(skills);

  useEffect(() => {
    setImgError(false);
  }, [personal.photoDataUrl]);

  const hasPhoto = settings.showPhoto && Boolean(personal.photoDataUrl) && !imgError;

  const photoRadiusClass =
    settings.photoShape === 'circle'
      ? 'rounded-full'
      : settings.photoShape === 'square'
        ? 'rounded-lg'
        : 'rounded-[3px]';

  const photoDimensionsClass =
    settings.photoShape === 'portrait'
      ? 'h-[118px] w-[92px]'
      : 'h-[104px] w-[104px]';

  const densityPad =
    settings.density === 'compact'
      ? 'px-10 py-9'
      : settings.density === 'spacious'
        ? 'px-14 py-12'
        : 'px-12 py-11';

  const sectionGap =
    settings.density === 'compact'
      ? 'mb-4'
      : settings.density === 'spacious'
        ? 'mb-7'
        : 'mb-5';

  const entryGap =
    settings.density === 'compact'
      ? 'mb-2.5'
      : settings.density === 'spacious'
        ? 'mb-4'
        : 'mb-3.5';

  const renderPhoto = (sidebarStyle = false) => {
    if (!settings.showPhoto || !personal.photoDataUrl) return null;
    if (imgError) {
      return (
        <div
          className={`flex shrink-0 items-center justify-center border ${photoDimensionsClass} ${photoRadiusClass} ${
            sidebarStyle
              ? 'mx-auto border-white/25 bg-white/10 text-white/70'
              : 'border-[#E5E7EB] bg-[#F3F4F6] text-[#9CA3AF]'
          }`}
        >
          <User className="h-8 w-8" aria-hidden="true" />
        </div>
      );
    }

    return (
      <img
        src={personal.photoDataUrl}
        alt={personal.fullName || 'عکس پرسنلی'}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={`shrink-0 object-cover object-top ${photoDimensionsClass} ${photoRadiusClass} ${
          sidebarStyle
            ? 'mx-auto border border-white/25'
            : 'border border-[#D1D5DB]'
        }`}
      />
    );
  };

  const renderContactLinks = (vertical = false, lightText = false) => {
    const items = [
      personal.phone.trim()
        ? {
            key: 'phone',
            icon: Phone,
            label: personal.phone.trim(),
            href: `tel:${personal.phone.trim()}`,
          }
        : null,
      personal.email.trim()
        ? {
            key: 'email',
            icon: Mail,
            label: personal.email.trim(),
            href: `mailto:${personal.email.trim()}`,
          }
        : null,
      personal.website.trim()
        ? {
            key: 'website',
            icon: Globe,
            label: displayUrl(personal.website),
            href: sanitizeUrl(personal.website),
          }
        : null,
      personal.linkedin.trim()
        ? {
            key: 'linkedin',
            icon: Linkedin,
            label: displayUrl(personal.linkedin),
            href: sanitizeUrl(personal.linkedin),
          }
        : null,
      personal.github.trim()
        ? {
            key: 'github',
            icon: Github,
            label: displayUrl(personal.github),
            href: sanitizeUrl(personal.github),
          }
        : null,
    ].filter(Boolean) as Array<{
      key: string;
      icon: typeof Phone;
      label: string;
      href: string;
    }>;

    if (!items.length) return null;

    if (vertical) {
      return (
        <ul className="space-y-2 text-[11.5px]">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.key} className="flex items-center gap-2">
                <Icon
                  className={`h-3.5 w-3.5 shrink-0 ${
                    lightText ? 'text-white/75' : 'text-[#6B7280]'
                  }`}
                  aria-hidden="true"
                />
                <a
                  href={item.href}
                  dir="ltr"
                  target={
                    item.key === 'phone' || item.key === 'email'
                      ? undefined
                      : '_blank'
                  }
                  rel={
                    item.key === 'phone' || item.key === 'email'
                      ? undefined
                      : 'noopener noreferrer'
                  }
                  className={`truncate transition-opacity hover:opacity-80 tabular-nums ${
                    lightText ? 'text-white/95' : 'text-[#374151]'
                  }`}
                >
                  {item.label}
                </a>
              </li>
            );
          })}
        </ul>
      );
    }

    return (
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11.5px] text-[#374151]">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <a
              key={item.key}
              href={item.href}
              target={
                item.key === 'phone' || item.key === 'email'
                  ? undefined
                  : '_blank'
              }
              rel={
                item.key === 'phone' || item.key === 'email'
                  ? undefined
                  : 'noopener noreferrer'
              }
              className="inline-flex items-center gap-1.5 hover:underline"
            >
              <Icon className="h-3 w-3 shrink-0 text-[#6B7280]" aria-hidden="true" />
              <span dir="ltr" className="tabular-nums">
                {item.label}
              </span>
            </a>
          );
        })}
      </div>
    );
  };

  const renderSectionTitle = (title: string, variant: 'classic' | 'sidebar' | 'editorial') => {
    if (variant === 'sidebar') {
      return (
        <h2 className="mb-2.5 border-b border-white/25 pb-1 text-[12px] font-bold tracking-normal text-white">
          {title}
        </h2>
      );
    }
    if (variant === 'editorial') {
      return (
        <h2
          className="mb-3 text-[12px] font-bold tracking-normal"
          style={{ color: accent.primary }}
        >
          {title}
        </h2>
      );
    }
    return (
      <h2
        className="mb-2.5 border-b border-[#E5E7EB] pb-1 text-[13px] font-bold"
        style={{ color: accent.primary }}
      >
        {title}
      </h2>
    );
  };

  const displayName = personal.fullName.trim() || 'نام و نام خانوادگی شما';
  const isNamePlaceholder = !personal.fullName.trim();

  // ---- TEMPLATE 1: MODERN TWO-COLUMN SIDEBAR ----
  if (settings.template === 'sidebar') {
    const skillCategories: SkillCategory[] = ['technical', 'software', 'soft'];

    return (
      <article
        id={id}
        dir="rtl"
        className="resume-sheet grid grid-cols-[33%_67%] overflow-hidden text-right"
      >
        <aside
          className="flex flex-col gap-5 px-6 py-10 text-white"
          style={{ backgroundColor: accent.primary }}
        >
          {hasPhoto || (settings.showPhoto && personal.photoDataUrl) ? (
            <div className="mb-1">{renderPhoto(true)}</div>
          ) : null}

          <section>
            {renderSectionTitle('اطلاعات تماس', 'sidebar')}
            {renderContactLinks(true, true)}
            {metaParts.length > 0 && (
              <p className="mt-3 border-t border-white/15 pt-2.5 text-[11px] leading-relaxed text-white/80">
                {metaParts.join(' · ')}
              </p>
            )}
          </section>

          {skills.length > 0 && (
            <section>
              {renderSectionTitle('مهارت‌ها', 'sidebar')}
              <div className="space-y-3">
                {skillCategories
                  .filter((cat) => groupedSkills[cat].length > 0)
                  .map((cat) => (
                    <div key={cat}>
                      <p className="mb-1.5 text-[10.5px] font-semibold text-white/75">
                        {SKILL_CATEGORY_LABELS[cat]}
                      </p>
                      <div className="space-y-2">
                        {groupedSkills[cat].map((sk) => (
                          <div key={sk.id}>
                            <div className="mb-0.5 flex items-baseline justify-between gap-2 text-[11px]">
                              <span className="truncate font-medium text-white">
                                {sk.name}
                              </span>
                              <span className="shrink-0 text-[10px] text-white/70">
                                {SKILL_LEVEL_LABELS[sk.level]}
                              </span>
                            </div>
                            <div className="h-[3px] w-full overflow-hidden rounded-sm bg-white/20">
                              <div
                                className="h-full rounded-sm bg-white"
                                style={{ width: `${sk.level * 20}%` }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
              </div>
            </section>
          )}

          {languages.length > 0 && (
            <section>
              {renderSectionTitle('زبان‌ها', 'sidebar')}
              <ul className="space-y-1.5 text-[11.5px]">
                {languages.map((lng) => (
                  <li key={lng.id} className="flex items-center justify-between gap-2">
                    <span className="font-medium text-white">{lng.name}</span>
                    <span className="text-[10.5px] text-white/75">{lng.level}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </aside>

        <div className="bg-white px-9 py-10">
          <header className="mb-5 border-b border-[#E5E7EB] pb-4">
            <h1
              className={`text-[24px] font-extrabold leading-tight ${
                isNamePlaceholder ? 'text-[#9CA3AF]' : 'text-[#111827]'
              }`}
            >
              {displayName}
            </h1>
            {personal.jobTitle.trim() && (
              <p
                className="mt-1 text-[13.5px] font-semibold"
                style={{ color: accent.primary }}
              >
                {personal.jobTitle.trim()}
              </p>
            )}
          </header>

          {personal.summary.trim() && (
            <section className={`${sectionGap} print-avoid-break`}>
              {renderSectionTitle('درباره من', 'classic')}
              <p className="text-[12px] leading-[1.75] text-[#374151] text-justify">
                {personal.summary.trim()}
              </p>
            </section>
          )}

          {experiences.length > 0 && (
            <section className={sectionGap}>
              {renderSectionTitle('سوابق کاری', 'classic')}
              <div>
                {experiences.map((exp) => {
                  const bullets = parseBullets(exp.description);
                  const dateRange = formatDateRange(
                    exp.startDate,
                    exp.endDate,
                    exp.isCurrent,
                  );
                  return (
                    <div key={exp.id} className={`${entryGap} print-avoid-break`}>
                      <div className="flex items-baseline justify-between gap-3">
                        <h3 className="text-[12.5px] font-bold text-[#111827]">
                          {exp.role.trim() || 'عنوان شغلی'}
                        </h3>
                        {dateRange && (
                          <span className="shrink-0 text-[11px] text-[#6B7280] tabular-nums">
                            {dateRange}
                          </span>
                        )}
                      </div>
                      {(exp.company.trim() || exp.location.trim()) && (
                        <p className="text-[11.5px] font-medium text-[#4B5563]">
                          {[exp.company.trim(), exp.location.trim()]
                            .filter(Boolean)
                            .join(' · ')}
                        </p>
                      )}
                      {bullets.length > 0 && (
                        <ul className="mt-1.5 list-disc space-y-1 pr-4 text-[11.5px] leading-[1.65] text-[#374151]">
                          {bullets.map((line, i) => (
                            <li key={i}>{line}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {educations.length > 0 && (
            <section className={sectionGap}>
              {renderSectionTitle('تحصیلات', 'classic')}
              <div>
                {educations.map((edu) => {
                  const dateRange = formatDateRange(edu.startDate, edu.endDate, false);
                  return (
                    <div key={edu.id} className={`${entryGap} print-avoid-break`}>
                      <div className="flex items-baseline justify-between gap-3">
                        <h3 className="text-[12.5px] font-bold text-[#111827]">
                          {[edu.degree.trim(), edu.field.trim()]
                            .filter(Boolean)
                            .join(' ') || 'مدرک تحصیلی'}
                        </h3>
                        {dateRange && (
                          <span className="shrink-0 text-[11px] text-[#6B7280] tabular-nums">
                            {dateRange}
                          </span>
                        )}
                      </div>
                      <p className="text-[11.5px] text-[#4B5563]">
                        {[
                          edu.institution.trim(),
                          edu.gpa.trim() ? `معدل: ${edu.gpa.trim()}` : '',
                        ]
                          .filter(Boolean)
                          .join(' · ')}
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {projects.length > 0 && (
            <section>
              {renderSectionTitle('پروژه‌ها و دستاوردها', 'classic')}
              <div>
                {projects.map((prj) => (
                  <div key={prj.id} className={`${entryGap} print-avoid-break`}>
                    <div className="flex items-baseline justify-between gap-3">
                      <h3 className="text-[12.5px] font-bold text-[#111827]">
                        {prj.title.trim() || 'عنوان پروژه'}
                      </h3>
                      {prj.year.trim() && (
                        <span className="shrink-0 text-[11px] text-[#6B7280] tabular-nums">
                          {prj.year.trim()}
                        </span>
                      )}
                    </div>
                    {(prj.role.trim() || prj.link.trim()) && (
                      <p className="text-[11px] text-[#6B7280]">
                        {[prj.role.trim(), prj.link.trim() ? displayUrl(prj.link) : '']
                          .filter(Boolean)
                          .join(' · ')}
                      </p>
                    )}
                    {prj.description.trim() && (
                      <p className="mt-1 text-[11.5px] leading-[1.6] text-[#374151]">
                        {prj.description.trim()}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </article>
    );
  }

  // ---- TEMPLATE 2: MINIMAL EDITORIAL (DATE RAIL) ----
  if (settings.template === 'editorial') {
    const skillCategories: SkillCategory[] = ['technical', 'software', 'soft'];

    return (
      <article id={id} dir="rtl" className={`resume-sheet text-right ${densityPad}`}>
        <header className="mb-6 flex items-start justify-between gap-6 border-b border-[#D1D5DB] pb-5">
          <div className="min-w-0 flex-1">
            <h1
              className={`text-[28px] font-extrabold leading-[1.25] ${
                isNamePlaceholder ? 'text-[#9CA3AF]' : 'text-[#111827]'
              }`}
            >
              {displayName}
            </h1>
            {personal.jobTitle.trim() && (
              <p
                className="mt-1 text-[14px] font-medium"
                style={{ color: accent.primary }}
              >
                {personal.jobTitle.trim()}
              </p>
            )}
            <div className="mt-3 space-y-1">
              {metaParts.length > 0 && (
                <p className="text-[11.5px] text-[#6B7280]">
                  {metaParts.join(' · ')}
                </p>
              )}
              {renderContactLinks(false, false)}
            </div>
          </div>
          {renderPhoto(false)}
        </header>

        {personal.summary.trim() && (
          <section className={`${sectionGap} grid grid-cols-[108px_1fr] gap-6 border-b border-[#F1F5F9] pb-5 print-avoid-break`}>
            {renderSectionTitle('درباره من', 'editorial')}
            <p className="text-[12px] leading-[1.8] text-[#374151] text-justify">
              {personal.summary.trim()}
            </p>
          </section>
        )}

        {experiences.length > 0 && (
          <section className={`${sectionGap} border-b border-[#F1F5F9] pb-4`}>
            <div className="mb-3 grid grid-cols-[108px_1fr] gap-6">
              {renderSectionTitle('سوابق کاری', 'editorial')}
              <div className="space-y-4">
                {experiences.map((exp) => {
                  const bullets = parseBullets(exp.description);
                  const dateRange = formatDateRange(
                    exp.startDate,
                    exp.endDate,
                    exp.isCurrent,
                  );
                  return (
                    <div key={exp.id} className="print-avoid-break">
                      <div className="flex items-baseline justify-between gap-3">
                        <h3 className="text-[13px] font-bold text-[#111827]">
                          {exp.role.trim() || 'عنوان شغلی'}
                        </h3>
                        {dateRange && (
                          <span className="shrink-0 text-[11px] text-[#6B7280] tabular-nums">
                            {dateRange}
                          </span>
                        )}
                      </div>
                      {(exp.company.trim() || exp.location.trim()) && (
                        <p className="text-[11.5px] text-[#4B5563]">
                          {[exp.company.trim(), exp.location.trim()]
                            .filter(Boolean)
                            .join(' · ')}
                        </p>
                      )}
                      {bullets.length > 0 && (
                        <ul className="mt-1.5 list-disc space-y-1 pr-4 text-[11.5px] leading-[1.65] text-[#374151]">
                          {bullets.map((line, i) => (
                            <li key={i}>{line}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {educations.length > 0 && (
          <section className={`${sectionGap} border-b border-[#F1F5F9] pb-4`}>
            <div className="grid grid-cols-[108px_1fr] gap-6">
              {renderSectionTitle('تحصیلات', 'editorial')}
              <div className="space-y-2.5">
                {educations.map((edu) => {
                  const dateRange = formatDateRange(edu.startDate, edu.endDate, false);
                  return (
                    <div key={edu.id} className="print-avoid-break">
                      <div className="flex items-baseline justify-between gap-3">
                        <h3 className="text-[12.5px] font-bold text-[#111827]">
                          {[edu.degree.trim(), edu.field.trim()]
                            .filter(Boolean)
                            .join(' ') || 'مدرک تحصیلی'}
                        </h3>
                        {dateRange && (
                          <span className="shrink-0 text-[11px] text-[#6B7280] tabular-nums">
                            {dateRange}
                          </span>
                        )}
                      </div>
                      <p className="text-[11.5px] text-[#4B5563]">
                        {[
                          edu.institution.trim(),
                          edu.gpa.trim() ? `معدل: ${edu.gpa.trim()}` : '',
                        ]
                          .filter(Boolean)
                          .join(' · ')}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {skills.length > 0 && (
          <section className={`${sectionGap} border-b border-[#F1F5F9] pb-4 print-avoid-break`}>
            <div className="grid grid-cols-[108px_1fr] gap-6">
              {renderSectionTitle('مهارت‌ها', 'editorial')}
              <div className="space-y-2">
                {skillCategories
                  .filter((cat) => groupedSkills[cat].length > 0)
                  .map((cat) => (
                    <div key={cat} className="text-[11.5px] leading-relaxed">
                      <span className="ml-2 font-bold text-[#111827]">
                        {SKILL_CATEGORY_LABELS[cat]}:
                      </span>
                      <span className="text-[#374151]">
                        {groupedSkills[cat]
                          .map((sk) => `${sk.name} (${SKILL_LEVEL_LABELS[sk.level]})`)
                          .join(' · ')}
                      </span>
                    </div>
                  ))}
              </div>
            </div>
          </section>
        )}

        {languages.length > 0 && (
          <section className={`${sectionGap} border-b border-[#F1F5F9] pb-4 print-avoid-break`}>
            <div className="grid grid-cols-[108px_1fr] gap-6">
              {renderSectionTitle('زبان‌ها', 'editorial')}
              <div className="flex flex-wrap gap-x-6 gap-y-1 text-[11.5px]">
                {languages.map((lng) => (
                  <span key={lng.id}>
                    <strong className="font-semibold text-[#111827]">
                      {lng.name}:
                    </strong>{' '}
                    <span className="text-[#4B5563]">{lng.level}</span>
                  </span>
                ))}
              </div>
            </div>
          </section>
        )}

        {projects.length > 0 && (
          <section className="print-avoid-break">
            <div className="grid grid-cols-[108px_1fr] gap-6">
              {renderSectionTitle('پروژه‌ها', 'editorial')}
              <div className="space-y-3">
                {projects.map((prj) => (
                  <div key={prj.id}>
                    <div className="flex items-baseline justify-between gap-3">
                      <h3 className="text-[12.5px] font-bold text-[#111827]">
                        {prj.title.trim() || 'عنوان پروژه'}
                      </h3>
                      {prj.year.trim() && (
                        <span className="shrink-0 text-[11px] text-[#6B7280] tabular-nums">
                          {prj.year.trim()}
                        </span>
                      )}
                    </div>
                    {(prj.role.trim() || prj.link.trim()) && (
                      <p className="text-[11px] text-[#6B7280]">
                        {[prj.role.trim(), prj.link.trim() ? displayUrl(prj.link) : '']
                          .filter(Boolean)
                          .join(' · ')}
                      </p>
                    )}
                    {prj.description.trim() && (
                      <p className="mt-0.5 text-[11.5px] leading-[1.6] text-[#374151]">
                        {prj.description.trim()}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}
      </article>
    );
  }

  // ---- TEMPLATE 3 (DEFAULT): CLASSIC EXECUTIVE ----
  const skillCategories: SkillCategory[] = ['technical', 'software', 'soft'];

  return (
    <article id={id} dir="rtl" className={`resume-sheet text-right ${densityPad}`}>
      <header
        className="mb-5 flex items-start justify-between gap-6 pb-5"
        style={{ borderBottom: `2px solid ${accent.primary}` }}
      >
        <div className="min-w-0 flex-1">
          <h1
            className={`text-[26px] font-extrabold leading-[1.25] ${
              isNamePlaceholder ? 'text-[#9CA3AF]' : 'text-[#111827]'
            }`}
          >
            {displayName}
          </h1>
          {personal.jobTitle.trim() && (
            <p
              className="mt-1 text-[14px] font-semibold"
              style={{ color: accent.primary }}
            >
              {personal.jobTitle.trim()}
            </p>
          )}
          {metaParts.length > 0 && (
            <p className="mt-2.5 text-[11.5px] text-[#6B7280]">
              {metaParts.join(' · ')}
            </p>
          )}
          <div className="mt-1.5">{renderContactLinks(false, false)}</div>
        </div>
        {renderPhoto(false)}
      </header>

      {personal.summary.trim() && (
        <section className={`${sectionGap} print-avoid-break`}>
          {renderSectionTitle('درباره من', 'classic')}
          <p className="text-[12px] leading-[1.75] text-[#374151] text-justify">
            {personal.summary.trim()}
          </p>
        </section>
      )}

      {experiences.length > 0 && (
        <section className={sectionGap}>
          {renderSectionTitle('سوابق کاری', 'classic')}
          <div>
            {experiences.map((exp) => {
              const bullets = parseBullets(exp.description);
              const dateRange = formatDateRange(
                exp.startDate,
                exp.endDate,
                exp.isCurrent,
              );
              return (
                <div key={exp.id} className={`${entryGap} print-avoid-break`}>
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="text-[13px] font-bold text-[#111827]">
                      {exp.role.trim() || 'عنوان شغلی'}
                    </h3>
                    {dateRange && (
                      <span className="shrink-0 text-[11px] text-[#6B7280] tabular-nums">
                        {dateRange}
                      </span>
                    )}
                  </div>
                  {(exp.company.trim() || exp.location.trim()) && (
                    <p className="text-[11.5px] font-medium text-[#4B5563]">
                      {[exp.company.trim(), exp.location.trim()]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>
                  )}
                  {bullets.length > 0 && (
                    <ul className="mt-1.5 list-disc space-y-1 pr-4 text-[11.5px] leading-[1.65] text-[#374151]">
                      {bullets.map((line, i) => (
                        <li key={i}>{line}</li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {educations.length > 0 && (
        <section className={sectionGap}>
          {renderSectionTitle('تحصیلات', 'classic')}
          <div>
            {educations.map((edu) => {
              const dateRange = formatDateRange(edu.startDate, edu.endDate, false);
              return (
                <div key={edu.id} className={`${entryGap} print-avoid-break`}>
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="text-[12.5px] font-bold text-[#111827]">
                      {[edu.degree.trim(), edu.field.trim()]
                        .filter(Boolean)
                        .join(' ') || 'مدرک تحصیلی'}
                    </h3>
                    {dateRange && (
                      <span className="shrink-0 text-[11px] text-[#6B7280] tabular-nums">
                        {dateRange}
                      </span>
                    )}
                  </div>
                  <p className="text-[11.5px] text-[#4B5563]">
                    {[
                      edu.institution.trim(),
                      edu.gpa.trim() ? `معدل: ${edu.gpa.trim()}` : '',
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {skills.length > 0 && (
        <section className={`${sectionGap} print-avoid-break`}>
          {renderSectionTitle('مهارت‌ها', 'classic')}
          <div className="space-y-2">
            {skillCategories
              .filter((cat) => groupedSkills[cat].length > 0)
              .map((cat) => (
                <div key={cat} className="text-[12px] leading-relaxed">
                  <span className="ml-2 font-bold text-[#111827]">
                    {SKILL_CATEGORY_LABELS[cat]}:
                  </span>
                  <span className="text-[#374151]">
                    {groupedSkills[cat]
                      .map((sk) => `${sk.name} (${SKILL_LEVEL_LABELS[sk.level]})`)
                      .join(' · ')}
                  </span>
                </div>
              ))}
          </div>
        </section>
      )}

      {languages.length > 0 && (
        <section className={`${sectionGap} print-avoid-break`}>
          {renderSectionTitle('زبان‌ها', 'classic')}
          <div className="flex flex-wrap gap-x-7 gap-y-1.5 text-[12px]">
            {languages.map((lng) => (
              <span key={lng.id}>
                <strong className="font-semibold text-[#111827]">
                  {lng.name}:
                </strong>{' '}
                <span className="text-[#4B5563]">{lng.level}</span>
              </span>
            ))}
          </div>
        </section>
      )}

      {projects.length > 0 && (
        <section>
          {renderSectionTitle('پروژه‌ها و دستاوردها', 'classic')}
          <div>
            {projects.map((prj) => (
              <div key={prj.id} className={`${entryGap} print-avoid-break`}>
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="text-[12.5px] font-bold text-[#111827]">
                    {prj.title.trim() || 'عنوان پروژه'}
                  </h3>
                  {prj.year.trim() && (
                    <span className="shrink-0 text-[11px] text-[#6B7280] tabular-nums">
                      {prj.year.trim()}
                    </span>
                  )}
                </div>
                {(prj.role.trim() || prj.link.trim()) && (
                  <p className="text-[11px] text-[#6B7280]">
                    {[prj.role.trim(), prj.link.trim() ? displayUrl(prj.link) : '']
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                )}
                {prj.description.trim() && (
                  <p className="mt-1 text-[11.5px] leading-[1.6] text-[#374151]">
                    {prj.description.trim()}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
