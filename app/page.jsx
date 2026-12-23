import SitePage from '@/components/SitePage';
import page from '@/content/index.json';

export const metadata = { title: "UM Animal Research Group" };

export default function Page() {
  return <SitePage {...page} />;
}
