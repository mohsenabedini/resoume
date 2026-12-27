import { ChangeEvent, DragEvent, useRef, useState } from 'react';
import { Camera, Trash2, Upload } from 'lucide-react';
import { PhotoShape } from '../types/resume';
import { validatePhotoFile } from '../utils/resume';

interface PhotoUploadProps {
  photoDataUrl: string | null;
  photoShape: PhotoShape;
  showPhoto: boolean;
  fullName: string;
  onPhotoChange: (dataUrl: string | null) => void;
  onPhotoShapeChange: (shape: PhotoShape) => void;
  onShowPhotoChange: (show: boolean) => void;
}

export function PhotoUpload({
  photoDataUrl,
  photoShape,
  showPhoto,
  fullName,
  onPhotoChange,
  onPhotoShapeChange,
  onShowPhotoChange,
}: PhotoUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [imageFailed, setImageFailed] = useState(false);

  const handleFile = (file: File | undefined) => {
    if (!file) return;
    const validationError = validatePhotoFile(file);
    if (validationError) {
      setError(validationError);
      return;
    }

    setError(null);
    setImageFailed(false);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onPhotoChange(reader.result);
        onShowPhotoChange(true);
      }
    };
    reader.onerror = () => {
      setError('خطا در خواندن فایل عکس. لطفاً دوباره تلاش کنید.');
    };
    reader.readAsDataURL(file);
  };

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    handleFile(event.target.files?.[0]);
    event.target.value = '';
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    handleFile(event.dataTransfer.files?.[0]);
  };

  const frameClass =
    photoShape === 'circle'
      ? 'h-24 w-24 rounded-full'
      : photoShape === 'square'
        ? 'h-24 w-24 rounded-lg'
        : 'h-28 w-[88px] rounded';

  return (
    <div className="border-b border-[#E5E7EB] pb-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`relative mx-auto flex shrink-0 items-center justify-center overflow-hidden border bg-[#F8FAFC] transition-colors sm:mx-0 ${frameClass} ${
            isDragging
              ? 'border-[#1E3A5F] bg-[#EEF2F6]'
              : 'border-[#D1D5DB]'
          }`}
        >
          {photoDataUrl && !imageFailed ? (
            <img
              src={photoDataUrl}
              alt={fullName ? `عکس پرسنلی ${fullName}` : 'عکس پرسنلی'}
              referrerPolicy="no-referrer"
              onError={() => setImageFailed(true)}
              className="h-full w-full object-cover object-top"
            />
          ) : (
            <div className="flex flex-col items-center justify-center gap-1 p-2 text-center text-[#6B7280]">
              <Camera className="h-5 w-5" aria-hidden="true" />
              <span className="text-[11px] leading-tight">عکس پرسنلی</span>
            </div>
          )}
        </div>

        <div className="flex-1 space-y-3">
          <div>
            <p className="text-sm font-semibold text-[#111827]">
              عکس پرسنلی (اختیاری)
            </p>
            <p className="mt-0.5 text-xs text-[#6B7280]">
              فرمت JPG، PNG یا WebP با حداکثر حجم ۵ مگابایت. می‌توانید فایل را بکشید و رها کنید.
            </p>
          </div>

          <input
            ref={inputRef}
            id="photo-upload-input"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleInputChange}
            className="sr-only"
          />

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="inline-flex min-h-[38px] items-center gap-2 rounded-md border border-[#D1D5DB] bg-white px-3.5 py-1.5 text-xs font-medium text-[#111827] transition-colors hover:bg-[#F3F4F6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A5F] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{photoDataUrl ? 'تعویض عکس' : 'انتخاب عکس'}</span>
            </button>

            {photoDataUrl && (
              <button
                type="button"
                onClick={() => {
                  onPhotoChange(null);
                  setError(null);
                  setImageFailed(false);
                }}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-[#E5E7EB] bg-white px-3 py-1.5 text-xs font-medium text-[#B91C1C] transition-colors hover:bg-[#FEF2F2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B91C1C] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>حذف عکس</span>
              </button>
            )}

            <label className="inline-flex min-h-[38px] cursor-pointer items-center gap-2 px-1 text-xs text-[#374151] whitespace-nowrap shrink-0">
              <input
                type="checkbox"
                checked={showPhoto}
                onChange={(e) => onShowPhotoChange(e.target.checked)}
                className="h-4 w-4 rounded border-[#D1D5DB] accent-[#1E3A5F]"
              />
              <span>نمایش در رزومه</span>
            </label>
          </div>

          {showPhoto && (
            <div className="flex flex-wrap items-center gap-2 pt-0.5">
              <span className="text-xs text-[#6B7280]">قاب عکس:</span>
              <div
                role="group"
                aria-label="انتخاب شکل قاب عکس"
                className="inline-flex items-center gap-1 rounded-md bg-[#F3F4F6] p-0.5"
              >
                {(
                  [
                    { id: 'portrait', label: 'پرسنلی ۳×۴' },
                    { id: 'square', label: 'مربعی گرد' },
                    { id: 'circle', label: 'دایره‌ای' },
                  ] as const
                ).map((shape) => (
                  <button
                    key={shape.id}
                    type="button"
                    onClick={() => onPhotoShapeChange(shape.id)}
                    className={`rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      photoShape === shape.id
                        ? 'bg-white text-[#111827] shadow-xs'
                        : 'text-[#6B7280] hover:text-[#111827]'
                    }`}
                  >
                    {shape.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {error && (
            <p role="alert" className="text-xs font-medium text-[#B91C1C]">
              {error}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
