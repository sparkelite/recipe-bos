import React, { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';

/**
 * Drag-and-drop image upload zone (Phase 1). Keeps raw File objects in
 * parent state; parent submits them as multipart/form-data on save.
 */
export default function DropzoneUpload({ files, onChange, maxFiles = 5 }) {
  const onDrop = useCallback(
    (accepted) => {
      const combined = [...files, ...accepted].slice(0, maxFiles);
      onChange(combined);
    },
    [files, onChange, maxFiles]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/jpeg': [], 'image/png': [], 'image/webp': [] },
    maxFiles,
  });

  const removeFile = (index) => onChange(files.filter((_, i) => i !== index));

  return (
    <div className="dropzone-upload">
      <div {...getRootProps()} className={`dropzone-area ${isDragActive ? 'active' : ''}`}>
        <input {...getInputProps()} />
        {isDragActive ? <p>Drop photos here...</p> : <p>Drag & drop recipe photos, or click to browse</p>}
      </div>
      {files.length > 0 && (
        <div className="dropzone-previews">
          {files.map((file, i) => (
            <div className="preview-thumb" key={i}>
              <img src={URL.createObjectURL(file)} alt={`upload-${i}`} />
              <button type="button" onClick={() => removeFile(i)}>
                ✕
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
