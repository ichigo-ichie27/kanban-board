import { useState, useCallback } from 'react';
import type { Attachment } from '../types';

const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2MB limit for LocalStorage

export function useFileUpload() {
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const validateFile = useCallback((file: File): string | null => {
    if (file.size > MAX_FILE_SIZE) {
      return `File size exceeds 2MB limit. Please choose a smaller file.`;
    }
    return null;
  }, []);

  const fileToBase64 = useCallback((file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
      reader.readAsDataURL(file);
    });
  }, []);

  const uploadFiles = useCallback(async (files: FileList | File[]): Promise<Attachment[]> => {
    setIsUploading(true);
    setError(null);

    const attachments: Attachment[] = [];

    try {
      for (const file of Array.from(files)) {
        const validationError = validateFile(file);
        if (validationError) {
          setError(validationError);
          continue;
        }

        const base64 = await fileToBase64(file);
        attachments.push({
          id: crypto.randomUUID(),
          name: file.name,
          type: file.type,
          data: base64,
          size: file.size,
        });
      }
    } catch (err) {
      setError('Failed to upload file(s)');
      console.error('File upload error:', err);
    } finally {
      setIsUploading(false);
    }

    return attachments;
  }, [validateFile, fileToBase64]);

  const clearError = useCallback(() => setError(null), []);

  return {
    isUploading,
    error,
    uploadFiles,
    clearError,
  };
}