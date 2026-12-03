// Runs vue-tsc on TypeScript 6. vue-tsc does not support TypeScript 7 yet, so
// the demo typecheck uses the @typescript/typescript6 compatibility package
// while the library itself is checked with TypeScript 7.
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const { run } = require('vue-tsc')

run(require.resolve('@typescript/typescript6/lib/tsc.js'))
