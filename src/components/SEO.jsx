import React from 'react';
import { Helmet } from 'react-helmet-async';

const SITE_URL = 'https://hamimreja.in';

export default function SEO({
  title,
  description,
  url,
  image,
  type = 'website',
  noindex = false,
  jsonLd = null,
}) {
  const defaultTitle = 'Hamim Reja — Full-Stack Software Engineer in Kolkata | Systems & AI';
  const defaultDesc =
    'Portfolio of Hamim Reja — Full-Stack Software Engineer in Kolkata, Backend Systems Architect, and Startup Builder specializing in React, Next.js, Node.js, TypeScript, WebRTC, and Edge AI.';
  const defaultImage = `${SITE_URL}/HeroSection.webp`;

  const resolvedTitle = title ? `${title} | Hamim Reja` : defaultTitle;
  const resolvedDesc = description || defaultDesc;
  const normalizedPath = url ? (url.startsWith('/') ? url : `/${url}`) : '/';
  const resolvedUrl = normalizedPath === '/' ? `${SITE_URL}/` : `${SITE_URL}${normalizedPath}`;
  const resolvedImage = image
    ? image.startsWith('http')
      ? image
      : `${SITE_URL}${image.startsWith('/') ? image : `/${image}`}`
    : defaultImage;

  return (
    <Helmet>
      <title>{resolvedTitle}</title>
      <meta name="description" content={resolvedDesc} />
      <meta
        name="robots"
        content={noindex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large, max-snippet:-1'}
      />
      <link rel="canonical" href={resolvedUrl} />

      <meta property="og:type" content={type} />
      <meta property="og:title" content={resolvedTitle} />
      <meta property="og:description" content={resolvedDesc} />
      <meta property="og:image" content={resolvedImage} />
      <meta property="og:url" content={resolvedUrl} />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={resolvedTitle} />
      <meta name="twitter:description" content={resolvedDesc} />
      <meta name="twitter:image" content={resolvedImage} />

      {jsonLd && (
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      )}
    </Helmet>
  );
}
