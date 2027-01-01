/**
 * What dropsea.net says about itself without JavaScript: the home page's metadata and words.
 * Every claim here is one the web app does today (README, `lib/strings.ts`). Change it with the
 * product, and move the `<lastmod>` in `public/sitemap.xml` when the words change. Albums need
 * Dropsea's backend, which the web deploy does not name yet.
 */
export const HOME_URL = 'https://dropsea.net/';

export const HOME = {
  title: 'Dropsea: photos and files by Oxy',
  description:
    'Photos and files by Oxy. Dropsea organises what you keep in Oxy Files; the files themselves stay in Oxy Files.',
  heading: 'Photos and files by Oxy',
  intro:
    'Dropsea organises what you keep in Oxy Files. The files themselves stay in Oxy Files. On the web, Dropsea runs in your browser at dropsea.net.',
  sections: [
    {
      title: 'Your files, on every device',
      text: 'Sign in with Oxy to see your Oxy Files and your photos here. Files you upload to Oxy Files appear on every device you sign in on.',
    },
    {
      title: 'Photos',
      text: 'Photos and videos you keep in Oxy Files appear together in Photos, newest first.',
    },
    {
      title: 'Work with your files',
      text: 'Look at your files as icons or as a list, search them by name and preview them. Upload files you pick from your device and download the ones you need. Files you move to the Trash can be put back.',
    },
    {
      title: 'Albums',
      text: 'Dropsea is made to keep photos together in albums. Albums need Dropsea’s online service, which is not available yet on dropsea.net.',
    },
    {
      title: 'English and Spanish',
      text: 'Dropsea speaks English and Spanish, following the language of your Oxy account.',
    },
  ],
};

/** The links in the footer of the home page and of the app's sidebar (`strings.footer` words them). */
export const ECOSYSTEM_LINKS = [
  { href: 'https://mention.org/', label: 'Mention' },
  { href: 'https://oxy.so/', label: 'Built by Oxy' },
];
