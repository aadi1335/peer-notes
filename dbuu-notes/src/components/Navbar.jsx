import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import UploadIcon from '@mui/icons-material/Upload';
import HomeIcon from '@mui/icons-material/Home';
import "../css/navbar.css"

const Navbar = () => {
  const location = useLocation();

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <div className="navbar-toolbar">
          <MenuBookIcon className="navbar-icon" />
            
          <Link to="/" className="navbar-title">
            PEER_NOTES
          </Link>

          <div className="navbar-buttons">
            <Link 
              to="/"
              className={`navbar-button ${location.pathname === '/' ? 'active' : ''}`}
            >
              <HomeIcon className="navbar-button-icon" />
              Home
            </Link>
            
            <Link 
              to="/upload"
              className={`navbar-button ${location.pathname === '/upload' ? 'active' : ''}`}
            >
              <UploadIcon className="navbar-button-icon" />
              Upload Notes
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;