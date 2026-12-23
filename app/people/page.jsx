import SitePage from '@/components/SitePage';
import page from '@/content/people.json';

export const metadata = { title: "Team · UM Animal Research Group" };

export default function Page() {
  return <SitePage {...page} />;
}
