import { registerRoot, Composition, useCurrentFrame, useVideoConfig } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import React from 'react';

const Scene = () => {
  const f = useCurrentFrame(); const { width, height } = useVideoConfig();
  return (
    <div style={{ background: '#050818', width, height }}>
      <ThreeCanvas width={width} height={height} camera={{ position: [0, 0, 6], fov: 40 }}>
        <ambientLight intensity={0.15} />
        <directionalLight position={[-4, 3, 5]} intensity={2.2} />
        <mesh rotation={[0.41, f * 0.02, 0]}>
          <sphereGeometry args={[1.6, 96, 96]} />
          <meshStandardMaterial color="#2a6fd6" roughness={0.6} />
        </mesh>
        <mesh position={[Math.cos(f * 0.03) * 3, 0.3, Math.sin(f * 0.03) * 3]}>
          <sphereGeometry args={[0.4, 64, 64]} />
          <meshStandardMaterial color="#cfcac0" roughness={0.9} />
        </mesh>
      </ThreeCanvas>
    </div>
  );
};
const Root = () => <Composition id="Test" component={Scene} durationInFrames={60} fps={30} width={1080} height={1920} />;
registerRoot(Root);
