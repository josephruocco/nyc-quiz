const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { quizMetadata, appleBanner } = require('../metadata');
test('hub metadata matches the actual visible game count', () => {
  const html = quizMetadata(fs.readFileSync('index.html', 'utf8'));
  assert.match(html, /Four free NYC quizzes/);
  assert.match(html, /Four free quizzes/);
  assert.doesNotMatch(html, /Five free/);
});
test('new game cards automatically change the metadata', () => {
  const html = '<head>Four free quizzes</head>' + '<a class="game" href="x">Game</a>'.repeat(3);
  assert.match(quizMetadata(html), /Three free quizzes/);
});
test('every quiz gets a nonduplicated smart app banner', () => {
  const html = appleBanner('<head></head>');
  assert.equal(appleBanner(html), html);
  assert.match(html, /app-id=6789656145/);
});
