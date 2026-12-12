// 中英文两种语言的固定文字都在这里。中文在 /，英文在 /en/。
export type Lang = 'zh' | 'en';

const zh = {
  htmlLang: 'zh-CN',
  description: '我在 Monash 学计算机，这里放我写的东西和做的小项目。',
  nav: [
    { href: '/archive/', label: '文章' },
    { href: '/projects/', label: '项目' },
    { href: '/now/', label: '此刻' },
    { href: '/resume/', label: '简历' },
    { href: '/about/', label: '关于' },
  ],
  navLabel: '导航', switchTo: 'EN', switchTitle: 'Read in English',
  soundOn: '声音 开', soundOff: '声音 关', back: '← 回到树下', tags: '标签', loading: '读取中…',
  hi: '嗨，我是 Procode。',
  sceneWriting: '写点东西', sceneProjects: '小项目',
  writingLead: (n: number) => `学到什么就记什么。目前 ${n} 篇，每周日会自动多一篇周报。`,
  byTag: '按标签翻', allPosts: (n: number) => `全部 ${n} 篇 →`,
  projectsLead: '手痒了就做一个。列表从 GitHub 自动同步。', allProjects: (n: number) => `全部 ${n} 个 →`,
  noDescription: '还没写简介',
  degree: '计算机科学本科', major: '方向',
  moons: (n: number) => `这学期绕着${['零', '一', '两', '三', '四', '五', '六'][n] ?? n}门课转`,
  leaves: (n: number) => `${n} 片新叶子`,
  leavesLead: (total: number, days: number) => `过去一年往 GitHub 交过 ${total} 次代码，分布在 ${days} 天里。哪天写了，树上就多一片。越大的那片，那天写得越多。`,
  noLeaves: '还没读到提交记录，过几个小时会自己长出来。',
  times: (n: number) => `${n} 次`, today: '今天', seeGithub: '去 GitHub 看 →',
  nowHere: '吉隆坡，这会儿', learning: '在学', making: '在做', writing: '在写', listening: '在听', reading: '在读', playing: '在玩',
  student: '计算机科学本科生', education: '教育', taking: '在修课程', courses: '课程', projects: '项目', skills: '技能 · 按公开仓库的代码量统计', posts: '写作', savePdf: '另存为 PDF',
  resumeNote: '课程状态、技能和项目会自动更新', done: '已修', doing: '在修', planned: '计划', fullResume: '完整简历 →',
  archive: '文章', archiveLead: (n: number) => `共 ${n} 篇，周报由脚本每周自动生成。`, noPosts: '还没有文章', draft: '（草稿）', onlyZh: '', updated: '更新于', nPosts: (n: number) => `${n} 篇文章。`,
  now: '此刻', nowLead: '这一页的内容是自己更新的。', nowDesc: '我现在在学什么、写什么。', time: '时间', term: '学期', recentRepos: '在做 · 最近更新的项目', feed: '动态 · 实时来自 GitHub',
  projectsPageLead: '自动同步自 GitHub，按最近更新排序。', projectsDesc: '我在 GitHub 上的公开项目，列表自动同步。', reposDown: '暂时读不到仓库列表，去 GitHub 看：',
  resume: '简历', resumeDesc: 'Procode 的简历：教育、课程、技能与项目，内容自动同步。', about: '关于',
  notFound: '这里什么都没有', notFoundLead: '页面不存在，或者已经搬走了。', goHome: '回到首页',
};
export type Strings = typeof zh;

const en: Strings = {
  htmlLang: 'en',
  description: 'I study computer science at Monash. This is where I keep my notes and small projects.',
  nav: [
    { href: '/archive/', label: 'Writing' },
    { href: '/projects/', label: 'Projects' },
    { href: '/now/', label: 'Now' },
    { href: '/resume/', label: 'Résumé' },
    { href: '/about/', label: 'About' },
  ],
  navLabel: 'Navigation', switchTo: '中文', switchTitle: '切换到中文',
  soundOn: 'Sound on', soundOff: 'Sound off', back: '← Back to the tree', tags: 'Tags', loading: 'Loading…',
  hi: 'Hi, I’m Procode.',
  sceneWriting: 'Writing', sceneProjects: 'Small projects',
  writingLead: (n) => `Whatever I learn, I write down. ${n} post${n === 1 ? '' : 's'} so far, plus a weekly report that writes itself every Sunday.`,
  byTag: 'Browse by tag', allPosts: (n) => `All ${n} posts →`,
  projectsLead: 'I build one when I get the itch. Synced from GitHub.', allProjects: (n) => `All ${n} projects →`,
  noDescription: 'No description yet',
  degree: 'Bachelor of Computer Science', major: 'Major in',
  moons: (n) => `In orbit this term: ${n} unit${n === 1 ? '' : 's'}`,
  leaves: (n) => `${n} new ${n === 1 ? 'leaf' : 'leaves'}`,
  leavesLead: (total, days) => `${total} contributions on GitHub over the past year, spread across ${days} day${days === 1 ? '' : 's'}. Every day I write code, the tree grows a leaf. The bigger the leaf, the busier the day.`,
  noLeaves: 'No contribution data yet. Leaves will grow back in a few hours.',
  times: (n) => `${n} contribution${n === 1 ? '' : 's'}`, today: 'Today', seeGithub: 'See it on GitHub →',
  nowHere: 'Kuala Lumpur, right now', learning: 'Learning', making: 'Making', writing: 'Writing', listening: 'Listening', reading: 'Reading', playing: 'Playing',
  student: 'Computer science undergraduate', education: 'Education', taking: 'Taking now', courses: 'Courses', projects: 'Projects', skills: 'Skills · by lines of public code', posts: 'Writing', savePdf: 'Save as PDF',
  resumeNote: 'Courses, skills and projects update themselves', done: 'Done', doing: 'Taking', planned: 'Planned', fullResume: 'Full résumé →',
  archive: 'Writing', archiveLead: (n) => `${n} post${n === 1 ? '' : 's'}. A script writes the weekly reports.`, noPosts: 'Nothing here yet', draft: ' (draft)', onlyZh: 'Chinese only', updated: 'updated', nPosts: (n) => `${n} post${n === 1 ? '' : 's'}.`,
  now: 'Now', nowLead: 'This page keeps itself up to date.', nowDesc: 'What I’m learning and building right now.', time: 'Time', term: 'Term', recentRepos: 'Making · recently updated', feed: 'Activity · live from GitHub',
  projectsPageLead: 'Synced from GitHub, most recent first.', projectsDesc: 'My public projects on GitHub, synced automatically.', reposDown: 'The repo list is unavailable right now. Try GitHub: ',
  resume: 'Résumé', resumeDesc: 'Procode’s résumé: education, courses, skills and projects, kept up to date automatically.', about: 'About',
  notFound: 'Nothing here', notFoundLead: 'This page doesn’t exist, or it has moved.', goHome: 'Go home',
};

export const strings = { zh, en };
export const t = (lang: Lang): Strings => strings[lang];
