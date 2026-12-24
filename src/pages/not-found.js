import { layout } from '../layout.js';

export default (content) =>
  layout(content, {
    file: '404.html',
    title: 'Page not found | Aryaman Kamat',
    description: 'This page does not exist.',
    body: `<section class="head"><div class="wrap"><h1>This door is locked</h1><p class="lead">The page you wanted isn’t here. The main entrance is this way.</p><a class="btn" href="index.html">Go to the home page</a></div></section>`,
  });
