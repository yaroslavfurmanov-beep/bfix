/** Prefix a /public path with the site base (needed when the site lives in a sub-folder, e.g. GitHub Pages). */
export const asset = (path: string) => `${import.meta.env.BASE_URL.replace(/\/$/, '')}${path}`;

/** srcset with the 800px copy ("name-800.webp") for phones and the full file for big / retina screens */
export const srcset800 = (src: string, fullWidth: number) => `${src.replace(/\.webp$/, '-800.webp')} 800w, ${src} ${fullWidth}w`;
