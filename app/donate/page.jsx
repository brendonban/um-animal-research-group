import SitePage from '@/components/SitePage';
import page from '@/content/donate.json';

export const metadata = { title: "Donate an animal · UM Animal Research Group" };

export default function Page() {
  return <SitePage {...page} />;
}
