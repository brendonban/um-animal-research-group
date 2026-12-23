import SitePage from '@/components/SitePage';
import page from '@/content/join.json';

export const metadata = { title: "Get involved · UM Animal Research Group" };

export default function Page() {
  return <SitePage {...page} />;
}
