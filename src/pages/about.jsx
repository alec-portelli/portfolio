import React, { useEffect } from 'react';
import Header from '../components/header-main';
import Footer from '../components/footer';
import Portrait from '../assets/svg/SelfPort.svg';
import './about.css';

const About = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="about-page">
      <Header />

      <main className="about-content">
        <header className="about-header">
          <h1 className="about-title">About</h1>
          <div className="about-portrait-wrap">
            <img
              src={Portrait}
              alt="Illustrated self-portrait of Alec Portelli"
              className="about-portrait"
            />
          </div>
        </header>

        <section className="about-section">
          <h2 className="about-h2">I&apos;m Alec</h2>
          <p className="about-p">
            and I am currently an engineer at Arena Physica. I help design and build
            platforms to make developing complex hardware systems easy.
          </p>
          <p className="about-p">
            I previously worked at MITRE doing autonomous systems research for the US
            Government, and I&apos;m currently finishing my robotics masters at Johns
            Hopkins.
          </p>
          <p className="about-p">
            I&apos;m always designing or making something. Always. When I&apos;m not at
            work, I&apos;m usually snowboarding 🏂 or cooking 👨‍🍳.
          </p>
        </section>

        <section className="about-section">
          <h2 className="about-h2">Background</h2>

          <div className="about-sub">
            <h3 className="about-h3">MITRE</h3>
            <p className="about-p">
              Before Arena, I spent four years as a robotics engineer at The MITRE
              Corporation doing autonomous systems research for the US Government.
            </p>
            <p className="about-p">
              I led the development of a robotics testbed for the Navy using NVIDIA
              Omniverse, giving demos to NVIDIA, the Navy, Microsoft, and MITRE
              leadership. Earlier on, I built RF scenario-design and simulation tools used
              by electrical engineers.
            </p>
          </div>

          <div className="about-sub">
            <h3 className="about-h3">Johns Hopkins</h3>
            <p className="about-p">
              I&apos;m currently pursuing my MEng in Robotics at Johns Hopkins University,
              focusing on reinforcement learning, UAV systems, sensor applications, RTOS
              development, and AI for robotics.
            </p>
            <p className="about-p">
              A lot of the projects on this site came directly out of that coursework —
              building real controllers, training agents in simulation, and connecting
              perception to hardware.
            </p>
          </div>
        </section>

        <section className="about-section">
          <h2 className="about-h2">How I Operate</h2>
          <p className="about-p">
            I try to follow a few principles that help me do good work:
          </p>

          <div className="about-sub">
            <h3 className="about-h3">Staying Curious</h3>
            <p className="about-p">
              I love picking up new skills, and engineering never runs out of new tools
              and problems to dig into.
            </p>
            <p className="about-p">
              What draws me to robotics is how interdisciplinary it is — on any given
              week, I&apos;m pulling from computer science, mechanical / electrical
              engineering, and cognitive science.
            </p>
            <p className="about-p">
              I never shy away from ambiguity. Being able to learn on the fly is the most
              important skill an engineer can have.
            </p>
          </div>

          <div className="about-sub">
            <h3 className="about-h3">Communication</h3>
            <p className="about-p">
              Even though most of my work is technical, I look for every chance to share
              my ideas with others.
            </p>
            <p className="about-p">
              I jump at opportunities to give demos, presentations, and tech talks on what
              I&apos;m building.
            </p>
            <p className="about-p">
              Putting my work out there — and getting candid feedback from more
              experienced engineers — has made me a much better builder.
            </p>
          </div>

          <div className="about-sub">
            <h3 className="about-h3">Speed</h3>
            <p className="about-p">
              Even when I worked for the US government, which has a reputation for moving
              slowly, I always gravitated toward fast-paced, cutting-edge projects.
            </p>
            <p className="about-p">
              Engineering is an iterative process, and building something genuinely new
              takes a lot of tight loops.
            </p>
            <p className="about-p">
              Making a real impact requires speed — trying something, learning fast, and
              keeping the momentum going.
            </p>
          </div>
        </section>

        <section className="about-section">
          <h2 className="about-h2">Contact Me</h2>
          <p className="about-p">
            If you have any other questions or would just like to reach out, feel free to
            email me at alecportelli@icloud.com.
          </p>
          <p className="about-p">
            The links to my most updated resume and LinkedIn are right below at the bottom
            right of the page.
          </p>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default About;
