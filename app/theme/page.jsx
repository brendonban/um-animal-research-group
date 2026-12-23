import SitePage from '@/components/SitePage';
import page from '@/content/theme.json';

export const metadata = { title: "Research theme · UM Animal Research Group" };

export default function Page() {
  return <SitePage {...page} />;
}
