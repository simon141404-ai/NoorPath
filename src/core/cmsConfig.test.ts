import assert from 'node:assert/strict';
import test from 'node:test';
import { createDefaultCmsConfig, CMS_POST_CATEGORIES } from './cmsStore';

test('default CMS config ships every collection the dashboard manages', () => {
  const cms = createDefaultCmsConfig();
  assert.equal(cms.categories.length, CMS_POST_CATEGORIES.length);
  assert.ok(cms.authors.length >= 3);
  assert.ok(cms.series.length >= 2);
  assert.ok(cms.series.every((s) => Array.isArray(s.episodes)));
  assert.ok(cms.poems.length >= 1);
  assert.ok(cms.pearls.length >= 2);
  assert.ok(cms.comments.length >= 3);
  assert.ok(cms.messages.length >= 2);
  assert.equal(cms.cmsSettings.defaultTimezone, 'Asia/Dhaka');
  assert.ok(cms.cmsSettings.maxUploadSizeMb > 0);
});

test('default posts are unique, slug-safe and use known statuses', () => {
  const cms = createDefaultCmsConfig();
  const slugs = cms.posts.map((p) => p.slug);
  assert.equal(new Set(slugs).size, slugs.length);
  const statuses = new Set(['published', 'draft', 'scheduled', 'review', 'archived', 'trash']);
  cms.posts.forEach((post) => {
    assert.ok(statuses.has(post.status), `unexpected status ${post.status}`);
    assert.match(post.slug, /^[a-z0-9-]+$/);
    assert.ok(cms.categories.some((c) => c.name === post.category), `unknown category ${post.category}`);
  });
});

test('every default comment points at a seeded post', () => {
  const cms = createDefaultCmsConfig();
  const ids = new Set(cms.posts.map((p) => p.id));
  cms.comments.forEach((comment) => assert.ok(ids.has(comment.postId), `orphan comment ${comment.id}`));
});
