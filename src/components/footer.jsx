import React from 'react';
import { Link } from 'react-router-dom';
import './footer.css';

const Footer = () => {
  function openEmailApplication(emailLink) {
    const link = document.createElement('a');
    link.href = emailLink;
    link.click();
  }

  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-top">
          <div className="footer-cta">
            <div className="footer-heading">Want to make something?</div>
            <button
              type="button"
              onClick={() => openEmailApplication('mailto:alecportelli@icloud.com')}
              className="footer-connect-btn"
            >
              Contact
            </button>
          </div>

          <nav className="footer-links" aria-label="Footer">
            <Link to="/resume" className="footer-link">
              Resume
            </Link>
            <a
              href="https://github.com/alec-portelli"
              target="_blank"
              rel="noopener noreferrer"
              className="footer-link"
            >
              GitHub
            </a>
            <a
              href="https://www.linkedin.com/in/alec-portelli/"
              target="_blank"
              rel="noopener noreferrer"
              className="footer-link"
            >
              LinkedIn
            </a>
          </nav>
        </div>

        <div className="footer-bottom">
          <span className="footer-copyright">© 2027 Alec Portelli</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;