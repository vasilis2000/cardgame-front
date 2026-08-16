# Card Game Rooms — Frontend

A plain PHP + vanilla JS frontend for a multiplayer card game platform. It has no build step and no framework — PHP is used only as a lightweight templating/router layer, and all app logic (auth, lobby, gameplay) runs client-side against three separate backend microservices.

## Backend services

This frontend is a pure client for three independent PHP microservices. Each must be running (and reachable at the URLs baked into the JS) for the app to work:

| Service | Repo | Default URL | Responsibility |
|---|---|---|---|
| User service | [cardgame-user-service](https://github.com/vasilis2000/cardgame-user-service) | `http://localhost:8080` | Registration, login, JWT issuance, `me` profile lookup |
| Room service | [cardgame-room-service](https://github.com/vasilis2000/cardgame-room-service) | `http://localhost:8082` | Create/join/leave rooms, ready-toggling, room state, starts a game once a room fills |
| Game service | [cardgame-game-service](https://github.com/vasilis2000/cardgame-game-service) | `http://localhost:8083` | Card game state, turn order, playing cards, scoring, win detection |

The frontend authenticates once against the user service, then attaches the resulting JWT as a `Bearer` token on every subsequent call to all three services.

## Project structure

```
public/
├── .htaccess          # Rewrites all non-file/non-dir requests to index.php
├── index.php           # Front controller — routes by first URL segment
front/
├── html/
│   ├── header.php      # <head> + top nav, shared by every page
│   ├── footer.php       # Closing </main>, footer, </body></html>
│   ├── login.php        # "/"      — sign-in form
│   ├── register.php     # "/register" — registration form
│   ├── lobby.php        # "/lobby" — room list + create-room form
│   └── game.php         # "/game"  — active room / game board
├── css/
│   ├── base.css         # Global layout, header/footer, form, card, board styles
│   └── lobby.css        # Lobby-specific room grid/cards
└── js/
    ├── app.js           # HTML escaping, generic apiRequest() fetch wrapper, showMessage()
    ├── auth.js           # Token storage/decoding, header state, login/register/logout
    ├── lobby.js          # Room list, create room, join room
    └── game.js           # Room/game polling, rendering hands & board, playing a card
```

## Routing

There's a single PHP front controller (`index.php`). Apache's `.htaccess` rewrites any request that isn't an existing file or directory to `index.php`, which then dispatches on the first URL segment:

| Path | Page |
|---|---|
| `/` | Login |
| `/register` | Register |
| `/lobby` | Lobby (room list, create room) |
| `/game` | Current room / game board |
| anything else | `404` JSON `{"error": "Resource not found"}` |

Each page just `include`s `header.php` and `footer.php` around its own markup, so the header/nav/footer stay consistent site-wide.

## Auth flow

- On login/register, the frontend calls the **user service** (`/user/login`, `/user/register`) and stores the returned JWT in `localStorage` (`auth.js`).
- `getUserFromToken()` decodes the JWT payload client-side (no verification — verification only happens server-side) to populate the header with the username, falling back to `GET /user/me` if the token doesn't carry it.
- Every API call goes through `apiRequest()` in `app.js`, which attaches `Authorization: Bearer <token>` and automatically logs the user out on a `401` response.
- `login.php` and `register.php` redirect straight to `/lobby` if a valid token is already present; `game.js` and `lobby.js` redirect to `/` if no token is present.

## Lobby flow

- `lobby.js` polls the **room service** (`GET /room/list`) for joinable rooms and renders them as cards.
- Creating a room (`POST /room/create`) or joining one (`POST /room/join`) redirects to `/game`.
- On load, `/lobby` also checks `GET /room/current` — if the user is already in a room, they're bounced straight to `/game`.

## Game flow

- `game.js` polls `GET /room/current` every 5 seconds while the room is in `waiting`/`finished` state, letting players toggle ready (`POST /room/ready`) or leave (`POST /room/leave`).
- Once the room service reports `status: "starting"`, the frontend switches to polling the **game service** (`GET /game/view` and `GET /game/getturn`) to render the board, both players' hands (opponent hands shown as card backs, count-only), the deck, and whose turn it is.
- Cards are Unicode playing-card code points (e.g. `U+1F0A1`); `game.js` converts them to symbols with `String.fromCodePoint`.
- Selecting a hand card highlights it (`selectcard()`); playing it calls `POST /game/playcard` on the game service.
- When the room service reports `status: "finished"`, the board shows the winner and a "Leave Room" button, and polling stops.

## Running locally

This is a static/PHP frontend with no dependencies to install — any PHP-enabled web server works.

1. **Start the three backend services** first (see their individual repos for `docker-compose` setup), making sure their ports match what's hardcoded in `front/js/*.js` (`8080` user, `8082` room, `8083` game) — or update those URLs if you run them elsewhere.
2. **Serve this repo** with Apache (mod_rewrite enabled, so `.htaccess` works) pointed at the directory containing `index.php`, or with PHP's built-in server:
   ```bash
   php -S localhost:8000
   ```
   (Note: PHP's built-in server doesn't read `.htaccess`; for local testing without Apache you'll need an equivalent router script or use Apache/Nginx with the appropriate rewrite rule.)
3. Visit the site, register an account, log in, create or join a room, and play.

## Notes / known limitations

- Service URLs (`http://localhost:8080/8082/8083`) are hardcoded in the JS files rather than being environment-configurable — update `front/js/auth.js`, `front/js/lobby.js`, and `front/js/game.js` if you deploy the backends elsewhere.
- The JWT is decoded but not verified client-side; all trust boundaries are enforced server-side by each microservice.
- Currently only one game type ("Card", 2 players) is offered from the lobby's create-room form.
