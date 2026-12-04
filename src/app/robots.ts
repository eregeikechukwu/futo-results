import { MetadataRoute } from "next";

const BASE_URL = "https://futostudentsresults.com.ng";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/advisor/", "/students/", "/api/"],
    },
    sitemap: `${BASE_URL}/sitemap.xml`,
  };
}
