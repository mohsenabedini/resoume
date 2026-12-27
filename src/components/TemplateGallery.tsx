import { Check } from 'lucide-react';
import {
  ACCENT_PRESETS,
  TEMPLATE_PRESETS,
} from '../data/defaults';
import {
  AccentId,
  DensityMode,
  ResumeData,
  ResumeSettings,
  TemplateId,
} from '../types/resume';
import { ResumePreview } from './ResumePreview';

interface TemplateGalleryProps {
  data: ResumeData;
  settings: ResumeSettings;
  onUpdateSettings: (partial: Partial<ResumeSettings>) => void;
  onApplyAndPreview: () => void;
}

export function TemplateGallery({
  data,
  settings,
  onUpdateSettings,
  onApplyAndPreview,
}: TemplateGalleryProps) {
  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E5E7EB] pb-4">
        <div>
          <h1 className="text-xl font-bold text-[#111827]">
            انتخاب قالب و ظاهر رزومه
          </h1>
          <p className="mt-1 text-xs text-[#6B7280]">
            هر قالب به‌صورت زنده با اطلاعات فعلی شما نمایش داده می‌شود.
          </p>
        </div>

        <button
          type="button"
          onClick={onApplyAndPreview}
          className="inline-flex min-h-[40px] items-center justify-center rounded-md bg-[#1E3A5F] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#162B47] whitespace-nowrap shrink-0 cursor-pointer"
        >
          مشاهده رزومه نهایی
        </button>
      </div>

      {/* Controls Strip */}
      <div className="flex flex-wrap items-center gap-x-8 gap-y-4 rounded-lg border border-[#E5E7EB] bg-white px-5 py-4">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs font-semibold text-[#374151]">رنگ شاخص:</span>
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="انتخاب رنگ شاخص">
            {ACCENT_PRESETS.map((preset) => {
              const active = settings.accent === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() =>
                    onUpdateSettings({ accent: preset.id as AccentId })
                  }
                  className={`inline-flex min-h-[34px] items-center gap-2 rounded-md border px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'border-[#111827] bg-[#F3F4F6] text-[#111827]'
                      : 'border-[#E5E7EB] bg-white text-[#4B5563] hover:bg-[#F9FAFB]'
                  }`}
                >
                  <span
                    className="h-3 w-3 rounded-full border border-black/15"
                    style={{ backgroundColor: preset.primary }}
                    aria-hidden="true"
                  />
                  <span>{preset.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold text-[#374151]">تراکم صفحه:</span>
          <div
            role="group"
            aria-label="تراکم صفحه"
            className="inline-flex items-center gap-1 rounded-md bg-[#F3F4F6] p-0.5"
          >
            {(
              [
                { id: 'compact', label: 'فشرده' },
                { id: 'normal', label: 'استاندارد' },
                { id: 'spacious', label: 'باز' },
              ] as Array<{ id: DensityMode; label: string }>
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onUpdateSettings({ density: opt.id })}
                className={`rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  settings.density === opt.id
                    ? 'bg-white text-[#111827] shadow-xs'
                    : 'text-[#6B7280] hover:text-[#111827]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 3-Column Live Template Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {TEMPLATE_PRESETS.map((tpl) => {
          const isSelected = settings.template === tpl.id;
          return (
            <div
              key={tpl.id}
              className={`flex flex-col overflow-hidden rounded-lg border bg-white transition-shadow ${
                isSelected
                  ? 'border-[#1E3A5F] shadow-md'
                  : 'border-[#E5E7EB] hover:shadow-sm'
              }`}
            >
              <div className="flex h-[440px] w-full justify-center overflow-hidden border-b border-[#E5E7EB] bg-[#F4F5F7] pt-3">
                <div
                  className="pointer-events-none relative shrink-0"
                  style={{ width: '318px', height: '449px' }}
                >
                  <div
                    className="origin-top-right"
                    style={{
                      width: '794px',
                      transform: 'scale(0.4)',
                      position: 'absolute',
                      top: 0,
                      right: 0,
                    }}
                  >
                    <ResumePreview
                      data={data}
                      settings={{ ...settings, template: tpl.id as TemplateId }}
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-1 flex-col justify-between gap-3 p-4">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-sm font-bold text-[#111827]">
                      {tpl.title}
                    </h2>
                    {isSelected && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#1E3A5F]">
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        فعال
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#6B7280]">
                    {tpl.subtitle}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onUpdateSettings({ template: tpl.id as TemplateId })
                  }
                  className={`min-h-[38px] w-full rounded-md px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#1E3A5F] text-white'
                      : 'border border-[#D1D5DB] bg-white text-[#111827] hover:bg-[#F3F4F6]'
                  }`}
                >
                  {isSelected ? 'قالب انتخاب‌شده' : 'انتخاب این قالب'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
