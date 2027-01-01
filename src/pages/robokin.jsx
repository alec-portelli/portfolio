import React, { useEffect } from 'react';
import Header from '../components/header-main';
import HeroDrone from '../components/HeroDrone';
import Footer from '../components/footer';
import CodeSnippet from '../components/codeBlock';
import VideoComponent from '../components/videoComponent';
import {
  QuadEomsDiagram,
  QuadFbdDiagram,
  QuadForcesMomentsDiagram,
  QuadPhysicsLoopDiagram,
  QuadPirControllerDiagram,
  QuadSensorFusionDiagram,
  QuadKalmanFilterDiagram,
  QuadSimulinkArchDiagram,
} from '../components/diagrams/QuadcopterDiagrams';
import './aspen.css';

const myCode = `pn    = x(1);   % North position, m
pe    = x(2);   % East position, m
pd    = x(3);   % Down position, m
u     = x(4);   % body-x groundspeed component, m/s
v     = x(5);   % body-y groundspeed component, m/s
w     = x(6);   % body-z groundspeed component, m/s
phi   = x(7);   % EulerAngle: roll, rad
theta = x(8);   % EulerAngle: pitch, rad
psi   = x(9);   % EulerAngle: yaw, rad
p     = x(10);  % body rate about x, rad/s
q     = x(11);  % body rate about y, rad/s
r     = x(12);  % body rate about z, rad/s`;

const PIR_code = `function u = PIR_roll_hold(phi_c, phi_hat, p_hat, init_flag, P)

% Set up PI with rate feedback
y_c = phi_c;
y = phi_hat;
y_dot = p_hat;

kp = 0.11;
ki = 0.0075;
kd = 0.025;

u_lower_limit = -0.1;
u_upper_limit = +0.1;

% Perform "PI with rate feedback"
error = y_c - y;  % Error between command and response
error_int = error_int + P.Ts*error; % Update integrator
u = kp*error + ki*error_int - kd*y_dot;

end`;

const Robokin = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="project-page robokin-page">
      <Header />

      <article className="project-article">
        <header className="project-hero">
          <h1 className="project-title">UAV Controls Masters Course</h1>
          <p className="project-subtitle">
            A full 6-DOF quadcopter simulation built from scratch in MATLAB and Simulink.
          </p>

          <div className="project-hero-model">
            <HeroDrone
              width={680}
              height={420}
              dotSize={2}
              elevation={28}
              rotationSpeed={9}
              enableExplode={false}
              showTerrain={true}
            />
          </div>
        </header>

        <section className="project-section">
          <h2 className="project-h2">Background</h2>
          <p>
            Quadcopters are very versatile vehicles and can be used for many different
            applications. However, despite their versatility, they are often used to
            accomplish both difficult and dangerous tasks.
          </p>
          <p>
            Simulation is extremely important for UAV development because prototypes can
            be quickly iterated. The simulation serves as a testbed for engineers that
            accelerates development without putting expensive hardware at risk.
          </p>
        </section>

        <section className="project-section">
          <h2 className="project-h2">Deriving The Physics Model</h2>
          <p>
            At the heart of every simulation is an accurate physics model. To build a full
            6-degree-of-freedom model, the kinematics must first be derived.
          </p>
          <p>
            We assume the quadcopter is a rigid body, which simplifies the physics. We
            also assume a North-East-Down (NED) coordinate frame, which is industry
            standard. This yields the following state vector:
          </p>
          <CodeSnippet code={myCode} language="matlab" title="state_vector.m" />
          <p>
            From this state vector, we can now derive the equations of motion (EoMs) that
            govern the quadcopter kinematics. The quadcopter has 12 equations of motion,
            all ordinary differential equations, represented here in matrix form:
          </p>
          <QuadEomsDiagram />
          <p>
            Now that we have the kinematics, we need to derive forces and moments. To
            start, we can reference this quadcopter free-body diagram:
          </p>
          <QuadFbdDiagram />
          <p>
            From this free-body diagram and the parameters of the propellers, we can
            assemble the sum of forces and moments in the following equations:
          </p>
          <QuadForcesMomentsDiagram />
          <p>
            With both the kinematics and the dynamics derived, we can build the loop
            between the two which serves as the engine for the rest of the simulation:
          </p>
          <QuadPhysicsLoopDiagram />
        </section>

        <section className="project-section">
          <h2 className="project-h2">Flight Control</h2>
          <p>
            The next step to building the simulation was to implement ways to control the
            quadcopter. The most traditional way to control a quadcopter is using a PID.
            However, for this course, a PI with rate feedback (PIR) controller was used
            instead to reduce derivative kick.
          </p>
          <QuadPirControllerDiagram />
          <p>
            This structure is used to control every single degree of freedom on the
            quadcopter. It takes in the command, the current value, and the rate — all
            provided by state estimation algorithms and onboard sensors. Here is an
            example implementation:
          </p>
          <CodeSnippet code={PIR_code} language="matlab" title="PIR_roll_hold.m" />
        </section>

        <section className="project-section">
          <h2 className="project-h2">Sensor Fusion</h2>
          <p>
            To simulate the sensor package, a gyroscope, a magnetometer, and an
            accelerometer were modeled. Each sensor was modeled from hardware
            specifications with added Gaussian noise for realism. Together, the sensors
            give the quadcopter what it needs to perform state estimation.
          </p>
          <QuadSensorFusionDiagram />
        </section>

        <section className="project-section">
          <h2 className="project-h2">Kalman Filter For State Estimation</h2>
          <p>
            Raw sensor data is not enough for a quadcopter to determine its current state,
            so a Kalman filter was developed. The Kalman filter fuses raw sensor readings
            to estimate the vehicle state in real time.
          </p>
          <QuadKalmanFilterDiagram />
          <p>
            By estimating the vehicle state accurately, those estimates can be passed into
            the PIR controllers for stable flight.
          </p>
        </section>

        <section className="project-section">
          <h2 className="project-h2">Putting It All Together</h2>
          <p>
            With all of these components built, the simulation can finally be assembled.
            Simulink was used to connect every subsystem and run the full closed-loop
            simulation:
          </p>
          <QuadSimulinkArchDiagram />
          <p>Here is the final result:</p>
          <div style={{ margin: '24px 0' }}>
            <VideoComponent />
          </div>
        </section>

        <section className="project-section">
          <h2 className="project-h2">Conclusion</h2>
          <p>
            This class taught me everything I needed to know about simulation, physics,
            control theory, state estimation, and sensor fusion.
          </p>
          <p>
            I learned how each individual component of the simulation works, and more
            importantly how the components work together to form a complex system. I look
            forward to applying what I learned during this course to cutting-edge autonomy
            challenges in the future.
          </p>
        </section>
      </article>

      <Footer />
    </div>
  );
};

export default Robokin;
