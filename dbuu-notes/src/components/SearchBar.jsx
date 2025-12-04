import React, { useState } from 'react';
import SearchIcon from '@mui/icons-material/Search';
import '../css/searchbar.css';

const SearchBar = ({ onSearch }) => {
  const [searchTerm, setSearchTerm] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      onSearch(searchTerm.trim());
    }
  };

  const handleQuickSearch = (term) => {
    setSearchTerm(term);
    onSearch(term);
  };

  return (
    <div className="search-container">
      <h1 className="search-title">Search Notes and Question papers of previous years...</h1>
      
      <form onSubmit={handleSubmit} className="search-form">
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search for subjects (e.g., CS101, Calculus, Physics...)"
          className="search-input"
        />
        <button type="submit" className="search-button">
          <SearchIcon className="search-button-icon" />
          Search
        </button>
      </form>
    </div>
  );
};

export default SearchBar;