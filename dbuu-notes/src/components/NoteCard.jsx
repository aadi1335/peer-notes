// Update src/components/NoteCard.jsx
import React from 'react';
import DownloadIcon from '@mui/icons-material/Download';
import InsertDriveFileIcon from '@mui/icons-material/InsertDriveFile';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import StorageIcon from '@mui/icons-material/Storage';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import { api } from '../api/api'; // Add this import
import '../css/note-card.css'

const NoteCard = ({ note }) => {
  const handleDownload = async () => {
    try {
      // Increment download count
      await api.incrementDownload(note.id);
      
      // Create a temporary anchor element for download
      const link = document.createElement('a');
      link.href = note.fileUrl;
      link.download = note.fileName || 'notes';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      // Refresh the note to update download count
      // You might want to update parent component state here
    } catch (error) {
      console.error('Error downloading:', error);
      alert('Error downloading file. Please try again.');
    }
  };

  const getFileType = (fileName) => {
    if (!fileName) return 'File';
    const ext = fileName.split('.').pop().toLowerCase();
    switch (ext) {
      case 'pdf': return 'PDF';
      case 'doc': return 'DOC';
      case 'docx': return 'DOCX';
      case 'zip': return 'ZIP';
      default: return 'File';
    }
  };

  const formatFileSize = (bytes) => {
    if (!bytes) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  return (
    <div className="note-card">
      <div className="note-header">
        <h4 className="note-title">{note.title}</h4>
        <span className="note-type-badge">{getFileType(note.fileName)}</span>
      </div>
      
      <p className="note-description">{note.description}</p>
      
      <div className="note-info">
        <div className="note-meta">
          <div className="note-meta-item">
            <InsertDriveFileIcon className="meta-icon" />
            <span>{note.fileName}</span>
          </div>
          <div className="note-meta-item">
            <StorageIcon className="meta-icon" />
            <span>{formatFileSize(note.fileSize)}</span>
          </div>
          <div className="note-meta-item">
            <CalendarTodayIcon className="meta-icon" />
            <span>{note.uploadDate}</span>
          </div>
        </div>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div className="download-count">
            <TrendingUpIcon style={{ fontSize: '0.9rem' }} />
            {note.downloadCount || 0}
          </div>
          
          <button className="download-button" onClick={handleDownload}>
            <DownloadIcon className="download-icon" />
            Download
          </button>
        </div>
      </div>
    </div>
  );
};

export default NoteCard;