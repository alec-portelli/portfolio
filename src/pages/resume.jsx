import React, { useEffect } from 'react';
import Header from '../components/header-main';
import Footer from '../components/footer';
import ResumePdf from '../assets/Alec-Portelli-Resume.pdf';
import ResumeImg from '../assets/Alec-Portelli-Resume.png';
import './resume.css';

export default function Resume() {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="resume-page">
      <Header />

      <main className="resume-stage">
        <div className="resume-sheet-bar">
          <a
            href={ResumePdf}
            download="Alec-Portelli-Resume.pdf"
            className="resume-download-btn"
          >
            Download
          </a>
        </div>

        <div className="resume-paper-sheet">
          <img
            src={ResumeImg}
            alt="Alec Portelli Resume"
            className="resume-sheet-img"
          />
        </div>
      </main>

      <Footer />
    </div>
  );
}
