import React, { useEffect } from 'react';
import Header from '../components/header-main';
import HeroRobotArm from '../components/HeroRobotArm';
import Footer from '../components/footer';
import CodeSnippet from '../components/codeBlock';
import {
  ArmKinematics2DDiagram,
  VisionToArmPipelineDiagram,
  DistributedSystemArchDiagram,
  SyntheticWorkspaceDiagram,
  CnnTargetDetectorDiagram,
  InverseKinematicsEquationDiagram,
} from '../components/diagrams/RobotArmDiagrams';
import './aspen.css';

const JSON_LABEL_EXAMPLE = `{
  "UnityPosition": {
    "x": -5.550567626953125,
    "y": 0.5,
    "z": 4.19307804107666
  },
  "PixelPosition": {
    "x": 65,
    "y": 80
  }
}`;

const AI4Robot = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="project-page ai4robot-page">
      <Header />

      <article className="project-article">
        <header className="project-hero">
          <h1 className="project-title">AI for Robotics Final Project</h1>
          <p className="project-subtitle">
            An end-to-end vision, inverse kinematics, and PID autonomy pipeline to control
            a 3-DOF robotic arm in Unity.
          </p>

          <div className="project-hero-model">
            <HeroRobotArm width={680} height={420} />
          </div>
        </header>

        <section className="project-section">
          <h2 className="project-h2">Project Context</h2>
          <p>
            The class curriculum surveyed how AI integrates across core robotics domains
            including perception, motion planning, and feedback control. For the final
            project, we were tasked with designing and implementing a complete autonomous
            system from scratch.
          </p>
          <p>
            I built a camera-guided robotic arm so I could connect every layer of a real
            robotics stack — synthetic computer vision data generation, a PyTorch CNN
            detector, analytical inverse kinematics, and per-joint PID controllers.
          </p>
        </section>

        <section className="project-section">
          <h2 className="project-h2">Robot Design and Modeling</h2>
          <p>
            I modeled the manipulator directly in Unity for tight simulation integration.
            The design is a two-link planar arm mounted on a rotating azimuth turret,
            giving the manipulator 3 total degrees of freedom: base yaw, shoulder pitch,
            and elbow pitch.
          </p>
          <ArmKinematics2DDiagram />
        </section>

        <section className="project-section">
          <h2 className="project-h2">Software Architecture</h2>
          <p>
            The autonomy pipeline starts with an overhead camera capturing the scene. A
            convolutional neural network predicts the target&apos;s pixel coordinates,
            which are projected back into 3D world space and solved via inverse kinematics
            to compute target joint angles for the arm:
          </p>
          <VisionToArmPipelineDiagram />
          <p>
            While Unity handled physics and rendering, I wrote a generic robot backend in
            Python to leverage PyTorch and mirror distributed robotics architectures. A
            bidirectional TCP socket exchanging JSON messages connects Unity and Python in
            real time:
          </p>
          <DistributedSystemArchDiagram />
        </section>

        <section className="project-section">
          <h2 className="project-h2">Synthetic Data for Computer Vision</h2>
          <p>
            One of the biggest advantages of simulation is generating large labeled
            datasets automatically. I wrote a Unity script that randomly spawns the target
            cube within the arm&apos;s reachable annulus (between R_min and R_max),
            captures a 256×256 overhead RGB image, and logs the ground-truth coordinates.
          </p>
          <SyntheticWorkspaceDiagram />
          <p>
            Every target spawns on the ground plane (y = 0), which eliminates depth
            ambiguity from a single monocular camera and allows direct pixel-to-world
            projection.
          </p>
        </section>

        <section className="project-section">
          <h2 className="project-h2">Data Labeling</h2>
          <p>
            The generation script produced over 2,000 unique 256×256 training images.
            Rather than manually annotating 2,000 bounding boxes, I used Unity&apos;s
            camera projection API to convert each target&apos;s 3D world position into
            exact pixel coordinates and serialize a matching JSON label per frame:
          </p>
          <CodeSnippet
            code={JSON_LABEL_EXAMPLE}
            language="json"
            title="label_0042.json"
          />
        </section>

        <section className="project-section">
          <h2 className="project-h2">Training the Model</h2>
          <p>
            Using PyTorch, I built a convolutional neural network that takes a 3×256×256
            RGB image and regresses the target&apos;s (u, v) pixel coordinates. The model
            was trained for 50 epochs to converge cleanly without overfitting the 2,000-image
            dataset:
          </p>
          <CnnTargetDetectorDiagram />
        </section>

        <section className="project-section">
          <h2 className="project-h2">Inverse Kinematics</h2>
          <p>
            In the Python backend, the predicted pixel coordinates are projected back into
            3D world coordinates (x, y, z) and passed into an analytical inverse
            kinematics solver. The base azimuth angle is computed with atan2, and the
            planar two-link equations solve for the &ldquo;elbow-up&rdquo; configuration:
          </p>
          <InverseKinematicsEquationDiagram />
        </section>

        <section className="project-section">
          <h2 className="project-h2">PID Controllers</h2>
          <p>
            The solved joint angles [θ₀, θ₁, θ₂] are streamed back to Unity as setpoints
            for three independent joint PID controllers updated every physics step. While
            motor torque and voltage dynamics were simplified to direct angular error
            tracking, the closed-loop PIDs smoothly drive the end effector onto the target
            cube.
          </p>
        </section>

        <section className="project-section">
          <h2 className="project-h2">Video Demonstration</h2>
          <div
            style={{
              margin: '24px auto 8px',
              maxWidth: 640,
              borderRadius: 6,
              overflow: 'hidden',
              border: '1px solid var(--plate-border)',
              background: 'var(--plate-bg)',
            }}
          >
            <video
              controls
              playsInline
              style={{ width: '100%', display: 'block' }}
            >
              <source src="/DemoAI4Robot.mp4" type="video/mp4" />
              Your browser does not support the video tag.
            </video>
          </div>
        </section>

        <section className="project-section">
          <h2 className="project-h2">Current Limitations</h2>
          <ul className="project-list">
            <li>
              <strong>Simplified dynamics:</strong> The arm model omits link mass,
              inertia, torque curves, and PWM/voltage-to-RPM actuator mapping.
            </li>
            <li>
              <strong>End effector:</strong> Contact detection uses a simple collider
              rather than a gripping mechanism.
            </li>
            <li>
              <strong>Visual generalization:</strong> All 2,000 synthetic frames were
              captured with the arm in the same initial pose; domain-randomizing arm
              configurations and lighting would improve CNN robustness.
            </li>
            <li>
              <strong>Planar target assumption:</strong> Targets are constrained to the
              ground plane (y = 0) because monocular RGB lacks depth perception.
            </li>
          </ul>
        </section>

        <section className="project-section">
          <h2 className="project-h2">Conclusion</h2>
          <p>
            Building this system end to end highlighted how many disciplines must work
            together for real robotics autonomy — from synthetic perception datasets and
            neural networks to analytical kinematics, distributed messaging, and feedback
            control.
          </p>
        </section>
      </article>

      <Footer />
    </div>
  );
};

export default AI4Robot;
