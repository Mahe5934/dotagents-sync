---
name: gpu-pressure-analysis
description: Meta-skill for analyzing GPU pressure in graphics-intensive applications. Covers memory monitoring, shader optimization, and performance budgeting. Use when optimizing WebGL or 3D applications.
license: Apache-2.0
metadata:
  author: agent-skills-system
  version: "1.0.0"
  category: performance
  tags: [performance, gpu, webgl, three.js, graphics]
---

# GPU Pressure Analysis

## When to use this skill

Use when analyzing and optimizing GPU usage in graphics applications.

## GPU Pressure Indicators

| Indicator | Healthy | Warning | Critical |
|-----------|---------|---------|----------|
| Frame time | < 16ms | 16-33ms | > 33ms |
| Draw calls | < 100 | 100-500 | > 500 |
| Triangles | < 100K | 100K-1M | > 1M |
| Textures | < 256MB | 256-512MB | > 512MB |

## Optimization Techniques

### Reduce Draw Calls
```typescript
// BAD - one draw call per object
objects.forEach(obj => renderer.render(obj));

// GOOD - instanced rendering
const instancedMesh = new THREE.InstancedMesh(geometry, material, count);
```

### Texture Optimization
```typescript
// Compress textures
const texture = new THREE.TextureLoader().load('texture.webp');
texture.minFilter = THREE.LinearMipmapLinearFilter;
texture.generateMipmaps = true;
```

### LOD (Level of Detail)
```typescript
const lod = new THREE.LOD();
lod.addLevel(highDetailMesh, 0);
lod.addLevel(mediumDetailMesh, 50);
lod.addLevel(lowDetailMesh, 100);
```

### Memory Cleanup
```typescript
function dispose(object: THREE.Object3D) {
  object.traverse((child) => {
    if (child instanceof THREE.Mesh) {
      child.geometry.dispose();
      (child.material as THREE.Material).dispose();
    }
  });
}
```

## Monitoring

```typescript
console.log(renderer.info.render.triangles);
console.log(renderer.info.render.calls);
console.log(renderer.info.memory.geometries);
console.log(renderer.info.memory.textures);
```

## Success Criteria

- [ ] Draw calls minimized
- [ ] Geometry instanced where possible
- [ ] Textures optimized
- [ ] Memory properly disposed
- [ ] LOD implemented for complex scenes
