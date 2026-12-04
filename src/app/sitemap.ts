import { MetadataRoute } from "next";

const BASE_URL = "https://futostudentsresults.com.ng";

export default function sitemap(): MetadataRoute.Sitemap {
  const publicPages = ["", "/verify", "/student/auth", "/advisor/auth"];

  return publicPages.map((path) => ({
    url: `${BASE_URL}${path}`,
    lastModified: new Date(),
    changeFrequency: "monthly",
    priority: path === "" ? 1 : 0.5,
  }));
}
