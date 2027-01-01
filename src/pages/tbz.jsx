import React, { useEffect } from 'react';
import Header from '../components/header-main';
import HeroTrailblazer from '../components/HeroTrailblazer';
import Footer from '../components/footer';
import {
  UnityVennDiagram,
  TrailblazerArchDiagram,
  QuadTreeDiagram,
  MapTileExtrusionDiagram,
  RfJsonPipelineDiagram,
  RadialVelocityDiagram,
  RfFinalCalcDiagram,
  HardwareInterfaceDiagram,
  TrailblazerMvcDiagram,
} from '../components/diagrams/TrailblazerDiagrams';
import './aspen.css';

const Trailblazer = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="project-page tbz-page">
      <Header />

      <article className="project-article">
        <header className="project-hero">
          <h1 className="project-title">Trailblazer</h1>
          <p className="project-subtitle">
            A 3D electronic warfare sandbox built for scenario design, radio emulation,
            and RF simulation.
          </p>

          <div className="project-hero-model">
            <HeroTrailblazer width={720} height={440} />
          </div>

          <div className="project-note">
            <code className="project-note-tag">#NOTE</code>
            <span>
              This case study goes over the high-level engineering concepts of the
              project. I am sharing what I was cleared to share.
            </span>
          </div>
        </header>

        <section className="project-section">
          <h2 className="project-h2">Background</h2>
          <p>
            Many current electronic warfare (EW), radio frequency (RF), and signal
            propagation software packages lack all the tools needed to properly interface
            with hardware.
          </p>
          <p>
            Many RF engineers have to travel to test events, hire pilots and antenna
            operators, and spend lots of time and money because their software is
            inadequate.
          </p>
          <p>
            It is also very common to see these software suites suffer from poor UI
            design, no 3D graphics, and weak rendering capabilities. This hinders
            engineers from effectively visualizing and interpreting complex
            electromagnetic scenarios and data.
          </p>
          <p>
            There is a clear need to build an all-inclusive software package for RF
            engineers.
          </p>
        </section>

        <section className="project-section">
          <h2 className="project-h2">Starting Trailblazer</h2>
          <p>
            At the beginning of 2023, I was asked to help design and develop a software
            suite that can interface with a state-of-the-art channel emulator.
          </p>
          <p>
            I had previous experience with Unity and RF simulation from a prior project,
            so it was a natural fit.
          </p>
          <p>
            The project vision was clear. The project lead needed software where users
            can:
          </p>
          <ul className="project-list">
            <li>Simulate RF physics.</li>
            <li>Use path planning to design and build custom scenarios.</li>
            <li>Import scenarios from other tools.</li>
            <li>Use an intuitive UI to easily complete complex tasks.</li>
            <li>Visualize everything in 3D.</li>
          </ul>
          <p style={{ marginTop: '18px' }}>
            Due to its focus on path planning and being the first software of its kind at
            MITRE, we decided to name the tool Trailblazer.
          </p>
        </section>

        <section className="project-section">
          <h2 className="project-h2">Leveraging Game Engine Technology</h2>
          <p>
            Game engines offer a powerful set of capabilities. Many of the problems
            previously mentioned can be solved by using software such as Unity or Unreal
            because they are optimized for graphics and physics.
          </p>
          <p>
            Furthermore, game engines have rich front-end libraries for UI development,
            making it straightforward to build applications with a great user experience.
          </p>
          <p>
            We chose Unity because of my familiarity with the tool and the depth of
            resources and community support it offers.
          </p>
          <UnityVennDiagram />
        </section>

        <section className="project-section">
          <h2 className="project-h2">Designing The Software Architecture</h2>
          <p>
            Before writing a single line of code, I met with potential end users to figure
            out exactly what features Trailblazer needed to support:
          </p>
          <ul className="project-list">
            <li>3D Terrain Engine</li>
            <li>Database / File I/O</li>
            <li>RF Physics Library</li>
            <li>Interfaces to Hardware</li>
          </ul>
          <p style={{ marginTop: '18px' }}>
            After determining what had to be built, I started designing the software
            architecture. I collaborated with senior engineers to come up with a design
            that is easy to develop, flexible, and scalable.
          </p>
          <TrailblazerArchDiagram />
          <p>
            The focus of the architecture is to bring several decoupled data sources into
            the simulation hub where all visuals and interactions take place. Many games
            and simulation packages have tightly coupled monolithic architectures that do
            not scale. Keeping all data sources modular ensures components can be swapped
            or extended as needed.
          </p>
        </section>

        <section className="project-section">
          <h2 className="project-h2">3D Terrain Engine</h2>
          <p>
            One of the biggest challenges of building Trailblazer was the terrain engine.
            I worked with a senior engineer to design how the world loads terrain in an
            optimized way. The first step was to build a quadtree that splits the world
            into chunks based on where the user is.
          </p>
          <QuadTreeDiagram />
          <p>
            This is the optimal solution because the highest level of resolution does not
            need to be loaded for the entire world at once.
          </p>
          <p>
            Each tile location queried through a web request pulls the OpenStreetMap
            texture and DTED 2 terrain elevation data. The texture is applied to the tile
            and extruded from the DTED 2 height map to build the 3D terrain.
          </p>
          <MapTileExtrusionDiagram />
        </section>

        <section className="project-section">
          <h2 className="project-h2">RF Physics Library</h2>
          <p>
            The core component of Trailblazer is the RF physics simulation. When a user
            designs a scenario with platforms and antennas, Trailblazer runs the math and
            exports a JSON file containing all RF kinematic values at each time step. The
            JSON is then fed into the channel emulator to bring hardware into the loop.
          </p>
          <RfJsonPipelineDiagram />
          <p>
            To compute the simulation, the waypoints, platform velocity at each waypoint,
            and sampling frequency are passed into the RF physics factory, powered by the
            &lsquo;TrailblazerMath&rsquo; DLL.
          </p>
          <p>
            Because the waypoints, velocities, and sampling frequency are known, the
            simulator interpolates position over time. These positions and velocities are
            then used to calculate radial velocity for the antenna simulations.
          </p>
          <RadialVelocityDiagram />
          <p>
            Based on antenna parameters such as frequency, TX or RX role, and antenna
            pattern, the free-space path loss and Doppler shift can finally be computed.
          </p>
          <RfFinalCalcDiagram />
          <p>
            This gives the user all the necessary values to feed directly into the channel
            emulator for hardware-in-the-loop emulation.
          </p>
        </section>

        <section className="project-section">
          <h2 className="project-h2">RF Physics Unit Testing</h2>
          <p>
            If the physics are not accurate, the entire application is useless. To ensure
            high accuracy, I used Unity&apos;s built-in unit test framework to build a
            CI/CD pipeline linked directly to the TrailblazerMath DLL.
          </p>
          <p>
            Whenever changes are made to the DLL, the unit tests automatically run and
            report results, letting the team immediately catch when and why any physics
            calculation regresses.
          </p>
        </section>

        <section className="project-section">
          <h2 className="project-h2">SQLite Database</h2>
          <p>
            Trailblazer gave me the opportunity to dive deep into database design. SQLite
            was the database of choice because it is lightweight and serverless.
          </p>
          <p>
            Designing the schema was tricky because it had to be flexible and scalable at
            the same time. Because Trailblazer supports so many evolving components, a
            relational database made it straightforward to add and remove parts from the
            simulation environment.
          </p>
          <p>
            I used a DAO (Data Access Object) pattern to provide a clean interface to the
            controller in our MVC design, paired with an OOP inheritance hierarchy so the
            data layer stays maintainable, readable, and decoupled from the rest of the
            codebase.
          </p>
        </section>

        <section className="project-section">
          <h2 className="project-h2">Interfaces To Hardware</h2>
          <p>
            Trailblazer interfaces with hardware, such as a channel emulator, through the
            generated JSON file.
          </p>
          <p>
            I wrote code that automatically uploads the generated JSON to the Linux
            machine connected to the hardware, along with <code>.sh</code> launch scripts
            that ingest the JSON and activate the channel emulator to run the scenario
            with hardware-in-the-loop.
          </p>
          <HardwareInterfaceDiagram />
        </section>

        <section className="project-section">
          <h2 className="project-h2">Front End Development</h2>
          <p>
            Once the foundation of Trailblazer was built, the next step was adding a
            polished UI. I collaborated with end users on their workflows and designed a
            wireframe tailored to RF scenario building.
          </p>
          <p>
            The cylinders represent vehicles in the simulation housing antennas. Operators
            can track live state through the side panels and add or edit paths, vehicles,
            and antennas directly.
          </p>
          <p>
            I built the front end from scratch using Unity&apos;s UI API to create a
            reusable Trailblazer UI component library — accelerating development, making
            testing straightforward, and connecting cleanly to the MVC layer that talks to
            the physics module and database.
          </p>
          <TrailblazerMvcDiagram />
        </section>

        <section className="project-section">
          <h2 className="project-h2">Leadership Opportunities</h2>
          <p>
            Working on Trailblazer exposed me to much more than engineering work:
          </p>
          <ul className="project-list">
            <li>Performed multiple demos to RF / EW department chief engineers.</li>
            <li>
              Gave a live tech talk to over 50 RF engineers explaining the software and
              its capabilities.
            </li>
            <li>
              Led live, in-person hardware-in-the-loop demos for U.S. Army and Air Force
              task leads.
            </li>
            <li>
              Managed, mentored, and collaborated with two other software engineers to
              build the terrain engine.
            </li>
          </ul>
        </section>

        <section className="project-section">
          <h2 className="project-h2">Notable Project Outcomes</h2>
          <p>
            In a short period of time, my work on Trailblazer made a major impact at
            MITRE:
          </p>
          <ul className="project-list">
            <li>Deployed software to over 30 RF engineers and counting.</li>
            <li>Formal software deployment to the NSA.</li>
            <li>
              Received over 3 years of continuous project funding from successful demos to
              senior engineers and sponsors.
            </li>
            <li>
              Cut the time needed to build and simulate scenarios by over 300%, increasing
              both productivity and accuracy.
            </li>
          </ul>
        </section>

        <section className="project-section">
          <h2 className="project-h2">Conclusion</h2>
          <p>
            Working on Trailblazer fortified my software engineering skills across
            simulation, unit testing, physics, software architecture,
            hardware-in-the-loop, and full-stack development.
          </p>
          <p>
            I now know what it takes to take an idea for a complex application, design it,
            build it, test it, and deploy it into production.
          </p>
        </section>
      </article>

      <Footer />
    </div>
  );
};

export default Trailblazer;
