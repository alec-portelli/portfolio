import React, { useEffect } from 'react';
import Header from '../components/header-main';
import HeroAuv from '../components/HeroAuv';
import Footer from '../components/footer';
import {
  AspenVennDiagram,
  AspenArchDiagram,
  FossenEquationDiagram,
  UuvSonarDiagram,
  RosTeleopDiagram,
  RosOctoDiagram,
  AspenPolicyDiagram,
  ParallelTrainingDiagram,
  C2ArchDiagram,
} from '../components/diagrams/AspenDiagrams';
import './aspen.css';

const Aspen = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="project-page aspen-page">
      <Header />

      <article className="project-article">
        <header className="project-hero">
          <h1 className="project-title">Aspen</h1>
          <p className="project-subtitle">
            Training UUVs to execute missions with AI, digital twins, and high-fidelity
            physics simulations.
          </p>

          <div className="project-hero-model">
            <HeroAuv width={680} height={440} dotSize={2} />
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
          <h2 className="project-h2">The Premise</h2>
          <p>
            AI is evolving at lightning speed. With all of the recent advancements, it is
            critical that the US Government has an autonomy stack that is completely
            state-of-the-art.
          </p>
          <p>
            But there are many challenges when integrating AI into existing frameworks.
            How do engineers know if AI algorithms are ready to be deployed for real-life
            situations? Can AI actually solve the problems that high-ranking officials
            want it to solve? How can this development be done in a time- and
            cost-effective way?
          </p>
          <p>
            The government is looking for answers to all of these questions. That is where
            Project Aspen comes in.
          </p>
        </section>

        <section className="project-section">
          <h2 className="project-h2">The Challenge</h2>
          <p>
            Adding autonomy to unmanned vehicles is an area of interest for the
            government. However, many unmanned vehicles do not come with built-in
            autonomous capabilities. To figure out how to add autonomy to pre-existing
            UUVs, MITRE formed Project Aspen.
          </p>
          <p>
            The project objective is straightforward: how can we use AI to train a UUV to
            execute real-life missions completely autonomously?
          </p>
        </section>

        <section className="project-section">
          <h2 className="project-h2">The Approach</h2>
          <p>
            Digital twin technology is on the rise as much as AI, and the two go hand in
            hand.
          </p>
          <p>
            With breakthroughs in GPU hardware, the clear choice was to build
            high-fidelity digital twins of the UUV and the training environments, model
            the physics, and then conduct the machine learning.
          </p>
          <AspenVennDiagram />
        </section>

        <section className="project-section">
          <h2 className="project-h2">An AI Gym For UUVs</h2>
          <p>
            I played a large role in designing the deep reinforcement learning (DRL)
            simulation testbed that trains and tests our UUV models.
          </p>
          <p>
            The testbed is designed to train and evaluate DRL algorithms within
            adversarial environments.
          </p>
          <p>
            Aspen partnered with NVIDIA to leverage their high-end GPU hardware and
            optimized software, Isaac Sim. Isaac Sim produces photorealistic graphics
            which serve as high-quality synthetic data — key for creating robust DRL
            models.
          </p>
          <AspenArchDiagram />
        </section>

        <section className="project-section">
          <h2 className="project-h2">UUV Modeling and Simulation</h2>
          <p>
            To get the AI model to accurately control the UUV, a high-fidelity physics
            model is necessary.
          </p>
          <p>
            I worked with acoustic and hydrodynamic experts to build a 6-DOF Python UUV
            physics model that interacts with the Isaac Sim API. We built off existing UUV
            models to create our own tailored for GNC applications.
          </p>
          <p>
            The math model for the UUV is based on Fossen&apos;s equations of motion:
          </p>
          <FossenEquationDiagram />
          <p>
            The model accounts for added mass, a linear and quadratic damping matrix for
            hydrodynamic drag, and a restoring forces and moments matrix. All of these
            terms build a high-fidelity model suitable for realistic simulation.
          </p>
          <p>
            Isaac Sim also includes a sensor package attached to the UUV 3D model. UUVs
            are often equipped with side-scan sonars and fathometers. To simulate those
            sensors, we used a LiDAR sensor module and applied a convolution to the
            raycast to mimic underwater signal propagation. While early-stage, the
            prototype showed promising results.
          </p>
          <UuvSonarDiagram />
          <p>
            Another critical component when building physics models is unit testing. I
            wrote a UUV test framework used to validate all of the physics and rotation
            math inside the vehicle model.
          </p>
        </section>

        <section className="project-section">
          <h2 className="project-h2">Advanced Autonomy With ROS 2</h2>
          <p>
            No robot project is complete without ROS. We selected ROS 2 for its wide
            variety of capabilities, including Nav2 for SLAM, OctoMap, and built-in
            control algorithms.
          </p>
          <p>
            Integrating ROS 2 into our existing architecture was straightforward. Isaac
            Sim provides a ROS 2 bridge that allows nodes to publish and subscribe to
            information during the simulation.
          </p>
          <p>
            Because our physics model exposes control inputs, we connected those inputs to
            a teleop node so the vehicle can be controlled directly through ROS 2.
          </p>
          <RosTeleopDiagram />
          <p>
            We also included a 3D model of the UUV and the bathymetry in OctoMap. ROS
            subscribes to the LiDAR simulation within Isaac Sim to build a voxel map of
            the terrain in real time.
          </p>
          <RosOctoDiagram />
          <p>
            This voxel map can be used for SLAM and gives the AI model another level of
            high-fidelity information to make better-informed decisions.
          </p>
        </section>

        <section className="project-section">
          <h2 className="project-h2">Training The UUV</h2>
          <p>
            With all of the foundational pieces in place, the next phase is training the
            UUV.
          </p>
          <p>
            Reinforcement learning is the method of choice because it is best suited for
            robotics and control. We use PPO (Proximal Policy Optimization), the current
            state-of-the-art for robotic control across both continuous and discrete
            action spaces.
          </p>
          <p>
            For many of our use cases, both continuous and discrete action spaces are used
            together, which adds a layer of sophistication to the neural network design.
          </p>
          <AspenPolicyDiagram />
        </section>

        <section className="project-section">
          <h2 className="project-h2">Large-Scale Reinforcement Learning</h2>
          <p>
            Aspen&apos;s partnership with NVIDIA gave us access to world-class compute.
            Using GPU clusters for faster training and more robust models makes it
            significantly easier to iterate and test algorithms when results come back
            quickly.
          </p>
          <p>
            The team also designed everything so model training can run in parallel.
            Parallel training environments with domain randomization prevent agents from
            overfitting to a single environment or task.
          </p>
          <ParallelTrainingDiagram />
          <p>
            This gives engineers confidence that when the model is deployed to hardware,
            it can handle whatever environment it encounters. A brittle AI model that only
            works in one narrow condition is useless.
          </p>
        </section>

        <section className="project-section">
          <h2 className="project-h2">Full-Stack Development And Distributed Systems</h2>
          <p>
            End users need to be able to interact with the autonomy in real time. Aspen
            quickly developed a need for a command-and-control system that lets operators
            understand telemetry from the simulation and evaluate the trained algorithms.
          </p>
          <p>
            I built a web application using Node, React.js, and Three.js that streams data
            from Isaac Sim in real time and visualizes it in 3D. Thanks to the
            project&apos;s hardware resources, multiple machines were connected to form a
            modern distributed system:
          </p>
          <C2ArchDiagram />
          <p>
            Many of our sponsors want to see the developed autonomy run live. The UI
            provides the insight an operator needs to make informed decisions at runtime —
            turning a black-box simulation into an interactive autonomy platform.
          </p>
          <p>
            Effectively distributing data across hardware sources is a core capability for
            Aspen. Being able to build, run, and analyze autonomy in simulation enables
            much faster iteration by keeping end users in the loop.
          </p>
        </section>

        <section className="project-section">
          <h2 className="project-h2">Leadership Opportunities</h2>
          <p>
            Aspen gave me extensive experience with live demos, presentations, and
            technical leadership:
          </p>
          <ul className="project-list">
            <li>Presented project work at I/ITSEC 2023.</li>
            <li>
              Performed multiple live demos for autonomy leaders at NVIDIA, Microsoft, the
              U.S. Navy, and MITRE.
            </li>
            <li>
              Presented project work to MITRE&apos;s CEO and CTO during a digital twin
              showcase.
            </li>
            <li>Created DoD demo content for NVIDIA using Isaac Sim.</li>
            <li>
              Demonstrated Aspen at a MITRE tech talk with over 100 attendees.
            </li>
            <li>
              Led hands-on training workshops to help teammates get up to speed with Isaac
              Sim.
            </li>
          </ul>
        </section>

        <section className="project-section">
          <h2 className="project-h2">Notable Project Outcomes</h2>
          <p>My work on Aspen contributed to several major milestones:</p>
          <ul className="project-list">
            <li>
              Direct quote from an NVIDIA executive:{' '}
              <em>
                &ldquo;MITRE&apos;s Aspen work is the most advanced use of NVIDIA Isaac
                Sim across the DoD.&rdquo;
              </em>
            </li>
            <li>
              The Aspen autonomy framework was selected to host a government UUV
              autonomy challenge.
            </li>
            <li>
              Secured six months of additional project funding directly from live demo
              outcomes.
            </li>
          </ul>
        </section>

        <section className="project-section">
          <h2 className="project-h2">Conclusion</h2>
          <p>
            Working on Aspen was a career-defining experience. I got to tackle
            cutting-edge robotics and simulation problems, and I learned firsthand how
            much clear communication matters during high-stakes demos and presentations.
          </p>
        </section>
      </article>

      <Footer />
    </div>
  );
};

export default Aspen;
