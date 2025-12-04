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
                    <li><Link to="/supervisor-dashboard">Dashboard</Link></li>  
                    <li><Link to="/supervisorincident">Incident</Link></li>
                    <li><Link to="/supervisorplayback">Playback</Link></li>
                    
                </ul>
            </div>
        </header>
    );
}   ;
export default Header;