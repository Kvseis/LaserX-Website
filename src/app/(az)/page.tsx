import HomePage from '@/components/HomePage';
import { getSiteCopy, siteMetadata } from '@/lib/site-copy';
import { absolutePageUrl } from '@/lib/site-urls';

const website = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'LaserX',
  url: absolutePageUrl('az', 'home'),
};

export function generateMetadata() {
  return siteMetadata('az', 'home');
}

export default async function Page() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(website).replace(/</g, '\\u003c') }}
      />
      <HomePage locale="az" copy={await getSiteCopy('az')} />
    </>
  );
}
