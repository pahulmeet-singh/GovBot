# 🏛️ E-Governance Chatbot — Complete Study Guide
### For INT219 & INT222 Viva & Presentation Preparation
### Read this once carefully. You will be able to explain everything.

---

## TABLE OF CONTENTS
1. What is this project?
2. How the internet works (foundation)
3. What is Node.js and why we use it
4. What is Express.js and how routing works
5. What is MongoDB and how it stores data
6. What is Mongoose and why it matters
7. How JWT authentication works — step by step
8. How bcrypt password hashing works
9. What is React and how it works
10. What is React Context API
11. What is Vite and why we use it
12. What is Axios and how API calls work
13. How the hybrid chatbot logic works
14. What are Server-Sent Events (SSE) and how streaming works
15. What is the Groq API and LLaMA model
16. All 10 features explained in detail
17. Every file in the project explained
18. Database schema explained
19. API endpoints reference
20. Environment variables and .env explained
21. CORS explained
22. Common viva questions with answers
23. The one paragraph you must memorize

---

# 1. WHAT IS THIS PROJECT?

This is a full-stack web application — meaning it has both a frontend (what the user sees) and a backend (the server that processes data). The project is a chatbot that helps Indian citizens get information about government services.

**The core idea in one sentence:**
User types a question → backend checks a database of pre-written answers → if found, return that answer → if not found, ask an AI to generate an answer → show the reply in a chat interface.

**Why is it called "hybrid"?**
Because it combines two approaches:
- A traditional database lookup (fast, free, always accurate)
- An AI API call (flexible, handles anything, costs API credits)

**Tech stack breakdown:**
- Frontend: React + Vite (what you see in the browser)
- Backend: Node.js + Express (the server)
- Database: MongoDB Atlas (stores users, FAQs, chat history)
- AI: Groq API with LLaMA 3.3 70B model
- Auth: JWT tokens + bcrypt password hashing

---

# 2. HOW THE INTERNET WORKS (FOUNDATION)

Before understanding this project, you need to understand HTTP.

**HTTP (HyperText Transfer Protocol)** is the language browsers and servers use to communicate.

Every interaction follows this pattern:
```
Client (browser) sends REQUEST → Server processes → Server sends RESPONSE
```

**HTTP Methods:**
- GET    = "give me data" (reading)
- POST   = "here is data, save/process it" (creating)
- PUT    = "replace this data" (updating)
- DELETE = "remove this data" (deleting)

**HTTP Status Codes:**
- 200 = OK, success
- 201 = Created (something new was made)
- 400 = Bad Request (you sent wrong data)
- 401 = Unauthorized (not logged in)
- 404 = Not Found
- 500 = Server Error (something broke on the server)

**JSON (JavaScript Object Notation):**
All data in this project is sent as JSON. It looks like this:
```json
{
  "name": "Rahul",
  "email": "rahul@example.com",
  "token": "eyJhbGciOiJIUzI1NiJ9..."
}
```
JSON is just a way to format data so both the browser and server can understand it.

**What happens when you type a question in the chatbot:**
1. React frontend packages your question as JSON
2. Sends a POST request to http://localhost:5000/api/chat/message
3. Express backend receives it
4. Backend processes it (FAQ lookup / AI call)
5. Backend sends back JSON with the answer
6. React displays the answer in the chat bubble

---

# 3. WHAT IS NODE.JS AND WHY WE USE IT

Normally, JavaScript only runs in the browser. Node.js is a runtime environment that lets JavaScript run on a server (your computer or a cloud machine).

**Why Node.js for this project:**
- Same language (JavaScript) on both frontend and backend
- Very fast for handling many simultaneous requests
- Huge ecosystem of packages via npm (Node Package Manager)
- Non-blocking I/O — while waiting for the database, it can handle other requests

**What is npm?**
npm is a tool that downloads and manages packages (libraries of pre-written code).
When you run `npm install`, it reads package.json and downloads everything listed.

**package.json** is the manifest of your project. It lists:
- Project name and version
- All dependencies (packages you need to run)
- Scripts (shortcuts like `npm run dev` → runs nodemon server.js)

**node_modules** is the folder where all downloaded packages live. Never upload this to GitHub. It can be 200MB+. Instead, share package.json and let others run `npm install` themselves.

---

# 4. WHAT IS EXPRESS.JS AND HOW ROUTING WORKS

Express is a web framework for Node.js. It makes it easy to:
- Listen for HTTP requests on specific URLs
- Parse JSON from request bodies
- Send JSON responses
- Add middleware (functions that run before route handlers)

**Basic concept:**
```
app.METHOD("/path", handlerFunction)
```

Example:
```js
app.get("/api/health", (req, res) => {
  res.json({ status: "OK" });
});
```
This means: when someone makes a GET request to /api/health, run this function and send back JSON.

**req and res:**
- req (request) = contains everything the client sent: body, headers, params, query
- res (response) = used to send something back: res.json(), res.status(), res.send()

**Middleware:**
Middleware are functions that run BEFORE the route handler. They can:
- Check authentication (authMiddleware.js)
- Parse JSON bodies (express.json())
- Log requests
- Allow cross-origin requests (cors())

Middleware calls next() to pass control to the next function. If it doesn't call next(), the request stops there.

**Router:**
Instead of defining all routes in server.js, we split them into separate files.
```js
// In server.js:
app.use("/api/auth", authRoutes);
// This means: any request starting with /api/auth goes to authRoutes.js
```

**MVC Pattern (Model-View-Controller):**
This project follows a modified MVC:
- Model = Mongoose schemas (User.js, FAQ.js, ChatHistory.js)
- View = React frontend (the user interface)
- Controller = controller files that handle business logic
- Routes = connect URLs to controllers
- Services = reusable logic (faqService.js, groqService.js)

---

# 5. WHAT IS MONGODB AND HOW IT STORES DATA

MongoDB is a NoSQL database. Instead of rows and columns (like Excel or MySQL), it stores data as documents — which look just like JSON objects.

**Key terms:**
- Database = the entire database (egovdb)
- Collection = a group of similar documents (like a table) — users, faqs, chathistories
- Document = one record (like one row) — one user, one FAQ, one chat session

**Example document in the users collection:**
```json
{
  "_id": "664a1f2e3b4c5d6e7f8a9b0c",
  "name": "Rahul Sharma",
  "email": "rahul@example.com",
  "password": "$2b$10$hashedpasswordhere",
  "role": "user",
  "createdAt": "2024-04-13T10:00:00.000Z"
}
```

**_id** is automatically generated by MongoDB — it is a unique identifier for every document.

**Why MongoDB instead of MySQL?**
- Flexible schema — documents in the same collection can have different fields
- Scales easily for large amounts of data
- Perfect for JSON-based Node.js applications
- MongoDB Atlas = cloud-hosted MongoDB (no setup needed)

**MongoDB Atlas:**
MongoDB Atlas is the cloud version. You create a free cluster, get a connection string (MONGO_URI), and connect to it from your Node.js app. Your data lives in the cloud.

**Key MongoDB query operators used in this project:**
- `$elemMatch` = matches documents where an array field contains an element matching criteria
- `$in` = matches any value in an array
- `$regex` = matches a regular expression pattern
- `findOne()` = find the first matching document
- `find()` = find all matching documents
- `create()` = insert a new document
- `findByIdAndDelete()` = find by _id and remove

---

# 6. WHAT IS MONGOOSE AND WHY IT MATTERS

Mongoose is an ODM (Object Data Modeling) library. It sits between your Node.js code and MongoDB.

**Without Mongoose:** You write raw MongoDB queries. No validation. No structure enforcement.

**With Mongoose:** You define a Schema (blueprint) for your data. Mongoose enforces it.

**Schema example:**
```js
const userSchema = new mongoose.Schema({
  name:  { type: String, required: true },
  email: { type: String, required: true, unique: true }
});
```

This means: every user document MUST have a name (string) and email (unique string). If you try to save a user without a name, Mongoose throws a validation error before even touching the database.

**Model:**
A Model is a class built from a Schema. You use it to query and modify the collection.
```js
const User = mongoose.model("User", userSchema);
// Now you can do:
await User.findOne({ email: "test@test.com" });
await User.create({ name: "Rahul", email: "r@r.com", password: "hashed" });
```

**timestamps: true:**
Adds createdAt and updatedAt fields automatically to every document.

**ref and populate:**
The Feedback model has `userId: { ref: "User" }`. This creates a reference (like a foreign key in SQL). You can use `.populate("userId")` to replace the ID with the actual user document.

---

# 7. HOW JWT AUTHENTICATION WORKS — STEP BY STEP

JWT = JSON Web Token. It is a way to authenticate users without storing session data on the server.

**The problem JWT solves:**
HTTP is stateless — every request is independent. The server doesn't remember who you are. You need a way to prove your identity on every request.

**Old way (sessions):** Server stores a session ID in memory. Client sends it with each request. Problem: if server restarts, all sessions are lost.

**JWT way:** Server creates a signed token and gives it to the client. Client sends it with every request. Server verifies the signature — no need to look up a database.

**JWT Structure:**
A JWT looks like this: `header.payload.signature`
Example: `eyJhbGciOiJIUzI1NiJ9.eyJpZCI6IjEyMyJ9.HMAC_signature`

Three parts separated by dots:
- Header: algorithm used (HS256)
- Payload: data stored (user ID, expiry)
- Signature: cryptographic proof it wasn't tampered with

**Step by step in this project:**

Step 1 — User logs in:
```
POST /api/auth/login
Body: { email: "r@r.com", password: "mypassword" }
```

Step 2 — Backend verifies password, creates token:
```js
const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "7d" });
```
JWT_SECRET is your secret key. Only your server knows it. If anyone changes the payload, the signature won't match and verification fails.

Step 3 — Frontend stores token in localStorage:
```js
localStorage.setItem("egov_user", JSON.stringify({ token, user }));
```

Step 4 — Every protected request includes the token:
```
Authorization: Bearer eyJhbGciOiJIUzI1NiJ9...
```

Step 5 — authMiddleware.js verifies it:
```js
const decoded = jwt.verify(token, process.env.JWT_SECRET);
req.user = await User.findById(decoded.id);
next(); // proceed to route handler
```

If token is expired or tampered → verification throws error → middleware returns 401 Unauthorized.

**Why 7 days?**
Tokens expire for security. If someone steals your token, it only works for 7 days.

---

# 8. HOW BCRYPT PASSWORD HASHING WORKS

**The golden rule:** Never store plain text passwords. Ever.

If your database is hacked and passwords are plain text, every user's account everywhere (they reuse passwords) is compromised.

**What is hashing?**
A hash function takes input (your password) and produces a fixed-length output (a hash string). It is one-way — you cannot reverse a hash to get the original password.

**What is salting?**
A salt is a random string added to your password before hashing. This prevents two problems:
1. Same passwords producing the same hash
2. Rainbow table attacks (pre-computed hash lookups)

**bcrypt does both automatically:**
```js
// Hashing (during registration):
const hashedPassword = await bcrypt.hash("mypassword", 10);
// Output: "$2b$10$randomsalt+hashedresult"

// Comparing (during login):
const isMatch = await bcrypt.compare("mypassword", hashedPassword);
// Returns: true or false
```

**Salt rounds = 10:**
This controls how many times the algorithm runs. More rounds = more secure but slower. 10 is the industry standard — takes about 100ms, which is unnoticeable to humans but makes brute force attacks take millions of years.

---

# 9. WHAT IS REACT AND HOW IT WORKS

React is a JavaScript library for building user interfaces. Created by Facebook. It uses a component-based approach.

**Traditional HTML/JS:** You manipulate the DOM (webpage elements) directly. As the app grows, this becomes messy and slow.

**React's approach:** You describe what the UI should look like, and React figures out the minimal DOM changes needed. This is called declarative programming.

**Component:**
A component is a reusable piece of UI. It is just a JavaScript function that returns JSX.
```jsx
const ChatMessage = ({ content, role }) => {
  return <div className={role === "user" ? "user-bubble" : "bot-bubble"}>{content}</div>;
};
```

**JSX:**
JSX looks like HTML but it's actually JavaScript. It gets compiled to JavaScript by Vite. You can embed JavaScript expressions inside curly braces: `{variable}`, `{condition ? "yes" : "no"}`, `{array.map(...)}`

**State (useState):**
State is data that, when changed, causes the component to re-render (update the UI).
```jsx
const [messages, setMessages] = useState([]);
// messages = current value
// setMessages = function to update it
// [] = initial value
```
When you call setMessages([...messages, newMessage]), React re-renders the component with the new array.

**Side Effects (useEffect):**
Runs code after rendering. Used for: fetching data, setting up subscriptions, DOM manipulation.
```jsx
useEffect(() => {
  // This runs after the component renders
  fetchSessions();
}, [currentSessionId]); // Re-runs when currentSessionId changes
```
Empty array [] = runs only once on mount. No array = runs on every render.

**Props:**
Props are inputs passed from parent to child components. Like function arguments.
```jsx
<ChatMessage role="user" content="How to apply for Aadhaar?" />
```

**React Router DOM:**
React is a Single Page Application — there's only one HTML file. React Router fakes multiple pages by rendering different components based on the URL.
```jsx
<Routes>
  <Route path="/login" element={<LoginPage />} />
  <Route path="/chat" element={<ChatPage />} />
</Routes>
```

**useNavigate:**
Programmatically changes the URL (and therefore the component displayed).
```jsx
const navigate = useNavigate();
navigate("/chat"); // goes to /chat
```

---

# 10. WHAT IS REACT CONTEXT API

**The problem:** You have a piece of data (the logged-in user) that multiple components need. Without Context, you'd have to pass it as props through every component in the tree — even components that don't need it. This is called "prop drilling."

**Context API solution:** Create a global store. Any component can access it directly without props.

**How it works in this project:**

AuthContext.jsx creates the context:
```jsx
const AuthContext = createContext(null);
```

AuthProvider wraps the entire app:
```jsx
<AuthProvider>  // provides the context
  <App />       // every component inside can access it
</AuthProvider>
```

useAuth() hook makes it easy to use in any component:
```jsx
const { user, login, logout, getToken } = useAuth();
```

**LanguageContext** works the same way but stores the current language (en/hi) and the translations object `t`. When you call `toggleLanguage()`, the `t` object switches to Hindi translations and every component that uses `t` instantly re-renders in Hindi. Zero page reload.

---

# 11. WHAT IS VITE AND WHY WE USE IT

Vite is a modern build tool and development server for frontend projects.

**What it does:**
1. Serves your React files to the browser during development (hot module replacement — HMR)
2. Bundles and optimizes your code for production (npm run build)
3. Handles JSX compilation (converts JSX to regular JavaScript)

**Hot Module Replacement (HMR):**
When you save a file, only the changed module is updated in the browser — you don't need to refresh. Changes appear in under 100ms.

**The proxy setting in vite.config.js:**
```js
proxy: { "/api": { target: "http://localhost:5000" } }
```
This means: during development, any request from the frontend to /api/anything gets forwarded to localhost:5000/api/anything. This avoids CORS issues.

**Why not Create React App?**
Vite is faster (10-100x) because it uses native ES modules instead of bundling everything upfront.

---

# 12. WHAT IS AXIOS AND HOW API CALLS WORK

Axios is an HTTP client for JavaScript. It makes it easy to send requests to APIs and handle responses.

**Basic usage:**
```js
const response = await axios.post("/api/auth/login", { email, password });
const data = response.data; // the JSON the server returned
```

**Why axios over fetch?**
- Automatically parses JSON (fetch requires .json() call)
- Better error handling (fetch only rejects on network errors, axios rejects on 4xx/5xx too)
- Easier to set headers

**For streaming (Feature 10):**
Axios doesn't support reading SSE streams well. So for the streaming chat endpoint, we use the native `fetch` API with a ReadableStream reader. This lets us read the response chunk by chunk as it arrives.

---

# 13. HOW THE HYBRID CHATBOT LOGIC WORKS

This is the most important part to understand for your viva.

**The flow (chatController.js):**

```
User sends message "How to apply for Aadhaar?"
              ↓
faqService.searchFAQ("How to apply for Aadhaar?")
              ↓
Step 1: Extract words → ["how", "apply", "for", "aadhaar"]
        Filter words under 3 chars → ["apply", "for", "aadhaar"]
        (actually "for" is 3 chars, filter is > 2 so "for" stays but it's minor)
              ↓
Step 2: Keyword match query:
        Find any FAQ where keywords array contains any of these words
        MongoDB query: { keywords: { $elemMatch: { $in: ["apply", "aadhaar"] } } }
        ✅ MATCH FOUND → return FAQ answer instantly
              ↓
If NO match:
Step 3: Regex match query:
        Build regex: /apply|aadhaar/i
        Find any FAQ where question field matches this pattern
        ✅ MATCH FOUND → return FAQ answer
              ↓
If still NO match:
Step 4: Call Groq API with:
        - System prompt (restricts to e-governance only)
        - Conversation history (for context)
        - User's current message
        Stream the response back via SSE
              ↓
Step 5: Save the complete conversation to ChatHistory in MongoDB
              ↓
Step 6: Return answer to frontend
```

**Why this order?**
FAQ first because it's instant (milliseconds, no API cost). Groq second because it's flexible but takes ~2-5 seconds and uses API credits.

---

# 14. WHAT ARE SERVER-SENT EVENTS (SSE) AND HOW STREAMING WORKS

**The problem with normal API calls:**
Normal flow: client asks → waits → server responds with full answer. For AI, this could be 5-10 seconds of waiting with a blank screen.

**SSE solution:**
SSE keeps the HTTP connection open. The server sends data in chunks as they become available. The client receives and displays each chunk immediately.

**This is how ChatGPT streams text** — it's the same technology.

**How SSE works in this project:**

Backend (chatController.js) sets special headers:
```js
res.setHeader("Content-Type", "text/event-stream");
res.setHeader("Cache-Control", "no-cache");
res.setHeader("Connection", "keep-alive");
res.flushHeaders(); // send headers immediately, keep connection open
```

Backend sends each chunk as it arrives from Groq:
```js
res.write(`data: ${JSON.stringify({ type: "chunk", text: "How " })}\n\n`);
res.write(`data: ${JSON.stringify({ type: "chunk", text: "to " })}\n\n`);
res.write(`data: ${JSON.stringify({ type: "chunk", text: "apply..." })}\n\n`);
res.write(`data: ${JSON.stringify({ type: "done", sessionId: "abc" })}\n\n`);
res.end(); // close connection
```

SSE format MUST be: `data: <content>\n\n` (two newlines to mark end of event)

Frontend (chatApi.js) reads the stream:
```js
const reader = response.body.getReader();
while (true) {
  const { done, value } = await reader.read();
  if (done) break;
  // decode bytes → parse JSON → call onChunk(text)
}
```

Frontend (ChatPage.jsx) appends each chunk to the last message:
```js
setMessages(prev => {
  const updated = [...prev];
  updated[updated.length - 1].content += chunk; // append
  return updated;
});
```

**Result:** Text appears character by character, just like ChatGPT.

---

# 15. WHAT IS THE GROQ API AND LLAMA MODEL

**Groq** is a company that provides extremely fast AI inference. They run open-source AI models on custom hardware called LPUs (Language Processing Units).

**LLaMA 3.3 70B** is an open-source large language model created by Meta (Facebook). "70B" means 70 billion parameters — parameters are the numerical weights that define how the model responds. More parameters generally means smarter but slower.

**Why Groq instead of OpenAI/Gemini?**
- Groq is extremely fast (tokens per second is much higher)
- Generous free tier (1000 requests/day, 12000 tokens/minute)
- LLaMA is open source

**System prompt:**
A system prompt is a special instruction given to the AI BEFORE the user's message. It defines the AI's role and restrictions. In this project:
```
"You are an expert E-Governance assistant for Indian citizens.
Only answer questions about government services.
If the question is not related, politely redirect..."
```
This prevents the AI from answering off-topic questions like "write my essay" or "tell me a joke."

**Conversation history:**
Each time a message is sent, the entire previous conversation is included:
```js
messages: [
  { role: "system", content: SYSTEM_PROMPT },
  { role: "user", content: "How to apply for Aadhaar?" },    // past
  { role: "assistant", content: "Visit your nearest ASK..." }, // past
  { role: "user", content: "What documents do I need?" },     // current
]
```
This is why the AI understands "What documents do I need?" — it knows "I need" refers to Aadhaar from context.

**Tokens:**
AI models don't process words — they process tokens (pieces of words). "Aadhaar" might be 2 tokens. "a" is 1 token. 512 max_tokens means the response will be at most ~400 words.

---

# 16. ALL 10 FEATURES EXPLAINED IN DETAIL

**Feature 1 — Copy Message Button:**
Uses the browser's Clipboard API: `navigator.clipboard.writeText(content)`. The button only appears when you hover over a bot message (using React's `onMouseEnter`/`onMouseLeave` and `useState` for `hovered` state). After copying, `copied` state is set to true for 2 seconds then reset using `setTimeout`.

**Feature 2 — Character Counter:**
`input.length` gives the current character count. Displayed as `{charCount}/{MAX_CHARS}`. Color changes using a simple function: returns red (#c0392b) at 480+, orange at 400+, grey otherwise. Send button is disabled when count exceeds 500 using `charCount <= MAX_CHARS` in the `canSend` condition.

**Feature 3 — Clear Chat Confirmation Dialog:**
A boolean state `showConfirm` controls whether the overlay div is rendered. The overlay uses `position: absolute` with `inset: 0` to cover the entire chat area. `backdropFilter: blur(3px)` creates the frosted glass effect. Confirm button calls `handleConfirmClear` which resets messages, sessionId, and closes the dialog.

**Feature 4 — Chat History Sidebar:**
On mount, calls `getChatHistoryAPI` to fetch all past sessions from MongoDB. Each session shows its title (first 40 chars of opening message) and formatted date. Clicking a session calls `getSessionAPI` to fetch its messages, converts them to the frontend format, and passes them to ChatPage via `onSessionLoad` callback. Sidebar can be collapsed to a thin bar using `collapsed` state.

**Feature 5 — Feedback Buttons:**
Each bot message has 👍 and 👎 buttons. Clicking calls `submitFeedbackAPI` which posts to `/api/feedback`. The feedback is stored in the MongoDB `feedbacks` collection with the session ID, message content, user question, and rating. Once rated, `rating` state is set and buttons lock (disabled). The selected button turns green or red. The other fades out. The Feedback model stores all ratings for future analysis.

**Feature 6 — FAQ Admin Panel:**
A separate page at `/admin/faq`. Uses the existing `/api/faq` GET/POST/DELETE endpoints. The form takes question, answer, keywords (comma-separated string, split into array before sending), and category. On submit, posts to `/api/faq` with JWT auth header. Delete button calls the DELETE endpoint. Success/error toasts use `setTimeout` to auto-hide after 3 seconds.

**Feature 7 — Hindi/English Language Toggle:**
LanguageContext stores all UI strings in both languages in a `translations` object. `lang` state is either "en" or "hi". `t = translations[lang]` gives the current language strings. Every component calls `useLanguage()` to get `t` and uses `t.buttonLabel` instead of hardcoding "Button Label". Toggling calls `setLang` which causes every component using `t` to re-render instantly with new strings.

**Feature 8 — Voice Input:**
Uses the browser's built-in `window.SpeechRecognition` or `window.webkitSpeechRecognition` (Chrome prefix). `interimResults: true` shows partial text as you speak. `recognition.onresult` event fires with each result and updates the input state. `recognition.onend` fires when the user stops speaking. Language is set to "hi-IN" for Hindi mode and "en-IN" for English. The micPulse CSS animation is a box-shadow animation that creates a pulsing red glow when recording.

**Feature 9 — Export Chat as PDF:**
Opens a new browser window, writes a complete HTML document into it (with inline CSS for styling), then calls `printWindow.print()`. The browser's print dialog lets the user choose "Save as PDF". The HTML includes a styled header, message bubbles with correct colors and alignment, source badges, and a footer. `onafterprint` event closes the window after printing completes.

**Feature 10 — Streaming Responses:**
Backend sets SSE headers and keeps the HTTP connection open. For each chunk received from the Groq stream (`for await (const chunk of stream)`), it writes a data event to the response. Frontend uses `fetch` (not axios) with a `ReadableStream` reader to process chunks as they arrive. Each chunk is appended to the last message in the messages array using `setMessages`. The bot message bubble grows in real time as text arrives.

---

# 17. EVERY FILE IN THE PROJECT EXPLAINED

## BACKEND FILES

**server.js** — Entry point. Loads environment variables with dotenv.config() (MUST be first). Creates Express app. Connects to MongoDB. Adds middleware (cors, express.json). Mounts all route files. Starts listening on PORT 5000.

**config/db.js** — Contains the connectDB function. Calls mongoose.connect() with MONGO_URI. If connection fails, logs the error and exits the process (process.exit(1)) so you know immediately.

**models/User.js** — Mongoose schema for users. Fields: name, email (unique), password (hashed), role (user/admin). timestamps:true adds createdAt and updatedAt.

**models/FAQ.js** — Schema for FAQ entries. Fields: question, answer, keywords (array of strings), category. The keywords array is what faqService searches through.

**models/ChatHistory.js** — Schema for chat sessions. Each session belongs to one userId and contains an array of messages. Each message has role (user/bot), content, source (faq/gemini), and timestamp.

**models/Feedback.js** — Schema for user ratings. Stores which user rated which message in which session, what the rating was (up/down), and what the source was (faq/gemini).

**middleware/authMiddleware.js** — The protect function. Reads the Authorization header, extracts the token, verifies it with jwt.verify(), finds the user by ID, and attaches them to req.user. Calls next() to proceed. If anything fails, returns 401.

**services/faqService.js** — The searchFAQ function. Takes the user's message, extracts words, runs keyword match then regex match on MongoDB. Returns the answer string or null.

**services/groqService.js** — callGemini() for non-streaming. callGeminiStream() for streaming. Both send the system prompt + conversation history + user message to Groq. The streaming version uses `for await...of` to iterate over the stream and calls onChunk/onDone callbacks.

**controllers/authController.js** — registerUser: validates input, checks for duplicate email, hashes password with bcrypt, creates user, generates JWT, returns token. loginUser: validates input, finds user by email, compares password with bcrypt, generates JWT, returns token.

**controllers/chatController.js** — sendMessage: calls searchFAQ first. If FAQ found, saves to ChatHistory and returns JSON. If no FAQ, sets SSE headers, builds conversation history, calls callGeminiStream with callbacks that write SSE events and save to ChatHistory when done.

**controllers/faqController.js** — getAllFAQs, addFAQ, deleteFAQ. Standard CRUD operations using the FAQ model.

**routes/authRoutes.js** — Maps POST /register and POST /login to authController functions.

**routes/chatRoutes.js** — All routes protected by the protect middleware. POST /message, GET /history, GET /session/:sessionId.

**routes/faqRoutes.js** — GET / is public. POST / and DELETE /:id are protected.

**routes/feedbackRoutes.js** — POST / saves feedback. GET / retrieves all feedback. Both protected.

**seedFAQs.js** — One-time script. Connects to MongoDB, deletes all existing FAQs, inserts 10 pre-written FAQs, disconnects. Run once with `node seedFAQs.js`.

## FRONTEND FILES

**index.html** — The single HTML file. Has one `<div id="root">` where React mounts. Loads Google Fonts. Imports main.jsx as a module.

**vite.config.js** — Configures Vite: port 5173, React plugin for JSX, proxy for /api requests.

**src/main.jsx** — Entry point. Creates React root, wraps App in LanguageProvider and AuthProvider, calls ReactDOM.createRoot().render().

**src/App.jsx** — Sets up React Router. Defines routes: /login, /register, /chat, /admin/faq. PrivateRoute component redirects unauthenticated users to /login.

**src/index.css** — Global CSS variables (colors, fonts), reset styles, utility classes (.btn-primary, .form-input, .auth-page, etc.), and keyframe animations (fadeInUp, dotPulse, micPulse).

**src/context/AuthContext.jsx** — Stores user state in useState. Persists to localStorage. Provides login(), logout(), getToken() functions. useAuth() custom hook for easy access.

**src/context/LanguageContext.jsx** — Stores all UI text in both English and Hindi. lang state switches between "en" and "hi". t object gives current language strings. useLanguage() custom hook.

**src/api/chatApi.js** — All HTTP calls centralized here. registerAPI, loginAPI use axios. sendMessageAPI uses fetch for streaming support. getChatHistoryAPI, getSessionAPI, getAllFAQsAPI, submitFeedbackAPI use axios.

**src/components/Navbar.jsx** — Top bar. Shows app title (from t.appTitle), language toggle button, user name, FAQ Admin button, logout button. Language button shows 🇮🇳 हिंदी when in English mode and 🇬🇧 English when in Hindi mode.

**src/components/ChatBox.jsx** — Scrollable message list. Shows welcome screen with suggestion chips when empty. Maps messages array to ChatMessage components. Shows typing indicator (three pulsing dots) when isLoading is true. Auto-scrolls to bottom using useRef and scrollIntoView.

**src/components/ChatMessage.jsx** — Single message bubble. Renders differently for user vs bot. Bot messages show: source badge, copy button (on hover), feedback buttons (👍👎). Copy uses clipboard API. Feedback calls submitFeedbackAPI and locks after rating. Rating state is local — resets if you reload the page.

**src/components/InputBar.jsx** — Textarea with send button. Character counter updates on every keystroke. Mic button initializes SpeechRecognition on mount. Voice text fills input in real time. Sends on Enter key or button click. Disabled while loading.

**src/components/Sidebar.jsx** — Fetches session list on mount and when currentSessionId changes (so new sessions appear). Formats dates as Today/Yesterday/date. Highlights active session. Can collapse to thin bar. Clicking a session fetches its messages and calls onSessionLoad.

**src/components/ExportPDF.jsx** — Only renders when there are bot messages. Builds a complete HTML document string with inline CSS. Opens it in a new window. Calls window.print(). Closes after printing.

**src/pages/ChatPage.jsx** — Main page. Manages messages array, isLoading, sessionId, showConfirm states. handleSendMessage adds user message, adds empty bot placeholder, starts stream via sendMessageAPI, fills placeholder with chunks in onChunk, updates source in onDone. Stores abort function in abortStreamRef for cleanup.

**src/pages/LoginPage.jsx** — Form with email and password. On submit calls loginAPI, saves result with login(), navigates to /chat. Error shown below form. All labels from t object.

**src/pages/RegisterPage.jsx** — Same as Login but with name field and calls registerAPI.

**src/pages/FAQAdminPage.jsx** — Two column layout: form on left (sticky), FAQ list on right. Form submits to POST /api/faq. Delete buttons call DELETE /api/faq/:id. Success/error messages auto-hide after 3 seconds.

---

# 18. DATABASE SCHEMA EXPLAINED

## users collection
```
{
  _id:       ObjectId (auto-generated unique ID)
  name:      String   (required, trimmed)
  email:     String   (required, unique, lowercase)
  password:  String   (required, bcrypt hash)
  role:      String   ("user" or "admin", default "user")
  createdAt: Date     (auto)
  updatedAt: Date     (auto)
}
```

## faqs collection
```
{
  _id:      ObjectId
  question: String   (the stored question)
  answer:   String   (the verified answer)
  keywords: [String] (array of matching words e.g. ["aadhaar","uid","apply"])
  category: String   ("identity", "tax", "schemes", "travel", "digital-india")
  createdAt: Date
  updatedAt: Date
}
```

## chathistories collection
```
{
  _id:          ObjectId
  userId:       ObjectId → ref to users._id
  sessionTitle: String   (first 40 chars of opening message)
  messages: [
    {
      role:      String ("user" or "bot")
      content:   String (the actual message text)
      source:    String ("user", "faq", "gemini", "error")
      timestamp: Date
    }
  ]
  createdAt: Date
  updatedAt: Date
}
```

## feedbacks collection
```
{
  _id:            ObjectId
  userId:         ObjectId → ref to users._id
  sessionId:      ObjectId → ref to chathistories._id
  messageContent: String   (the bot reply that was rated)
  userQuestion:   String   (the question that triggered this reply)
  rating:         String   ("up" or "down")
  source:         String   ("faq" or "gemini")
  createdAt:      Date
}
```

---

# 19. API ENDPOINTS REFERENCE

## Auth — /api/auth
| Method | Endpoint   | Body                        | Returns              | Auth? |
|--------|------------|-----------------------------|----------------------|-------|
| POST   | /register  | {name, email, password}     | {token, user}        | No    |
| POST   | /login     | {email, password}           | {token, user}        | No    |

## Chat — /api/chat
| Method | Endpoint            | Body/Params          | Returns                      | Auth? |
|--------|---------------------|----------------------|------------------------------|-------|
| POST   | /message            | {message, sessionId} | JSON or SSE stream           | Yes   |
| GET    | /history            | —                    | {sessions: [...]}            | Yes   |
| GET    | /session/:sessionId | :sessionId in URL    | {session: {messages: [...]}} | Yes   |

## FAQ — /api/faq
| Method | Endpoint | Body                              | Returns            | Auth? |
|--------|----------|-----------------------------------|--------------------|-------|
| GET    | /        | —                                 | {count, faqs: [...]}| No    |
| POST   | /        | {question,answer,keywords,cat}    | {faq}              | Yes   |
| DELETE | /:id     | —                                 | {message}          | Yes   |

## Feedback — /api/feedback
| Method | Endpoint | Body                                       | Returns    | Auth? |
|--------|----------|--------------------------------------------|------------|-------|
| POST   | /        | {sessionId,messageContent,rating,source}   | {feedback} | Yes   |
| GET    | /        | —                                          | {feedback} | Yes   |

---

# 20. ENVIRONMENT VARIABLES AND .ENV EXPLAINED

**What is an environment variable?**
A value stored outside your code that your application reads at runtime. Different from constants in your code because they change between environments (development vs production).

**Why not hardcode secrets?**
If you hardcode your MongoDB URI or API key in your code and push to GitHub, anyone who sees your repository can steal them. Bots scan GitHub for exposed credentials within seconds of a commit. This has caused people to get thousands of dollars in cloud bills overnight.

**How dotenv works:**
1. You create a .env file in your backend folder
2. You run `dotenv.config()` at the start of server.js
3. This reads the .env file and adds each variable to `process.env`
4. You access them as `process.env.GROQ_API_KEY`

**.env file format:**
```
VARIABLE_NAME=value
ANOTHER_VARIABLE=another value
```
No spaces around =. No quotes needed (unless value has spaces). Lines starting with # are comments.

**.gitignore:**
The .env file should be in .gitignore so git never commits it. The .env.example file (with placeholder values) IS committed so others know what variables they need.

**The 3 values you must set:**
- MONGO_URI: Your MongoDB Atlas connection string
- GROQ_API_KEY: Your Groq API key starting with gsk_
- JWT_SECRET: Any long random string (used to sign/verify JWT tokens)

---

# 21. CORS EXPLAINED

**CORS = Cross-Origin Resource Sharing**

**The problem:**
Browsers have a security feature called the Same-Origin Policy. By default, JavaScript on one website cannot make HTTP requests to a different website. "Origin" = protocol + domain + port.

- Frontend: http://localhost:5173 (Vite)
- Backend:  http://localhost:5000 (Express)

These are different origins (different ports). So the browser blocks frontend requests to the backend by default.

**The fix — CORS headers:**
The server tells the browser "it's okay for this origin to talk to me":
```js
app.use(cors({ origin: "http://localhost:5173", credentials: true }));
```

Express adds the header `Access-Control-Allow-Origin: http://localhost:5173` to every response. The browser sees this and allows the request.

**Vite proxy:**
During development, the Vite proxy is an alternative approach. Frontend sends /api requests to Vite's own server (same origin, no CORS). Vite forwards them to Express. In production you'd configure CORS properly on the server.

---

# 22. COMMON VIVA QUESTIONS WITH ANSWERS

**Q: What is the difference between SQL and NoSQL?**
A: SQL databases (MySQL, PostgreSQL) store data in tables with fixed schemas and use SQL queries. They are relational — you can join tables. NoSQL databases (MongoDB) store data as documents without fixed schemas. They are more flexible and scale horizontally more easily. We chose MongoDB because it pairs naturally with JSON-based Node.js applications.

**Q: What is the difference between authentication and authorization?**
A: Authentication = proving who you are (login with email/password). Authorization = checking what you are allowed to do (admin can delete FAQs, regular user cannot). JWT handles authentication. The role field in User model could be used for authorization.

**Q: Why do we hash passwords?**
A: If our database is hacked, hashed passwords cannot be reversed to get the original. We store the hash, never the plain text. When logging in, we hash the entered password and compare hashes using bcrypt.compare().

**Q: What is the purpose of the system prompt?**
A: It restricts the AI to only answer e-governance questions. Without it, the chatbot would answer any question — telling jokes, writing code, etc. The system prompt makes it behave as a specialized assistant.

**Q: What happens if Groq API is down?**
A: The try-catch block in groqService.js catches the error and returns a fallback message: "I'm sorry, I couldn't process your request at the moment." The application does not crash.

**Q: Why is dotenv.config() the first line in server.js?**
A: ES modules (import statements) are hoisted — they are processed before any code runs. If groqService.js imports at the top and uses process.env.GROQ_API_KEY when the module loads, dotenv must have already run. By making dotenv the first import and calling config() immediately, we ensure environment variables are available before any other module loads.

**Q: What is the difference between localStorage and sessionStorage?**
A: localStorage persists data even after the browser is closed. sessionStorage clears when the tab is closed. We use localStorage to store the JWT token so users stay logged in across sessions.

**Q: How does the streaming work technically?**
A: The backend sets Content-Type: text/event-stream and keeps the HTTP connection open. As Groq sends text chunks, the backend writes SSE-formatted events to the response. The frontend uses the Fetch API's ReadableStream to read these events as they arrive and appends each chunk to the last message in state.

**Q: What is CORS and why do we need it?**
A: Browsers block cross-origin requests by default for security. Our frontend (port 5173) making requests to backend (port 5000) is cross-origin. We add CORS headers on the Express server to tell the browser this is allowed.

**Q: Can two users have the same email?**
A: No. The User schema has `unique: true` on the email field. MongoDB creates a unique index on this field. If you try to insert a duplicate email, MongoDB throws a duplicate key error which Express catches and returns as "Email is already registered."

**Q: What would you add to improve this project?**
A: Role-based authorization (only admins can add/delete FAQs), password reset via email, rate limiting (prevent spam), WebSocket for truly real-time features, unit tests with Jest, deployment on Railway/Render, and a mobile app using React Native.

---

# 23. THE ONE PARAGRAPH YOU MUST MEMORIZE

"Our project is a Hybrid E-Governance Chatbot built using the MERN stack — MongoDB, Express.js, React, and Node.js — with Groq AI integration. The frontend is built with React and Vite and provides a clean chat interface with features including a chat history sidebar, Hindi-English language toggle, voice input via the Web Speech API, feedback buttons, FAQ admin panel, PDF export, streaming responses, character counter, copy message button, and a confirmation dialog. The backend is a modular Express.js REST API organized into controllers, services, models, routes, and middleware following the MVC pattern. Authentication uses JWT tokens — users register and login, and each API request carries a signed token verified by middleware before processing. The chatbot uses a hybrid approach: it first searches a MongoDB FAQ collection using keyword matching and regex; if a match is found, that answer is returned instantly. If no FAQ matches, the Groq API is called with the LLaMA 3.3 70B model, using a system prompt that restricts responses to e-governance topics and the full conversation history for context awareness. Responses stream back via Server-Sent Events so text appears in real time like ChatGPT. All conversations are stored in MongoDB linked to the authenticated user. The system uses environment variables via dotenv to keep secrets secure, CORS for cross-origin request handling, and bcrypt for password hashing. The project demonstrates full-stack development, REST API design, NoSQL database usage, JWT authentication, AI API integration, and real-time streaming — covering the complete syllabus of both INT219 and INT222."

---

*Study this document thoroughly. If you understand every section, you will be able to answer any question your examiner asks. Good luck.*
