import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { mockSubjects } from '../data/mockData';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import CloseIcon from '@mui/icons-material/Close';
import InsertDriveFileIcon from '@mui/icons-material/InsertDriveFile';
import SendIcon from '@mui/icons-material/Send';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import DescriptionIcon from '@mui/icons-material/Description';
import '../css/upload-notes.css';

const UploadNotes = () => {
  const navigate = useNavigate();
  const location = useLocation();
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    subjectId: '',
    file: null
  });
  
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploadSuccess, setIsUploadSuccess] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const preselectedSubject = location.state?.subject;

  useEffect(() => {
    if (preselectedSubject) {
      setFormData(prev => ({
        ...prev,
        subjectId: preselectedSubject.id
      }));
    }
  }, [preselectedSubject]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      const validTypes = [
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/zip'
      ];
      if (!validTypes.includes(file.type)) {
        setErrors(prev => ({
          ...prev,
          file: 'Please upload a PDF, Word document, or ZIP file'
        }));
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        setErrors(prev => ({
          ...prev,
          file: 'File size must be less than 10MB'
        }));
        return;
      }
      setFormData(prev => ({
        ...prev,
        file
      }));
      setErrors(prev => ({ ...prev, file: '' }));
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    
    const file = e.dataTransfer.files[0];
    if (file) {
      const inputEvent = { target: { files: [file] } };
      handleFileSelect(inputEvent);
    }
  };

  const removeFile = () => {
    setFormData(prev => ({
      ...prev,
      file: null
    }));
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.title.trim()) newErrors.title = 'Title is required';
    if (!formData.description.trim()) newErrors.description = 'Description is required';
    if (!formData.subjectId) newErrors.subjectId = 'Please select a subject';
    if (!formData.file) newErrors.file = 'Please select a file to upload';
    return newErrors;
  };

  // ✅ UPDATED REAL UPLOAD LOGIC
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const formErrors = validateForm();
    if (Object.keys(formErrors).length > 0) {
      setErrors(formErrors);
      return;
    }
    
    setIsSubmitting(true);
    setUploadProgress(0);

    const realFormData = new FormData();
    realFormData.append("file", formData.file);
    realFormData.append("title", formData.title);
    realFormData.append("description", formData.description);
    realFormData.append("subjectId", formData.subjectId);

    try {
      const xhr = new XMLHttpRequest();
      xhr.open("POST", "http://localhost:3000/api/upload");

      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) {
          const percent = Math.round((event.loaded / event.total) * 100);
          setUploadProgress(percent);
        }
      };

      xhr.onload = () => {
        if (xhr.status === 200) {
          setIsUploadSuccess(true);
          setIsSubmitting(false);

          setFormData({
            title: '',
            description: '',
            subjectId: preselectedSubject?.id || '',
            file: null
          });
        } else {
          alert("Upload failed!");
          setIsSubmitting(false);
        }
      };

      xhr.onerror = () => {
        alert("Network error during file upload.");
        setIsSubmitting(false);
      };

      xhr.send(realFormData);

    } catch (error) {
      alert("Unexpected error: " + error.message);
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setFormData({
      title: '',
      description: '',
      subjectId: preselectedSubject?.id || '',
      file: null
    });
    setErrors({});
    setIsUploadSuccess(false);
  };

  const getFileIcon = (fileName) => {
    if (!fileName) return '📎';
    const ext = fileName.split('.').pop().toLowerCase();
    switch (ext) {
      case 'pdf': return '📄';
      case 'doc':
      case 'docx': return '📝';
      case 'zip':
      case 'rar': return '📦';
      default: return '📎';
    }
  };

  const formatFileSize = (bytes) => {
    if (!bytes) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  if (isUploadSuccess) {
    const uploadedSubject = mockSubjects.find(s => s.id === formData.subjectId);
    
    return (
      <div className="upload-container">
        <div className="upload-content">
          <div className="success-message">
            <CheckCircleIcon className="success-icon" />
            <h3 className="success-title">Upload Successful!</h3>
            <p className="success-details">
              Your notes have been successfully uploaded.
            </p>
            <div className="success-actions">
              <button 
                className="submit-button" 
                onClick={() => navigate(`/subject/${formData.subjectId}`)}
                style={{ background: '#1976d2' }}
              >
                <DescriptionIcon />
                View Subject Notes
              </button>
              <button 
                className="cancel-button" 
                onClick={handleReset}
              >
                Upload Another
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="upload-container">
      <div className="upload-content">
        <div className="upload-header">
          <h1 className="upload-title">Upload Notes</h1>
          <p className="upload-subtitle">
            Share your study materials with other students.
          </p>
        </div>

        <div className="upload-card">
          <form onSubmit={handleSubmit} className="upload-form">

            {/* TITLE */}
            <div className="form-group">
              <label className="form-label">Note Title *</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                placeholder="Enter a descriptive title"
                className={`form-input ${errors.title ? 'error' : ''}`}
                disabled={isSubmitting}
              />
              {errors.title && <span className="error-message">{errors.title}</span>}
            </div>

            {/* DESCRIPTION */}
            <div className="form-group">
              <label className="form-label">Description *</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                placeholder="Describe the contents"
                className={`form-input form-textarea ${errors.description ? 'error' : ''}`}
                disabled={isSubmitting}
              />
              {errors.description && <span className="error-message">{errors.description}</span>}
            </div>

            {/* SUBJECT */}
            <div className="form-group">
              <label className="form-label">Subject *</label>
              <select
                name="subjectId"
                value={formData.subjectId}
                onChange={handleInputChange}
                className={`form-input form-select ${errors.subjectId ? 'error' : ''}`}
                disabled={isSubmitting || !!preselectedSubject}
              >
                <option value="">Select a subject</option>
                {mockSubjects.map(subject => (
                  <option key={subject.id} value={subject.id}>
                    {subject.code} - {subject.name}
                  </option>
                ))}
              </select>
              {errors.subjectId && <span className="error-message">{errors.subjectId}</span>}
            </div>

            {/* FILE UPLOAD */}
            <div className="form-group">
              <label className="form-label">Notes File *</label>

              {!formData.file ? (
                <div 
                  className={`file-upload-area ${dragOver ? 'drag-over' : ''}`}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                >
                  <CloudUploadIcon className="file-upload-icon" />
                  <div className="file-upload-text">Drag & drop your file here</div>
                  <div className="file-upload-subtext">or click to browse</div>

                  <button 
                    type="button" 
                    className="file-upload-button"
                    onClick={() => document.getElementById('file-input').click()}
                  >
                    Browse Files
                  </button>

                  <p style={{ fontSize: '0.8rem', color: '#666', marginTop: '1rem' }}>
                    Supported: PDF, DOC, DOCX, ZIP • Max size: 10MB
                  </p>

                  <input
                    id="file-input"
                    type="file"
                    onChange={handleFileSelect}
                    className="file-input"
                    accept=".pdf,.doc,.docx,.zip"
                    disabled={isSubmitting}
                  />
                </div>
              ) : (
                <div className="selected-file">
                  <div className="file-info">
                    <div className="file-icon">{getFileIcon(formData.file.name)}</div>
                    <div className="file-details">
                      <h4>{formData.file.name}</h4>
                      <p>{formatFileSize(formData.file.size)}</p>
                    </div>
                  </div>
                  <button 
                    type="button" 
                    className="remove-file"
                    onClick={removeFile}
                    disabled={isSubmitting}
                  >
                    <CloseIcon style={{ fontSize: '1rem' }} />
                  </button>
                </div>
              )}
              
              {errors.file && <span className="error-message">{errors.file}</span>}
            </div>

            {/* PROGRESS BAR */}
            {isSubmitting && (
              <div className="upload-progress">
                <div className="progress-bar">
                  <div 
                    className="progress-fill" 
                    style={{ width: `${uploadProgress}%` }}
                  ></div>
                </div>
                <div className="progress-text">
                  <span>Uploading...</span>
                  <span>{uploadProgress}%</span>
                </div>
              </div>
            )}

            {/* ACTIONS */}
            <div className="form-actions">
              <button 
                type="submit" 
                className="submit-button" 
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Uploading...' : 'Upload Notes'}
                {!isSubmitting && <SendIcon />}
              </button>

              <button 
                type="button" 
                className="cancel-button"
                onClick={() => navigate(-1)}
                disabled={isSubmitting}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default UploadNotes;
