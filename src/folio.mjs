import { readFileSync } from 'node:fs';
import { splitMessage } from './intent.mjs';

export function matchFolioDocument(backup, url) {
  if (typeof backup.projectId !== 'string' || !backup.projectId || !Array.isArray(backup.docs)) {
    throw new Error('请选择 Folio 导出的完整项目备份。');
  }
  const docs = backup.docs.filter(doc => typeof doc.id === 'string' && doc.id &&
    new Set([doc.provenance?.sourceUrl, doc.provenance?.originalUrl].map(value =>
      typeof value === 'string' ? splitMessage(value).sources[0] : undefined)).has(url));
  if (docs.length !== 1) throw new Error('备份需要包含唯一一份来源链接与 DropIn 文章一致的资料。');
  return { project: backup.projectId, document: docs[0].id };
}

export function matchBackup(path, url) {
  return matchFolioDocument(JSON.parse(readFileSync(path, 'utf8')), url);
}

export function folioLink({ project, document }, base = 'http://127.0.0.1:4318/') {
  const url = new URL(base);
  if (!['http:', 'https:'].includes(url.protocol) || !['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname)) {
    throw new Error('Folio 本地连接须使用回环地址。');
  }
  url.hash = new URLSearchParams({ 'dropin-project': project, 'dropin-doc': document }).toString();
  return url.href;
}
