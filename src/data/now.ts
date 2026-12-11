// 「此刻」页面里需要手动维护的部分：改完推送即可。留空的栏目不会显示。
// 「在学」「在写」两栏是自动的（来自 study.ts 和 GitHub），不用在这里填。

export interface NowItem { title: string; note?: string; url?: string }

export const LISTENING: NowItem[] = [];
export const READING: NowItem[] = [];
export const PLAYING: NowItem[] = [];
