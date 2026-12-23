import SitePage from '@/components/SitePage';
import page from '@/content/admin.json';

export const metadata = { title: "Admin · UM Animal Research Group" };

export default function Page() {
  return <SitePage {...page} />;
}
