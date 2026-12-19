import React, { useEffect, useId, useState } from 'react';
import { FileImage, Trash2, Upload } from 'lucide-react';

interface UploadCardProps {
  title: string;
  description: string;
  accept?: string;
  selectedFile: File | null;
  onFileSelect: (file: File | null) => void;
  supportedFormatsNote?: string;
  error?: string | null;
  disabled?: boolean;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export const UploadCard: React.FC<UploadCardProps> = ({
  title,
  description,
  accept = 'image/png,image/jpeg,image/webp',
  selectedFile,
  onFileSelect,
  supportedFormatsNote = 'Supported formats: PNG, JPG, JPEG, WebP · Maximum size: 5 MB',
  error,
  disabled = false,
}) => {
  const inputId = useId();
  const [isDragging, setIsDragging] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedFile) {
      setPreviewUrl(null);
      return;
    }
    const objectUrl = URL.createObjectURL(selectedFile);
    setPreviewUrl(objectUrl);
    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [selectedFile]);

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (disabled) return;
    const file = e.dataTransfer.files?.[0];
    if (file) {
      onFileSelect(file);
    }
  };

  return (
    <div className="space-y-2">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`rounded-xl border border-dashed p-5 transition-colors duration-150 ${
          error
            ? 'border-[#C94D4D] bg-[#FCF0F0]'
            : isDragging
              ? 'border-[#173E3A] bg-[#EFF2EC]'
              : 'border-[#C5CEC5] bg-[#F7F8F4]'
        }`}
      >
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#DCE2DC] bg-white text-[#173E3A]">
            <Upload className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-[#202A29]">{title}</p>
            <p className="mt-1 text-xs leading-relaxed text-[#56635E]">{description}</p>
            <p className="mt-2 font-mono-tabular text-[11px] text-[#56635E]">
              {supportedFormatsNote}
            </p>
          </div>
        </div>

        {selectedFile ? (
          <div className="mt-4 space-y-3">
            {previewUrl && (
              <div className="overflow-hidden rounded-lg border border-[#DCE2DC] bg-white">
                <img
                  src={previewUrl}
                  alt={`Preview of ${selectedFile.name}`}
                  className="max-h-64 w-full object-contain bg-[#EFF2EC]"
                />
              </div>
            )}

            <div className="flex items-center justify-between gap-3 rounded-lg border border-[#DCE2DC] bg-white px-3.5 py-2.5">
              <div className="flex min-w-0 items-center gap-2.5">
                <FileImage className="h-4 w-4 shrink-0 text-[#558A78]" aria-hidden="true" />
                <div className="min-w-0">
                  <p className="truncate text-xs font-medium text-[#202A29]">
                    {selectedFile.name}
                  </p>
                  <p className="font-mono-tabular text-[11px] text-[#56635E]">
                    {formatFileSize(selectedFile.size)}
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={disabled}
                onClick={() => onFileSelect(null)}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-[#DCE2DC] bg-[#F7F8F4] px-3 py-1.5 text-xs font-medium text-[#922B2B] hover:bg-[#FCF0F0] cursor-pointer disabled:opacity-50"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Remove image</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-4">
            <label
              htmlFor={inputId}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[#DCE2DC] bg-white px-4 py-2 text-xs font-medium text-[#202A29] hover:bg-[#EFF2EC] transition-colors cursor-pointer"
            >
              <span>Browse Files</span>
              <input
                id={inputId}
                type="file"
                accept={accept}
                disabled={disabled}
                className="sr-only"
                onChange={(e) => {
                  const file = e.target.files?.[0] || null;
                  onFileSelect(file);
                  e.target.value = '';
                }}
              />
            </label>
          </div>
        )}
      </div>

      {error && (
        <p role="alert" className="text-xs font-medium text-[#922B2B]">
          {error}
        </p>
      )}
    </div>
  );
};
