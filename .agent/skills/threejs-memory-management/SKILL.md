---
name: threejs-memory-management
description: Memory management and performance optimization for Three.js applications. Covers resource disposal, texture optimization, geometry instancing, and GPU memory monitoring. Use when optimizing 3D scenes, fixing memory leaks, or improving WebGL performance.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires Three.js 0.150+.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: three.js
  category: frontend
  runtime: nodejs
  platform: multi
  tags: [threejs, memory, performance, webgl, optimization]
allowed-tools: Bash(npm:*) Read Write
---

# Three.js Memory Management

## When to use this skill

Use this skill to optimize memory usage and prevent leaks in Three.js applications.

**Primary Use Cases:**
- Fixing memory leaks in 3D scenes
- Optimizing texture memory usage
- Reducing GPU memory consumption
- Performance profiling WebGL apps
- Managing dynamic scene content

**Trigger Keywords:**
memory leak, dispose, texture memory, webgl memory, gpu memory, three.js performance

**Related Skills:**
- `threejs-react-integration` - Basic Three.js setup
- `animation-performance-safeguards` - Animation optimization

---

## Prerequisites

```bash
npm install three @react-three/fiber
```

---

## Instructions

### Step 1: Dispose Resources Properly

```typescript
import { Mesh, BufferGeometry, Material, Texture } from 'three';

function disposeObject(object: Object3D) {
  if (object instanceof Mesh) {
    // Dispose geometry
    if (object.geometry) {
      object.geometry.dispose();
    }

    // Dispose material(s)
    if (object.material) {
      if (Array.isArray(object.material)) {
        object.material.forEach(disposeMaterial);
      } else {
        disposeMaterial(object.material);
      }
    }
  }
}

function disposeMaterial(material: Material) {
  // Dispose textures
  Object.keys(material).forEach((key) => {
    const value = (material as any)[key];
    if (value instanceof Texture) {
      value.dispose();
    }
  });
  
  material.dispose();
}

// Dispose entire scene
function disposeScene(scene: Scene) {
  scene.traverse(disposeObject);
  scene.clear();
}
```

### Step 2: Use React Cleanup

```tsx
import { useEffect, useRef } from 'react';
import { useThree } from '@react-three/fiber';

function DynamicModel({ url }: { url: string }) {
  const { scene } = useGLTF(url);
  const clonedScene = useRef(scene.clone());

  useEffect(() => {
    const currentScene = clonedScene.current;

    return () => {
      // Cleanup on unmount or url change
      currentScene.traverse((child) => {
        if (child instanceof Mesh) {
          child.geometry?.dispose();
          if (child.material) {
            const materials = Array.isArray(child.material) 
              ? child.material 
              : [child.material];
            materials.forEach((m) => {
              Object.values(m).forEach((v) => {
                if (v instanceof Texture) v.dispose();
              });
              m.dispose();
            });
          }
        }
      });
    };
  }, [url]);

  return <primitive object={clonedScene.current} />;
}
```

### Step 3: Optimize Textures

```typescript
import { TextureLoader, LinearFilter, RGBAFormat, CompressedTextureLoader } from 'three';
import { KTX2Loader } from 'three/examples/jsm/loaders/KTX2Loader';

// Texture optimization settings
function loadOptimizedTexture(url: string): Promise<Texture> {
  return new Promise((resolve) => {
    const loader = new TextureLoader();
    loader.load(url, (texture) => {
      // Use mipmaps for better quality at distance
      texture.generateMipmaps = true;
      texture.minFilter = LinearFilter;
      
      // Anisotropic filtering for better quality at angles
      texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
      
      resolve(texture);
    });
  });
}

// Use compressed textures (KTX2)
async function loadCompressedTexture(url: string, gl: WebGL2RenderingContext) {
  const ktx2Loader = new KTX2Loader()
    .setTranscoderPath('/basis/')
    .detectSupport(renderer);

  return ktx2Loader.loadAsync(url);
}

// Texture size limits
function resizeTextureIfNeeded(texture: Texture, maxSize: number = 2048) {
  if (texture.image.width > maxSize || texture.image.height > maxSize) {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d')!;
    
    const ratio = Math.min(maxSize / texture.image.width, maxSize / texture.image.height);
    canvas.width = texture.image.width * ratio;
    canvas.height = texture.image.height * ratio;
    
    ctx.drawImage(texture.image, 0, 0, canvas.width, canvas.height);
    texture.image = canvas;
    texture.needsUpdate = true;
  }
}
```

### Step 4: Instance Repeated Objects

```tsx
import { useRef, useMemo } from 'react';
import { InstancedMesh, Object3D, Matrix4 } from 'three';

interface InstancedObjectsProps {
  count: number;
  positions: [number, number, number][];
}

function InstancedObjects({ count, positions }: InstancedObjectsProps) {
  const meshRef = useRef<InstancedMesh>(null);

  useMemo(() => {
    if (!meshRef.current) return;

    const dummy = new Object3D();

    positions.forEach((pos, i) => {
      dummy.position.set(...pos);
      dummy.updateMatrix();
      meshRef.current!.setMatrixAt(i, dummy.matrix);
    });

    meshRef.current.instanceMatrix.needsUpdate = true;
  }, [positions]);

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <boxGeometry args={[0.5, 0.5, 0.5]} />
      <meshStandardMaterial color="orange" />
    </instancedMesh>
  );
}
```

### Step 5: Monitor Memory Usage

```typescript
function getWebGLMemoryInfo(renderer: WebGLRenderer) {
  const info = renderer.info;

  return {
    geometries: info.memory.geometries,
    textures: info.memory.textures,
    programs: info.programs?.length ?? 0,
    drawCalls: info.render.calls,
    triangles: info.render.triangles,
  };
}

// Log memory stats periodically
function monitorMemory(renderer: WebGLRenderer) {
  setInterval(() => {
    const stats = getWebGLMemoryInfo(renderer);
    console.table(stats);
  }, 5000);
}

// Reset stats each frame
function useMemoryMonitor() {
  const { gl } = useThree();

  useFrame(() => {
    gl.info.reset();
  });
}
```

---

## Examples

### Example 1: Scene Manager with Cleanup

```typescript
class SceneManager {
  private scene: Scene;
  private disposables: Set<{ dispose: () => void }> = new Set();

  addObject(object: Object3D) {
    this.scene.add(object);
    this.trackDisposables(object);
  }

  private trackDisposables(object: Object3D) {
    object.traverse((child) => {
      if (child instanceof Mesh) {
        if (child.geometry) this.disposables.add(child.geometry);
        if (child.material) {
          const materials = Array.isArray(child.material)
            ? child.material
            : [child.material];
          materials.forEach((m) => this.disposables.add(m));
        }
      }
    });
  }

  removeObject(object: Object3D) {
    this.scene.remove(object);
    object.traverse((child) => {
      if (child instanceof Mesh) {
        child.geometry?.dispose();
        // Materials handled by disposables set
      }
    });
  }

  dispose() {
    this.disposables.forEach((d) => d.dispose());
    this.disposables.clear();
    this.scene.clear();
  }
}
```

### Example 2: Texture Pool

```typescript
class TexturePool {
  private cache = new Map<string, Texture>();
  private refCounts = new Map<string, number>();

  async get(url: string): Promise<Texture> {
    if (this.cache.has(url)) {
      this.refCounts.set(url, (this.refCounts.get(url) ?? 0) + 1);
      return this.cache.get(url)!;
    }

    const texture = await new TextureLoader().loadAsync(url);
    this.cache.set(url, texture);
    this.refCounts.set(url, 1);
    return texture;
  }

  release(url: string) {
    const count = (this.refCounts.get(url) ?? 0) - 1;
    
    if (count <= 0) {
      this.cache.get(url)?.dispose();
      this.cache.delete(url);
      this.refCounts.delete(url);
    } else {
      this.refCounts.set(url, count);
    }
  }
}
```

---

## Edge Cases

### Case 1: Shared Materials

```typescript
// Clone materials to avoid affecting other meshes
const uniqueMaterial = sharedMaterial.clone();
mesh.material = uniqueMaterial;

// Dispose only the clone
uniqueMaterial.dispose();
```

### Case 2: RenderTarget Cleanup

```typescript
const renderTarget = new WebGLRenderTarget(512, 512);

// Always dispose render targets
renderTarget.dispose();
```

---

## Troubleshooting

### Issue: Memory keeps growing

**Solution:** Check for undisposed resources:
```typescript
console.log('Geometries:', renderer.info.memory.geometries);
console.log('Textures:', renderer.info.memory.textures);
```

### Issue: Textures not releasing

**Solution:** Force texture disposal and remove references:
```typescript
texture.dispose();
texture.image = null;
```

---

## Best Practices

1. **Dispose on unmount**: Always cleanup in useEffect return
2. **Use texture compression**: KTX2/Basis for smaller files
3. **Instance repeated objects**: One geometry, many matrices
4. **Pool resources**: Reuse textures and geometries
5. **Monitor memory**: Track stats in development

---

## Success Criteria

- [ ] No memory leaks on navigation
- [ ] Geometry/texture counts stable
- [ ] GPU memory under budget
- [ ] Cleanup runs on component unmount
- [ ] Textures use compression

---

## References

- [Three.js Dispose](https://threejs.org/docs/#manual/en/introduction/How-to-dispose-of-objects)
- [WebGL Memory](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices)
- [Texture Compression](https://threejs.org/docs/#examples/en/loaders/KTX2Loader)
