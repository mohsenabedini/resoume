import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Download,
  FileText,
  Printer,
} from 'lucide-react';
import { ResumeForm } from './components/ResumeForm';
import { ResumePreview } from './components/ResumePreview';
import { TemplateGallery } from './components/TemplateGallery';
import {
  ACCENT_PRESETS,
  EMPTY_RESUME,
  SAMPLE_RESUME,
  TEMPLATE_PRESETS,
} from './data/defaults';
import {
  AccentId,
  ResumeData,
  ResumeSettings,
  TemplateId,
  ValidationErrors,
} from './types/resume';
import {
  generateStandaloneHtml,
  loadResumeFromStorage,
  saveResumeToStorage,
  validateResume,
} from './utils/resume';

type ViewMode = 'form' | 'preview' | 'templates';

const A4_WIDTH_PX = 794;

function ScaledResumeFrame({
  data,
  settings,
}: {
  data: ResumeData;
  settings: ResumeSettings;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const sheetWrapperRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.62);
  const [scaledHeight, setScaledHeight] = useState(1123 * 0.62);

  useEffect(() => {
    const updateScale = () => {
      const container = containerRef.current;
      const sheet = sheetWrapperRef.current;
      if (!container) return;
      const availableWidth = container.clientWidth;
      if (availableWidth <= 0) return;
      const nextScale = Math.min(1, availableWidth / A4_WIDTH_PX);
      setScale(nextScale);
      const rawHeight = sheet?.scrollHeight || 1123;
      setScaledHeight(Math.ceil(rawHeight * nextScale));
    };

    updateScale();
    const observer = new ResizeObserver(updateScale);
    if (containerRef.current) observer.observe(containerRef.current);
    if (sheetWrapperRef.current) observer.observe(sheetWrapperRef.current);
    return () => observer.disconnect();
  }, [data, settings]);

  return (
    <div
      ref={containerRef}
      className="relative w-full overflow-hidden rounded-lg border border-[#E5E7EB] bg-white shadow-xs"
      style={{ height: `${scaledHeight}px` }}
    >
      <div
        ref={sheetWrapperRef}
        className="origin-top-right"
        style={{
          width: `${A4_WIDTH_PX}px`,
          transform: `scale(${scale})`,
          position: 'absolute',
          top: 0,
          right: 0,
        }}
      >
        <ResumePreview data={data} settings={settings} />
      </div>
    </div>
  );
}

async function resolvePhotoForExport(
  photoUrl: string | null,
): Promise<string | null> {
  if (!photoUrl) return null;
  if (photoUrl.startsWith('data:image/')) return photoUrl;
  try {
    const response = await fetch(photoUrl);
    if (!response.ok) return photoUrl;
    const blob = await response.blob();
    return await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () =>
        typeof reader.result === 'string'
          ? resolve(reader.result)
          : reject(new Error('Invalid data URL'));
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(blob);
    });
  } catch {
    return photoUrl;
  }
}

export default function App() {
  const [initialState] = useState(() => loadResumeFromStorage());
  const [data, setData] = useState<ResumeData>(initialState.data);
  const [settings, setSettings] = useState<ResumeSettings>(initialState.settings);
  const [view, setView] = useState<ViewMode>('form');
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [notice, setNotice] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  // Persist changes locally
  useEffect(() => {
    const saved = saveResumeToStorage({ data, settings });
    if (!saved) {
      setNotice('حجم اطلاعات یا عکس برای ذخیره خودکار در مرورگر زیاد است.');
    }
  }, [data, settings]);

  // Clear temporary notices automatically
  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 4000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  // Re-validate active fields once errors are shown
  const handleDataChange = (next: ResumeData) => {
    setData(next);
    if (Object.keys(errors).length > 0) {
      setErrors(validateResume(next).errors);
    }
  };

  const handleUpdateSettings = (partial: Partial<ResumeSettings>) => {
    setSettings((prev) => ({ ...prev, ...partial }));
  };

  const handleSubmitFinal = () => {
    const validation = validateResume(data);
    setErrors(validation.errors);
    if (!validation.isValid) {
      setNotice('لطفاً فیلدهای ستاره‌دار را به‌درستی تکمیل کنید.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setView('preview');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePrintPdf = () => {
    const validation = validateResume(data);
    setErrors(validation.errors);
    if (!validation.isValid) {
      setView('form');
      setNotice('پیش از چاپ، نام و عنوان شغلی خود را وارد کنید.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    window.print();
  };

  const handleDownloadHtml = async () => {
    const validation = validateResume(data);
    setErrors(validation.errors);
    if (!validation.isValid) {
      setView('form');
      setNotice('پیش از دانلود HTML، نام و عنوان شغلی خود را وارد کنید.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setIsExporting(true);
    try {
      const embeddedPhoto = settings.showPhoto
        ? await resolvePhotoForExport(data.personal.photoDataUrl)
        : null;
      const html = generateStandaloneHtml(data, settings, embeddedPhoto);
      const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const safeName = (data.personal.fullName.trim() || 'resume')
        .replace(/[^\p{L}\p{N}\s_-]/gu, '')
        .trim()
        .replace(/\s+/g, '-');
      const link = document.createElement('a');
      link.href = url;
      link.download = `resume-${safeName || 'cv'}.html`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      setNotice('فایل HTML رزومه با موفقیت دانلود شد.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleResetSample = () => {
    setData(SAMPLE_RESUME);
    setErrors({});
    setNotice('اطلاعات نمونه بارگذاری شد.');
  };

  const handleClearAll = () => {
    setData(EMPTY_RESUME);
    setErrors({});
    setNotice('فرم پاک شد و آماده ورود اطلاعات شماست.');
  };

  const navItems: Array<{ id: ViewMode; label: string }> = [
    { id: 'form', label: 'فرم اطلاعات' },
    { id: 'preview', label: 'پیش‌نمایش رزومه' },
    { id: 'templates', label: 'قالب‌ها' },
  ];

  return (
    <div className="min-h-screen bg-[#F4F5F7] text-[#111827]">
      {/* Strict 3-Zone Top Bar (hidden in print) */}
      <header className="no-print sticky top-0 z-30 border-b border-[#E5E7EB] bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          {/* Zone 1: Single wordmark */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setView('form');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="text-lg font-extrabold tracking-tight text-[#111827] whitespace-nowrap shrink-0"
          >
            رزومه‌ساز
          </a>

          {/* Zone 2: Clean single-line text nav links */}
          <nav
            aria-label="بخش‌های اصلی"
            className="hidden items-center gap-7 sm:flex"
          >
            {navItems.map((item) => {
              const active = view === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setView(item.id);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'text-[#1E3A5F]'
                      : 'text-[#6B7280] hover:text-[#111827]'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-[19px] h-[2px] bg-[#1E3A5F]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single primary action */}
          <button
            type="button"
            onClick={handlePrintPdf}
            className="inline-flex min-h-[38px] items-center gap-2 rounded-md bg-[#1E3A5F] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#162B47] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A5F] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
            <span>چاپ / PDF</span>
          </button>
        </div>

        {/* Mobile segmented navigation */}
        <div className="border-t border-[#F1F5F9] px-4 py-2 sm:hidden">
          <div
            role="tablist"
            aria-label="جابه‌جایی بین فرم و پیش‌نمایش"
            className="grid grid-cols-3 gap-1 rounded-md bg-[#F3F4F6] p-1"
          >
            {navItems.map((item) => {
              const active = view === item.id;
              return (
                <button
                  key={item.id}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => {
                    setView(item.id);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className={`min-h-[36px] rounded px-2 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-white text-[#111827] shadow-xs'
                      : 'text-[#6B7280]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main id="top" className="no-print mx-auto max-w-[1400px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        {/* Inline accessible notification banner */}
        {notice && (
          <div
            role="status"
            aria-live="polite"
            className="mb-6 flex items-center justify-between gap-4 rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-4 py-3 text-xs font-medium text-[#111827] shadow-xs"
          >
            <span>{notice}</span>
            <button
              type="button"
              onClick={() => setNotice(null)}
              className="text-xs font-semibold text-[#6B7280] hover:text-[#111827] whitespace-nowrap shrink-0 cursor-pointer"
            >
              بستن
            </button>
          </div>
        )}

        {/* VIEW 1: Form + Live Sticky A4 Preview */}
        {view === 'form' && (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-7">
              <ResumeForm
                data={data}
                errors={errors}
                photoShape={settings.photoShape}
                showPhoto={settings.showPhoto}
                onChange={handleDataChange}
                onPhotoShapeChange={(shape) =>
                  handleUpdateSettings({ photoShape: shape })
                }
                onShowPhotoChange={(show) =>
                  handleUpdateSettings({ showPhoto: show })
                }
                onSubmitFinal={handleSubmitFinal}
                onResetSample={handleResetSample}
                onClearAll={handleClearAll}
              />
            </div>

            <aside
              aria-label="پیش‌نمایش زنده رزومه"
              className="hidden lg:sticky lg:top-20 lg:col-span-5 lg:block"
            >
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#E5E7EB] bg-white px-2.5 py-2">
                  <div
                    role="group"
                    aria-label="تغییر سریع قالب"
                    className="inline-flex items-center gap-0.5 rounded-md bg-[#F3F4F6] p-0.5"
                  >
                    {TEMPLATE_PRESETS.map((tpl) => {
                      const active = settings.template === tpl.id;
                      const shortLabel =
                        tpl.id === 'classic'
                          ? 'کلاسیک'
                          : tpl.id === 'sidebar'
                            ? 'دو ستونه'
                            : 'مینیمال';
                      return (
                        <button
                          key={tpl.id}
                          type="button"
                          onClick={() =>
                            handleUpdateSettings({ template: tpl.id as TemplateId })
                          }
                          className={`rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            active
                              ? 'bg-white text-[#111827] shadow-xs'
                              : 'text-[#6B7280] hover:text-[#111827]'
                          }`}
                        >
                          {shortLabel}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center gap-1.5" role="group" aria-label="تغییر سریع رنگ">
                    {ACCENT_PRESETS.map((preset) => {
                      const active = settings.accent === preset.id;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          aria-label={preset.label}
                          title={preset.label}
                          onClick={() =>
                            handleUpdateSettings({ accent: preset.id as AccentId })
                          }
                          className={`h-4 w-4 rounded-full transition-transform cursor-pointer ${
                            active
                              ? 'ring-2 ring-[#111827] ring-offset-2 scale-105'
                              : 'border border-black/15 hover:scale-110'
                          }`}
                          style={{ backgroundColor: preset.primary }}
                        />
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={handleDownloadHtml}
                    disabled={isExporting}
                    className="inline-flex min-h-[30px] items-center gap-1.5 rounded-md border border-[#D1D5DB] bg-white px-2.5 py-1 text-xs font-medium text-[#111827] transition-colors hover:bg-[#F3F4F6] disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{isExporting ? 'در حال ساخت...' : 'دانلود HTML'}</span>
                  </button>
                </div>

                <ScaledResumeFrame data={data} settings={settings} />

                <div className="flex items-center justify-between pt-0.5">
                  <div className="flex items-center gap-1.5 text-[11px] text-[#6B7280]">
                    <FileText className="h-3.5 w-3.5 text-[#1E3A5F]" aria-hidden="true" />
                    <span>پیش‌نمایش زنده قطع A4 · ذخیره خودکار</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleSubmitFinal}
                    className="text-xs font-semibold text-[#1E3A5F] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    نمای تمام‌صفحه
                  </button>
                </div>
              </div>
            </aside>
          </div>
        )}

        {/* VIEW 2: Final Output Resume View */}
        {view === 'preview' && (
          <div className="space-y-6">
            <div className="mx-auto flex max-w-[210mm] flex-wrap items-center justify-between gap-3 border-b border-[#E5E7EB] pb-4">
              <button
                type="button"
                onClick={() => setView('form')}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-md border border-[#D1D5DB] bg-white px-4 py-2 text-xs font-semibold text-[#111827] transition-colors hover:bg-[#F3F4F6] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                <span>بازگشت به ویرایش</span>
              </button>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleDownloadHtml}
                  disabled={isExporting}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-md border border-[#D1D5DB] bg-white px-4 py-2 text-xs font-semibold text-[#111827] transition-colors hover:bg-[#F3F4F6] disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isExporting ? 'در حال آماده‌سازی...' : 'دانلود فایل HTML'}</span>
                </button>

                <button
                  type="button"
                  onClick={handlePrintPdf}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-md bg-[#1E3A5F] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#162B47] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>چاپ / ذخیره PDF</span>
                </button>
              </div>
            </div>

            <div className="mx-auto max-w-[210mm] overflow-x-auto pb-8">
              <div className="min-w-[210mm] sm:min-w-0">
                <ResumePreview
                  id="final-resume-output"
                  data={data}
                  settings={settings}
                />
              </div>
            </div>
          </div>
        )}

        {/* VIEW 3: Template Gallery */}
        {view === 'templates' && (
          <TemplateGallery
            data={data}
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
            onApplyAndPreview={handleSubmitFinal}
          />
        )}
      </main>

      {/* Dedicated full-size A4 print target (always in sync, only visible when printing) */}
      <div className="print-only-container hidden">
        <ResumePreview data={data} settings={settings} />
      </div>
    </div>
  );
}
