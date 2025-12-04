import React from 'react';
import { useNavigate } from 'react-router-dom';
import DescriptionIcon from '@mui/icons-material/Description';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import '../css/subject-card.css';

const SubjectCard = ({ subject }) => {
  const navigate = useNavigate();

  const handleViewNotes = () => {
    navigate(`/subject/${subject.id}`, { 
      state: { subject }
    });
  };

  return (
    <div className="subject-card" onClick={handleViewNotes}>
      <div className="subject-card-header">
        <div>
          <div className="subject-icon">{subject.icon || '📚'}</div>
          <span className="subject-code">{subject.code}</span>
        </div>
      </div>
      
      <h3 className="subject-name">{subject.name}</h3>
      <p className="subject-description">{subject.description}</p>
      
      <div className="subject-footer">
        <div className="subject-notes-count">
          <DescriptionIcon style={{ fontSize: '1rem', color: '#666' }} />
          <span>Notes:</span>
          <span className="notes-count-badge">{subject.notesCount}</span>
        </div>
        
        <button className="view-notes-button" onClick={handleViewNotes}>
          View Notes
        </button>
      </div>
    </div>
  );
};

export default SubjectCard;