import { render, screen, act } from '@testing-library/react';
import ScrollMotion from '../ui/components/homepage/ScrollMotion';

let intersect;
const reducedMotion = (matches) => { window.matchMedia = () => ({ matches }); };

beforeEach(() => {
  window.IntersectionObserver = class {
    constructor(callback) { intersect = (target) => callback([{ isIntersecting: true, target }]); }
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

const page = () => (
  <>
    <ScrollMotion />
    <div data-reveal data-testid="card">
      <div data-reveal data-testid="block"><span data-count data-testid="count">{40}</span>%</div>
    </div>
  </>
);

test('reveals a block when reached and counts its number up to the value', async () => {
  reducedMotion(false);
  const { unmount } = render(page());
  expect(document.documentElement).toHaveClass('motion');

  // The outer block must leave the inner block's number alone.
  act(() => intersect(screen.getByTestId('card')));
  expect(screen.getByTestId('count')).toHaveTextContent('40');
  act(() => intersect(screen.getByTestId('block')));
  expect(screen.getByTestId('block')).toHaveAttribute('data-in');
  expect(screen.getByTestId('count')).toHaveTextContent(/^0$/);
  await screen.findByText('40', {}, { timeout: 3000 });

  unmount();
  expect(document.documentElement).not.toHaveClass('motion');
  expect(document.querySelector('.scroll-progress')).toBeNull();
});

test('does nothing when reduced motion is asked for', () => {
  reducedMotion(true);
  render(page());
  expect(document.documentElement).not.toHaveClass('motion');
  expect(screen.getByTestId('count')).toHaveTextContent('40');
});
