import BlogWall from "../../sections/BlogWall/BlogWall";
import { MODE_ASSETS } from "../../config/siteMode";

export const metadata = {
  title: "BlogWall",
  description: "Insights, interpretations, and journeys by Mudit Garg, absolutely no AI",
  // Its own address (not the home page's, inherited from the layout), on the recruiter site: the blogs' one home
  alternates: {
    canonical: `${MODE_ASSETS.recruiter.siteUrl}/blogs/`,
  },
  // Whole object: a page's openGraph replaces the layout's, it doesn't merge
  openGraph: {
    title: "BlogWall | Mudit Garg",
    description: "Insights, interpretations, and journeys by Mudit Garg, absolutely no AI",
    url: `${MODE_ASSETS.recruiter.siteUrl}/blogs/`,
    siteName: "Mudit Garg",
    locale: "en_US",
    type: "website",
  },
};

export default function BlogsPage() {
  return <BlogWall />;
}