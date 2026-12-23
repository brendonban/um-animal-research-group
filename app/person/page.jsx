import SitePage from '@/components/SitePage';
import page from '@/content/person.json';

export const metadata = { title: "Profile · UM Animal Research Group" };

export default function Page() {
  return <SitePage {...page} />;
}
