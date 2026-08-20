# Learning Notes

This project is a hands-on reference for Node.js, Express, middleware, forms, static files, and EJS server-side rendering.

## Node.js

### ES modules

`package.json` contains `"type": "module"`, so the project uses `import` syntax instead of CommonJS `require()`:

```js
import express from "express";
import { dirname } from "path";
import { fileURLToPath } from "url";
```

ES modules do not provide `__dirname` automatically. The project recreates it from the current module URL:

```js
const __dirname = dirname(fileURLToPath(import.meta.url));
```

### Package configuration

- `package.json` stores metadata and dependencies.
- `"type": "module"` enables ES module syntax.
- `npm install` installs dependencies into `node_modules`.
- `package-lock.json` records the resolved dependency versions.
- `node index.js` starts the application.

## Express

### Creating and starting the app

```js
const app = express();

app.listen(3000, () => {
  console.log("Server is running");
});
```

The Express app is the object on which middleware and routes are registered. `listen()` binds it to a network port.

### Request lifecycle

For every request, Express runs matching middleware and then a matching route handler. A handler receives:

- `req` (`request`) - method, URL, headers, query string, params, and body
- `res` (`response`) - methods used to send a response
- `next` - function that passes control to the next middleware

Every request should eventually send a response, redirect, or call `next()`.

### Middleware order in this project

Middleware runs in registration order:

1. `morgan("tiny")` logs the HTTP request.
2. `express.urlencoded({ extended: true })` parses HTML form bodies.
3. `express.json()` parses JSON request bodies.
4. The custom middleware logs `req.method`.
5. `loggerMiddleware` logs `req.url`.
6. Matching route handlers run.

Middleware can inspect or modify `req` and `res`, end the response, or call `next()`.

### Built-in body parsers

```js
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
```

- URL-encoded parsing is required for ordinary HTML form submissions.
- JSON parsing is required when clients send `Content-Type: application/json`.
- Parsed values are available through `req.body`.
- `extended: true` supports richer URL-encoded objects.

The separately installed `body-parser` package is currently unused because Express provides these parsers directly.

### Request data locations

- `req.body` - submitted form or JSON data, such as `req.body.firstname`
- `req.query` - query string data, such as `/search?term=node`
- `req.params` - named path values, such as `/users/:id`
- `req.method` - HTTP method, such as `GET` or `POST`
- `req.url` - requested URL

### Response methods

- `res.send()` sends text or HTML.
- `res.sendFile()` sends a file from disk.
- `res.render()` renders an EJS template into HTML.
- `res.redirect()` tells the browser to make a new request to another URL.

Do not call more than one response-ending method for the same request. `return` is useful after `res.redirect()` to stop the current function.

### Static files

```js
app.use(express.static(__dirname + "/public"));
```

This exposes files in `public` at the root URL. For example, `public/app.css` is available at `/app.css`. The explicit `/` route is registered before the static middleware so the dashboard route remains visible in the request flow.

### Morgan logging

```js
app.use(morgan("tiny"));
```

Morgan is third-party logging middleware. The `tiny` format prints a compact method, URL, status, response size, and duration summary.

## Routes

| Method | Path | Main concept |
| --- | --- | --- |
| GET | `/` | Static dashboard with `res.sendFile()` |
| GET | `/home` | EJS locals, conditionals, loops, and partials |
| GET | `/profile` | HTML generated with `res.send()` |
| GET | `/about` | Shared direct-response page shell |
| GET | `/form` | URL-encoded HTML form |
| POST | `/submit` | Read, escape, and display `req.body` |
| GET | `/name` | Render an empty EJS form |
| POST | `/name` | Calculate a name length and render EJS data |
| POST | `/secret` | Route-specific password middleware |

## EJS

EJS (Embedded JavaScript) generates HTML on the server using values supplied by Express. Templates live in `views/` and combine ordinary HTML with EJS tags.

### Rendering and passing data

```js
const data = {
  title: "EJS Home Page",
  seconds: new Date().getSeconds(),
  items: ["Apple", "Banana", "Cherry"],
};

res.render("home.ejs", data);
```

When `data` is passed directly, its properties become template locals. The template can use `title`, `seconds`, and `items` directly.

The name route intentionally nests its object:

```js
res.render("name.ejs", { data });
```

Therefore `name.ejs` uses `locals.data.firstname`. These render calls create different data shapes:

```js
res.render("name.ejs", data);       // firstname, lastname, letterCount
res.render("name.ejs", { data });  // data.firstname, data.lastname, data.letterCount
```

The render call and template access pattern must stay consistent.

### EJS tags used here

- `<%= value %>` outputs escaped HTML. Prefer this for user input.
- `<%- value %>` outputs unescaped HTML. This project uses it for trusted `htmlContent` and the footer include.
- `<% code %>` runs JavaScript without directly outputting it.
- `<%# comment %>` is an EJS-only comment and is not sent to the browser.

`home.ejs` demonstrates an `if/else` block and `items.forEach()` for conditional content and list rendering.

### Partials

A partial is a reusable template fragment. Both EJS pages include the shared footer:

```ejs
<%- include("footer.ejs") %>
```

### View configuration

The routes currently render with the `.ejs` extension:

```js
res.render("home.ejs", data);
```

A conventional future setup would configure the engine explicitly and omit the extension:

```js
app.set("view engine", "ejs");
res.render("home", data);
```

## Forms and Browser Flow

### Name counter flow

1. `GET /name` renders the form with no `data` local.
2. The browser submits `firstname` and `lastname` as URL-encoded form data.
3. The body parser populates `req.body`.
4. `POST /name` removes whitespace and calculates `letterCount`.
5. The route renders the same template with `{ data }`.
6. The template displays the result because `locals.data` exists.

### Contact form flow

1. `GET /form` returns the form.
2. The browser submits `name` and `email` to `POST /submit`.
3. Express parses the URL-encoded body.
4. The route escapes the values before inserting them into the confirmation HTML.
5. The shared direct-response shell is returned with `res.send()`.

## Authentication Middleware

`authenticateMiddleware` is route-specific middleware:

```js
app.post("/secret", authenticateMiddleware, (req, res) => {
  res.sendFile("...");
});
```

It checks `req.body.password`, redirects when it is missing or incorrect, and calls `next()` only when the password matches. This demonstrates middleware composition, but it is not production authentication.

## Security and Code-Quality Notes

- The password is hard-coded as `secret` and should never be used for real authentication.
- Use environment variables for secrets, hash stored passwords, and use sessions or a proven authentication library in a real application.
- Keep `<%= ... %>` for user-controlled values. Unescaped `<%- ... %>` can create cross-site scripting vulnerabilities if its value is not trusted.
- The direct `/submit` response uses `escapeHtml()` before displaying submitted values.
- Validate and limit form input before processing or displaying it.
- Prefer `path.join(__dirname, "public", "crazy.html")` for portable file paths.
- Avoid logging passwords or sensitive request data.
- Add centralized error-handling middleware and real automated tests as the project grows.

## Revision Checklist

- [ ] Explain the difference between Node.js and Express.
- [ ] Explain what `req`, `res`, and `next` represent.
- [ ] Predict middleware execution order.
- [ ] Choose between `req.body`, `req.query`, and `req.params`.
- [ ] Explain why body parsers must run before routes read `req.body`.
- [ ] Distinguish `res.send()`, `res.sendFile()`, `res.render()`, and `res.redirect()`.
- [ ] Pass EJS locals with the same object shape the template expects.
- [ ] Use EJS escaping correctly and explain the risk of `<%- ... %>`.
- [ ] Explain how `next()` protects a route-specific handler.
- [ ] Identify which pages are static and which are server-rendered.

## Future Improvements

- Configure `app.set("view engine", "ejs")` explicitly.
- Move routes into separate router modules.
- Replace the demo password with environment-based, session-backed authentication.
- Add validation, centralized error handling, and tests.
- Remove the unused `body-parser` dependency or use it intentionally for comparison.
