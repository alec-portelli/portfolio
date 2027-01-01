// Header.js
import React from 'react';
import './header.css';
import { Link } from 'react-router-dom';

const Header = () => {
  function openEmailApplication(emailLink) {
    var link = document.createElement('a');
    link.href = emailLink;
    link.click();
 }
 
  return (
    <header className="header">
      <div className="section button-container">
        <Link to={`/`}>
          <button className="hover-underline-animation header-button">Alec Portelli</button>
        </Link>
      </div>

      <div className="section button-container"> 
        <Link to={`/#projects`}>
          <button className="hover-underline-animation header-button middle-button">Projects</button>
        </Link>

        <Link to={`/about`}>
          <button className="hover-underline-animation header-button middle-button">About</button>
        </Link>
      </div>

      <div className="section button-container">
        <button onClick={() => openEmailApplication('mailto:alecportelli@icloud.com')} className="header-button right-button">Contact</button>
      </div>
    </header>
  );
}

export default Header;
