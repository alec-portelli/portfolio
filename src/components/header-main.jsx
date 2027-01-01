import React, { useEffect, useState } from 'react';
import './header-main.css';
import { Link } from 'react-router-dom';
import { useTheme } from '../theme/ThemeContext';
import { setBrowserThemeColor } from '../theme/tokens';

const HeaderMain = ({ hideBrand = false }) => {
  const { theme } = useTheme();
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 12);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setBrowserThemeColor(isScrolled ? theme.accent : theme.bg);
  }, [isScrolled, theme]);

  const openEmailApplication = (emailLink) => {
    const link = document.createElement('a');
    link.href = emailLink;
    link.click();
  };

  return (
    <header className={`header-main ${isScrolled ? 'is-scrolled' : ''}`}>
      <div className="header-slot header-slot-left">
        <Link
          to="/"
          className={`header-link header-brand ${hideBrand ? 'is-hidden' : ''}`}
          tabIndex={hideBrand ? -1 : 0}
          aria-hidden={hideBrand}
          onClick={(e) => {
            if (window.location.pathname === '/') {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          }}
        >
          <span className="header-button-main nav-link-btn">Alec Portelli</span>
        </Link>
      </div>

      <nav className="header-slot header-slot-center" aria-label="Primary">
        <Link
          to="/#projects"
          className="header-link"
          onClick={(e) => {
            const el = document.getElementById('projects');
            if (el) {
              e.preventDefault();
              el.scrollIntoView({ behavior: 'smooth' });
            }
          }}
        >
          <button type="button" className="header-button-main nav-link-btn">
            <span>Projects</span>
          </button>
        </Link>

        <Link to="/about" className="header-link">
          <button type="button" className="header-button-main nav-link-btn">
            <span>About</span>
          </button>
        </Link>
      </nav>

      <div className="header-slot header-slot-right">
        <button
          type="button"
          onClick={() => openEmailApplication('mailto:alecportelli@icloud.com')}
          className="header-button-main nav-link-btn"
        >
          <span>Contact</span>
        </button>
      </div>
    </header>
  );
};

export default HeaderMain;
