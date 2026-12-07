import test from 'node:test';
import assert from 'node:assert/strict';
import { matchFolioDocument, folioLink } from '../src/folio.mjs';

test('Folio 关联使用来源链接和稳定 ID，打开目标受回环地址约束', () => {
  const url = 'https://example.net/article';
  const doc = { id: 'doc-test', name: 'Reading', provenance: { sourceUrl: url } };
  const pair = matchFolioDocument({ projectId: 'project-test', docs: [
    { ...doc, id: 'incorrect-id', provenance: { sourceUrl: 'https://example.net/other' } }, doc,
  ] }, url);
  assert.equal(folioLink(pair), 'http://127.0.0.1:4318/#dropin-project=project-test&dropin-doc=doc-test');
  assert.throws(() => folioLink(pair, 'https://example.net/'));
  assert.throws(() => matchFolioDocument({ projectId: 'project-test', docs: [doc, doc] }, url));
});
