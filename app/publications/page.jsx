import SitePage from '@/components/SitePage';
import page from '@/content/publications.json';

export const metadata = { title: "Publications · UM Animal Research Group" };

export default function Page() {
  return <SitePage {...page} />;
}
