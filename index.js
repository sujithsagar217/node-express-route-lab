import express from "express";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
import morgan from "morgan";

// Resolve the project directory for serving static files like HTML pages.
const __dirname = dirname(fileURLToPath(import.meta.url));

const app = express();
const port = process.env.PORT || 3000;

app.set("view engine", "ejs");
app.set("views", join(__dirname, "views"));

// Log HTTP requests in a compact format for debugging and monitoring.
app.use(morgan("tiny"));

// Parse URL-encoded form data such as name=email from HTML forms.
app.use(express.urlencoded({ extended: true }));

// Parse incoming JSON payloads if the client sends JSON data.
app.use(express.json());

// Custom middleware: log each request method before passing it along.
app.use((req, res, next) => {
  console.log(`Request Method: ${req.method}`);
  next();
});

// middleware function to log the request URL for every incoming request
function loggerMiddleware(req, res, next) {
  console.log(`Request URL: ${req.url}`);
  next();
}

app.use(loggerMiddleware);

// Route-specific guard: only call next() when the submitted password is valid.
function authenticateMiddleware(req, res, next) {
  if (!req.body || !req.body.password) {
    console.log("Password missing from request body");
    return res.redirect("/");
  }

  const password = req.body.password;

  if (password === "secret") {
    console.log("Password correct");
    return next();
  }

  console.log("Password incorrect");
  return res.redirect("/");
}

// Start the Express server.
app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port} !!!`);
});

// app.get("/", (req, res) => {
//   res.send("<h1>Welcome to the Home Page</h1> <br> <a href='/profile'>Go to Profile Page</a> <br> <a href='/about'>Go to About Page</a> <br> <a href='/form'>Go to Form Page</a>");
//   console.log("Home page accessed");
// });

// Serve the home page containing the landing page / hero section.
app.get("/", (req, res) => {
  res.sendFile(__dirname + "/public/crazy.html");
  console.log("Home page accessed");
});

// Keep this after the explicit home route so GET / is handled by the dashboard,
// while assets such as /app.css can still be served from the public directory.
app.use(express.static(__dirname + "/public"));

// Escape values before inserting submitted form data into an HTML response.
function escapeHtml(value = "") {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

// Reuse the same document shell for routes that return HTML directly with res.send().
function renderPage(title, content) {
  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>${title} | Node Route Lab</title>
      <link rel="stylesheet" href="/app.css">
    </head>
    <body>
      <main class="site-shell">
        <header class="site-header">
          <a class="brand" href="/"><span>NODE</span> ROUTE LAB</a>
          <nav class="site-nav" aria-label="Primary navigation">
            <a href="/">Dashboard</a>
            <a href="/home">EJS Home</a>
            <a href="/name">Name Counter</a>
          </nav>
        </header>
        <section class="content-panel">${content}</section>
        <footer class="site-footer">
          <p>Node Route Lab · Express learning project</p>
          <p>&copy; 2026 · <a href="/">Dashboard</a></p>
        </footer>
      </main>
    </body>
    </html>
  `;
}

// Pass route data to home.ejs, which also includes the reusable footer partial.
app.get("/home", (req, res) => {
  const data = {
    title: "EJS Home Page",
    seconds: new Date().getSeconds(),
    items: ["Apple", "Banana", "Cherry"],
    htmlContent: "<strong>This is bold text from the server!</strong>",
  }
  res.render("home.ejs", data);
});

// Profile route for a simple informational page.
app.get("/profile", (req, res) => {
  res.send(renderPage("Profile", `
    <span class="route-meta">GET /profile · res.send()</span>
    <h1>Profile page</h1>
    <p class="intro">This page is returned by a simple Express route using <code>res.send()</code>.</p>
    <div class="button-row"><a class="button" href="/">Back to dashboard</a><a class="button secondary" href="/about">Next: about</a></div>
  `));
  console.log("Profile page accessed");
});

// About route for company or site information.
app.get("/about", (req, res) => {
  res.send(renderPage("About", `
    <span class="route-meta">GET /about · res.send()</span>
    <h1>About this lab</h1>
    <p class="intro">This small server demonstrates Node.js modules, Express middleware, form parsing, static files, and EJS rendering in one place.</p>
    <div class="button-row"><a class="button" href="/form">Try the contact form</a><a class="button secondary" href="/">Back to dashboard</a></div>
  `));
  console.log("About page accessed");
});

// Display a simple HTML form that submits to /submit.
app.get("/form", (req, res) => {
  res.send(renderPage("Contact form", `
    <span class="route-meta post">GET + POST /form · URL-encoded body</span>
    <h1>Send a form</h1>
    <p class="intro">Submit these fields to see how <code>express.urlencoded()</code> populates <code>req.body</code>.</p>
    <form class="form-grid form-panel" action="/submit" method="post">
      <label for="name">Name
        <input type="text" id="name" name="name" required autocomplete="name">
      </label>
      <label for="email">Email
        <input type="email" id="email" name="email" required autocomplete="email">
      </label>
      <div class="button-row"><button class="button" type="submit">Submit form</button><a class="button secondary" href="/">Cancel</a></div>
    </form>
  `));
});

// endpoint to take firstname and lastename in input fields which are present in name.ejs file and when user clicks ok button then it prints the number of letters in name
app.get("/name", (req, res) => {
  res.render("name.ejs");
});

app.post("/name", (req, res) => {
  const { firstname, lastname } = req.body;
  const fullName = `${firstname} ${lastname}`;
  const letterCount = fullName.replace(/\s/g, "").length; // Count letters excluding spaces
  const data = {
    firstname: firstname,
    lastname: lastname,
    letterCount: letterCount,
  }
  console.log(`Received name: ${fullName}, Letter count: ${letterCount}`);
  console.log("Data being sent to name.ejs:", data);
  // Wrap data so the template can access it as locals.data.
  res.render("name.ejs", { data });
  // res.send(`Hello, ${fullName}! Your name has ${letterCount} letters. <br> <a href='/name'>Go back to Name Form</a>`);
});

// Handle POST requests from the form and display submitted data.
app.post("/submit", (req, res) => {
  const name = escapeHtml(req.body.name);
  const email = escapeHtml(req.body.email);

  res.send(renderPage("Form submitted", `
    <span class="route-meta post">POST /submit · req.body received</span>
    <h1>Form submitted</h1>
    <p class="intro">Express parsed the form data and returned this confirmation page.</p>
    <div class="data-result">
      <p><strong>Name:</strong> ${name}</p>
      <p><strong>Email:</strong> ${email}</p>
    </div>
    <div class="button-row"><a class="button" href="/form">Submit another form</a><a class="button secondary" href="/">Back to dashboard</a></div>
  `));
  console.log("Form submitted");
  console.log("Form data received:", req.body);
});

// Secret page route with password protection.
app.post("/secret", authenticateMiddleware, (req, res) => {
  res.sendFile(__dirname + "/public/secrets.html");
});

