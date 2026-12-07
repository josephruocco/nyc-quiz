const WORDS = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];
function quizMetadata(html) {
  const games = [...html.matchAll(/<a\b[^>]*class="([^"]*)"[^>]*>/g)]
    .filter(m => m[1].split(/\s+/).includes('game')).length;
  if (!games) throw new Error('Quiz hub has no game cards');
  const count = WORDS[games] || String(games);
  return html
    .replace(/(?:Five|Four|\d+) free NYC quizzes\./g, `${count} free NYC quizzes.`)
    .replace(/(?:Five|Four|\d+) free quizzes/g, `${count} free quizzes`)
    .replace(/beat all \d+ quizzes/g, `beat all ${games} quizzes`);
}
function appleBanner(html) {
  const tag = '<meta name="apple-itunes-app" content="app-id=6789656145">';
  if (html.includes('name="apple-itunes-app"')) return html;
  if (html.includes('</head>')) return html.replace('</head>', `${tag}\n</head>`);
  return html.replace(/(<meta name="viewport"[^>]*>)/, `$1\n${tag}`);
}
module.exports = { quizMetadata, appleBanner };
