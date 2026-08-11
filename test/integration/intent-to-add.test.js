import { describe, it } from 'vitest'

import { withGitIntegration } from './__utils__/withGitIntegration.js'

describe('intent-to-add files', () => {
  it(
    'ignores unstaged intent-to-add files while backing up the original state',
    withGitIntegration(async ({ execGit, expect, gitCommit, writeFile }) => {
      await writeFile('.lintstagedrc.json', JSON.stringify({ '*.js': 'node --check' }))
      await execGit(['add', '.lintstagedrc.json'])
      await execGit(['commit', '-m', 'add config'])

      await writeFile('staged.js', 'const staged = true\n')
      await writeFile('not-staged.js', 'const notStaged = true\n')
      await execGit(['add', '--intent-to-add', 'staged.js', 'not-staged.js'])
      await execGit(['add', 'staged.js'])

      await gitCommit()

      expect(await execGit(['show', '--format=', '--name-only', 'HEAD'])).toBe('staged.js')
      expect(await execGit(['status', '--short'])).toBe(' A not-staged.js')
    })
  )
})
