import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import './App.css';

import Header from './components/header-main';
import HeroDrone from './components/HeroDrone';
import ProjectShowcase from './components/ProjectShowcase';
import Footer from './components/footer';

function App() {
  const [isExploded, setIsExploded] = useState(false);
  const location = useLocation();

  const scrollToProjects = () => {
    const el = document.getElementById('projects');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  useEffect(() => {
    if (location.hash === '#projects') {
      const el = document.getElementById('projects');
      if (el) {
        el.scrollIntoView({ behavior: 'auto' });
      }
    }
  }, [location.hash]);

  return (
    <div className="App">
      <Header hideBrand={isExploded} />

      <div className={`text-anim ${isExploded ? 'is-exploded' : ''}`}>
        <div className="hero-side hero-side-left" aria-hidden={!isExploded}>
          <span className="hero-caption">Alec Portelli</span>
        </div>

        <div className='hero-drone-wrap'>
          <HeroDrone
            width={640}
            height={580}
            dotSize={2}
            elevation={35.264}
            rotationSpeed={9}
            explodeDurationMs={1400}
            onExplodeChange={setIsExploded}
            onDroneClick={scrollToProjects}
          />
        </div>

        <div className="hero-side hero-side-right" aria-hidden={!isExploded}>
          <span className="hero-caption">Engineer @ Arena Physica</span>
        </div>
      </div>

      {/* Projects Section */}
      <ProjectShowcase />

      <Footer />
    </div>
  );
}

export default App;
