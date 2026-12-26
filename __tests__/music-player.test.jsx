import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import MusicPlayer from '../ui/components/homepage/MusicPlayer';

// The address is read when the module loads, so it is set before the import.
jest.mock('../ui/components/homepage/playlistUrl', () => ({ __esModule: true, default: 'https://gateway.test/ipfs/cid/playlist.json' }));
jest.mock('../app/components/LanguageContext', () => ({
  useTranslations: () => ({ t: (key) => key }),
}));

beforeEach(() => {
  window.HTMLMediaElement.prototype.play = jest.fn().mockResolvedValue();
  window.HTMLMediaElement.prototype.pause = jest.fn();
});

afterEach(() => {
  delete global.fetch;
});

it('plays the songs of the fetched playlist, resolving relative paths', async () => {
  global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => [{ title: 'One', src: 'one.mp3' }] });
  const { container } = render(<MusicPlayer />);
  fireEvent.click(await screen.findByRole('button', { name: 'nav.music' }));
  expect(global.fetch).toHaveBeenCalledWith('https://gateway.test/ipfs/cid/playlist.json');
  expect(container.querySelector('audio').src).toBe('https://gateway.test/ipfs/cid/one.mp3');
});

it('stays hidden when the playlist cannot be fetched', async () => {
  global.fetch = jest.fn().mockResolvedValue({ ok: false, status: 404 });
  const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
  render(<MusicPlayer />);
  await waitFor(() => expect(warn).toHaveBeenCalled());
  expect(screen.queryByRole('button')).toBeNull();
  warn.mockRestore();
});
