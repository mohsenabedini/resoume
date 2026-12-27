import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_SETTINGS, EMPTY_RESUME, SAMPLE_RESUME } from '../data/defaults';
import {
  escapeHtml,
  formatDateRange,
  generateStandaloneHtml,
  moveItem,
  parseBullets,
  sanitizeUrl,
  validatePhotoFile,
  validateResume,
} from './resume';

test('validateResume rejects empty required fields and invalid email', () => {
  const result = validateResume({
    ...EMPTY_RESUME,
    personal: {
      ...EMPTY_RESUME.personal,
      fullName: '  ',
      jobTitle: '',
      email: 'not-an-email',
      phone: 'abc',
    },
  });

  assert.equal(result.isValid, false);
  assert.ok(result.errors.fullName);
  assert.ok(result.errors.jobTitle);
  assert.ok(result.errors.email);
  assert.ok(result.errors.phone);
});

test('validateResume passes for sample resume data', () => {
  const result = validateResume(SAMPLE_RESUME);
  assert.equal(result.isValid, true);
  assert.deepEqual(result.errors, {});
});

test('formatDateRange handles current roles and partial dates', () => {
  assert.equal(formatDateRange('1399', '', true), '1399 – تاکنون');
  assert.equal(formatDateRange('1398', '1401', false), '1398 – 1401');
  assert.equal(formatDateRange('1400', '', false), '1400');
  assert.equal(formatDateRange('', '1402', false), '1402');
  assert.equal(formatDateRange('', '', false), '');
});

test('parseBullets strips markers and blank lines', () => {
  const bullets = parseBullets('• خط اول\n- خط دوم\n\n  * خط سوم  ');
  assert.deepEqual(bullets, ['خط اول', 'خط دوم', 'خط سوم']);
});

test('moveItem reorders immutably and guards out-of-bounds indices', () => {
  const source = ['a', 'b', 'c'];
  assert.deepEqual(moveItem(source, 0, 2), ['b', 'c', 'a']);
  assert.deepEqual(source, ['a', 'b', 'c']);
  assert.deepEqual(moveItem(source, -1, 1), ['a', 'b', 'c']);
  assert.deepEqual(moveItem(source, 1, 9), ['a', 'b', 'c']);
});

test('escapeHtml and sanitizeUrl block XSS payloads', () => {
  assert.equal(
    escapeHtml('<script>alert("x")</script>'),
    '&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;',
  );
  assert.equal(sanitizeUrl('javascript:alert(1)'), '');
  assert.equal(sanitizeUrl('example.com'), 'https://example.com');
  assert.equal(sanitizeUrl('https://github.com/user'), 'https://github.com/user');
  assert.equal(sanitizeUrl('data:image/png;base64,abc'), 'data:image/png;base64,abc');
});

test('validatePhotoFile checks MIME type and max 5MB limit', () => {
  assert.equal(validatePhotoFile({ type: 'image/jpeg', size: 1024 }), null);
  assert.equal(validatePhotoFile({ type: 'image/png', size: 5 * 1024 * 1024 }), null);
  assert.ok(validatePhotoFile({ type: 'application/pdf', size: 1024 }));
  assert.ok(validatePhotoFile({ type: 'image/png', size: 6 * 1024 * 1024 }));
});

test('generateStandaloneHtml outputs escaped RTL HTML for both classic and sidebar templates', () => {
  const xssData = {
    ...SAMPLE_RESUME,
    personal: {
      ...SAMPLE_RESUME.personal,
      fullName: 'علی <script>bad()</script> رضایی',
    },
  };

  const classicHtml = generateStandaloneHtml(xssData, {
    ...DEFAULT_SETTINGS,
    template: 'classic',
  });
  assert.ok(classicHtml.includes('lang="fa" dir="rtl"'));
  assert.ok(classicHtml.includes('علی &lt;script&gt;bad()&lt;/script&gt; رضایی'));
  assert.ok(!classicHtml.includes('<script>bad()</script>'));
  assert.ok(classicHtml.includes('سوابق کاری'));
  assert.ok(classicHtml.includes('تحصیلات'));
  assert.ok(classicHtml.includes('مهارت‌ها'));

  const sidebarHtml = generateStandaloneHtml(SAMPLE_RESUME, {
    ...DEFAULT_SETTINGS,
    template: 'sidebar',
  });
  assert.ok(sidebarHtml.includes('sidebar-layout'));
  assert.ok(sidebarHtml.includes('اطلاعات تماس'));
});
