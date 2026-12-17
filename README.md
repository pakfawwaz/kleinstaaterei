# Kleinstaaterei on Heroku

A Heroku app that serves the game as static files. `server.js` is a small Node server with no
dependencies: it serves `public/`, gzips scripts (the 2 MB coat-of-arms file goes out at about a
third of that), and answers on `$PORT`.

| File | What it is |
|---|---|
| `public/` | The game as players get it: a copy of `prototypes/kleinstaaterei/dist/` |
| `server.js` | The static server |
| `package.json`, `package-lock.json` | Tell Heroku this is a Node 22 app; `npm start` runs the server |
| `Procfile` | `web: node server.js` |
| `app.json` | App name and buildpack, for Heroku's app setup |

## Deploy (first time)

You need a Heroku account with billing set up (Heroku has no free plan; an Eco or Basic dyno
is enough) and the Heroku CLI. Run these from the `game-studios` folder, after this folder
is committed:

```
heroku login
heroku create your-app-name
git subtree push --prefix deploy/kleinstaaterei-heroku heroku main
heroku open
```

`git subtree push` sends only this folder to Heroku, as if it were the whole repository.

## Update after changing the game

```
bash .claude/scripts/one-shot-share.sh prototypes/kleinstaaterei
rm -rf deploy/kleinstaaterei-heroku/public && cp -R prototypes/kleinstaaterei/dist deploy/kleinstaaterei-heroku/public
git add deploy/kleinstaaterei-heroku && git commit -m "deploy: update Kleinstaaterei"
git subtree push --prefix deploy/kleinstaaterei-heroku heroku main
```

## Run it locally

With Node 18 or newer: `npm start`, then open http://localhost:5000.

## Licences

The coats of arms come from Wikimedia Commons; many need the artist credited. The game's
Credits screen (key K) carries every credit, so keep it in the deployed build.
