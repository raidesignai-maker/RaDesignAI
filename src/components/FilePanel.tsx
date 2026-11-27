import React, { useRef } from 'react';
import { FileText, Image as ImageIcon, Trash2, Upload, Check } from 'lucide-react';
import { UploadedFile } from '../types';
import { useApp } from '../context/AppContext';

const ACCEPTED_EXTENSIONS = ['png', 'jpg', 'jpeg', 'svg', 'webp', 'pdf', 'txt'];

export async function parseUploadedFileList(fileList: FileList): Promise<{
  accepted: UploadedFile[];
  rejectedNames: string[];
}> {
  const accepted: UploadedFile[] = [];
  const rejectedNames: string[] = [];

  for (const file of Array.from(fileList)) {
    const ext = file.name.split('.').pop()?.toLowerCase() || '';
    if (!ACCEPTED_EXTENSIONS.includes(ext)) {
      rejectedNames.push(file.name);
      continue;
    }

    const id = `file-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    let dataUrl: string | undefined;
    let textPreview: string | undefined;

    if (file.type.startsWith('image/') || ext === 'svg') {
      dataUrl = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => resolve('');
        reader.readAsDataURL(file);
      });
    } else if (ext === 'txt') {
      textPreview = await file.text().catch(() => '');
    } else if (ext === 'pdf') {
      textPreview = `PDF Document (${Math.max(1, Math.round(file.size / 1024))} KB)`;
    }

    accepted.push({
      id,
      name: file.name,
      size: file.size,
      mimeType: file.type || `application/${ext}`,
      extension: ext.toUpperCase(),
      dataUrl,
      textPreview,
      uploadedAt: new Date().toISOString(),
    });
  }

  return { accepted, rejectedNames };
}

interface FilePanelProps {
  onApplyImageToHero?: (dataUrl: string, filename: string) => void;
}

export const FilePanel: React.FC<FilePanelProps> = ({ onApplyImageToHero }) => {
  const { activeProject, addFilesToActiveProject, removeFileFromActiveProject, addToast } = useApp();
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const { accepted, rejectedNames } = await parseUploadedFileList(files);
    if (accepted.length > 0) {
      addFilesToActiveProject(accepted);
    }
    if (rejectedNames.length > 0) {
      addToast({
        title: 'Unsupported file format',
        message: `Skipped ${rejectedNames.join(', ')}. Supported: PNG, JPG, JPEG, SVG, WEBP, PDF, TXT.`,
        type: 'warning',
      });
    }
    e.target.value = '';
  };

  const formatBytes = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    return `${Math.round(bytes / 1024)} KB`;
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">Project Files</h3>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            PNG, JPG, JPEG, SVG, WEBP, PDF, TXT
          </p>
        </div>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
        >
          <Upload className="w-3.5 h-3.5" />
          Upload
        </button>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept=".png,.jpg,.jpeg,.svg,.webp,.pdf,.txt"
          onChange={handleFiles}
          className="hidden"
        />
      </div>

      {activeProject.files.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-200 dark:border-slate-800 p-4 text-center">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            No files attached to this project yet. Upload brand logos, screenshots, or copy briefs.
          </p>
        </div>
      ) : (
        <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
          {activeProject.files.map((file) => {
            const isImg = Boolean(file.dataUrl);
            return (
              <div
                key={file.id}
                className="flex items-center gap-2.5 p-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/70"
              >
                {isImg ? (
                  <img
                    src={file.dataUrl}
                    alt={file.name}
                    className="w-9 h-9 rounded object-cover shrink-0 bg-white"
                  />
                ) : (
                  <div className="w-9 h-9 rounded bg-slate-200/70 dark:bg-slate-800 flex items-center justify-center shrink-0">
                    <FileText className="w-4 h-4 text-slate-500" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-slate-800 dark:text-slate-200 truncate">
                    {file.name}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                    {file.extension} · {formatBytes(file.size)}
                  </p>
                </div>
                {isImg && onApplyImageToHero && file.dataUrl && (
                  <button
                    type="button"
                    onClick={() => onApplyImageToHero(file.dataUrl!, file.name)}
                    title="Use as hero image"
                    className="inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium bg-[#0F3D6E]/10 text-[#0F3D6E] dark:bg-blue-900/30 dark:text-blue-300 hover:opacity-85 shrink-0"
                  >
                    <ImageIcon className="w-3 h-3" />
                    Use
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => removeFileFromActiveProject(file.id)}
                  aria-label={`Remove ${file.name}`}
                  className="p-1 text-slate-400 hover:text-red-600 rounded"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
