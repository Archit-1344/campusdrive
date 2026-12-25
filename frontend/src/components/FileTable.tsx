import { Download, Eye, History, Share2, Trash2 } from 'lucide-react';
import { api, formatBytes } from '../api';
import type { FileItem } from '../types';

interface Props {
  files: FileItem[];
  onPreview: (file: FileItem) => void;
  onShowVersions: (file: FileItem) => void;
  onShare: (file: FileItem) => void;
  onDelete: (file: FileItem) => void;
}

export function FileTable({ files, onPreview, onShowVersions, onShare, onDelete }: Props) {
  if (files.length === 0) {
    return (
      <div className="empty-state">
        <p style={{ margin: 0, fontWeight: 600 }}>No files uploaded yet</p>
        <p style={{ margin: '4px 0 0', fontSize: '0.84rem' }}>
          Upload a PDF, PNG, JPG, or DOCX above to store it in cloud object storage.
        </p>
      </div>
    );
  }

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>File</th>
            <th>Version</th>
            <th>Size</th>
            <th>Uploaded By</th>
            <th>Updated</th>
            <th style={{ textAlign: 'right' }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {files.map((file) => {
            const canPreview = ['pdf', 'png', 'jpg'].includes(file.extension.toLowerCase());
            return (
              <tr key={file.id}>
                <td>
                  <div className="file-name-cell">
                    <span className={`ext-chip ${file.extension.toLowerCase()}`}>{file.extension}</span>
                    <span>{file.name}</span>
                    {file.latest_deduplicated && <span className="tag dedupe">Deduplicated</span>}
                  </div>
                </td>
                <td>
                  <span className="tag">v{file.latest_version} ({file.version_count} kept)</span>
                </td>
                <td>{formatBytes(file.latest_size_bytes)}</td>
                <td>{file.uploaded_by_name}</td>
                <td style={{ color: '#64748b', fontSize: '0.8rem' }}>
                  {new Date(file.latest_uploaded_at).toLocaleString()}
                </td>
                <td>
                  <div className="actions-row">
                    {canPreview && (
                      <button type="button" className="btn-icon" title="Preview in browser" onClick={() => onPreview(file)}>
                        <Eye size={15} />
                      </button>
                    )}
                    <a
                      className="btn-icon"
                      title="Download latest version"
                      href={api.getDownloadUrl(file.id)}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <Download size={15} />
                    </a>
                    <button type="button" className="btn-icon" title="Version history" onClick={() => onShowVersions(file)}>
                      <History size={15} />
                    </button>
                    <button type="button" className="btn-icon" title="Create 10-min share link" onClick={() => onShare(file)}>
                      <Share2 size={15} />
                    </button>
                    <button type="button" className="btn-icon danger" title="Delete file" onClick={() => onDelete(file)}>
                      <Trash2 size={15} />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
