import SitePage from '@/components/SitePage';
import page from '@/content/animal.json';

export const metadata = { title: "Animal team · UM Animal Research Group" };

export default function Page() {
  return <SitePage {...page} />;
}
