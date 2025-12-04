// Update src/pages/SubjectNotes.jsx
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import NoteCard from '../components/NoteCard';
import { api } from '../api/api'; // Add this import
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import UploadIcon from '@mui/icons-material/Upload';
import NoteAddIcon from '@mui/icons-material/NoteAdd';
import DescriptionIcon from '@mui/icons-material/Description';
import '../css/subject-note.css';

const SubjectNotes = () => {
  const { subjectId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [subject, setSubject] = useState(null);
  const [notes, setNotes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadSubjectAndNotes = async () => {
      setIsLoading(true);
      try {
        // Get all subjects to find this one
        const subjectsResult = await api.getSubjects();
        if (subjectsResult.ok) {
          const foundSubject = subjectsResult.subjects.find(s => s.id === subjectId);
          if (foundSubject) {
            setSubject(foundSubject);
            
            // Get notes for this subject
            const notesResult = await api.getNotesBySubject(subjectId);
            if (notesResult.ok) {
              setNotes(notesResult.notes);
            }
          } else {
            navigate('/');
          }
        }
      } catch (error) {
        console.error('Error loading subject notes:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadSubjectAndNotes();
  }, [subjectId, navigate]);

  const handleUploadClick = () => {
    navigate('/upload', { state: { subject } });
  };

  const calculateStats = () => {
    const totalDownloads = notes.reduce((sum, note) => sum + (note.downloadCount || 0), 0);
    const totalSize = notes.reduce((sum, note) => {
      const size = note.fileSize ? note.fileSize / (1024 * 1024) : 0; // Convert to MB
      return sum + size;
    }, 0);
    
    // Find most recent note
    const recentNote = notes.sort((a, b) => 
      new Date(b.uploadTime || b.uploadDate) - new Date(a.uploadTime || a.uploadDate)
    )[0];
    
    return { totalDownloads, totalSize, recentNote };
  };

  const stats = calculateStats();

  if (isLoading) {
    return (
      <div className="subject-notes-container">
        <div className="loading-notes">
          <div className="loading-spinner"></div>
        </div>
      </div>
    );
  }

  if (!subject) {
    return (
      <div className="subject-notes-container">
        <div className="empty-notes">
          <DescriptionIcon className="empty-notes-icon" />
          <h3 className="empty-notes-title">Subject not found</h3>
          <p className="empty-notes-message">
            The subject you're looking for doesn't exist.
          </p>
          <button className="back-button" onClick={() => navigate('/')}>
            <ArrowBackIcon className="back-icon" />
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="subject-notes-container">
      <div className="notes-content">
        <div className="notes-header">
          <div>
            <h2 className="notes-count">
              Available Notes
              <span className="notes-count-number">{notes.length}</span>
            </h2>
            <p className="notes-total-size">
              Total size: {stats.totalSize.toFixed(1)} MB
            </p>
          </div>
          
          <button className="upload-notes-button" onClick={handleUploadClick}>
            <UploadIcon className="upload-icon" />
            Upload Notes
          </button>
        </div>

        <div className="notes-list-container">
          {notes.length > 0 ? (
            <>
              {notes.map((note) => (
                <NoteCard key={note.id} note={note} />
              ))}
              
              <div className="notes-stats">
                <div className="stat-item">
                  <div className="stat-value">{notes.length}</div>
                  <div className="stat-label">Total Notes</div>
                </div>
                <div className="stat-item">
                  <div className="stat-value">{stats.totalDownloads}</div>
                  <div className="stat-label">Total Downloads</div>
                </div>
                <div className="stat-item">
                  <div className="stat-value">{stats.totalSize.toFixed(1)} MB</div>
                  <div className="stat-label">Total Size</div>
                </div>
                <div className="stat-item">
                  <div className="stat-value">
                    {stats.recentNote ? new Date(stats.recentNote.uploadTime).toLocaleDateString() : 'N/A'}
                  </div>
                  <div className="stat-label">Last Updated</div>
                </div>
              </div>
            </>
          ) : (
            <div className="empty-notes">
              <NoteAddIcon className="empty-notes-icon" />
              <h3 className="empty-notes-title">No Notes Available</h3>
              <p className="empty-notes-message">
                There are no notes uploaded for {subject.name} yet. 
                Be the first to share your knowledge!
              </p>
              <button className="upload-cta-button" onClick={handleUploadClick}>
                <UploadIcon className="upload-icon" />
                Upload First Note
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SubjectNotes;