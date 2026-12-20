import { diffTokens } from './diff';

it('diffs at token level', () => {
  const parts = diffTokens('Ring in 9K Rose Gold', 'Ring in 9K White Gold');
  expect(parts).toEqual([
    { type: 'same', text: 'Ring in 9K ' },
    { type: 'removed', text: 'Rose' },
    { type: 'added', text: 'White' },
    { type: 'same', text: ' Gold' },
  ]);
});
