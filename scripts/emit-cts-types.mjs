// Writes a CommonJS declaration twin (*.d.cts) next to every *.d.ts in the
// declaration output directory. tsc cannot emit .d.cts from .ts sources in a
// "type": "module" package, so the CJS declarations are derived from the ESM
// ones: relative specifiers move from .js to .cjs, everything else is kept.
//
// Usage: node scripts/emit-cts-types.mjs [outDir]  (default: dist)
import { readdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

// from './x.js', export * from '../y.js', import('./x.js'), import './x.js'
const RELATIVE_JS_SPECIFIER = /(\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)(['"])(\.{1,2}\/[^'"]*)\.js\2/g
const SOURCE_MAP_REFERENCE = /(\/\/# sourceMappingURL=.*)\.d\.ts\.map/g

export const toCtsContent = (content) =>
  content
    .replace(RELATIVE_JS_SPECIFIER, '$1$2$3.cjs$2')
    .replace(SOURCE_MAP_REFERENCE, '$1.d.cts.map')

export const toCtsPath = (path) => path.replace(/\.d\.ts(\.map)?$/, '.d.cts$1')

const isDeclaration = (path) => path.endsWith('.d.ts') || path.endsWith('.d.ts.map')

const listFiles = async (dir) =>
  (await readdir(dir, { withFileTypes: true })).flatMap((entry) =>
    entry.isDirectory() ? [] : [join(dir, entry.name)],
  )

// Declaration maps are copied as is, only .d.ts files are rewritten.
const emitTwin = async (path) => {
  const content = await readFile(path, 'utf8')
  return writeFile(toCtsPath(path), path.endsWith('.map') ? content : toCtsContent(content))
}

const main = async (outDir) => {
  const declarations = (await listFiles(outDir)).filter(isDeclaration)
  if (declarations.length === 0) throw new Error(`no .d.ts files found in ${outDir}`)
  await Promise.all(declarations.map(emitTwin))
  console.log(`emitted ${declarations.length} CJS declaration file(s) in ${outDir}`)
}

if (import.meta.main) await main(process.argv[2] ?? 'dist')
