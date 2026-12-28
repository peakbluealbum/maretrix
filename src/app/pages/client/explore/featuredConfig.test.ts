import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * The shipped client config is what Explore reads for “Featured by Client”. If the space alias is
 * dropped here, the Featured page silently renders empty with no error.
 */
const config = JSON.parse(readFileSync(resolve(__dirname, '../../../../..', 'config.json'), 'utf8')) as {
  featuredCommunities?: {
    openAsDefault?: boolean;
    spaces?: string[];
    rooms?: string[];
    servers?: string[];
  };
};

describe('config.json featuredCommunities', () => {
  it('features the daiwascarlet public space on Explore', () => {
    expect(config.featuredCommunities).toEqual({
      openAsDefault: false,
      spaces: ['#public:daiwascarlet.com'],
      rooms: [],
      servers: [],
    });
  });
});
