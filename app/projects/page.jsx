import SitePage from '@/components/SitePage';
import page from '@/content/projects.json';

export const metadata = { title: "Projects · UM Animal Research Group" };

export default function Page() {
  return <SitePage {...page} />;
}
