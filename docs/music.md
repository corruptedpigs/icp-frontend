# Music

The player in the top bar fetches its songs at run time. **Audio files and covers
are never committed**: Git keeps every version, so they would stay in the history.

Set `NEXT_PUBLIC_MUSIC_PLAYLIST_URL` at build time to the address of a JSON list:

```json
[
  { "title": "Song", "artist": "Artist", "src": "song.mp3", "cover": "song.webp" }
]
```

`title` and `src` are required. `src` and `cover` are full URLs, or paths relative
to the list. The first song is the one played first. Without the variable, or if
the list cannot be fetched, the player is not shown.

## Pinata

Upload one folder holding `playlist.json`, the songs and the covers, and point the
variable at `https://<gateway>/ipfs/<folder CID>/playlist.json`. The CID changes
when the folder changes, so update the variable and rebuild. Never put a Pinata
API key or JWT in a `NEXT_PUBLIC_` variable: visitors can read it.
