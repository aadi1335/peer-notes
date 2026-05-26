import React, { useState, useEffect } from 'react';
import SearchBar from '../components/SearchBar';
import SubjectCard from '../components/SubjectCard';
import { api } from '../api/api'; // Make sure you have this import
import StarIcon from '@mui/icons-material/Star';
import SearchOffIcon from '@mui/icons-material/SearchOff';
import '../css/home.css';
import bg from '../assets/bg/img (1).jpg';
import bg1 from '../assets/bg/img (2).png';
import bg2 from '../assets/bg/img (3).png';
import bg3 from '../assets/bg/img (4).png';
import bg4 from '../assets/bg/img (5).jpg';



const Home = () => {
  const [background, setBackground] = useState(bg);
  const [searchQuery, setSearchQuery] = useState('');
  const [subjects, setSubjects] = useState([]);
  const [filteredSubjects, setFilteredSubjects] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchResults, setSearchResults] = useState(null); // For search results

  useEffect(() => {
    const bgImages = [bg, bg1, bg2, bg3, bg4];
    const bgfinal = bgImages[Math.floor(Math.random() * bgImages.length)];
    setBackground(bgfinal);
  }, [])

  useEffect(() => {
    const fetchData = async () => {
      const ans = await fetch("http://localhost:3000/api/subjects");
      const data = ans.json();
      console.log("Data: ", data);
    }

    fetchData();
  }, [])

  // Load all subjects on initial load
  useEffect(() => {
    const loadAllSubjects = async () => {
      setIsLoading(true);
      try {
        const result = await api.getSubjects();
        if (result.ok) {
          setSubjects(result.subjects);
          setFilteredSubjects(result.subjects); // Show all subjects by default
        }
      } catch (error) {
        console.error('Error loading subjects:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadAllSubjects();
  }, []);

  // Handle search
  const handleSearch = async (query) => {
    setIsLoading(true);
    setSearchQuery(query);
    
    if (!query.trim()) {
      // If search is empty, show all subjects
      setFilteredSubjects(subjects);
      setSearchResults(null);  
      setIsLoading(false);
      return;
    }

    try {
      const result = await api.search(query);
      if (result.ok) {
        // Store search results
        setSearchResults(result);
        
        // Show search results (subjects that match)
        if (result.subjects && result.subjects.length > 0) {
          setFilteredSubjects(result.subjects);
        } else {
          // If no subjects found in search, show empty
          setFilteredSubjects([]);
        }
      }
    } catch (error) {
      console.error('Error searching:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Get featured subjects (most notes)
  const featuredSubjects = [...subjects]
    .sort((a, b) => b.notesCount - a.notesCount)
    .slice(0, 3);

  return (
    <div className="home-container">

      <div className="hero">
        <img src={background} alt="Hero Image" id="random"/>
      </div>
      <div className="glass">
        
      </div>
      <div className="home-content">
        <div className="search-section">
          <SearchBar onSearch={handleSearch} />
        </div>
        <div className="subjects-section">
          <h2 className="section-title">
            {searchQuery 
              ? `Search Results for "${searchQuery}"` 
              : 'All Available Subjects'}
          </h2>
          
          {isLoading ? (
            <div className="loading-container">
              <div className="loading-spinner"></div>
            </div>
          ) : filteredSubjects.length > 0 ? (
            <div className="subjects-list">
              {filteredSubjects.map((subject) => (
                <SubjectCard key={subject.id} subject={subject} />
              ))}
            </div>
          ) : (
            <div className="no-results">
              <div className="no-results-icon">
                <SearchOffIcon style={{ fontSize: '4rem' }} />
              </div>
              <h3 className="no-results-title">
                {searchQuery ? 'No subjects found' : 'No subjects available'}
              </h3>
              <p className="no-results-message">
                {searchQuery 
                  ? 'Try searching with different keywords'
                  : 'Check back later for subjects'}
              </p>
            </div>
          )}
        </div>

        {!searchQuery && featuredSubjects.length > 0 && (
          <div className="featured-subjects">
            <div className="featured-title">
              <StarIcon className="featured-icon" />
              <span>Popular Subjects</span>
            </div>
            <div className="subjects-list">
              {featuredSubjects.map((subject) => (
                <SubjectCard key={subject.id} subject={subject} />
              ))}
            </div>
          </div>
        )}

        <div className="home-footer">
          <p>
            {searchQuery 
              ? `Found ${filteredSubjects.length} matching subject${filteredSubjects.length !== 1 ? 's' : ''}`
              : `Showing all ${filteredSubjects.length} subject${filteredSubjects.length !== 1 ? 's' : ''}`
            }
          </p>
          {searchResults && searchResults.notes && (
            <p style={{ fontSize: '0.9rem', marginTop: '0.5rem', color: '#666' }}>
              Also found {searchResults.notes.length} note{searchResults.notes.length !== 1 ? 's' : ''} in your search
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Home;