import { useCallback, useState } from 'react';
import { useFileUpload } from '../../hooks/useFileUpload';
import { isImageFile, formatFileSize, getFileIcon } from '../../utils/fileUtils';
import type { Attachment } from '../../types';

interface FileUploadProps {
  attachments: Attachment[];
  onAddAttachments: (newAttachments: Attachment[]) => void;
  onRemoveAttachment: (attachmentId: string) => void;
}

export function FileUpload({
  attachments,
  onAddAttachments,
  onRemoveAttachment,
}: FileUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const { isUploading, error, uploadFiles, clearError } = useFileUpload();

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    async (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);

      const files = e.dataTransfer.files;
      if (files.length > 0) {
        const newAttachments = await uploadFiles(files);
        if (newAttachments.length > 0) {
          onAddAttachments(newAttachments);
        }
      }
    },
    [uploadFiles, onAddAttachments]
  );

  const handleFileSelect = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files;
      if (files && files.length > 0) {
        const newAttachments = await uploadFiles(files);
        if (newAttachments.length > 0) {
          onAddAttachments(newAttachments);
        }
      }
      e.target.value = '';
    },
    [uploadFiles, onAddAttachments]
  );

  return (
    <div className="space-y-3">
      <label className="block text-white/80 text-sm mb-1.5">Attachments</label>

      {/* Drop zone */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`relative border-2 border-dashed rounded-lg p-6 text-center transition-all ${
          isDragging
            ? 'border-white/50 bg-white/10'
            : 'border-white/20 hover:border-white/30'
        }`}
      >
        <input
          type="file"
          multiple
          onChange={handleFileSelect}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          disabled={isUploading}
        />
        <div className="text-white/60">
          <svg
            className="mx-auto h-8 w-8 mb-2"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
            />
          </svg>
          <p className="text-sm">
            {isUploading ? 'Uploading...' : 'Drop files here or click to upload'}
          </p>
          <p className="text-xs mt-1 opacity-60">Max 2MB per file</p>
        </div>
      </div>

      {/* Error message */}
      {error && (
        <div className="bg-red-500/20 border border-red-400/30 rounded-lg p-2 text-red-200 text-sm flex items-center justify-between">
          <span>{error}</span>
          <button
            onClick={clearError}
            className="text-red-300 hover:text-white"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      )}

      {/* Attachments list */}
      {attachments.length > 0 && (
        <div className="space-y-2">
          {attachments.map((attachment) => (
            <div
              key={attachment.id}
              className="flex items-center gap-3 bg-white/5 rounded-lg p-2"
            >
              {/* Preview */}
              <div className="flex-shrink-0 w-12 h-12 rounded overflow-hidden bg-white/10 flex items-center justify-center">
                {isImageFile(attachment.type) ? (
                  <img
                    src={attachment.data}
                    alt={attachment.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-2xl">{getFileIcon(attachment.type)}</span>
                )}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <p className="text-white/90 text-sm truncate">{attachment.name}</p>
                <p className="text-white/50 text-xs">{formatFileSize(attachment.size)}</p>
              </div>

              {/* Remove button */}
              <button
                onClick={() => onRemoveAttachment(attachment.id)}
                className="p-1.5 text-white/50 hover:text-red-300 hover:bg-red-500/20 rounded transition-colors"
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}