import js from '@eslint/js'
import { defineConfig } from 'eslint/config'
import tseslint from 'typescript-eslint'

export default defineConfig(
  { ignores: ['dist', 'dist-demo', 'coverage', 'node_modules'] },
  js.configs.recommended,
  tseslint.configs.recommended,
)
