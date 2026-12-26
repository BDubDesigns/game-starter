import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// A game made by copying files by hand can lose the starter's hidden folders without anyone
// noticing: Snow Day did (Dec 2026), and its playtests never reached Brandon's list. Keep this test
// in every new game, so CI fails when one is missing.
const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

describe('the setup every game keeps', () => {
  it.each([
    '.claude/settings.json',
    '.claude/skills/add-action-item/SKILL.md',
    '.github/workflows/ci.yml',
    '.husky/pre-commit',
    '.husky/pre-push',
    '.vscode/settings.json',
  ])('has %s', (path) => {
    expect(existsSync(new URL(`../${path}`, import.meta.url))).toBe(true);
  });

  it('checks every reply for things waiting on Brandon', () => {
    const settings = JSON.parse(read('.claude/settings.json')) as {
      hooks?: { Stop?: { hooks: { type: string; prompt?: string }[] }[] };
    };
    const prompts = (settings.hooks?.Stop ?? []).flatMap((group) => group.hooks);
    expect(prompts.some((hook) => hook.prompt?.includes('Added to your schedule:'))).toBe(true);
  });
});
