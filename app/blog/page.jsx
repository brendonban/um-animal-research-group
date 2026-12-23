import SitePage from '@/components/SitePage';
import page from '@/content/blog.json';

export const metadata = { title: "Blog · UM Animal Research Group" };

export default function Page() {
  return <SitePage {...page} />;
}
