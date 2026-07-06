import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Prefix a public/ asset path with the build-time basePath so it resolves
 * under a sub-path deployment (e.g. GitHub Pages at /playlist-randomizer/).
 * Returns the path unchanged when basePath is "" (local dev, custom domain).
 */
export function withBasePath(path: string): string {
  const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
  return `${base}${path}`;
}
