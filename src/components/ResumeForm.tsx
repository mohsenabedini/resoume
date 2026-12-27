import { FormEvent, KeyboardEvent, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import {
  DEGREE_OPTIONS,
  LANGUAGE_LEVEL_OPTIONS,
  MARITAL_OPTIONS,
  MILITARY_OPTIONS,
  SKILL_CATEGORY_LABELS,
  SKILL_LEVEL_LABELS,
} from '../data/defaults';
import {
  EducationItem,
  ExperienceItem,
  LanguageItem,
  LanguageLevel,
  PersonalInfo,
  PhotoShape,
  ProjectItem,
  ResumeData,
  SkillCategory,
  SkillItem,
  ValidationErrors,
} from '../types/resume';
import { createId, moveItem } from '../utils/resume';
import { PhotoUpload } from './PhotoUpload';

interface ResumeFormProps {
  data: ResumeData;
  errors: ValidationErrors;
  photoShape: PhotoShape;
  showPhoto: boolean;
  onChange: (next: ResumeData) => void;
  onPhotoShapeChange: (shape: PhotoShape) => void;
  onShowPhotoChange: (show: boolean) => void;
  onSubmitFinal: () => void;
  onResetSample: () => void;
  onClearAll: () => void;
}

const inputClass =
  'w-full rounded-md border border-[#D1D5DB] bg-white px-3 py-2 text-sm text-[#111827] placeholder:text-[#9CA3AF] transition-colors focus:border-[#1E3A5F] focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/15';

const labelClass = 'mb-1 block text-xs font-medium text-[#374151]';

export function ResumeForm({
  data,
  errors,
  photoShape,
  showPhoto,
  onChange,
  onPhotoShapeChange,
  onShowPhotoChange,
  onSubmitFinal,
  onResetSample,
  onClearAll,
}: ResumeFormProps) {
  const [newSkillName, setNewSkillName] = useState('');
  const [newSkillCategory, setNewSkillCategory] =
    useState<SkillCategory>('technical');
  const [newSkillLevel, setNewSkillLevel] = useState<1 | 2 | 3 | 4 | 5>(4);

  const [newLangName, setNewLangName] = useState('');
  const [newLangLevel, setNewLangLevel] = useState<LanguageLevel>('متوسط');
  const [confirmClear, setConfirmClear] = useState(false);

  const updatePersonal = <K extends keyof PersonalInfo>(
    key: K,
    value: PersonalInfo[K],
  ) => {
    onChange({
      ...data,
      personal: {
        ...data.personal,
        [key]: value,
      },
    });
  };

  // Experience handlers
  const addExperience = () => {
    const item: ExperienceItem = {
      id: createId('exp'),
      role: '',
      company: '',
      location: '',
      startDate: '',
      endDate: '',
      isCurrent: false,
      description: '',
    };
    onChange({ ...data, experiences: [item, ...data.experiences] });
  };

  const updateExperience = <K extends keyof ExperienceItem>(
    id: string,
    key: K,
    value: ExperienceItem[K],
  ) => {
    onChange({
      ...data,
      experiences: data.experiences.map((item) =>
        item.id === id ? { ...item, [key]: value } : item,
      ),
    });
  };

  const removeExperience = (id: string) => {
    onChange({
      ...data,
      experiences: data.experiences.filter((item) => item.id !== id),
    });
  };

  // Education handlers
  const addEducation = () => {
    const item: EducationItem = {
      id: createId('edu'),
      degree: 'کارشناسی',
      field: '',
      institution: '',
      startDate: '',
      endDate: '',
      gpa: '',
    };
    onChange({ ...data, educations: [item, ...data.educations] });
  };

  const updateEducation = <K extends keyof EducationItem>(
    id: string,
    key: K,
    value: EducationItem[K],
  ) => {
    onChange({
      ...data,
      educations: data.educations.map((item) =>
        item.id === id ? { ...item, [key]: value } : item,
      ),
    });
  };

  const removeEducation = (id: string) => {
    onChange({
      ...data,
      educations: data.educations.filter((item) => item.id !== id),
    });
  };

  // Skill handlers
  const addSkill = () => {
    const trimmed = newSkillName.trim();
    if (!trimmed) return;
    const item: SkillItem = {
      id: createId('sk'),
      name: trimmed,
      category: newSkillCategory,
      level: newSkillLevel,
    };
    onChange({ ...data, skills: [...data.skills, item] });
    setNewSkillName('');
  };

  const handleSkillKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      addSkill();
    }
  };

  const updateSkillLevel = (id: string, level: 1 | 2 | 3 | 4 | 5) => {
    onChange({
      ...data,
      skills: data.skills.map((sk) => (sk.id === id ? { ...sk, level } : sk)),
    });
  };

  const removeSkill = (id: string) => {
    onChange({
      ...data,
      skills: data.skills.filter((sk) => sk.id !== id),
    });
  };

  // Language handlers
  const addLanguage = () => {
    const trimmed = newLangName.trim();
    if (!trimmed) return;
    const item: LanguageItem = {
      id: createId('lng'),
      name: trimmed,
      level: newLangLevel,
    };
    onChange({ ...data, languages: [...data.languages, item] });
    setNewLangName('');
  };

  const handleLanguageKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      addLanguage();
    }
  };

  const removeLanguage = (id: string) => {
    onChange({
      ...data,
      languages: data.languages.filter((lng) => lng.id !== id),
    });
  };

  // Project handlers
  const addProject = () => {
    const item: ProjectItem = {
      id: createId('prj'),
      title: '',
      role: '',
      year: '',
      link: '',
      description: '',
    };
    onChange({ ...data, projects: [item, ...data.projects] });
  };

  const updateProject = <K extends keyof ProjectItem>(
    id: string,
    key: K,
    value: ProjectItem[K],
  ) => {
    onChange({
      ...data,
      projects: data.projects.map((p) =>
        p.id === id ? { ...p, [key]: value } : p,
      ),
    });
  };

  const removeProject = (id: string) => {
    onChange({
      ...data,
      projects: data.projects.filter((p) => p.id !== id),
    });
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmitFinal();
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-8"
      aria-label="فرم ساخت رزومه حرفه‌ای"
    >
      {/* Form header actions */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E5E7EB] pb-4">
        <div>
          <h1 className="text-xl font-bold text-[#111827] text-balance">
            فرم اطلاعات رزومه
          </h1>
          <p className="mt-1 text-xs text-[#6B7280]">
            اطلاعات خود را وارد کنید؛ خروجی رزومه به‌صورت زنده در کنار صفحه آماده می‌شود و در مرورگر ذخیره خواهد شد.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onResetSample}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-[#D1D5DB] bg-white px-3 py-1.5 text-xs font-medium text-[#374151] transition-colors hover:bg-[#F3F4F6] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>بارگذاری نمونه</span>
          </button>

          {!confirmClear ? (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-[#E5E7EB] bg-white px-3 py-1.5 text-xs font-medium text-[#B91C1C] transition-colors hover:bg-[#FEF2F2] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>پاک کردن فرم</span>
            </button>
          ) : (
            <div className="inline-flex items-center gap-1.5 rounded-md border border-[#FCA5A5] bg-[#FEF2F2] px-2.5 py-1">
              <span className="text-xs font-medium text-[#991B1B]">پاک شود؟</span>
              <button
                type="button"
                onClick={() => {
                  onClearAll();
                  setConfirmClear(false);
                }}
                className="rounded bg-[#B91C1C] px-2 py-0.5 text-xs font-medium text-white cursor-pointer"
              >
                بله
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="rounded px-2 py-0.5 text-xs font-medium text-[#374151] hover:bg-white cursor-pointer"
              >
                انصراف
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Section 01: Personal Info & Photo */}
      <section className="rounded-lg border border-[#E5E7EB] bg-white p-5 sm:p-6">
        <h2 className="mb-5 text-base font-bold text-[#111827]">
          ۰۱. اطلاعات فردی و عکس پرسنلی
        </h2>

        <div className="space-y-6">
          <PhotoUpload
            photoDataUrl={data.personal.photoDataUrl}
            photoShape={photoShape}
            showPhoto={showPhoto}
            fullName={data.personal.fullName}
            onPhotoChange={(url) => updatePersonal('photoDataUrl', url)}
            onPhotoShapeChange={onPhotoShapeChange}
            onShowPhotoChange={onShowPhotoChange}
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="field-fullName" className={labelClass}>
                نام و نام خانوادگی <span className="text-[#B91C1C]">*</span>
              </label>
              <input
                id="field-fullName"
                type="text"
                required
                value={data.personal.fullName}
                onChange={(e) => updatePersonal('fullName', e.target.value)}
                placeholder="مثال: سارا محمدی"
                aria-invalid={Boolean(errors.fullName)}
                className={`${inputClass} ${errors.fullName ? 'border-[#B91C1C]' : ''}`}
              />
              {errors.fullName && (
                <p role="alert" className="mt-1 text-xs text-[#B91C1C]">
                  {errors.fullName}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="field-jobTitle" className={labelClass}>
                عنوان شغلی / تخصص <span className="text-[#B91C1C]">*</span>
              </label>
              <input
                id="field-jobTitle"
                type="text"
                required
                value={data.personal.jobTitle}
                onChange={(e) => updatePersonal('jobTitle', e.target.value)}
                placeholder="مثال: طراح محصول ارشد"
                aria-invalid={Boolean(errors.jobTitle)}
                className={`${inputClass} ${errors.jobTitle ? 'border-[#B91C1C]' : ''}`}
              />
              {errors.jobTitle && (
                <p role="alert" className="mt-1 text-xs text-[#B91C1C]">
                  {errors.jobTitle}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="field-email" className={labelClass}>
                ایمیل
              </label>
              <input
                id="field-email"
                type="email"
                dir="ltr"
                value={data.personal.email}
                onChange={(e) => updatePersonal('email', e.target.value)}
                placeholder="name@example.com"
                aria-invalid={Boolean(errors.email)}
                className={`${inputClass} text-left tabular-nums ${errors.email ? 'border-[#B91C1C]' : ''}`}
              />
              {errors.email && (
                <p role="alert" className="mt-1 text-xs text-[#B91C1C]">
                  {errors.email}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="field-phone" className={labelClass}>
                شماره تماس
              </label>
              <input
                id="field-phone"
                type="tel"
                dir="ltr"
                value={data.personal.phone}
                onChange={(e) => updatePersonal('phone', e.target.value)}
                placeholder="0912-000-0000"
                aria-invalid={Boolean(errors.phone)}
                className={`${inputClass} text-left tabular-nums ${errors.phone ? 'border-[#B91C1C]' : ''}`}
              />
              {errors.phone && (
                <p role="alert" className="mt-1 text-xs text-[#B91C1C]">
                  {errors.phone}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="field-city" className={labelClass}>
                شهر محل سکونت
              </label>
              <input
                id="field-city"
                type="text"
                value={data.personal.city}
                onChange={(e) => updatePersonal('city', e.target.value)}
                placeholder="مثال: تهران"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="field-birthYear" className={labelClass}>
                سال تولد
              </label>
              <input
                id="field-birthYear"
                type="text"
                value={data.personal.birthYear}
                onChange={(e) => updatePersonal('birthYear', e.target.value)}
                placeholder="1373"
                className={`${inputClass} tabular-nums`}
              />
            </div>

            <div>
              <label htmlFor="field-maritalStatus" className={labelClass}>
                وضعیت تأهل
              </label>
              <select
                id="field-maritalStatus"
                value={data.personal.maritalStatus}
                onChange={(e) =>
                  updatePersonal('maritalStatus', e.target.value)
                }
                className={inputClass}
              >
                {MARITAL_OPTIONS.map((opt) => (
                  <option key={opt || 'none'} value={opt}>
                    {opt || '—'}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="field-militaryStatus" className={labelClass}>
                وضعیت نظام‌وظیفه
              </label>
              <select
                id="field-militaryStatus"
                value={data.personal.militaryStatus}
                onChange={(e) =>
                  updatePersonal('militaryStatus', e.target.value)
                }
                className={inputClass}
              >
                {MILITARY_OPTIONS.map((opt) => (
                  <option key={opt || 'none'} value={opt}>
                    {opt || '—'}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="field-linkedin" className={labelClass}>
                لینکدین
              </label>
              <input
                id="field-linkedin"
                type="text"
                dir="ltr"
                value={data.personal.linkedin}
                onChange={(e) => updatePersonal('linkedin', e.target.value)}
                placeholder="linkedin.com/in/username"
                className={`${inputClass} text-left`}
              />
            </div>

            <div>
              <label htmlFor="field-website" className={labelClass}>
                وب‌سایت / نمونه‌کار
              </label>
              <input
                id="field-website"
                type="text"
                dir="ltr"
                value={data.personal.website}
                onChange={(e) => updatePersonal('website', e.target.value)}
                placeholder="portfolio.ir"
                className={`${inputClass} text-left`}
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="field-github" className={labelClass}>
                گیت‌هاب (اختیاری)
              </label>
              <input
                id="field-github"
                type="text"
                dir="ltr"
                value={data.personal.github}
                onChange={(e) => updatePersonal('github', e.target.value)}
                placeholder="github.com/username"
                className={`${inputClass} text-left`}
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="field-summary" className={labelClass}>
                درباره من (خلاصه حرفه‌ای)
              </label>
              <textarea
                id="field-summary"
                rows={4}
                value={data.personal.summary}
                onChange={(e) => updatePersonal('summary', e.target.value)}
                placeholder="خلاصه‌ای کوتاه و اثرگذار از سوابق، حوزه‌های تخصص و دستاوردهای کلیدی خود بنویسید..."
                className={inputClass}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Section 02: Work Experience */}
      <section className="rounded-lg border border-[#E5E7EB] bg-white p-5 sm:p-6">
        <div className="mb-5 flex items-center justify-between gap-3">
          <h2 className="text-base font-bold text-[#111827]">
            ۰۲. تجربیات کاری
          </h2>
          <button
            type="button"
            onClick={addExperience}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md bg-[#1E3A5F] px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#162B47] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>افزودن سابقه کاری</span>
          </button>
        </div>

        {data.experiences.length === 0 ? (
          <div className="rounded-md border border-dashed border-[#D1D5DB] bg-[#F9FAFB] px-4 py-8 text-center">
            <p className="text-xs text-[#6B7280]">
              هنوز سابقه کاری ثبت نشده است. با دکمه «افزودن سابقه کاری» شروع کنید.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#E5E7EB]">
            {data.experiences.map((exp, idx) => (
              <div key={exp.id} className="space-y-4 py-5 first:pt-0 last:pb-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#4B5563]">
                    سابقه #{idx + 1}
                    {exp.role.trim() ? ` — ${exp.role.trim()}` : ''}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={idx === 0}
                      aria-label={`انتقال سابقه ${exp.role || idx + 1} به بالا`}
                      onClick={() =>
                        onChange({
                          ...data,
                          experiences: moveItem(data.experiences, idx, idx - 1),
                        })
                      }
                      className="inline-flex h-8 w-8 items-center justify-center rounded text-[#6B7280] hover:bg-[#F3F4F6] disabled:opacity-35 cursor-pointer"
                    >
                      <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === data.experiences.length - 1}
                      aria-label={`انتقال سابقه ${exp.role || idx + 1} به پایین`}
                      onClick={() =>
                        onChange({
                          ...data,
                          experiences: moveItem(data.experiences, idx, idx + 1),
                        })
                      }
                      className="inline-flex h-8 w-8 items-center justify-center rounded text-[#6B7280] hover:bg-[#F3F4F6] disabled:opacity-35 cursor-pointer"
                    >
                      <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      aria-label={`حذف سابقه ${exp.role || idx + 1}`}
                      onClick={() => removeExperience(exp.id)}
                      className="inline-flex h-8 w-8 items-center justify-center rounded text-[#B91C1C] hover:bg-[#FEF2F2] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  <div>
                    <label htmlFor={`exp-role-${exp.id}`} className={labelClass}>
                      عنوان شغلی
                    </label>
                    <input
                      id={`exp-role-${exp.id}`}
                      type="text"
                      value={exp.role}
                      onChange={(e) =>
                        updateExperience(exp.id, 'role', e.target.value)
                      }
                      placeholder="مثال: مدیر محصول"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor={`exp-company-${exp.id}`} className={labelClass}>
                      نام شرکت / سازمان
                    </label>
                    <input
                      id={`exp-company-${exp.id}`}
                      type="text"
                      value={exp.company}
                      onChange={(e) =>
                        updateExperience(exp.id, 'company', e.target.value)
                      }
                      placeholder="مثال: دیجی‌کالا"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor={`exp-location-${exp.id}`} className={labelClass}>
                      شهر
                    </label>
                    <input
                      id={`exp-location-${exp.id}`}
                      type="text"
                      value={exp.location}
                      onChange={(e) =>
                        updateExperience(exp.id, 'location', e.target.value)
                      }
                      placeholder="مثال: تهران"
                      className={inputClass}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label htmlFor={`exp-start-${exp.id}`} className={labelClass}>
                        شروع
                      </label>
                      <input
                        id={`exp-start-${exp.id}`}
                        type="text"
                        value={exp.startDate}
                        onChange={(e) =>
                          updateExperience(exp.id, 'startDate', e.target.value)
                        }
                        placeholder="1400"
                        className={`${inputClass} tabular-nums`}
                      />
                    </div>
                    <div>
                      <label htmlFor={`exp-end-${exp.id}`} className={labelClass}>
                        پایان
                      </label>
                      <input
                        id={`exp-end-${exp.id}`}
                        type="text"
                        disabled={exp.isCurrent}
                        value={exp.isCurrent ? '' : exp.endDate}
                        onChange={(e) =>
                          updateExperience(exp.id, 'endDate', e.target.value)
                        }
                        placeholder={exp.isCurrent ? 'تاکنون' : '1403'}
                        className={`${inputClass} tabular-nums disabled:bg-[#F3F4F6]`}
                      />
                    </div>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[#374151]">
                      <input
                        type="checkbox"
                        checked={exp.isCurrent}
                        onChange={(e) =>
                          updateExperience(exp.id, 'isCurrent', e.target.checked)
                        }
                        className="h-4 w-4 rounded border-[#D1D5DB] accent-[#1E3A5F]"
                      />
                      <span>هم‌اکنون در این موقعیت مشغول به کار هستم</span>
                    </label>
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor={`exp-desc-${exp.id}`} className={labelClass}>
                      شرح وظایف و دستاوردها (هر خط یک مورد)
                    </label>
                    <textarea
                      id={`exp-desc-${exp.id}`}
                      rows={3}
                      value={exp.description}
                      onChange={(e) =>
                        updateExperience(exp.id, 'description', e.target.value)
                      }
                      placeholder="طراحی و راه‌اندازی ماژول گزارش‌گیری..."
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Section 03: Education */}
      <section className="rounded-lg border border-[#E5E7EB] bg-white p-5 sm:p-6">
        <div className="mb-5 flex items-center justify-between gap-3">
          <h2 className="text-base font-bold text-[#111827]">
            ۰۳. تحصیلات
          </h2>
          <button
            type="button"
            onClick={addEducation}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md bg-[#1E3A5F] px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#162B47] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>افزودن مقطع تحصیلی</span>
          </button>
        </div>

        {data.educations.length === 0 ? (
          <div className="rounded-md border border-dashed border-[#D1D5DB] bg-[#F9FAFB] px-4 py-8 text-center">
            <p className="text-xs text-[#6B7280]">
              هنوز مدرک تحصیلی اضافه نشده است.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#E5E7EB]">
            {data.educations.map((edu, idx) => (
              <div key={edu.id} className="space-y-4 py-5 first:pt-0 last:pb-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#4B5563]">
                    تحصیلات #{idx + 1}
                    {edu.field.trim() ? ` — ${edu.degree} ${edu.field}` : ''}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={idx === 0}
                      aria-label={`انتقال تحصیلات ${idx + 1} به بالا`}
                      onClick={() =>
                        onChange({
                          ...data,
                          educations: moveItem(data.educations, idx, idx - 1),
                        })
                      }
                      className="inline-flex h-8 w-8 items-center justify-center rounded text-[#6B7280] hover:bg-[#F3F4F6] disabled:opacity-35 cursor-pointer"
                    >
                      <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      aria-label={`حذف تحصیلات ${edu.field || idx + 1}`}
                      onClick={() => removeEducation(edu.id)}
                      className="inline-flex h-8 w-8 items-center justify-center rounded text-[#B91C1C] hover:bg-[#FEF2F2] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  <div>
                    <label htmlFor={`edu-degree-${edu.id}`} className={labelClass}>
                      مقطع تحصیلی
                    </label>
                    <select
                      id={`edu-degree-${edu.id}`}
                      value={edu.degree}
                      onChange={(e) =>
                        updateEducation(edu.id, 'degree', e.target.value)
                      }
                      className={inputClass}
                    >
                      {DEGREE_OPTIONS.map((deg) => (
                        <option key={deg} value={deg}>
                          {deg}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor={`edu-field-${edu.id}`} className={labelClass}>
                      رشته تحصیلی
                    </label>
                    <input
                      id={`edu-field-${edu.id}`}
                      type="text"
                      value={edu.field}
                      onChange={(e) =>
                        updateEducation(edu.id, 'field', e.target.value)
                      }
                      placeholder="مثال: مهندسی کامپیوتر"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor={`edu-inst-${edu.id}`} className={labelClass}>
                      دانشگاه / مؤسسه
                    </label>
                    <input
                      id={`edu-inst-${edu.id}`}
                      type="text"
                      value={edu.institution}
                      onChange={(e) =>
                        updateEducation(edu.id, 'institution', e.target.value)
                      }
                      placeholder="مثال: دانشگاه تهران"
                      className={inputClass}
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label htmlFor={`edu-start-${edu.id}`} className={labelClass}>
                        شروع
                      </label>
                      <input
                        id={`edu-start-${edu.id}`}
                        type="text"
                        value={edu.startDate}
                        onChange={(e) =>
                          updateEducation(edu.id, 'startDate', e.target.value)
                        }
                        placeholder="1394"
                        className={`${inputClass} tabular-nums`}
                      />
                    </div>
                    <div>
                      <label htmlFor={`edu-end-${edu.id}`} className={labelClass}>
                        پایان
                      </label>
                      <input
                        id={`edu-end-${edu.id}`}
                        type="text"
                        value={edu.endDate}
                        onChange={(e) =>
                          updateEducation(edu.id, 'endDate', e.target.value)
                        }
                        placeholder="1398"
                        className={`${inputClass} tabular-nums`}
                      />
                    </div>
                    <div>
                      <label htmlFor={`edu-gpa-${edu.id}`} className={labelClass}>
                        معدل
                      </label>
                      <input
                        id={`edu-gpa-${edu.id}`}
                        type="text"
                        value={edu.gpa}
                        onChange={(e) =>
                          updateEducation(edu.id, 'gpa', e.target.value)
                        }
                        placeholder="18.2"
                        className={`${inputClass} tabular-nums`}
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Section 04: Skills */}
      <section className="rounded-lg border border-[#E5E7EB] bg-white p-5 sm:p-6">
        <h2 className="mb-4 text-base font-bold text-[#111827]">
          ۰۴. مهارت‌ها
        </h2>

        <div className="mb-5 grid grid-cols-1 gap-2.5 sm:grid-cols-[1fr_150px_120px_auto] sm:items-end">
          <div>
            <label htmlFor="new-skill-name" className={labelClass}>
              عنوان مهارت
            </label>
            <input
              id="new-skill-name"
              type="text"
              value={newSkillName}
              onChange={(e) => setNewSkillName(e.target.value)}
              onKeyDown={handleSkillKeyDown}
              placeholder="مثال: Python، مدیریت تیم، Excel"
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="new-skill-category" className={labelClass}>
              دسته‌بندی
            </label>
            <select
              id="new-skill-category"
              value={newSkillCategory}
              onChange={(e) =>
                setNewSkillCategory(e.target.value as SkillCategory)
              }
              className={inputClass}
            >
              {(Object.keys(SKILL_CATEGORY_LABELS) as SkillCategory[]).map(
                (cat) => (
                  <option key={cat} value={cat}>
                    {SKILL_CATEGORY_LABELS[cat]}
                  </option>
                ),
              )}
            </select>
          </div>
          <div>
            <label htmlFor="new-skill-level" className={labelClass}>
              سطح تسلط
            </label>
            <select
              id="new-skill-level"
              value={newSkillLevel}
              onChange={(e) =>
                setNewSkillLevel(Number(e.target.value) as 1 | 2 | 3 | 4 | 5)
              }
              className={inputClass}
            >
              {([1, 2, 3, 4, 5] as const).map((lvl) => (
                <option key={lvl} value={lvl}>
                  {SKILL_LEVEL_LABELS[lvl]}
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            onClick={addSkill}
            className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-md bg-[#1E3A5F] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#162B47] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>افزودن</span>
          </button>
        </div>

        {data.skills.length === 0 ? (
          <p className="text-xs text-[#6B7280]">
            هنوز مهارتی اضافه نشده است. عنوان مهارت را بنویسید و Enter بزنید.
          </p>
        ) : (
          <div className="divide-y divide-[#F1F5F9] border-t border-[#E5E7EB]">
            {data.skills.map((skill) => (
              <div
                key={skill.id}
                className="flex flex-wrap items-center justify-between gap-3 py-2.5"
              >
                <div className="min-w-0 flex-1">
                  <span className="text-sm font-medium text-[#111827]">
                    {skill.name}
                  </span>
                  <span className="mx-2 text-[#CBD5E1]" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-xs text-[#6B7280]">
                    {SKILL_CATEGORY_LABELS[skill.category]}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    aria-label={`سطح مهارت ${skill.name}`}
                    value={skill.level}
                    onChange={(e) =>
                      updateSkillLevel(
                        skill.id,
                        Number(e.target.value) as 1 | 2 | 3 | 4 | 5,
                      )
                    }
                    className="rounded border border-[#D1D5DB] bg-white px-2 py-1 text-xs text-[#374151]"
                  >
                    {([1, 2, 3, 4, 5] as const).map((lvl) => (
                      <option key={lvl} value={lvl}>
                        {SKILL_LEVEL_LABELS[lvl]}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    aria-label={`حذف مهارت ${skill.name}`}
                    onClick={() => removeSkill(skill.id)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded text-[#B91C1C] hover:bg-[#FEF2F2] cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Section 05: Languages */}
      <section className="rounded-lg border border-[#E5E7EB] bg-white p-5 sm:p-6">
        <h2 className="mb-4 text-base font-bold text-[#111827]">
          ۰۵. زبان‌ها
        </h2>

        <div className="mb-4 grid grid-cols-1 gap-2.5 sm:grid-cols-[1fr_160px_auto] sm:items-end">
          <div>
            <label htmlFor="new-lang-name" className={labelClass}>
              زبان
            </label>
            <input
              id="new-lang-name"
              type="text"
              value={newLangName}
              onChange={(e) => setNewLangName(e.target.value)}
              onKeyDown={handleLanguageKeyDown}
              placeholder="مثال: انگلیسی، آلمانی"
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="new-lang-level" className={labelClass}>
              میزان تسلط
            </label>
            <select
              id="new-lang-level"
              value={newLangLevel}
              onChange={(e) => setNewLangLevel(e.target.value as LanguageLevel)}
              className={inputClass}
            >
              {LANGUAGE_LEVEL_OPTIONS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            onClick={addLanguage}
            className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-md bg-[#1E3A5F] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#162B47] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>افزودن</span>
          </button>
        </div>

        {data.languages.length > 0 && (
          <div className="divide-y divide-[#F1F5F9] border-t border-[#E5E7EB]">
            {data.languages.map((lng) => (
              <div
                key={lng.id}
                className="flex items-center justify-between gap-3 py-2.5"
              >
                <div className="text-sm">
                  <span className="font-medium text-[#111827]">{lng.name}</span>
                  <span className="mx-2 text-[#CBD5E1]" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-xs text-[#6B7280]">{lng.level}</span>
                </div>
                <button
                  type="button"
                  aria-label={`حذف زبان ${lng.name}`}
                  onClick={() => removeLanguage(lng.id)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded text-[#B91C1C] hover:bg-[#FEF2F2] cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Section 06: Projects & Achievements */}
      <section className="rounded-lg border border-[#E5E7EB] bg-white p-5 sm:p-6">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-base font-bold text-[#111827]">
            ۰۶. پروژه‌ها و دستاوردها (اختیاری)
          </h2>
          <button
            type="button"
            onClick={addProject}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-[#D1D5DB] bg-white px-3 py-1.5 text-xs font-medium text-[#111827] transition-colors hover:bg-[#F3F4F6] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>افزودن پروژه</span>
          </button>
        </div>

        {data.projects.length === 0 ? (
          <p className="text-xs text-[#6B7280]">
            پروژه‌های شاخص، مقالات یا گواهینامه‌های معتبر خود را در این بخش ثبت کنید.
          </p>
        ) : (
          <div className="divide-y divide-[#E5E7EB]">
            {data.projects.map((prj, idx) => (
              <div key={prj.id} className="space-y-3 py-4 first:pt-0 last:pb-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#4B5563]">
                    پروژه #{idx + 1}
                    {prj.title.trim() ? ` — ${prj.title.trim()}` : ''}
                  </span>
                  <button
                    type="button"
                    aria-label={`حذف پروژه ${prj.title || idx + 1}`}
                    onClick={() => removeProject(prj.id)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded text-[#B91C1C] hover:bg-[#FEF2F2] cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor={`prj-title-${prj.id}`} className={labelClass}>
                      عنوان پروژه
                    </label>
                    <input
                      id={`prj-title-${prj.id}`}
                      type="text"
                      value={prj.title}
                      onChange={(e) =>
                        updateProject(prj.id, 'title', e.target.value)
                      }
                      className={inputClass}
                    />
                  </div>
                  <div className="grid grid-cols-[1fr_90px] gap-2">
                    <div>
                      <label htmlFor={`prj-role-${prj.id}`} className={labelClass}>
                        نقش
                      </label>
                      <input
                        id={`prj-role-${prj.id}`}
                        type="text"
                        value={prj.role}
                        onChange={(e) =>
                          updateProject(prj.id, 'role', e.target.value)
                        }
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label htmlFor={`prj-year-${prj.id}`} className={labelClass}>
                        سال
                      </label>
                      <input
                        id={`prj-year-${prj.id}`}
                        type="text"
                        value={prj.year}
                        onChange={(e) =>
                          updateProject(prj.id, 'year', e.target.value)
                        }
                        placeholder="1403"
                        className={`${inputClass} tabular-nums`}
                      />
                    </div>
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor={`prj-link-${prj.id}`} className={labelClass}>
                      لینک (اختیاری)
                    </label>
                    <input
                      id={`prj-link-${prj.id}`}
                      type="text"
                      dir="ltr"
                      value={prj.link}
                      onChange={(e) =>
                        updateProject(prj.id, 'link', e.target.value)
                      }
                      className={`${inputClass} text-left`}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor={`prj-desc-${prj.id}`} className={labelClass}>
                      توضیح کوتاه
                    </label>
                    <textarea
                      id={`prj-desc-${prj.id}`}
                      rows={2}
                      value={prj.description}
                      onChange={(e) =>
                        updateProject(prj.id, 'description', e.target.value)
                      }
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Primary Submit Action */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#E5E7EB] pt-5">
        <p className="text-xs text-[#6B7280]">
          پس از تکمیل اطلاعات، روی دکمه روبه‌رو بزنید تا خروجی نهایی آماده چاپ و دانلود شود.
        </p>
        <button
          type="submit"
          className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-[#1E3A5F] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#162B47] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A5F] whitespace-nowrap shrink-0 cursor-pointer"
        >
          تولید و مشاهده رزومه نهایی
        </button>
      </div>
    </form>
  );
}
