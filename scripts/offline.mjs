import { readFileSync, writeFileSync } from 'node:fs'

// Produce a portable companion to the ordinary, cacheable Vite build.
const read = (path) => readFileSync(path, 'utf8')
const data = (path, mime) => 'data:' + mime + ';base64,' + readFileSync(path).toString('base64')
const notices = ['@fontsource-variable/inter', 'lucide-react', 'react', 'react-dom', 'scheduler']
  .map((pkg) => read('node_modules/' + pkg + '/LICENSE'))
  .join('\n\n')
const html = read('dist/index.html')
  .replace(/<link rel="stylesheet"[^>]*href="(\/assets\/[^"]+.css)"[^>]*>/g, (_, path) => {
    const css = read('dist' + path).replace(/\/assets\/[\w.-]+\.woff2/g, (font) =>
      data('dist' + font, 'font/woff2'),
    )
    return '<style>' + css + '</style>'
  })
  .replace(
    /<script type="module"[^>]*src="(\/assets\/[^"]+.js)"[^>]*><\/script>/g,
    (_, path) =>
      '<script type="module">' +
      read('dist' + path).replace(/<\/script/gi, '<\\/script') +
      '</script>',
  )
  .replaceAll('/forma.svg', data('dist/forma.svg', 'image/svg+xml'))
if (html.includes('/assets/')) throw new Error('The offline file still contains external assets')
writeFileSync('dist/Forma.html', html + '\n<!--\n' + notices + '\n-->')
