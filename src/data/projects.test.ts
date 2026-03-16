import { describe, expect, it } from 'vitest';

import { ALL_PROJECTS } from './projects';

describe('ALL_PROJECTS', () => {
  it('contains at least one project', () => {
    expect(ALL_PROJECTS.length).toBeGreaterThan(0);
  });

  it('uses unique project ids', () => {
    const ids = ALL_PROJECTS.map((project) => project.id);
    const uniqueIds = new Set(ids);
    expect(uniqueIds.size).toBe(ids.length);
  });
});
