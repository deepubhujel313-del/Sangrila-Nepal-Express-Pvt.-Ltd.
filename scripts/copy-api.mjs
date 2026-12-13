// Copies the PHP API into dist/api so dist/ can be uploaded to public_html as-is.
// config.php is never copied: create it on the server from config.sample.php.
import { cpSync, existsSync } from 'node:fs'
import { basename, resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..')
const source = resolve(root, 'api')
const target = resolve(root, 'dist/api')

if (!existsSync(resolve(root, 'dist'))) {
  console.error('dist/ not found. Run vite build first.')
  process.exit(1)
}

cpSync(source, target, {
  recursive: true,
  filter: (path) => basename(path) !== 'config.php',
})

console.log('Copied api/ to dist/api (config.php excluded).')
