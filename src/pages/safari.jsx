import React, { useEffect } from 'react';
import Header from '../components/header-main';
import HeroSafari from '../components/HeroSafari';
import Footer from '../components/footer';
import {
  SafariAssuranceDiagram,
  MoonLanderScenarioDiagram,
  SafariArchDiagram,
  NominalVsAdversarialDiagram,
  SafariMdpDiagram,
  DrlSatPipelineDiagram,
  RocketKinematicsDiagram,
  SensorFusionDiagram,
  SafariNnArchDiagram,
} from '../components/diagrams/SafariDiagrams';
import './aspen.css';

const Safari = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="project-page safari-page">
      <Header />

      <article className="project-article">
        <header className="project-hero">
          <h1 className="project-title">AI-SAFARI</h1>
          <p className="project-subtitle">
            A simulation testbed to evaluate the security and robustness of trained
            reinforcement learning models.
          </p>

          <div className="project-hero-model">
            <HeroSafari width={680} height={420} />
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
            With AI becoming a bigger part of government engineering systems, there is an
            urgent need to test the security of trained models. Many parts of those
            systems are powered by reinforcement learning policies, which can be
            susceptible to adversarial attacks.
          </p>
          <p>
            Being able to train a model and then attack it to uncover its weaknesses
            provides crucial insight for building safe autonomous systems. That is where
            AI-SAFARI comes in.
          </p>
        </section>

        <section className="project-section">
          <h2 className="project-h2">The Project</h2>
          <p>
            AI-SAFARI stands for <strong>AI Simulation for Assurance Foundations and
            Robust Intelligence</strong>. The goal is to understand weak points of a
            trained policy and discover adversarial attack vectors.
          </p>
          <SafariAssuranceDiagram />
          <p>
            AI-SAFARI provides the frameworks needed to train a policy, attack it, and
            collect the telemetry required to evaluate robustness.
          </p>
        </section>

        <section className="project-section">
          <h2 className="project-h2">Recreating OpenAI&apos;s Moon Lander</h2>
          <p>
            To start building this capability, the team had to choose a scenario to build
            around. Many common benchmarks in the RL community, such as CartPole or Taxi,
            are far too simple to demonstrate to a government sponsor — the scenario
            needed to be realistic and mission-relevant.
          </p>
          <p>
            The team chose OpenAI&apos;s Lunar Lander because it provides a well-understood
            baseline to implement inside the framework while remaining relevant to
            aerospace guidance and offering rich experimentation.
          </p>
          <MoonLanderScenarioDiagram />
        </section>

        <section className="project-section">
          <h2 className="project-h2">Designing the Architecture</h2>
          <p>
            There are two main components of this project: the simulation environment
            needed to train policies and the evaluation toolkit. My role focused
            primarily on the simulation environments and building the data pipelines into
            the evaluation toolkit.
          </p>
          <SafariArchDiagram />
          <p>
            The simulation piece has two modes: the nominal environment that trains the
            agent and the perturbed environment that evaluates the model under
            adversarial attacks.
          </p>
          <NominalVsAdversarialDiagram />
          <p>
            To train agents, we used NVIDIA&apos;s Isaac Sim and Stable-Baselines3&apos;s
            PPO algorithm. Combining these tools, the team designed a custom RL gymnasium
            similar to the one in Project Aspen:
          </p>
          <SafariMdpDiagram />
          <p>
            Once a model has been trained, a user can inject attack vectors onto the
            agent and define experiment parameters via a configuration file. Telemetry
            from the attack is collected and compared across policies using the
            evaluation toolkit.
          </p>
          <DrlSatPipelineDiagram />
        </section>

        <section className="project-section">
          <h2 className="project-h2">Building Moon Lander In 3D</h2>
          <p>
            2D scenarios are not sufficient for realistic sensor modeling, so the first
            step was rebuilding the physics in 3D. Using reference propulsion diagrams,
            rigid-body mechanics, and the NVIDIA articulation API, we created a 3D
            kinematic rocket model:
          </p>
          <RocketKinematicsDiagram />
        </section>

        <section className="project-section">
          <h2 className="project-h2">Sensor Fusion</h2>
          <p>
            Sensor fusion adds perception information beyond the rocket&apos;s kinematic
            state. We mounted a camera to the side of the rocket to assist with landing,
            paired with a downward LiDAR to measure distance to the ground.
          </p>
          <p>
            While sensor fusion adds realism, it also introduces attack surfaces that an
            adversary can exploit — making it ideal for designing targeted experiments to
            see how perturbing each sensor degrades a trained policy.
          </p>
          <SensorFusionDiagram />
        </section>

        <section className="project-section">
          <h2 className="project-h2">Training The Rocket</h2>
          <p>
            To train the rocket to land we used PPO with a continuous action space, using
            the onboard camera feed to guide the vehicle onto the landing pad. We
            combined a CNN with an MLP to fuse visual observations with kinematic state:
          </p>
          <SafariNnArchDiagram />
        </section>

        <section className="project-section">
          <h2 className="project-h2">Attacking The Model</h2>
          <p>
            The next phase of the project was designing experiments to confuse the
            onboard camera using perturbations that were as imperceptible to the naked
            eye as possible.
          </p>
          <p>
            Attack vectors included adding a subtle watermark onto the camera lens,
            altering image filters, and placing a sticker or foreign object on the
            landing pad. Telemetry recorded during each adversarial run was piped
            directly into the evaluation toolkit.
          </p>
        </section>

        <section className="project-section">
          <h2 className="project-h2">Takeaways</h2>
          <p>
            The number one lesson I learned from this project is that machine learning
            models are brittle. Even though our Moon Lander scenario was straightforward,
            small disturbances to the camera feed quickly sent the rocket out of control.
          </p>
          <p>
            When using digital twins and simulation for autonomy, it is critical to cover
            edge cases so policies are prepared for unexpected inputs. Just as
            importantly, without a dedicated evaluation toolkit it is nearly impossible
            to diagnose why a black-box policy fails — building repeatable adversarial
            test harnesses helps engineers demystify model behavior.
          </p>
        </section>

        <section className="project-section">
          <h2 className="project-h2">Notable Project Outcomes</h2>
          <p>
            AI-SAFARI gave me the opportunity to contribute to internal R&amp;D and
            present our findings across MITRE:
          </p>
          <ul className="project-list">
            <li>Presented at the MITRE R&amp;D Spring Review.</li>
            <li>Presented at the MITRE R&amp;D Fall Review.</li>
          </ul>
        </section>

        <section className="project-section">
          <h2 className="project-h2">Conclusion</h2>
          <p>
            As autonomy becomes a bigger part of critical systems, AI-SAFARI exposed me
            to the importance of AI assurance and the engineering challenges of testing
            learned policies safely.
          </p>
          <p>
            I gained hands-on experience with PyTorch, the NVIDIA Isaac Sim API, and
            adversarial evaluation pipelines, working alongside AI engineers to build and
            stress-test autonomous systems.
          </p>
        </section>
      </article>

      <Footer />
    </div>
  );
};

export default Safari;
