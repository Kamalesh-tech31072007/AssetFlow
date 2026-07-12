import React, { useState, useRef } from 'react';
import { UploadCloud, File, AlertCircle, CheckCircle2 } from 'lucide-react';
import { Button } from './Button';

interface UploadComponentProps {
  onUploadComplete?: (fileName: string) => void;
  accept?: string;
  maxSizeMB?: number;
}

export const UploadComponent: React.FC<UploadComponentProps> = ({
  onUploadComplete,
  accept = '*/*',
  maxSizeMB = 10,
}) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const [uploadState, setUploadState] = useState<'idle' | 'uploading' | 'success' | 'error'>('idle');
  const [progress, setProgress] = useState(0);
  const [fileName, setFileName] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const simulateUpload = (name: string) => {
    setFileName(name);
    setUploadState('uploading');
    setProgress(0);

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setUploadState('success');
          if (onUploadComplete) onUploadComplete(name);
          return 100;
        }
        return prev + 10;
      });
    }, 150);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.size > maxSizeMB * 1024 * 1024) {
        setUploadState('error');
        return;
      }
      simulateUpload(file.name);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      simulateUpload(e.target.files[0].name);
    }
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      style={{
        border: `2px dashed ${isDragOver ? 'var(--primary)' : 'rgba(255, 255, 255, 0.15)'}`,
        background: isDragOver ? 'rgba(124, 58, 237, 0.05)' : 'rgba(255, 255, 255, 0.01)',
        padding: '30px 20px',
        borderRadius: 'var(--radius-md)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '12px',
        textAlign: 'center',
        transition: 'var(--transition)',
        cursor: 'pointer',
      }}
      onClick={() => fileInputRef.current?.click()}
    >
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileSelect}
        accept={accept}
        style={{ display: 'none' }}
      />

      {uploadState === 'idle' && (
        <>
          <UploadCloud size={32} style={{ color: 'var(--text-secondary)', opacity: 0.8 }} />
          <div>
            <p style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)' }}>
              Drag and drop files here, or <span style={{ color: 'var(--primary)' }}>browse</span>
            </p>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>
              Supports PDFs, Images, or Sheets (Max {maxSizeMB}MB)
            </p>
          </div>
        </>
      )}

      {uploadState === 'uploading' && (
        <div style={{ width: '100%', maxWidth: '240px' }}>
          <File size={28} style={{ color: 'var(--primary)', margin: '0 auto 8px' }} />
          <p style={{ fontSize: '0.85rem', color: 'var(--text-primary)', marginBottom: '6px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            Uploading {fileName}...
          </p>
          <div style={{ height: '6px', background: 'rgba(255, 255, 255, 0.1)', borderRadius: '3px', overflow: 'hidden' }}>
            <div style={{ width: `${progress}%`, height: '100%', background: 'var(--primary)', transition: 'width 0.15s ease' }} />
          </div>
        </div>
      )}

      {uploadState === 'success' && (
        <>
          <CheckCircle2 size={32} style={{ color: 'var(--success)' }} />
          <div>
            <p style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)' }}>
              Upload Successful!
            </p>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '4px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '200px' }}>
              {fileName}
            </p>
          </div>
          <Button variant="ghost" size="sm" onClick={(e) => {
            e.stopPropagation();
            setUploadState('idle');
          }}>
            Upload Another
          </Button>
        </>
      )}

      {uploadState === 'error' && (
        <>
          <AlertCircle size={32} style={{ color: 'var(--danger)' }} />
          <div>
            <p style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)' }}>
              Upload Failed
            </p>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
              File exceeds size limit of {maxSizeMB}MB.
            </p>
          </div>
          <Button variant="ghost" size="sm" onClick={(e) => {
            e.stopPropagation();
            setUploadState('idle');
          }}>
            Try Again
          </Button>
        </>
      )}
    </div>
  );
};
export default UploadComponent;
