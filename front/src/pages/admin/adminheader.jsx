import React from "react";
import { Link } from "react-router-dom";
// Make sure CSS is in a separate file

const Header = () => {
  return (
    <header>
      <div className="Aheader">
        <div className="logo-section">
          <img src="/TMS.png" alt="logo" className="image" />
          
        </div>
        
        <ul className="nav-links">
          <li><Link to="/admin-dashboard">Dashboard</Link></li>
          <li><Link to="/admincustomer">Customer</Link></li>
          <li><Link to="/adminproperties">Properties</Link></li>
          <li><Link to="/adminuser">User</Link></li>
          <li><Link to="/adminincident">Incident</Link></li>
          <li><Link to="/adminplayback">Playback</Link></li>
          
        </ul>
      </div>
    </header>
  );
};

export default Header;
