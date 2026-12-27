import { describe, expect, it } from 'vitest';
import { directToHomeTarget } from './Direct';

describe('Direct → Home fold (1.2.0-36)', () => {
  it('sends the DM tab / direct index to Home', () => {
    expect(directToHomeTarget('/direct/')).toBe('/home/');
    expect(directToHomeTarget('/direct')).toBe('/home/');
  });

  it('maps direct room and forum URLs to their Home equivalents', () => {
    expect(directToHomeTarget('/direct/!abc:example.org/')).toBe('/home/!abc:example.org/');
    expect(directToHomeTarget('/direct/!abc:example.org')).toBe('/home/!abc:example.org/');
    expect(directToHomeTarget('/direct/!abc:example.org/$event123')).toBe(
      '/home/!abc:example.org/$event123/'
    );
    expect(directToHomeTarget('/direct/!abc:example.org/forum/$event123/')).toBe(
      '/home/!abc:example.org/forum/$event123/'
    );
  });

  it('keeps the query string and hash', () => {
    expect(directToHomeTarget('/direct/!abc:example.org/', '?viaServers=example.org', '#top')).toBe(
      '/home/!abc:example.org/?viaServers=example.org#top'
    );
  });

  it('keeps the create-chat route and leaves non-direct paths alone', () => {
    expect(directToHomeTarget('/direct/create/')).toBeNull();
    expect(directToHomeTarget('/direct/create')).toBeNull();
    expect(directToHomeTarget('/direct/create/', '?userId=%40a%3Ab')).toBeNull();
    expect(directToHomeTarget('/home/!abc:example.org/')).toBeNull();
    expect(directToHomeTarget('/')).toBeNull();
    expect(directToHomeTarget('/directories/')).toBeNull();
  });
});
