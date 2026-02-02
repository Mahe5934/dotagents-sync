---
name: nextjs-15-metadata-seo
description: Implement Next.js 15 Metadata API for SEO optimization. Covers static and dynamic metadata, Open Graph, Twitter cards, JSON-LD structured data, sitemaps, and robots.txt. Use when optimizing Next.js applications for search engines and social media sharing.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires Next.js 15+, Node.js 18+.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: nextjs
  category: frontend
  runtime: nodejs
  platform: vercel
  tags: [nextjs, seo, metadata, opengraph, twitter, structured-data, sitemap]
allowed-tools: Bash(npm:*) Bash(npx:*) Read Write
---

# Next.js 15 Metadata & SEO

## When to use this skill

Use this skill when implementing SEO optimization in Next.js 15 applications using the Metadata API.

**Primary Use Cases:**
- Setting page titles, descriptions, and canonical URLs
- Configuring Open Graph for social media sharing
- Adding Twitter Card metadata
- Implementing JSON-LD structured data
- Generating dynamic sitemaps
- Configuring robots.txt

**Trigger Keywords:**
metadata, SEO, Open Graph, Twitter cards, JSON-LD, structured data, sitemap, robots.txt, Next.js metadata, generateMetadata, social sharing

**Applicable Situations:**
- **Marketing Pages**: Optimize for search engines
- **Blog/Content Sites**: Rich snippets and social sharing
- **E-commerce**: Product structured data
- **Multi-language Sites**: hreflang tags

**Related Skills:**
- `nextjs-15-app-router` - App Router fundamentals
- `core-web-vitals-optimization` - Performance SEO

**When NOT to use:**
- Pages Router (use next/head instead)
- Static HTML sites without SSR/SSG

---

## Prerequisites

### Required Packages

```bash
npm install next@^15.0.0 react@^19.0.0 react-dom@^19.0.0
```

### Environment Requirements
- Next.js 15+ with App Router
- Node.js 18+

---

## Instructions

### Step 1: Static Metadata in Layout

```tsx
// app/layout.tsx
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: {
    template: '%s | My Site',
    default: 'My Site',
  },
  description: 'Welcome to my Next.js 15 application',
  keywords: ['Next.js', 'React', 'TypeScript'],
  authors: [{ name: 'John Doe', url: 'https://example.com' }],
  creator: 'John Doe',
  publisher: 'My Company',
  metadataBase: new URL('https://example.com'),
  alternates: {
    canonical: '/',
    languages: {
      'en-US': '/en-US',
      'es-ES': '/es-ES',
    },
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://example.com',
    siteName: 'My Site',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'My Site',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    site: '@mysite',
    creator: '@johndoe',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
```

### Step 2: Dynamic Metadata with generateMetadata

```tsx
// app/blog/[slug]/page.tsx
import type { Metadata, ResolvingMetadata } from 'next';
import { notFound } from 'next/navigation';

interface PageProps {
  params: Promise<{ slug: string }>;
}

async function getPost(slug: string) {
  const res = await fetch(`https://api.example.com/posts/${slug}`, {
    next: { revalidate: 3600 },
  });
  if (!res.ok) return null;
  return res.json();
}

export async function generateMetadata(
  { params }: PageProps,
  parent: ResolvingMetadata
): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  
  if (!post) return { title: 'Post Not Found' };
  
  const previousImages = (await parent).openGraph?.images || [];
  
  return {
    title: post.title,
    description: post.excerpt,
    authors: [{ name: post.author.name }],
    openGraph: {
      title: post.title,
      description: post.excerpt,
      type: 'article',
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt,
      authors: [post.author.name],
      images: [post.coverImage, ...previousImages],
    },
    twitter: {
      card: 'summary_large_image',
      title: post.title,
      description: post.excerpt,
      images: [post.coverImage],
    },
  };
}

export default async function BlogPost({ params }: PageProps) {
  const { slug } = await params;
  const post = await getPost(slug);
  
  if (!post) notFound();
  
  return (
    <article>
      <h1>{post.title}</h1>
      <div dangerouslySetInnerHTML={{ __html: post.content }} />
    </article>
  );
}
```

### Step 3: JSON-LD Structured Data

```tsx
// app/blog/[slug]/page.tsx
import Script from 'next/script';

interface Article {
  title: string;
  content: string;
  publishedAt: string;
  author: { name: string };
  coverImage: string;
}

function ArticleJsonLd({ article, url }: { article: Article; url: string }) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.title,
    image: article.coverImage,
    datePublished: article.publishedAt,
    author: {
      '@type': 'Person',
      name: article.author.name,
    },
    publisher: {
      '@type': 'Organization',
      name: 'My Site',
      logo: {
        '@type': 'ImageObject',
        url: 'https://example.com/logo.png',
      },
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': url,
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}

// Use in page component
export default async function BlogPost({ params }: PageProps) {
  const { slug } = await params;
  const post = await getPost(slug);
  const url = `https://example.com/blog/${slug}`;
  
  return (
    <>
      <ArticleJsonLd article={post} url={url} />
      <article>
        <h1>{post.title}</h1>
      </article>
    </>
  );
}
```

### Step 4: Dynamic Sitemap

```tsx
// app/sitemap.ts
import type { MetadataRoute } from 'next';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = 'https://example.com';
  
  // Fetch dynamic routes
  const posts = await fetch('https://api.example.com/posts').then(r => r.json());
  
  const blogUrls = posts.map((post: { slug: string; updatedAt: string }) => ({
    url: `${baseUrl}/blog/${post.slug}`,
    lastModified: new Date(post.updatedAt),
    changeFrequency: 'weekly' as const,
    priority: 0.8,
  }));
  
  return [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    ...blogUrls,
  ];
}
```

### Step 5: Robots.txt Configuration

```tsx
// app/robots.ts
import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = 'https://example.com';
  
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/api/', '/admin/', '/private/'],
      },
      {
        userAgent: 'Googlebot',
        allow: '/',
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
```

---

## Examples

### Example 1: E-commerce Product Page

```tsx
// app/products/[id]/page.tsx
import type { Metadata } from 'next';

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  brand: string;
  sku: string;
  inStock: boolean;
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const product: Product = await fetch(`/api/products/${id}`).then(r => r.json());
  
  return {
    title: `${product.name} | Shop`,
    description: product.description,
    openGraph: {
      title: product.name,
      description: product.description,
      images: [product.image],
      type: 'website',
    },
  };
}

function ProductJsonLd({ product }: { product: Product }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'Product',
          name: product.name,
          description: product.description,
          image: product.image,
          sku: product.sku,
          brand: { '@type': 'Brand', name: product.brand },
          offers: {
            '@type': 'Offer',
            price: product.price,
            priceCurrency: 'USD',
            availability: product.inStock
              ? 'https://schema.org/InStock'
              : 'https://schema.org/OutOfStock',
          },
        }),
      }}
    />
  );
}
```

### Example 2: Multi-language Metadata

```tsx
// app/[lang]/page.tsx
import type { Metadata } from 'next';

const translations = {
  en: { title: 'Welcome', description: 'Welcome to our site' },
  es: { title: 'Bienvenido', description: 'Bienvenido a nuestro sitio' },
};

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  const t = translations[lang as keyof typeof translations] || translations.en;
  
  return {
    title: t.title,
    description: t.description,
    alternates: {
      canonical: `/${lang}`,
      languages: {
        'en': '/en',
        'es': '/es',
      },
    },
  };
}
```

---

## Edge Cases

### Case 1: Missing Image Metadata

**Handling:**
```tsx
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const post = await getPost((await params).slug);
  
  // Fallback image if post has none
  const image = post?.coverImage || '/default-og.png';
  
  return {
    openGraph: {
      images: [{ url: image, width: 1200, height: 630 }],
    },
  };
}
```

### Case 2: Dynamic Base URL

```tsx
// app/layout.tsx
export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : 'http://localhost:3000'
  ),
};
```

---

## Troubleshooting

### Issue 1: Metadata Not Appearing in Head

**Cause**: Using Pages Router syntax or wrong export name

**Solution:** Use `metadata` or `generateMetadata` exports (not `getStaticProps`)

### Issue 2: Open Graph Images Not Loading

**Cause**: Relative URLs without metadataBase

**Solution:** Set `metadataBase` in root layout or use absolute URLs

### Issue 3: Sitemap Returns 404

**Cause**: File in wrong location or wrong export

**Solution:** Place `sitemap.ts` in `app/` directory with default export

---

## Best Practices

### 1. Use Title Templates

```tsx
export const metadata: Metadata = {
  title: {
    template: '%s | Brand Name',
    default: 'Brand Name',
  },
};
```

### 2. Always Set metadataBase

```tsx
export const metadata: Metadata = {
  metadataBase: new URL('https://example.com'),
};
```

### 3. Implement Structured Data for Rich Snippets

Use JSON-LD for articles, products, organizations, and FAQs.

---

## Success Criteria

- [ ] Static metadata exports in layouts/pages
- [ ] Dynamic metadata with generateMetadata
- [ ] Open Graph and Twitter cards configured
- [ ] JSON-LD structured data implemented
- [ ] Sitemap generated dynamically
- [ ] Robots.txt configured
- [ ] All images have proper dimensions

---

## References

### Official Documentation
- [Next.js Metadata API](https://nextjs.org/docs/app/api-reference/functions/generate-metadata)
- [Next.js SEO Guide](https://nextjs.org/learn/seo)
- [Schema.org](https://schema.org/)
- [Open Graph Protocol](https://ogp.me/)

### Related Skills
- [nextjs-15-app-router](../nextjs-15-app-router/SKILL.md)
- [core-web-vitals-optimization](../core-web-vitals-optimization/SKILL.md)
