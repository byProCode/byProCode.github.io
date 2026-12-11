// 站点信息集中在这里改
export const SITE_TITLE = 'Procode';
export const SITE_DESCRIPTION = '记录学习计算机科学路上的笔记与想法。';
export const AUTHOR = 'Procode';
export const GITHUB_USER = 'byProCode';
export const GITHUB_URL = `https://github.com/${GITHUB_USER}`;
/** 建站日期，用于首页「已运行 N 天」 */
export const SITE_BORN = '2026-12-12';
/** 终端提示符 procode@blog 里的两段 */
export const PROMPT_USER = 'procode';
export const PROMPT_HOST = 'blog';
/** 不想出现在「项目」和简历里的公开仓库 */
export const PROJECT_EXCLUDE = ['byProCode'];

export const NAV = [
  { href: '/', cmd: 'cd ~', label: '首页' },
  { href: '/archive/', cmd: 'ls posts', label: '文章' },
  { href: '/projects/', cmd: 'ls projects', label: '项目' },
  { href: '/resume/', cmd: 'cat resume', label: '简历' },
  { href: '/now/', cmd: 'now', label: '此刻' },
  { href: '/about/', cmd: 'whoami', label: '关于' },
];
