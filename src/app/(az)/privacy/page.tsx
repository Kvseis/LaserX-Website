import PrivacyPage from '@/components/PrivacyPage';
import { getSiteCopy, siteMetadata } from '@/lib/site-copy';

export function generateMetadata() {
  return siteMetadata('az', 'privacy');
}

export default async function Page() {
  return <PrivacyPage locale="az" copy={await getSiteCopy('az')} />;
}
