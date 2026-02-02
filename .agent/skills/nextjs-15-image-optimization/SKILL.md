---
name: nextjs-15-image-optimization
description: Optimize images in Next.js 15 using the Image component. Covers responsive images, lazy loading, blur placeholders, remote image configuration, and performance optimization. Use when adding images to Next.js applications with automatic optimization.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires Next.js 15+, Node.js 18+.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: nextjs
  category: frontend
  runtime: nodejs
  platform: vercel
  tags: [nextjs, images, optimization, performance, responsive, lazy-loading]
allowed-tools: Bash(npm:*) Bash(npx:*) Read Write
---

# Next.js 15 Image Optimization

## When to use this skill

Use this skill when implementing optimized images in Next.js 15 applications.

**Primary Use Cases:**
- Adding responsive images that adapt to screen sizes
- Implementing lazy loading for below-the-fold images
- Using blur placeholders for better perceived performance
- Configuring remote image domains
- Optimizing Core Web Vitals (LCP)

**Trigger Keywords:**
next/image, Image component, image optimization, lazy loading, responsive images, blur placeholder, LCP, remote images, srcset

**Applicable Situations:**
- **Hero Images**: Above-the-fold priority loading
- **Product Galleries**: Responsive image grids
- **Blog Content**: Content images with captions
- **Avatar/Thumbnails**: Small optimized images

**Related Skills:**
- `core-web-vitals-optimization` - Performance metrics
- `nextjs-15-app-router` - App Router fundamentals

**When NOT to use:**
- SVG icons (use inline SVG or next/font icons)
- CSS background images
- Dynamically generated images (canvas)

---

## Prerequisites

### Required Packages

```bash
npm install next@^15.0.0 react@^19.0.0 react-dom@^19.0.0
npm install --save-dev sharp # For production image processing
```

### Environment Requirements
- Next.js 15+ with App Router
- Node.js 18+
- sharp package for production builds

---

## Instructions

### Step 1: Basic Image Component Usage

```tsx
// components/hero.tsx
import Image from 'next/image';

// Local image import
import heroImage from '@/public/hero.jpg';

export function Hero() {
  return (
    <section className="hero">
      <Image
        src={heroImage}
        alt="Hero banner showcasing our product"
        priority // Load immediately (above the fold)
        placeholder="blur" // Built-in blur for local images
        sizes="100vw"
        style={{
          width: '100%',
          height: 'auto',
        }}
      />
    </section>
  );
}
```

**Why**: Local imports enable automatic blur placeholders and dimension detection.

### Step 2: Remote Images Configuration

```tsx
// next.config.ts
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'cdn.example.com',
        pathname: '/images/**',
      },
    ],
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
  },
};

export default nextConfig;
```

### Step 3: Remote Image with Blur Placeholder

```tsx
// components/remote-image.tsx
import Image from 'next/image';

interface RemoteImageProps {
  src: string;
  alt: string;
  width: number;
  height: number;
  blurDataURL?: string;
}

export function RemoteImage({ src, alt, width, height, blurDataURL }: RemoteImageProps) {
  return (
    <Image
      src={src}
      alt={alt}
      width={width}
      height={height}
      placeholder={blurDataURL ? 'blur' : 'empty'}
      blurDataURL={blurDataURL}
      quality={85}
    />
  );
}

// Generate blur data URL (server-side)
export async function generateBlurDataURL(imageUrl: string): Promise<string> {
  const response = await fetch(imageUrl);
  const buffer = await response.arrayBuffer();
  const base64 = Buffer.from(buffer).toString('base64');
  return `data:image/jpeg;base64,${base64}`;
}

// For a simple placeholder, use a tiny base64 color:
const shimmer = (w: number, h: number) => `
<svg width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">
  <rect width="${w}" height="${h}" fill="#e2e8f0"/>
</svg>`;

const toBase64 = (str: string) =>
  typeof window === 'undefined'
    ? Buffer.from(str).toString('base64')
    : window.btoa(str);

export const shimmerBlur = (w: number, h: number) =>
  `data:image/svg+xml;base64,${toBase64(shimmer(w, h))}`;
```

### Step 4: Responsive Images with Fill Mode

```tsx
// components/cover-image.tsx
import Image from 'next/image';

interface CoverImageProps {
  src: string;
  alt: string;
}

export function CoverImage({ src, alt }: CoverImageProps) {
  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-lg">
      <Image
        src={src}
        alt={alt}
        fill
        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        className="object-cover"
        priority={false}
      />
    </div>
  );
}

// CSS
// .relative { position: relative; }
// .aspect-video { aspect-ratio: 16 / 9; }
```

### Step 5: Image Gallery with Lazy Loading

```tsx
// components/gallery.tsx
import Image from 'next/image';

interface GalleryImage {
  id: string;
  src: string;
  alt: string;
  width: number;
  height: number;
}

export function Gallery({ images }: { images: GalleryImage[] }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
      {images.map((image, index) => (
        <div key={image.id} className="relative aspect-square">
          <Image
            src={image.src}
            alt={image.alt}
            fill
            sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover rounded-lg"
            loading={index < 4 ? 'eager' : 'lazy'} // First 4 eager, rest lazy
            quality={75}
          />
        </div>
      ))}
    </div>
  );
}
```

---

## Examples

### Example 1: Product Image with Zoom

```tsx
// components/product-image.tsx
'use client';

import Image from 'next/image';
import { useState } from 'react';

interface ProductImageProps {
  src: string;
  alt: string;
  thumbnails?: string[];
}

export function ProductImage({ src, alt, thumbnails = [] }: ProductImageProps) {
  const [activeImage, setActiveImage] = useState(src);
  const [isZoomed, setIsZoomed] = useState(false);

  return (
    <div className="product-image">
      <div
        className="main-image relative aspect-square cursor-zoom-in"
        onClick={() => setIsZoomed(!isZoomed)}
      >
        <Image
          src={activeImage}
          alt={alt}
          fill
          sizes="(max-width: 768px) 100vw, 50vw"
          className={`object-contain transition-transform ${
            isZoomed ? 'scale-150' : 'scale-100'
          }`}
          priority
          quality={90}
        />
      </div>
      
      {thumbnails.length > 0 && (
        <div className="thumbnails flex gap-2 mt-4">
          {thumbnails.map((thumb, i) => (
            <button
              key={i}
              onClick={() => setActiveImage(thumb)}
              className={`relative w-16 h-16 border-2 ${
                activeImage === thumb ? 'border-blue-500' : 'border-transparent'
              }`}
            >
              <Image
                src={thumb}
                alt={`${alt} thumbnail ${i + 1}`}
                fill
                sizes="64px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
```

### Example 2: Avatar Component

```tsx
// components/avatar.tsx
import Image from 'next/image';

interface AvatarProps {
  src?: string | null;
  name: string;
  size?: 'sm' | 'md' | 'lg';
}

const sizes = {
  sm: 32,
  md: 48,
  lg: 96,
};

export function Avatar({ src, name, size = 'md' }: AvatarProps) {
  const dimension = sizes[size];
  const initials = name.split(' ').map(n => n[0]).join('').toUpperCase();

  if (!src) {
    return (
      <div
        className="flex items-center justify-center rounded-full bg-gray-200 text-gray-600 font-medium"
        style={{ width: dimension, height: dimension }}
      >
        {initials}
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={name}
      width={dimension}
      height={dimension}
      className="rounded-full object-cover"
      quality={80}
    />
  );
}
```

---

## Edge Cases

### Case 1: Unknown Image Dimensions

**Handling:**
```tsx
// Use fill mode with aspect ratio container
function UnknownSizeImage({ src, alt }: { src: string; alt: string }) {
  return (
    <div className="relative aspect-video">
      <Image src={src} alt={alt} fill className="object-contain" />
    </div>
  );
}
```

### Case 2: Handling Image Load Errors

```tsx
'use client';

import Image from 'next/image';
import { useState } from 'react';

function ImageWithFallback({ src, fallback, alt, ...props }: any) {
  const [error, setError] = useState(false);

  return (
    <Image
      src={error ? fallback : src}
      alt={alt}
      onError={() => setError(true)}
      {...props}
    />
  );
}
```

---

## Troubleshooting

### Issue 1: Image Not Loading from Remote URL

**Cause**: Domain not configured in `next.config.ts`

**Solution:**
```tsx
// next.config.ts
images: {
  remotePatterns: [
    { protocol: 'https', hostname: 'your-domain.com' },
  ],
}
```

### Issue 2: Layout Shift (CLS) with Images

**Cause**: Missing width/height or sizes prop

**Solution:** Always provide dimensions or use fill with aspect-ratio container:
```tsx
<div className="relative aspect-video">
  <Image src={src} alt={alt} fill sizes="100vw" />
</div>
```

### Issue 3: Blur Placeholder Not Working for Remote Images

**Cause**: Remote images don't have automatic blur

**Solution:** Generate and provide `blurDataURL`:
```tsx
<Image
  src={remoteSrc}
  placeholder="blur"
  blurDataURL="data:image/svg+xml;base64,..."
/>
```

---

## Best Practices

### 1. Always Use the sizes Prop

```tsx
// Tell the browser how large the image will be at each breakpoint
<Image
  src={src}
  fill
  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
/>
```

### 2. Use priority for LCP Images

```tsx
// Above-the-fold hero images
<Image src={heroImage} priority alt="Hero" />
```

### 3. Prefer Local Imports for Static Images

```tsx
import heroImage from '@/public/hero.jpg';

// Gets automatic blur placeholder and dimensions
<Image src={heroImage} alt="Hero" placeholder="blur" />
```

---

## Success Criteria

- [ ] Local images use blur placeholder
- [ ] Remote patterns configured in next.config.ts
- [ ] sizes prop provided for responsive images
- [ ] priority set for above-the-fold images
- [ ] fill mode uses aspect-ratio containers
- [ ] No layout shift (CLS) from images
- [ ] LCP image loads within 2.5s

---

## References

### Official Documentation
- [Next.js Image Component](https://nextjs.org/docs/app/api-reference/components/image)
- [Next.js Image Optimization](https://nextjs.org/docs/app/building-your-application/optimizing/images)
- [Core Web Vitals](https://web.dev/vitals/)

### Related Skills
- [core-web-vitals-optimization](../core-web-vitals-optimization/SKILL.md)
- [nextjs-15-app-router](../nextjs-15-app-router/SKILL.md)
