import { render, screen, fireEvent } from '@testing-library/react';
import ManualSection from '../ui/components/homepage/ManualSection';

let mockLocale = 'pt';
jest.mock('../app/components/LanguageContext', () => ({
  useTranslations: () => ({
    t: (key) => (key === 'manual.tips' || key === 'manual.inspirations' ? [key] : key),
    ready: true,
    locale: mockLocale,
  }),
}));
jest.mock('../app/context/WalletContext', () => ({ useWallet: () => ({ account: null }) }));

const deed = (date, text) => ({ date, text, post_url: null, image_url: `https://img.test/${date}.webp` });
const reply = (good_deeds) => ({ ok: true, status: 200, json: async () => ({ good_deeds }) });

beforeAll(() => { Element.prototype.scrollTo = jest.fn(); });
beforeEach(() => {
  mockLocale = 'pt';
  global.fetch = jest.fn();
  jest.spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(() => jest.restoreAllMocks());

test('loads the deeds in the page language and opens on the newest one', async () => {
  fetch.mockResolvedValue(reply([deed('2026-12-09', 'Antiga.'), deed('2026-12-10', 'Faz uma pausa! #CPigs')]));
  render(<ManualSection />);
  expect(screen.getByText('manual.loading')).toBeInTheDocument();

  expect((await screen.findAllByText('Faz uma pausa!')).length).toBeGreaterThan(0);
  expect(fetch.mock.calls[0][0]).toMatch(/\/api\/v1\/good_deeds\?lang=pt$/);
  expect(screen.getByAltText('manual.deedTitle 2026-12-09')).toHaveAttribute('src', 'https://img.test/2026-12-09.webp');
  expect(screen.queryByText('manual.loading')).not.toBeInTheDocument();
});

test('asks again when the language changes', async () => {
  fetch.mockResolvedValueOnce(reply([deed('2026-12-10', 'Olá!')]))
    .mockResolvedValueOnce(reply([deed('2026-12-10', 'Hello!')]));
  const { rerender } = render(<ManualSection />);
  await screen.findAllByText('Olá!');

  mockLocale = 'en';
  rerender(<ManualSection />);
  expect((await screen.findAllByText('Hello!')).length).toBeGreaterThan(0);
  expect(fetch.mock.calls[1][0]).toMatch(/lang=en$/);
});

test('a failed load can be retried', async () => {
  fetch.mockRejectedValueOnce(new TypeError('Failed to fetch')).mockResolvedValueOnce(reply([]));
  render(<ManualSection />);

  expect(await screen.findByRole('alert')).toHaveTextContent('manual.loadError');
  fireEvent.click(screen.getByText('manual.retry'));
  expect(await screen.findByText('manual.empty')).toBeInTheDocument();
});
