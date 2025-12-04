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
          <li><Link to="/customer-dashboard">Dashboard</Link></li>
          <li><Link to="/customerincident">Incident</Link></li>
          <li><Link to="/customerplayback">Playback</Link></li>
          
        </ul>
      </div>
    </header>
  );
};

export default Header;
