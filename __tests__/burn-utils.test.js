import { burnableCards, previewBurn, burnErrorKey, safeReturnPath, interpolate, savePendingBurnCharity, readPendingBurnCharities } from '../app/utils/burn';
import { canPlayStrength } from '../app/utils/gameAvailability';

const cards = [
  { tokenId: '5', burnPower: 9 },
  { tokenId: '2', burnPower: 1 },
  { tokenId: '7', burnPower: 3 },
  { id: 'x', burnPower: 6 }, // no token id: not burnable on-chain
];

test('burnableCards keeps cards with a token id, weakest first', () => {
  expect(burnableCards(cards).map((c) => c.tokenId)).toEqual(['2', '7', '5']);
});

test('previewBurn adds the bonus to every remaining card', () => {
  const hand = burnableCards(cards);
  expect(previewBurn(hand, '2')).toEqual({
    remainingCount: 2, powerBefore: 12, powerAfter: 14, totalGain: 2, lastCard: false, belowStrengthMin: true,
  });
  expect(previewBurn([{ tokenId: '1', burnPower: 3 }], '1').lastCard).toBe(true);
  const four = [1, 2, 3, 4].map((n) => ({ tokenId: String(n), burnPower: n }));
  expect(previewBurn(four, '1').belowStrengthMin).toBe(false);
});

test('burnErrorKey maps common wallet and contract errors', () => {
  expect(burnErrorKey({ code: 'ACTION_REJECTED' })).toEqual({ key: 'rejected' });
  expect(burnErrorKey({ reason: 'Only the owner can burn' })).toEqual({ key: 'notOwner' });
  expect(burnErrorKey({ message: 'insufficient funds for gas' })).toEqual({ key: 'gas' });
  expect(burnErrorKey({ message: 'boom' })).toEqual({ key: 'generic', detail: 'boom' });
});

test('safeReturnPath only allows same-site paths', () => {
  expect(safeReturnPath('/games')).toBe('/games');
  expect(safeReturnPath('//evil.com')).toBeNull();
  expect(safeReturnPath('https://evil.com')).toBeNull();
  expect(safeReturnPath('javascript:alert(1)')).toBeNull();
  expect(safeReturnPath(null)).toBeNull();
});

test('interpolate fills placeholders and leaves unknown ones', () => {
  expect(interpolate('Burn #{id} {x}', { id: 3 })).toBe('Burn #3 {x}');
});

test('pending burn charities are stored by tx hash', () => {
  localStorage.clear();
  savePendingBurnCharity('0xabc', { tokenId: 7, charityId: 2, account: '0x1' });
  expect(readPendingBurnCharities()['0xabc']).toMatchObject({ tokenId: '7', charityId: 2, account: '0x1' });
});

test('canPlayStrength honours the burn requirement only when it is on', () => {
  expect(canPlayStrength({ account: null })).toBe(false);
  expect(canPlayStrength({ account: '0x1', burnedCount: 0 })).toBe(true);
  expect(canPlayStrength({ account: '0x1', burnedCount: 0, requireBurn: true })).toBe(false);
  expect(canPlayStrength({ account: '0x1', burnedCount: 1, requireBurn: true })).toBe(true);
});
