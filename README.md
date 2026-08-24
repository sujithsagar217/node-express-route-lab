# Node Express Route Lab

A small Node.js and Express learning server demonstrating routing, middleware, HTML forms, static files, authentication flow, and EJS server-side rendering.

## Live Demo

Try the deployed application on Render:

[node-express-route-lab.onrender.com](https://node-express-route-lab.onrender.com)

> Render may put the service into an inactive state after a period of inactivity. If the page does not load immediately, please wait a few seconds for the service to wake up and then try again.

## Features

- Express `GET` and `POST` routes
- Morgan request logging
- URL-encoded and JSON body parsing
- Shared static styling from `public/app.css`
- EJS templates, conditionals, loops, and partials
- Name-letter counter form
- Demo password-protected route
- Consistent navigation across all pages

## Requirements

- Node.js 18 or newer
- npm

## Local Setup

Clone the repository and enter the project directory:

```bash

cd node-express-route-lab
```

Install dependencies:

```bash
npm install
```

Start the server:

```bash
node index.js
```

Open [http://localhost:3000](http://localhost:3000) in a browser.

## Deployment

The project is deployed as a Render Web Service and is also ready for other Node.js hosting platforms such as Railway, Fly.io, or a VPS.

- Runtime: Node.js
- Build command: `npm install`
- Start command: `npm start`
- Port: Uses the host-provided `PORT` value, with `3000` as the local fallback.
- Live URL: [https://node-express-route-lab.onrender.com](https://node-express-route-lab.onrender.com)

To deploy a new instance, connect the GitHub repository to Render as a Web Service, select Node.js, use `npm install` as the build command, and use `npm start` as the start command.

### Development mode

`nodemon` is not currently listed as a project dependency. You can run it through `npx`:

```bash
npx nodemon index.js
```

Or install it locally as a development dependency:

```bash
npm install --save-dev nodemon
```

Stop the server with `Ctrl+C`.

## Routes

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/` | Route dashboard and project navigation |
| GET | `/home` | EJS data, conditionals, loops, and footer partial |
| GET | `/profile` | Direct HTML response with `res.send()` |
| GET | `/about` | Project information page |
| GET | `/form` | Contact form |
| POST | `/submit` | Displays submitted name and email |
| GET | `/name` | EJS name-counter form |
| POST | `/name` | Calculates and displays letter count |
| POST | `/secret` | Demo password-protected page |

The demo password for `/secret` is:

```text
secret
```

## Project Structure

```text
localserver/
├── docs/
│   └── learning-notes.md
├── public/
│   ├── app.css
│   ├── crazy.html
│   └── secrets.html
├── views/
│   ├── footer.ejs
│   ├── home.ejs
│   └── name.ejs
├── .gitignore
├── index.js
├── package.json
└── package-lock.json
```

## Technology

- Node.js ES modules
- Express 5
- EJS
- Morgan
- HTML and CSS

## Learning Notes

Detailed revision material is available in [docs/learning-notes.md](docs/learning-notes.md), including:

- Node.js ES modules and `__dirname`
- Express request/response lifecycle
- Middleware order and body parsers
- `req.body`, `req.query`, and `req.params`
- `res.send()`, `res.sendFile()`, `res.render()`, and `res.redirect()`
- EJS locals, escaping, conditionals, loops, and partials
- Form submission flow
- Authentication middleware
- Security notes and future improvements

## Security Notice

This is an educational project, not production authentication. The password is hard-coded, there are no sessions, and input validation is intentionally minimal. Do not use the demo password or authentication flow in a real application.

## Current Limitations

- `body-parser` is installed but unused because Express provides built-in parsers.
- The `npm test` script is still a placeholder.
- The free Render service may sleep after inactivity, so the first request can take several seconds.

## License

This project uses the ISC license declared in `package.json`.
Do not call more than one response-ending method for the same request. `return` is useful after `res.redirect()` to stop the current function.
