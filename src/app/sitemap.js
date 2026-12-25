import { fetchAllBlogs } from "../services/blogUtils";
import { fetchAllFreelanceProjects } from "../services/freelanceUtils";
import { getDefaultSiteMode, SITE_MODES, SITE_URL } from "../config/siteMode";

export const dynamic = 'force-static';

// Each deploy lists its home and the pages it's the official home of: blogs on the recruiter site, case studies on the
// freelance one (their canonicals say the same). Trailing slashes as the site serves them (trailingSlash), no redirects.
export default async function sitemap() {
  const baseUrl = SITE_URL;
  const home = {
    url: `${baseUrl}/`,
    lastModified: new Date(),
    changeFrequency: 'monthly',
    priority: 1,
  };

  if (getDefaultSiteMode() === SITE_MODES.freelance) {
    const projects = await fetchAllFreelanceProjects();
    const projectUrls = projects.map((project) => ({
      url: `${baseUrl}/works/${project.id}/`,
      lastModified: new Date(),
    }));
    return [home, ...projectUrls];
  }

  const blogs = await fetchAllBlogs();
  const blogUrls = blogs.map((blog) => ({
    url: `${baseUrl}/blogs/${blog.id}/`,
    lastModified: new Date(),
  }));

  return [
    home,
    {
      url: `${baseUrl}/blogs/`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    ...blogUrls,
  ];
}
