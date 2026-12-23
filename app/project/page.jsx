import SitePage from '@/components/SitePage';
import page from '@/content/project.json';

export const metadata = { title: "Project · UM Animal Research Group" };

export default function Page() {
  return <SitePage {...page} />;
}
