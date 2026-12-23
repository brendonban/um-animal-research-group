import SitePage from '@/components/SitePage';
import page from '@/content/news.json';

export const metadata = { title: "News · UM Animal Research Group" };

export default function Page() {
  return <SitePage {...page} />;
}
