import React, { useEffect } from 'react';
import Header from '../components/header-main';
import HeroSwarm from '../components/HeroSwarm';
import Footer from '../components/footer';
import {
  RlPidArchDiagram,
  VoxelWorldDiagram,
  DroneLidarAgentDiagram,
  RlPolicyNetworkDiagram,
  RlRewardEquationDiagram,
  ParallelCurriculumDiagram,
  TrainingMetricsChartsDiagram,
} from '../components/diagrams/UavSimDiagrams';
import './aspen.css';

const UAVSim = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="project-page uavsim-page">
      <Header />

      <article className="project-article">
        <header className="project-hero">
          <h1 className="project-title">Intro to RL Final Project</h1>
          <p className="project-subtitle">
            Using curriculum reinforcement learning for multi-agent UAV coordination and
            package delivery in Unity.
          </p>

          <div className="project-hero-model">
            <HeroSwarm width={680} height={420} />
          </div>
        </header>

        <section className="project-section">
          <h2 className="project-h2">Background</h2>
          <p>
            Reinforcement learning is an increasingly important part of autonomous system
            development, especially with the rise of high-performance simulation and GPU
            compute. The final project for Intro to Reinforcement Learning challenged us
            to train a policy using techniques covered in class.
          </p>
          <p>
            Combining my interests in UAVs and game engines, I built a multi-agent drone
            navigation environment using Unity ML-Agents to explore multi-agent
            reinforcement learning — a challenging and active research area in autonomy.
          </p>
        </section>

        <section className="project-section">
          <h2 className="project-h2">Project Objective</h2>
          <p>
            The objective of this project was to teach cooperating drones to make
            collision-free navigation decisions using <strong>curriculum learning</strong>.
          </p>
          <p>
            Curriculum learning starts the agent on an easier task and progressively
            increases environment complexity as performance improves. This lets the drones
            build foundational obstacle-avoidance and localization skills before tackling
            dense urban scenarios.
          </p>
        </section>

        <section className="project-section">
          <h2 className="project-h2">Project Approach</h2>
          <p>
            Many RL flight systems attempt end-to-end low-level motor control, even though
            classical PID controllers already excel at attitude and position stabilization.
          </p>
          <p>
            Instead, I used a hierarchical architecture where the RL policy chooses the
            next 3D waypoint setpoint for a low-level PID controller. Decoupling
            high-level navigation from low-level flight control simplifies the policy and
            makes training and evaluation significantly more tractable.
          </p>
          <RlPidArchDiagram />
        </section>

        <section className="project-section">
          <h2 className="project-h2">Agent Task</h2>
          <p>
            Two drones navigate shared 3D voxel city environments for package delivery and
            return. Each agent must localize itself, maneuver around buildings, and avoid
            colliding with the other drone while taking an efficient path to its delivery
            goal.
          </p>
        </section>

        <section className="project-section">
          <h2 className="project-h2">Building the Environment</h2>
          <p>
            The simulation was built in Unity, taking advantage of its physics engine and
            world-building API to generate a discrete 36×36×5 voxel arena. Using a voxel
            representation pairs cleanly with discrete PPO and curriculum scheduling.
          </p>
          <VoxelWorldDiagram />
          <p>
            Obstacles are randomly spawned from five distinct building prefabs with
            colliders, varying in footprint and height. As the curriculum advances, the
            number of buildings spawned increases, making navigation progressively harder.
          </p>
        </section>

        <section className="project-section">
          <h2 className="project-h2">Building the Agent</h2>
          <p>
            With a three-week timeline, I focused on 3D discrete navigation rather than
            custom aerodynamics (see my UAV Systems and Control project for full 6-DOF
            dynamics). Each drone moves along the six cardinal axes — up, down, left,
            right, forward, and backward — and carries a four-ray cardinal LiDAR sensor to
            measure distances to surrounding obstacles.
          </p>
          <DroneLidarAgentDiagram />
        </section>

        <section className="project-section">
          <h2 className="project-h2">Model Design</h2>
          <p>
            The problem is framed as an episodic Markov Decision Process (MDP) trained
            with Proximal Policy Optimization (PPO). Episodes terminate upon collision,
            reaching the goal, or exceeding 5,000 steps.
          </p>

          <h3 className="project-h3">State &amp; Action Space</h3>
          <p>
            The observation is a 1×13 vector containing the agent&apos;s XYZ position, the
            other drone&apos;s XYZ position, the goal XYZ position, and four cardinal
            LiDAR range readings. The policy maps this state to a 1×6 discrete action
            space covering all six voxel movement directions.
          </p>
          <RlPolicyNetworkDiagram />

          <h3 className="project-h3">Reward Space</h3>
          <p>
            Reward shaping provides a large positive terminal reward for reaching the
            delivery target and a heavy penalty for colliding with buildings or the other
            drone — encouraging obstacle avoidance over flying straight toward the goal.
            Smaller penalties for going out of bounds and per time step drive shortest
            collision-free paths:
          </p>
          <RlRewardEquationDiagram />
        </section>

        <section className="project-section">
          <h2 className="project-h2">Training the Model</h2>
          <p>
            Agents were trained across six parallel Unity environments. First, a baseline
            model was trained at full obstacle density without curriculum learning. Next,
            curriculum learning started at Level 1 with building density reduced 5×,
            stepping up difficulty every 10,000 steps as average reward improved.
          </p>
          <ParallelCurriculumDiagram />
        </section>

        <section className="project-section">
          <h2 className="project-h2">Results</h2>
          <p>
            The baseline model exhibited fluctuating, lower overall rewards throughout
            training — struggling to learn reliable navigation without progressive stages.
            In contrast, curriculum learning converged faster on value loss and achieved
            substantially higher cumulative reward during early and mid-stage training.
          </p>
          <p>
            As obstacle density increased in later stages, curriculum performance
            plateaued slightly, highlighting the classic trade-off between rapid early
            convergence and sustained adaptability in dense environments.
          </p>
          <TrainingMetricsChartsDiagram />
        </section>

        <section className="project-section">
          <h2 className="project-h2">Future Considerations</h2>
          <p>
            Future iterations can fine-tune curriculum promotion thresholds and explore
            hybrid training schedules that mix curriculum stages with randomized
            full-density episodes — combining rapid early skill acquisition with stronger
            generalization to dense, real-world flight dynamics.
          </p>
        </section>

        <section className="project-section">
          <h2 className="project-h2">Conclusion</h2>
          <p>
            This project demonstrated how pairing curriculum learning with discrete PPO
            accelerates early-stage multi-agent navigation in 3D voxel worlds while
            surfacing practical trade-offs in scaling to higher obstacle densities.
          </p>
        </section>
      </article>

      <Footer />
    </div>
  );
};

export default UAVSim;
