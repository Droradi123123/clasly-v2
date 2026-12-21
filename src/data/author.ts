/**
 * The named author of the blog articles. Shown in the article byline, in Article schema
 * (author: Person) and on /team. Only facts she approved go here; add bio lines, sameAs
 * (LinkedIn) and an image when she provides them.
 */
import { SITE } from '@/config/site';

export const AUTHOR = {
  name: 'דנה גרוסמן',
  id: 'dana-grossman',
  role: 'כותבת ועורכת את המדריכים והמאמרים של RealAI',
  sameAs: [] as string[],
};

export const AUTHOR_URL = `${SITE.url}/team#${AUTHOR.id}`;

export const authorPerson = () => ({
  '@type': 'Person',
  '@id': AUTHOR_URL,
  name: AUTHOR.name,
  url: AUTHOR_URL,
  jobTitle: AUTHOR.role,
  worksFor: { '@id': `${SITE.url}/#organization` },
  ...(AUTHOR.sameAs.length ? { sameAs: AUTHOR.sameAs } : {}),
});
