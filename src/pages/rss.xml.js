import rss from '@astrojs/rss';
import { SITE_TITLE } from '../consts';
import { t } from '../i18n';
import { getPosts } from '../utils';

export async function GET(context) {
  const posts = (await getPosts('zh')).filter((p) => !p.onlyZh);
  return rss({
    title: SITE_TITLE,
    description: t('zh').description,
    site: context.site,
    items: posts.map((post) => ({ title: post.data.title, description: post.data.description, pubDate: post.data.date, link: post.href })),
  });
}
