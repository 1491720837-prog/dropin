import { copyFileSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const target = process.argv[2];
if (!target) throw new Error('请提供 Folio 项目目录。');
const dist = join(resolve(target), 'dist');
const app = join(dist, 'app.js');
const hook = `
// DropIn reading panel is available from the Mac loopback entry.
if (['localhost', '127.0.0.1'].includes(location.hostname)) {
  import('./dropin-reading.js').then(({ mountDropIn }) => {
    mountDropIn({
      openDocument: async ({ project, document }) => {
        const next = project === state.projectId ? state : await readSavedProject(project);
        if (!next?.docs.some(doc => doc.id === document)) throw new Error('未找到关联文献');
        if (next !== state) {
          next.activeDoc = document;
          next.page = 1;
          await switchProject(next);
        } else if (state.activeDoc !== document) {
          state.activeDoc = document;
          state.page = 1;
          await renderReader();
          save();
        }
      },
    });
  }).catch(error => console.error('DropIn 阅读清单加载失败', error.message));
}
`;
const source = readFileSync(app, 'utf8');
const anchor = 'await renderReader();\ncheckStatus();\nconst unfinished=';
if (!source.includes(hook) && source.split(anchor).length !== 2) {
  throw new Error('工作台版本中找不到唯一的挂载点。');
}
for (const file of ['dropin-reading.js', 'dropin-reading.css']) {
  copyFileSync(new URL(file, import.meta.url), join(dist, file));
}
if (!source.includes(hook)) writeFileSync(app, source.replace(anchor, `await renderReader();\n${hook}checkStatus();\nconst unfinished=`));
