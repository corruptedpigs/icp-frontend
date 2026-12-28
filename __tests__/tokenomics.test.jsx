import { RESERVES, COINK_TOTAL_SUPPLY } from '../ui/components/homepage/Tokenomics';
import en from '../translations/en.json';
import pt from '../translations/pt.json';

const total = BigInt(COINK_TOTAL_SUPPLY);

test('the reserves add up to the total supply', () => {
  expect(RESERVES.reduce((sum, r) => sum + BigInt(r.amount), 0n)).toBe(total);
});

test('each percentage matches its amount', () => {
  RESERVES.forEach(({ amount, pct }) => {
    const exact = (Number(amount) / Number(total)) * 100;
    const decimals = pct.split('.')[1].length;
    expect(Math.abs(exact - Number(pct))).toBeLessThan(10 ** -decimals);
  });
});

test('every reserve has a name in both languages', () => {
  RESERVES.forEach(({ key }) => {
    expect(en.burn.reserves[key]).toBeTruthy();
    expect(pt.burn.reserves[key]).toBeTruthy();
  });
});
