/**
 * 对话朗读通道（无障碍）。
 *
 * 文本框为了逐字动画，把每个字符渲染成多层重叠的 span（占位层 + 描边层 + 内层），
 * 读屏会把这些重复文本逐字念出来，得到的是一堆碎片而不是一句话。因此视觉 DOM 标记为
 * aria-hidden，整句通过这里交给一个仅对辅助技术可见的 aria-live 区域。
 *
 * 挂点在 say 演出的 startFunction：它在 commit 之后运行，文本与说话人来自闭包，
 * 不会读到下一句；剧本用 setTextbox hide 隐藏文本框时演出照常执行，朗读因此不会丢失。
 */

import { getPlainText } from '@/Stage/TextBox/TextBox';

export const A11Y_POLITE_REGION_ID = 'webgal-a11y-dialog-live';

/** 同一句在极短时间内被重复投递时跳过，避免重复朗读。 */
const DEDUP_WINDOW_MS = 800;
let lastMessage = '';
let lastAt = 0;

/**
 * 去掉 WebGAL 的富文本与注音语法，只保留该念出来的正文。
 * `[正文](style=...)`、`[正文](ruby)` 都还原成 `正文`；注音不朗读，避免与汉字重复。
 */
export function toSpeakableText(raw: string | null | undefined): string {
  if (!raw) return '';
  // 解析交给引擎自己的实现：拓展语法、注音、转义都由它处理，这里只做朗读需要的空白归一。
  return getPlainText(raw)
    .replace(/\u00a0/g, ' ')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{2,}/g, '\n')
    .trim();
}

export interface IDialogAnnouncement {
  /** 本句看到的正文，取自剧本原文 */
  text: string;
  /** 说话人，没有则只读正文 */
  speaker?: string;
}

/** 把一句对话作为整体交给辅助技术。 */
export function announceDialog({ text, speaker }: IDialogAnnouncement): void {
  const spoken = toSpeakableText(text);
  if (!spoken) return;

  const who = toSpeakableText(speaker);
  const message = who ? `${who}：${spoken}` : spoken;

  const now = Date.now();
  if (message === lastMessage && now - lastAt < DEDUP_WINDOW_MS) return;
  lastMessage = message;
  lastAt = now;

  const region = document.getElementById(A11Y_POLITE_REGION_ID);
  // 容器尚未挂载（例如演出早于界面初始化）时静默放弃，不影响游戏流程。
  if (!region) return;
  region.textContent = message;
}
