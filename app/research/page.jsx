import SitePage from '@/components/SitePage';
import page from '@/content/research.json';

export const metadata = { title: "Research · UM Animal Research Group" };

export default function Page() {
  return <SitePage {...page} />;
}
