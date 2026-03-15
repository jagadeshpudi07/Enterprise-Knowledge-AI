import React, { useRef, useState } from 'react';
import axios from 'axios';
import { UploadCloud, CheckCircle, Loader } from 'lucide-react';

const API_URL = 'http://localhost:8000';

export default function DocumentUpload({ onUploadSuccess }) {
  const fileInputRef = useRef(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState(null); // null, 'success', 'error'

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    setIsUploading(true);
    setUploadStatus(null);
    
    try {
      const response = await axios.post(`${API_URL}/upload`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      console.log('Upload success:', response.data);
      setUploadStatus('success');
      if (onUploadSuccess) onUploadSuccess();
      
      // Removed automatic reset to allow "Upload another" flow
    } catch (error) {
      console.error('Upload error:', error);
      setUploadStatus('error');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const resetAndUpload = (e) => {
    e.stopPropagation();
    if (uploadStatus === 'success' || uploadStatus === 'error') {
      setUploadStatus(null);
    }
    fileInputRef.current?.click();
  };

  return (
    <div>
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileChange} 
        style={{ display: 'none' }} 
        accept=".pdf,.txt,.docx"
      />
      
      <div 
        className="upload-container"
        onClick={() => !isUploading && resetAndUpload({ stopPropagation: () => {} })}
        style={{ opacity: isUploading ? 0.7 : 1, cursor: isUploading ? 'wait' : 'pointer' }}
      >
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          {isUploading ? (
             <Loader className="upload-icon" size={32} color="var(--primary)" style={{ animation: 'spin 2s linear infinite' }} />
          ) : uploadStatus === 'success' ? (
             <CheckCircle className="upload-icon" size={32} color="var(--success)" />
          ) : (
             <UploadCloud className="upload-icon" size={32} color="var(--primary)" />
          )}
        </div>
        
        <div className="upload-text" style={{ marginTop: '0.5rem' }}>
          {isUploading ? (
            'Uploading & Indexing...'
          ) : uploadStatus === 'success' ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
              <span className="text-success" style={{ fontWeight: '600' }}>Upload Complete!</span>
              <span style={{ fontSize: '0.75rem', opacity: 0.8 }}>Your document is ready.</span>
            </div>
          ) : uploadStatus === 'error' ? (
            <span className="text-error">Upload Failed. Try again.</span>
          ) : (
            <>
              <strong>Click to upload</strong> document<br/>
              <span style={{ fontSize: '0.75rem' }}>PDF, DOCX, TXT</span>
            </>
          )}
        </div>
        
        <button 
          className="upload-btn" 
          disabled={isUploading}
          onClick={resetAndUpload}
          style={{ marginTop: uploadStatus === 'success' ? '0.75rem' : '1rem' }}
        >
          {isUploading ? 'Processing...' : uploadStatus === 'success' ? 'Upload Another File' : 'Select File'}
        </button>
      </div>

      <style>{`
        @keyframes spin { 100% { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}
