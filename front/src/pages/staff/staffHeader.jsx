import React from "react";
import { Link } from "react-router-dom";


const Header = () => {
  return (
    <header>
      <div className="Aheader">
        <div className="logo-section">
          <img src="/TMS.png" alt="logo" className="image" />
          
        </div>
        
        <ul className="nav-links">
          <li><Link to="/staff-dashboard">Dashboard</Link></li>
          <li><Link to="/staffincident">Incident</Link></li>
          <li><Link to="/staffplayback">Playback</Link></li>
          
        </ul>
      </div>
    </header>
  );
};

export default Header;
