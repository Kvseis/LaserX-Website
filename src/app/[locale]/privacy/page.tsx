import PrivacyPage from '@/components/PrivacyPage';
import { getSiteCopy, readLocale, siteMetadata } from '@/lib/site-copy';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  return siteMetadata(await readLocale(params), 'privacy');
}

export default async function Page({ params }: Props) {
  const locale = await readLocale(params);
  return <PrivacyPage locale={locale} copy={await getSiteCopy(locale)} />;
}
