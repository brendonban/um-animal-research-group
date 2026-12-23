/* The pages link to each other as research.html, people.html and so on: map those to the routes. */
export default {
  images: { unoptimized: true },
  async rewrites() { return [{ source: '/index.html', destination: '/' }, { source: '/:page([a-z]+).html', destination: '/:page' }]; }
};
