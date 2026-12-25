import { useRef, useState, type DragEvent } from 'react';
import { UploadCloud } from 'lucide-react';

interface Props {
  uploading: boolean;
  onFileSelected: (file: File) => void;
  allowedTypes: string[];
  maxVersions: number;
}

export function UploadDropzone({ uploading, onFileSelected, allowedTypes, maxVersions }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setDragging(false);
    if (uploading) return;
    const file = e.dataTransfer.files?.[0];
    if (file) onFileSelected(file);
  }

  return (
    <div
      className={`dropzone ${dragging ? 'active' : ''}`}
      onClick={() => !uploading && inputRef.current?.click()}
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && !uploading && inputRef.current?.click()}
    >
      <input
        ref={inputRef}
        type="file"
        hidden
        accept={allowedTypes.map((ext) => `.${ext}`).join(',')}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onFileSelected(file);
          e.target.value = '';
        }}
      />
      <UploadCloud size={32} color="#2563eb" style={{ margin: '0 auto' }} />
      <h3>{uploading ? 'Uploading to cloud object storage…' : 'Drop a file here or click to upload'}</h3>
      <p>
        Allowed: {allowedTypes.map((t) => t.toUpperCase()).join(', ')} · Re-uploading the same name creates a new version (latest {maxVersions} kept) · Identical files are deduplicated
      </p>
    </div>
  );
}
