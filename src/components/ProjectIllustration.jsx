import React from 'react';
import { useTheme } from '../theme/ThemeContext';
import origAuvSvg from '../assets/orig/proj1.svg?raw';
import origRadarSvg from '../assets/orig/proj2.svg?raw';
import origSatelliteSvg from '../assets/orig/proj3.svg?raw';
import origArmSvg from '../assets/orig/proj4.svg?raw';
import origSwarmSvg from '../assets/orig/proj5.svg?raw';
import origUavSvg from '../assets/orig/proj6.svg?raw';

const PROJECT_SVGS = {
  uuv: origAuvSvg,
  radar: origRadarSvg,
  uav: origUavSvg,
  satellite: origSatelliteSvg,
  swarm: origSwarmSvg,
  arm: origArmSvg,
};

/**
 * Clean vector-only project illustrations (currentColor, theme-aware).
 */
export default function ProjectIllustration({
  kind = 'uav',
  width = 460,
  height = 190,
  transparentBg = true,
  inkColor,
}) {
  const { theme } = useTheme();
  const ink = inkColor || theme.plateInk || theme.droneInk;
  const fillBg = transparentBg ? 'transparent' : theme.surface;
  const svgMarkup = PROJECT_SVGS[kind] || origAuvSvg;

  return (
    <div
      style={{
        width: '100%',
        aspectRatio: `${width} / ${height}`,
        backgroundColor: fillBg,
        color: ink,
        display: 'block',
        overflow: 'hidden',
      }}
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: svgMarkup }}
    />
  );
}
