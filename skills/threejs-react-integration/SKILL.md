---
name: threejs-react-integration
description: Three.js 3D graphics with React Three Fiber. Covers scene setup, meshes, materials, lighting, camera controls, and performance. Use when adding 3D graphics, WebGL visualizations, or interactive 3D experiences to React applications.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires React 18+, @react-three/fiber 8+.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: three.js
  category: frontend
  runtime: nodejs
  platform: multi
  tags: [threejs, react-three-fiber, 3d, webgl, graphics]
allowed-tools: Bash(npm:*) Read Write
---

# Three.js React Integration

## When to use this skill

Use React Three Fiber for declarative 3D graphics in React applications.

**Primary Use Cases:**
- 3D product visualizations
- Interactive 3D scenes
- Data visualizations in 3D
- WebGL games and experiences
- Animated 3D backgrounds

**Trigger Keywords:**
three.js, react three fiber, 3d, webgl, mesh, scene, camera, r3f, drei

**Related Skills:**
- `threejs-memory-management` - Performance and memory
- `animation-performance-safeguards` - Optimization

---

## Prerequisites

```bash
npm install three @react-three/fiber @react-three/drei
npm install --save-dev @types/three
```

---

## Instructions

### Step 1: Create Basic Scene

```tsx
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';

function Scene() {
  return (
    <Canvas camera={{ position: [0, 0, 5], fov: 50 }}>
      <ambientLight intensity={0.5} />
      <directionalLight position={[10, 10, 5]} intensity={1} />
      
      <mesh>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="orange" />
      </mesh>
      
      <OrbitControls />
    </Canvas>
  );
}

export default function App() {
  return (
    <div style={{ width: '100vw', height: '100vh' }}>
      <Scene />
    </div>
  );
}
```

### Step 2: Create Reusable Components

```tsx
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Mesh } from 'three';

interface BoxProps {
  position: [number, number, number];
  color: string;
  speed?: number;
}

function RotatingBox({ position, color, speed = 1 }: BoxProps) {
  const meshRef = useRef<Mesh>(null);

  // Animation loop - runs every frame
  useFrame((state, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.x += delta * speed;
      meshRef.current.rotation.y += delta * speed * 0.5;
    }
  });

  return (
    <mesh ref={meshRef} position={position}>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial color={color} />
    </mesh>
  );
}
```

### Step 3: Add Interactions

```tsx
import { useState } from 'react';
import { useSpring, animated } from '@react-spring/three';

function InteractiveBox() {
  const [hovered, setHovered] = useState(false);
  const [clicked, setClicked] = useState(false);

  const { scale, color } = useSpring({
    scale: clicked ? 1.5 : hovered ? 1.2 : 1,
    color: hovered ? '#ff6b6b' : '#4ecdc4',
  });

  return (
    <animated.mesh
      scale={scale}
      onClick={() => setClicked(!clicked)}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
    >
      <boxGeometry args={[1, 1, 1]} />
      <animated.meshStandardMaterial color={color} />
    </animated.mesh>
  );
}
```

### Step 4: Load 3D Models

```tsx
import { useGLTF, useAnimations } from '@react-three/drei';
import { useEffect, useRef } from 'react';
import { Group } from 'three';

function Model({ url }: { url: string }) {
  const group = useRef<Group>(null);
  const { scene, animations } = useGLTF(url);
  const { actions } = useAnimations(animations, group);

  useEffect(() => {
    // Play first animation if available
    if (actions && Object.keys(actions).length > 0) {
      const firstAction = Object.values(actions)[0];
      firstAction?.play();
    }
  }, [actions]);

  return <primitive ref={group} object={scene} />;
}

// Preload model
useGLTF.preload('/models/robot.glb');
```

### Step 5: Add Environment and Effects

```tsx
import { Canvas } from '@react-three/fiber';
import { 
  Environment, 
  ContactShadows, 
  Float,
  Text3D,
  Center
} from '@react-three/drei';
import { EffectComposer, Bloom } from '@react-three/postprocessing';

function Scene() {
  return (
    <Canvas>
      <Environment preset="city" />
      
      <Float speed={2} rotationIntensity={0.5} floatIntensity={1}>
        <mesh>
          <torusKnotGeometry args={[1, 0.3, 128, 32]} />
          <meshStandardMaterial 
            color="#ff6b6b" 
            metalness={0.8} 
            roughness={0.2} 
          />
        </mesh>
      </Float>

      <ContactShadows 
        position={[0, -1.5, 0]} 
        opacity={0.5} 
        blur={2} 
      />

      <EffectComposer>
        <Bloom luminanceThreshold={0.9} intensity={0.5} />
      </EffectComposer>
    </Canvas>
  );
}
```

---

## Examples

### Example 1: Product Configurator

```tsx
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment, useGLTF } from '@react-three/drei';
import { useState } from 'react';

const colors = ['#ff6b6b', '#4ecdc4', '#45b7d1', '#f9ca24'];

function Product({ color }: { color: string }) {
  const { scene } = useGLTF('/models/shoe.glb');
  
  // Clone scene to avoid material conflicts
  const clonedScene = scene.clone();
  clonedScene.traverse((child) => {
    if (child.isMesh && child.material) {
      child.material = child.material.clone();
      child.material.color.set(color);
    }
  });

  return <primitive object={clonedScene} />;
}

export default function Configurator() {
  const [color, setColor] = useState(colors[0]);

  return (
    <div style={{ width: '100%', height: '500px' }}>
      <Canvas camera={{ position: [0, 0, 3] }}>
        <Environment preset="studio" />
        <Product color={color} />
        <OrbitControls enableZoom={false} />
      </Canvas>
      
      <div className="color-picker">
        {colors.map((c) => (
          <button
            key={c}
            style={{ backgroundColor: c }}
            onClick={() => setColor(c)}
          />
        ))}
      </div>
    </div>
  );
}
```

### Example 2: Responsive Canvas

```tsx
import { Canvas } from '@react-three/fiber';
import { AdaptiveDpr, AdaptiveEvents, Preload } from '@react-three/drei';

function ResponsiveScene() {
  return (
    <Canvas
      dpr={[1, 2]} // Pixel ratio range
      performance={{ min: 0.5 }} // Allow frame drop
      gl={{ antialias: true, powerPreference: 'high-performance' }}
    >
      <AdaptiveDpr pixelated />
      <AdaptiveEvents />
      <Preload all />
      
      {/* Scene content */}
    </Canvas>
  );
}
```

---

## Edge Cases

### Case 1: Suspense Loading

```tsx
import { Suspense } from 'react';
import { Html, useProgress } from '@react-three/drei';

function Loader() {
  const { progress } = useProgress();
  return <Html center>{progress.toFixed(0)}% loaded</Html>;
}

function Scene() {
  return (
    <Canvas>
      <Suspense fallback={<Loader />}>
        <Model url="/heavy-model.glb" />
      </Suspense>
    </Canvas>
  );
}
```

### Case 2: Cleanup on Unmount

```tsx
useEffect(() => {
  return () => {
    // Dispose geometries and materials
    scene.traverse((child) => {
      if (child.isMesh) {
        child.geometry.dispose();
        child.material.dispose();
      }
    });
  };
}, [scene]);
```

---

## Troubleshooting

### Issue: Black screen / nothing renders

**Solution:** Check lighting and camera position:
```tsx
<ambientLight intensity={0.5} />
<directionalLight position={[5, 5, 5]} />
```

### Issue: Model too large or small

**Solution:** Scale the model:
```tsx
<primitive object={scene} scale={0.01} />
```

---

## Best Practices

1. **Use drei helpers**: Pre-built components save time
2. **Preload assets**: Use `useGLTF.preload`
3. **Limit draw calls**: Merge geometries when possible
4. **Use instancing**: For repeated objects
5. **Dispose resources**: Clean up on unmount

---

## Success Criteria

- [ ] Scene renders without errors
- [ ] Smooth 60fps performance
- [ ] Models load with loading state
- [ ] Interactions work correctly
- [ ] Resources disposed on unmount

---

## References

- [React Three Fiber](https://docs.pmnd.rs/react-three-fiber/)
- [Drei Helpers](https://github.com/pmndrs/drei)
- [Three.js Docs](https://threejs.org/docs/)
