import { isIP } from 'node:net';

export const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;
const SHANGHAI = 8 * 60 * MINUTE;
const periods = { 上午: [9, 12], 中午: [12, 14], 午休: [12, 14], 下午: [13, 18], 晚上: [18, 22] };
const digits = '零一二三四五六七八九';

export function earlyMorning(now) {
  return Math.floor((now + SHANGHAI) / DAY) * DAY - SHANGHAI;
}

export function showTime(time) {
  return new Intl.DateTimeFormat('zh-CN', {
    timeZone: 'Asia/Shanghai', month: 'numeric', day: 'numeric',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).format(time);
}

function parseNumber(value) {
  if (!value) return NaN;
  if (/^\d+$/.test(value)) return Number(value);
  const parts = value.replaceAll('两', '二').split('十');
  if (parts.length === 1) return digits.indexOf(parts[0]);
  if (parts.length !== 2) return NaN;
  return (parts[0] ? digits.indexOf(parts[0]) : 1) * 10 + (parts[1] ? digits.indexOf(parts[1]) : 0);
}

export function splitMessage(text) {
  const matches = [...text.matchAll(/https?:\/\/[^\s<>"'，。；！？、）》】]+/gi)];
  const sources = [];
  for (const [match] of matches) {
    const url = URL.parse(match.replace(/[)\].,!?]+$/, ''));
    if (!url || url.username || url.password) continue;
    const hostname = url.hostname.toLowerCase().replace(/\.$/, '');
    if (!hostname.includes('.') || isIP(hostname) || hostname.endsWith('.local') ||
        hostname.endsWith('.localhost') || hostname.endsWith('.internal')) continue;
    if (!sources.includes(url.href)) sources.push(url.href);
  }
  return { sources, prose: text.replace(/https?:\/\/[^\s<>"'，。；！？、）》】]+/gi, ' ').trim() };
}

function windowFor(text, now, priorMinutes) {
  // A single explicit local period or appointment keeps the consent unambiguous.
  const statedPeriods = [...new Set(text.match(/上午|中午|午休|下午|晚上/g))];
  if (statedPeriods.length > 1 || /或|每[天周]|工作日|凌晨/.test(text)) return null;
  const clocks = text.match(/(?:\d{1,2}|[零一二两三四五六七八九十]{1,3})\s*点|\b\d{1,2}[:：]\d{2}\b/g);
  if ((clocks?.length ?? 0) > 1) return null;
  const relative = text.match(/(\d{1,3}|[一二两三四五六七八九十]{1,3})\s*分钟后/);
  const budget = text.match(/(\d{1,3}|[一二两三四五六七八九十]{1,3})\s*分钟(?!后|钟|前|内)/);
  const minutes = budget ? parseNumber(budget[1]) : priorMinutes ?? 15;
  if (minutes < 1 || minutes > 120) return null;
  const day = earlyMorning(now) + (text.includes('后天') ? 2 * DAY : text.includes('明天') ? DAY : 0);
  if (/后天.*明天|明天.*后天|下[周星期]|周[一二三四五六日天]|下个月|\d+月\d+/.test(text)) return null;
  const hour = text.match(/(\d{1,2}|[零一二两三四五六七八九十]{1,3})\s*点(?:(半)|([0-5]?\d)\s*分)?|\b(\d{1,2})[:：]([0-5]\d)\b/);
  const period = Object.keys(periods).find(key => text.includes(key));
  let start;
  if (relative) {
    const delay = parseNumber(relative[1]);
    if (!(delay >= 1 && delay <= 720)) return null;
    start = now + delay * MINUTE;
  } else if (hour) {
    let h = parseNumber(hour[1] ?? hour[4]);
    if (['下午', '晚上'].includes(period) && h < 12) h += 12;
    if (h < 0 || h > 23 || (/上午/.test(text) && h > 12)) return null;
    start = day + (60 * h + (hour[2] ? 30 : Number(hour[3] ?? hour[5] ?? 0))) * MINUTE;
  }
  if (start !== undefined) {
    if (start < now) return null;
    return { mode: 'appointment', start, end: start + (minutes + 5) * MINUTE, minutes, notify: true };
  }
  if (!period) return null;
  const [from, to] = periods[period];
  if (day + to * 60 * MINUTE <= now) return null;
  return { mode: 'window', start: day + from * 60 * MINUTE,
    end: day + to * 60 * MINUTE, minutes, notify: /提醒|通知|叫我/.test(text) };
}

export function parseIntent(text, now, priorMinutes) {
  const clean = text.trim();
  if (/^(帮助|用法|help|\/help)$/i.test(clean)) return { kind: 'help' };
  if (/^(列表|待读|待办|list|\/list)$/i.test(clean)) return { kind: 'list' };
  const { sources, prose } = splitMessage(clean);
  const taskId = prose.match(/#(\d+)\b/)?.[1];
  const instruction = prose.replace(/^(?:标题|文章)[:：][^\n]*$/gm, '').replace(/#\d+\b/g, '').trim();
  if (sources.length > 1) return { kind: 'clarify' };
  const url = sources[0];
  const title = clean.match(/^(?:标题|文章)[:：]\s*([^\n<]{1,100})$/m)?.[1]?.trim();
  const material = { url, title };
  if (!url && /撤销.*午休|恢复午休|取消午休勿扰/.test(instruction)) return { kind: 'unmuteLunch' };
  if (!url && /^(以后|从今以后|每天).{0,8}(午休|中午).{0,8}(别|不|不要).{0,4}(提醒|通知)[。！! ]*$/.test(instruction)) {
    return { kind: 'muteLunch' };
  }
  if (!url && /^今天(全都|都)?(?:别|不|暂停)(?:再)?(?:发)?(?:提醒|通知)[我了。！! ]*$/.test(instruction)) {
    return { kind: 'muteToday' };
  }
  if (!url && /^(恢复今天提醒|取消今天勿扰)[。！! ]*$/.test(instruction)) return { kind: 'unmuteToday' };
  if (!url && /^(取消|取消这篇|不读了|以后不读了)[。！! ]*$/.test(instruction)) return { kind: 'cancel', taskId };
  if (!url && /^(读完了?|已读完|完成|这篇读完了|开始读了?)[。！! ]*$/.test(instruction)) {
    return { kind: /开始/.test(instruction) ? 'started' : 'done', taskId };
  }
  if (!url && /^(暂停|稍后|今天先放一放|今天.{0,6}不读(?:了)?|今天算了)[。！! ]*$/.test(instruction)) {
    return { kind: 'pause', taskId };
  }

  if (/不安排|(?:别|不|不要|不用|无需)(?:再|发)?(?:提醒|通知|叫我)|只收藏|先存|先收藏|仅收藏|先保存/.test(instruction)) {
    return url ? { kind: 'save', ...material } : { kind: 'clarify', taskId };
  }
  const request = /提醒|通知|叫我|改到|改期|找时间|有空|空档|再读|安排|开始读/.test(instruction);
  if (request) {
    const plan = windowFor(instruction, now, priorMinutes);
    return plan ? { kind: 'plan', taskId, ...material, plan } : { kind: 'clarify', taskId, ...material };
  }
  if (url) return { kind: 'save', ...material };
  return { kind: 'clarify', taskId };
}

export const help = `发送一条文章链接即可收藏。
安排阅读可说「今天下午有 20 分钟空档时提醒我读这篇」，或者「5 分钟后提醒我，留 15 分钟」。
回复提醒可说「明天下午再提醒」「稍后」「开始读了」「读完了」或「取消」。也可以加编号，例如 #3 读完了。
发送「列表」查看待处理文章。「以后午休别提醒」设置 12:00–14:00 勿扰，「撤销午休勿扰」恢复。`;
