/** Resolves a stored image_url (asset URL, absolute URL, or storage path) to a renderable src. */
export function projectImageSrc(imageUrl: string | null): string | null {
  if (!imageUrl) return null;
  if (imageUrl.startsWith("http://") || imageUrl.startsWith("https://") || imageUrl.startsWith("/"))
    return imageUrl;
  return `/api/public/project-image/${imageUrl}`;
}
