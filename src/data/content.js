/*
  Everything the site says, in one place. Pages are rendered from this file
  at build time, so a change here changes every page that mentions it.
*/

export const profile = {
  "name": "Abhinav Raj",
  "role": "Security Researcher & Product Builder",
  "email": "abhnv@abhnv.in",
  "site": "https://abhnv.in",
  "location": "India",
  "summary": "Security researcher and product builder. I test how web applications and APIs enforce authorization, authentication and business rules, and I ship products of my own: Clex, Clex AI, Driped, trgt and Modih Mail.",
  "researchSince": "March 2026",
  "bugcrowd": {
    "url": "https://bugcrowd.com/h/abhnv8",
    "handle": "abhnv8",
    "ranks": [
      {
        "label": "Global Top 15",
        "period": "November 2026"
      },
      {
        "label": "Global Top 50",
        "period": "October 2026"
      },
      {
        "label": "Global Top 50",
        "period": "September 2026"
      },
      {
        "label": "Global Top 50",
        "period": "July 2026"
      },
      {
        "label": "Global Top 50",
        "period": "June 2026"
      }
    ]
  },
  "openTo": [
    "Security research collaborations",
    "Product security reviews before launch",
    "Product and engineering roles",
    "Building with teams who ship"
  ]
};

export const socials = [
  {
    "label": "LinkedIn",
    "url": "https://www.linkedin.com/in/abhnv8/"
  },
  {
    "label": "GitHub",
    "url": "https://github.com/Abhinavv-007"
  },
  {
    "label": "Instagram",
    "url": "https://www.instagram.com/abhnv08/"
  },
  {
    "label": "X",
    "url": "https://x.com/Abhnv8"
  }
];
export const timeline = [
  {
    "when": "Now",
    "title": "Security research",
    "body": "Testing authorization, authentication, OAuth, API and business-logic controls on Bugcrowd programs. Reports are written to be reproduced and fixed, not just triaged."
  },
  {
    "when": "June to November 2026",
    "title": "Bugcrowd global Top 50, then Top 15",
    "body": "Ranked among Bugcrowd’s global Top 50 researchers in June, July, September and October 2026, and in the global Top 15 in November."
  },
  {
    "when": "March 2026",
    "title": "First program",
    "body": "Started security research. The first months were spent on one question: what does the server actually check before it acts?"
  },
  {
    "when": "Before that",
    "title": "Five products",
    "body": "Clex, Clex AI, Driped, trgt and Modih Mail. Each one has its own users, edge cases and security surface, and each one taught me something I now test for."
  }
];

export const notes = [
  {
    "number": "01",
    "title": "Authorization first",
    "body": "Most of what I report is a server acting on an identifier without checking who owns it. I start every target there."
  },
  {
    "number": "02",
    "title": "Reports that get fixed",
    "body": "A report is a reproduction, an impact statement and a fix. I write for the engineer who has to ship the patch."
  },
  {
    "number": "03",
    "title": "Security in the build",
    "body": "What I learn on programs goes back into Clex, Modih Mail and the rest: scoped tokens, ownership checks, sanitised rendering."
  }
];

export const principles = [
  {
    "title": "Read before you test",
    "body": "Documentation, JavaScript bundles and API responses show how a system thinks about identity. I map that before sending anything unusual."
  },
  {
    "title": "Prove the minimum",
    "body": "One request that shows the flaw is enough. I use my own accounts and invented data, and I stop where the impact is clear."
  },
  {
    "title": "Leave it as I found it",
    "body": "Any state I change during testing gets restored. A finding should never cost a program cleanup work."
  },
  {
    "title": "AI with a fallback",
    "body": "Where a product of mine uses a model, deterministic code handles the common path and the model handles the tail. Outputs stay editable."
  }
];

export const skills = [
  {
    "group": "Security testing",
    "items": [
      "Authorization and access control",
      "IDOR / BOLA",
      "Authentication and sessions",
      "OAuth 2.0 / OIDC",
      "API testing",
      "Business logic",
      "SSRF",
      "XSS and unsafe rendering",
      "Source-code review"
    ]
  },
  {
    "group": "Languages",
    "items": [
      "JavaScript",
      "TypeScript",
      "Python",
      "Dart",
      "SQL",
      "Bash",
      "HTML",
      "CSS"
    ]
  },
  {
    "group": "Frameworks and runtime",
    "items": [
      "React",
      "Next.js",
      "Svelte",
      "Flutter",
      "Node.js",
      "Express",
      "Tailwind CSS",
      "Vite"
    ]
  },
  {
    "group": "Applied AI",
    "items": [
      "OpenAI, Anthropic and Gemini APIs",
      "Cloudflare Workers AI",
      "Streaming proxies",
      "Retrieval",
      "Prompt design",
      "Agents with verification steps"
    ]
  },
  {
    "group": "Cloud and delivery",
    "items": [
      "Cloudflare Pages and Workers",
      "D1, KV, R2, Durable Objects",
      "Email Routing and Turnstile",
      "Firebase",
      "Vercel",
      "Resend",
      "GitHub Actions",
      "Docker"
    ]
  },
  {
    "group": "Design and tools",
    "items": [
      "Figma",
      "Photoshop",
      "Editorial typography",
      "CSS motion",
      "Git",
      "Linear / Notion"
    ]
  }
];

export const security = {
  "since": "March 2026",
  "intro": [
    "I test web applications and APIs on Bugcrowd programs. Most of my findings are about trust: a server that acts on an identifier without checking who owns it, a flow that can be reordered, a login that links identities too loosely.",
    "Every test runs between accounts I created, with data I invented, and stops at the smallest request that proves the problem. Whatever I change, I put back."
  ],
  "areas": [
    {
      "id": "authorization",
      "title": "Authorization",
      "short": "Who is allowed to do this?",
      "what": "Endpoints that act on an object without confirming the caller owns it, roles enforced in the interface but not on the server, and privilege that leaks through secondary routes such as exports, search or bulk actions.",
      "why": "Authorization bugs look like features to a scanner. They are found by understanding the data model, and they usually expose other people’s data.",
      "how": "Two controlled accounts, my own objects, and one request that demonstrates the cross-account read or write."
    },
    {
      "id": "idor",
      "title": "IDOR / BOLA",
      "short": "Object references without ownership checks",
      "what": "Sequential or guessable identifiers, identifiers exposed by one response and accepted by another, and the same object reachable through several routes with different checks.",
      "why": "One missing ownership check turns every user’s record into a public one.",
      "how": "I swap identifiers between my own accounts only. I never enumerate real users."
    },
    {
      "id": "authentication",
      "title": "Authentication",
      "short": "Identity, sessions and recovery",
      "what": "Password reset and verification flows, session lifetime after logout or a password change, multi-factor steps that can be bypassed through an alternate flow, and tokens that outlive their purpose.",
      "why": "Recovery flows are written once and rarely revisited. They are where the strongest login gets undone.",
      "how": "Own accounts, own tokens, own devices. Nothing is tested against an account I do not hold."
    },
    {
      "id": "oauth",
      "title": "OAuth 2.0 / OIDC",
      "short": "Delegated login and account linking",
      "what": "Redirect URI validation, state and PKCE handling, scope escalation, and how an application links a third-party identity to a local account.",
      "why": "A loose link between identity providers can hand over an account without a password ever being wrong.",
      "how": "Test applications and test identities that I control on both sides of the flow."
    },
    {
      "id": "api",
      "title": "APIs",
      "short": "The contract behind the interface",
      "what": "Hidden or older versioned routes, mass assignment, differences between the mobile and web APIs, rate limits that exist only in the client, and error messages that reveal internals.",
      "why": "The interface is one client. The API is the product, and it is usually more permissive than the screens suggest.",
      "how": "Read the client first, then the API. Rate-limit checks stay far below anything that could affect service."
    },
    {
      "id": "logic",
      "title": "Business logic",
      "short": "Steps that can be skipped, repeated or reordered",
      "what": "Payments, coupons, quotas, invitations, approvals, and anything with a state machine that assumes users follow the intended order.",
      "why": "Logic flaws pass every automated check because every request is valid on its own.",
      "how": "Smallest quantities, my own balance, and reversal of anything I change."
    },
    {
      "id": "ssrf",
      "title": "SSRF",
      "short": "Servers fetching user-chosen URLs",
      "what": "URL importers, webhooks, link previewers and file fetchers that let a user decide where the server connects.",
      "why": "A server that follows user-supplied URLs can reach networks and metadata that the user never could.",
      "how": "Requests point at endpoints I control. Internal ranges are checked only where the program permits it, and never read past proof."
    },
    {
      "id": "xss",
      "title": "XSS and unsafe rendering",
      "short": "Untrusted content becoming HTML",
      "what": "Rich text, file names, markdown, email bodies, templates and postMessage handlers: every place where user content is rendered as markup.",
      "why": "Script in another user’s browser is an account takeover with extra steps.",
      "how": "Harmless proof markers on my own accounts. Nothing persistent is left where another user could see it."
    },
    {
      "id": "code",
      "title": "Source code review",
      "short": "Reading the function that should contain the check",
      "what": "Open-source components, exposed JavaScript bundles and public repositories, read for authorization checks, secrets handling and unsafe defaults.",
      "why": "The fastest way to find a missing check is to read the code that should contain it.",
      "how": "Static reading and local reproduction against my own instance."
    }
  ],
  "method": [
    {
      "title": "Careful scoping",
      "body": "I read the program’s scope and rules before anything else. Out-of-scope assets are never touched, and ambiguous ones get a question, not a test."
    },
    {
      "title": "Controlled accounts",
      "body": "Every test runs between accounts I created for it. No real user, customer or employee is ever the other side of a request."
    },
    {
      "title": "Synthetic data",
      "body": "The names, files, payments and messages in my tests are invented. Nothing personal from the target is copied, and nothing real is uploaded."
    },
    {
      "title": "Minimum impact proof",
      "body": "The proof is the smallest request that shows the flaw. No mass reads, no automation against production data, no denial of service, no lateral movement."
    },
    {
      "title": "State restoration",
      "body": "Anything I changed gets reverted: settings, memberships, uploads, test orders. A program should not need to clean up after a report."
    },
    {
      "title": "Clear reproduction",
      "body": "Reports carry the exact requests, the accounts used, expected versus actual behaviour, and what was checked to rule out a false positive."
    },
    {
      "title": "Root cause analysis",
      "body": "I explain why the bug exists, not just where: the missing check, the wrong trust boundary, the assumption baked into the flow."
    },
    {
      "title": "Actionable remediation",
      "body": "Each report ends with a fix an engineer can ship, and a note on where else the same pattern is likely to live."
    }
  ],
  "patterns": [
    {
      "cls": "IDOR / BOLA",
      "title": "Object reference without an ownership check",
      "found": "An endpoint returned a record by its identifier and validated only that the caller was logged in.",
      "proof": "Two test accounts. Account A requested its own record, then Account B’s identifier. One request, one response.",
      "fix": "Resolve records through the caller’s ownership relation instead of the raw identifier, and apply the same check on export and search routes."
    },
    {
      "cls": "Authorization",
      "title": "Role enforced in the interface only",
      "found": "Administrative controls were hidden from regular users, but the API behind them accepted the same requests from any session.",
      "proof": "One request from a non-admin test account.",
      "fix": "A server-side role check on every mutating route. The interface is a convenience, not a control."
    },
    {
      "cls": "Authentication",
      "title": "Reset flow trusted the identity the client sent",
      "found": "A password-reset step took the account to change from the request body instead of from the verified token.",
      "proof": "Own accounts only: the token from A, the identifier from B.",
      "fix": "Bind the account to the token when it is issued and ignore any identity carried in the request."
    },
    {
      "cls": "OAuth / OIDC",
      "title": "Redirect validated by prefix",
      "found": "An authorization callback accepted any redirect URI beginning with the registered origin, including paths under a user-controllable route.",
      "proof": "A test application I registered. The token was delivered to a page I control.",
      "fix": "Exact-match redirect URIs, with state and PKCE on every flow."
    },
    {
      "cls": "Business logic",
      "title": "A checkout step that could be skipped",
      "found": "A checkout could reach confirmation with the payment step replayed from an earlier, cheaper order.",
      "proof": "My own cart and the smallest amounts. The order was cancelled and refunded after proof.",
      "fix": "Tie each step’s token to the current order and re-validate totals on the server at confirmation."
    },
    {
      "cls": "SSRF",
      "title": "Server fetched a URL the user chose",
      "found": "An import feature fetched a user-supplied URL with no allow-list and followed redirects.",
      "proof": "The server made one request to an endpoint I control.",
      "fix": "An allow-list of hosts, no redirects into private ranges, and a separate egress identity with no internal reach."
    },
    {
      "cls": "XSS",
      "title": "Stored content rendered without encoding",
      "found": "Display names were inserted into a template without escaping.",
      "proof": "A harmless marker on my own profile, visible only to my own second account.",
      "fix": "Contextual output encoding plus a Content Security Policy that blocks inline script."
    }
  ],
  "report": [
    {
      "field": "Title",
      "value": "Cross-account read of invoices through /api/v2/invoices/{id}"
    },
    {
      "field": "Severity",
      "value": "High. Any authenticated user can read any other user’s invoice."
    },
    {
      "field": "Asset",
      "value": "[in-scope host, redacted here]"
    },
    {
      "field": "Accounts used",
      "value": "researcher-a@… and researcher-b@…, both created for this test."
    },
    {
      "field": "Steps",
      "value": "1. As A, create invoice INV-A. 2. As B, request GET /api/v2/invoices/{INV-A}. 3. Observe 200 with A’s invoice body."
    },
    {
      "field": "Impact",
      "value": "Customer names, amounts and addresses of every user are readable with one request per identifier."
    },
    {
      "field": "Root cause",
      "value": "The handler loads the invoice by id and checks only that a session exists. Ownership is never compared."
    },
    {
      "field": "Remediation",
      "value": "Load the invoice through the caller’s account relation. Add the same check to /export and /search. Add a regression test with two accounts."
    },
    {
      "field": "Cleanup",
      "value": "Test invoices deleted. No other user’s data was accessed or retained."
    }
  ],
  "builds": [
    {
      "slug": "clex",
      "title": "Clex",
      "note": "Keys generated on the device. The chain stores hashes, not files. The question ‘what should the server be allowed to see?’ started here."
    },
    {
      "slug": "clex-ai",
      "title": "Clex AI",
      "note": "Dashboard identity and API keys are separate systems. A leaked key cannot become a dashboard session."
    },
    {
      "slug": "driped",
      "title": "Driped",
      "note": "The narrowest read-only Gmail scope the feature allows, and only a trimmed slice of a message ever leaves the phone."
    },
    {
      "slug": "trgt",
      "title": "trgt",
      "note": "Prediction lockouts are enforced on the server. A deadline the client controls is not a deadline."
    },
    {
      "slug": "modih-mail",
      "title": "Modih Mail",
      "note": "Every message body is sanitised before render and owner tokens are scoped to one inbox."
    }
  ]
};

export const products = [
  {
    "slug": "clex",
    "title": "Clex",
    "label": "Private file movement",
    "type": "File workspace",
    "description": "A browser workspace that moves files directly between people. Nothing is stored on a server by default.",
    "detail": "Files are prepared on the device, then sent over WebRTC, the local network, or an encrypted relay when the direct path fails. A public hash chain records that a transfer happened without holding the file.",
    "securityNote": "Keys are generated on the device and the chain stores hashes, never payloads. Building it is where I first had to reason about what a server should be allowed to see.",
    "tags": [
      "Privacy",
      "WebRTC",
      "Cloudflare"
    ],
    "points": [
      "Direct WebRTC transfer with local-network and relay fallbacks",
      "Compress, convert, merge and zip on the device before sending",
      "Encrypted Vault for notes and view-once links",
      "Transfer proof through hashes, never file contents",
      "Web, Android and iOS",
      "Keys generated on the device"
    ],
    "liveUrl": "https://clex.in",
    "repoUrl": "https://github.com/Abhinavv-007/clex",
    "caseLabel": "The Clex file",
    "headline": "Files move, servers stay out of it",
    "subtitle": "A browser workspace for preparing and sending files directly between people, with no server storage by default.",
    "issue": "Privacy / Transfer / Proof",
    "version": "Web 1.0 / Android 1.9.12 / iOS 1.9.5",
    "stack": [
      "Svelte",
      "TypeScript",
      "Cloudflare Workers",
      "Durable Objects",
      "WebRTC",
      "D1",
      "KV",
      "Kotlin",
      "SwiftUI"
    ],
    "lead": [
      "Clex is a file workspace for web, Android and iOS. You drop files, prepare them on the device, and send them to another person. By default no server ever holds the file.",
      "Transfers try a direct WebRTC connection first, then same-network delivery, then an encrypted relay when both sides sit behind networks that refuse to connect. The route is shown, not hidden, so the person sending knows exactly where the bytes went.",
      "Two more pieces make it more than a transfer tool: a Vault for encrypted notes and view-once links, and a public Chain that proves a transfer took place without exposing what was in it."
    ],
    "deepDive": [
      "The browser does the work that file services usually do on a server. Image compression, format conversion, PDF merge and split, zip creation and OCR all run on the device using WebCodecs, WebAssembly, IndexedDB and Web Crypto. Only then does the file move.",
      "Signalling for WebRTC runs on Cloudflare Durable Objects, one room per transfer. Large sends use a one-megabyte high-water mark with drain polling on the data channel, because the naive version froze tabs on real devices.",
      "The Chain stores hashes, timestamps, sizes, MIME types and route metadata in D1. It answers one question, ‘did this transfer happen?’, and nothing else. Keeping it useful without turning it into analytics was a design constraint from the first commit."
    ],
    "flow": [
      "Drop",
      "Prepare",
      "Pick a route",
      "Transfer",
      "Verify on the Chain"
    ],
    "features": [
      "On-device file preparation",
      "Direct, local and relay routing",
      "Encrypted Vault notes",
      "View-once secret links",
      "Public Chain explorer",
      "Android and iOS apps"
    ],
    "anatomy": [
      {
        "title": "Frontend",
        "body": "Svelte and TypeScript on the web, Jetpack Compose on Android, SwiftUI on iOS. Marketing surfaces are loud; the app surfaces are quiet and focused on the queue."
      },
      {
        "title": "Transport",
        "body": "WebRTC data channels are the primary route. Signalling runs through Durable Object rooms. Same-network delivery and the encrypted relay keep the product working on hostile networks."
      },
      {
        "title": "Data",
        "body": "D1 holds Chain metadata. KV holds short-lived encrypted secrets. IndexedDB holds local Vault state. Timed relay ciphertext lives in Supabase and expires."
      },
      {
        "title": "Security",
        "body": "Payloads are prepared and encrypted on the device. Master keys never leave it, and users can compare key fingerprints when pairing."
      }
    ],
    "challenges": [
      {
        "title": "Hostile networks",
        "problem": "Carrier NAT and enterprise firewalls break naive peer-to-peer transfers.",
        "solution": "A three-route model with connection-kind detection and visible fallback states.",
        "result": "A transfer still makes sense to the user when the network downgrades the route."
      },
      {
        "title": "Large file back pressure",
        "problem": "Raw data-channel sends filled browser memory and froze the tab.",
        "solution": "A one-megabyte high-water mark with drain polling.",
        "result": "Multi-gigabyte sends stay controlled."
      },
      {
        "title": "Key ownership",
        "problem": "A Vault is pointless if the service becomes the key server.",
        "solution": "Master keys are generated on the device and users can verify fingerprints when pairing.",
        "result": "Trust stays local and pairing stays practical."
      },
      {
        "title": "Proof without surveillance",
        "problem": "A public ledger can quietly become analytics.",
        "solution": "The Chain records only hashes and transfer metadata.",
        "result": "Transit can be proven without a server ever seeing a file."
      }
    ],
    "impact": [
      "Three production surfaces: web, Android, iOS",
      "150–300 ms faster Android cold start",
      "Smaller Android release after R8 cleanup",
      "Device-held keys for Vault and secret links",
      "Public transfer-verification explorer"
    ],
    "securityLens": [
      {
        "title": "What the server can see",
        "body": "Building Clex was the first time I had to write down, endpoint by endpoint, what the server is allowed to know. That list is now the first thing I look for on any target."
      },
      {
        "title": "Trust is a surface",
        "body": "The route picker shows where a file goes. Hiding it would feel smoother and would be less honest. Visible security decisions are usually the better product."
      },
      {
        "title": "Keys and proofs",
        "body": "Device-generated keys and hash-only proofs are the same instinct I use when reviewing an app: keep the sensitive part where the user is, and give the server only what it needs to do its job."
      }
    ],
    "closing": [
      "The route picker became the product. Showing how a file moves turned out to be worth more than making the transfer feel like magic.",
      "Next is making Chain verification useful for teams that need proof of handoff without another cloud bucket."
    ],
    "vision": "Clex started from a practical problem: people need to send, compress, merge or protect files without every step becoming a cloud upload. Browsers already have the pieces, so the product tests how much of that work can stay on the device by default.",
    "longTerm": "A neutral file-movement layer: prepare locally, choose the right route, keep a verifiable record when proof matters.",
    "lessons": [
      {
        "category": "Product",
        "body": "The route picker is a trust surface. Showing how a file moves is more useful than making the transfer feel mysterious."
      },
      {
        "category": "Engineering",
        "body": "Back-pressure matters on long data-channel sends. Real devices exposed limits that local demos never did."
      },
      {
        "category": "Design",
        "body": "Marketing pages can be expressive. Task surfaces need restraint."
      },
      {
        "category": "Security",
        "body": "A privacy claim is worth exactly as much as the architecture behind it. Hashes instead of files, keys on the device."
      }
    ],
    "differentiators": [
      "WeTransfer, Smash, Filemail: upload-and-link products built around server storage. Clex is built around not storing.",
      "Snapdrop, PairDrop: good lightweight WebRTC tools. Clex adds preparation tools, a Vault, the Chain, mobile apps and fallback routes.",
      "AirDrop, Quick Share: excellent inside one ecosystem and limited across them."
    ]
  },
  {
    "slug": "clex-ai",
    "title": "Clex AI",
    "label": "One endpoint for many models",
    "type": "Model gateway",
    "description": "An OpenAI-compatible gateway that routes one request shape to OpenAI, Anthropic, Gemini, NVIDIA and other providers.",
    "detail": "Change the base URL and keep the SDK. Keys, usage and a playground live in one dashboard. Prompts and outputs are not retained.",
    "securityNote": "Dashboard identity and API keys are separate systems on purpose. A leaked key should never become a dashboard session.",
    "tags": [
      "Applied AI",
      "Gateway",
      "API"
    ],
    "points": [
      "OpenAI-shaped requests with streaming passed through untouched",
      "Provider routing behind one key",
      "Usage visibility per key",
      "Playground for latency and output checks",
      "Dashboard identity kept separate from API keys",
      "No prompt or output retention"
    ],
    "liveUrl": "https://ai.clex.in",
    "repoUrl": "https://github.com/Abhinavv-007/clex-ai",
    "caseLabel": "The model exchange",
    "headline": "One endpoint, any provider",
    "subtitle": "An OpenAI-compatible gateway that routes one request shape to OpenAI, Anthropic, Gemini, NVIDIA and other providers.",
    "issue": "Gateway / Routing / Keys",
    "version": "Gateway / Dashboard / Playground",
    "stack": [
      "Express",
      "Node.js",
      "Vercel",
      "React",
      "Vite",
      "Firebase",
      "NVIDIA NIM",
      "OpenAI",
      "Anthropic",
      "Gemini"
    ],
    "lead": [
      "Clex AI sits between an application and the model providers it might want to use. The app sends an OpenAI-shaped request to one base URL with one key, and the gateway routes it to OpenAI, Anthropic, Gemini, NVIDIA, Meta, Mistral or an open model.",
      "It exists because model choice changes faster than application code should. Swapping a provider should be a configuration change, not a rewrite of every call site.",
      "Prompts and outputs are not retained. Usage is tracked per key as operational metadata, which is enough for a dashboard and nothing more."
    ],
    "deepDive": [
      "Streaming is passed through chunk by chunk with one decoder and no buffering, so first-token latency is the provider’s, not the gateway’s. An AbortController is tied to the client connection, so a closed tab frees upstream capacity immediately. A hard sixty-second ceiling stops a hung upstream from holding a worker.",
      "Human and machine access are two systems. The dashboard authenticates people through Firebase; the API authenticates requests through scoped keys. A leaked key cannot open the dashboard and a dashboard session cannot be replayed against the API.",
      "The dashboard is a React and Vite single-page app with isolated cross-origin headers for the playground. The marketing page is plain HTML so the landing page pays no framework cost."
    ],
    "flow": [
      "Create a key",
      "Pick a model",
      "Send an OpenAI-shaped request",
      "Gateway routes it",
      "Stream the response",
      "Read the usage"
    ],
    "features": [
      "OpenAI-compatible proxy",
      "Provider routing",
      "Scoped API keys",
      "Streaming playground",
      "Model catalogue",
      "Usage and pricing visibility"
    ],
    "anatomy": [
      {
        "title": "Gateway",
        "body": "Express routes normalise requests and streams into an OpenAI-compatible surface while adapters absorb provider differences."
      },
      {
        "title": "Providers",
        "body": "Adapters wrap NVIDIA NIM, OpenAI, Anthropic, Gemini and open-model hosts, with routing based on model, availability, latency and cost."
      },
      {
        "title": "Dashboard",
        "body": "React and Firebase provide keys, usage, the catalogue and playground sessions without storing prompts or outputs."
      },
      {
        "title": "Deployment",
        "body": "The gateway runs on Vercel with a stateless design: no prompt store, no output store, nothing to leak."
      }
    ],
    "challenges": [
      {
        "title": "Streaming mismatch",
        "problem": "Providers disagree on chunk shape and finish signals.",
        "solution": "Every stream is normalised into one OpenAI-style contract.",
        "result": "Apps switch providers without touching their stream handling."
      },
      {
        "title": "Hung upstreams",
        "problem": "Some model calls stall and leave clients waiting.",
        "solution": "Timeouts, fallback behaviour and visible status.",
        "result": "The gateway fails predictably instead of silently."
      },
      {
        "title": "Two kinds of identity",
        "problem": "People need dashboard sessions; apps need keys. Mixing them is how gateways get compromised.",
        "solution": "Firebase identity for the dashboard, scoped keys for the API, no bridge between them.",
        "result": "Human and machine access stay isolated."
      },
      {
        "title": "Usage without retention",
        "problem": "A gateway needs usage data without becoming a prompt store.",
        "solution": "Only operational metadata is recorded.",
        "result": "Usage visibility with a zero-retention posture."
      }
    ],
    "impact": [
      "OpenAI-shaped compatibility",
      "Multi-provider routing behind one key",
      "Streaming passed through untouched",
      "No prompt or output retention",
      "Dashboard identity separated from API keys"
    ],
    "securityLens": [
      {
        "title": "Two identities, no bridge",
        "body": "The separation between dashboard sessions and API keys is the single most important security decision in the product. Weak links between identity systems are exactly what I test for on OAuth and account-linking flows today."
      },
      {
        "title": "Timeouts are a control",
        "body": "A hung upstream is a denial-of-service waiting to happen. The sixty-second ceiling and abort wiring were added after watching a provider hold connections open."
      },
      {
        "title": "Retention is a liability",
        "body": "Not storing prompts is not a feature. It removes an entire class of things that could go wrong."
      }
    ],
    "closing": [
      "Clex AI is infrastructure disguised as a base URL: keep the SDK, change one line, get model choice.",
      "Next is routing on measured signals: latency, cost and reliability feeding provider choice automatically."
    ],
    "vision": "Model choice changes faster than application code should. Clex AI keeps the OpenAI-shaped request developers already write and routes it to whichever provider makes sense today.",
    "longTerm": "A model-operations surface: latency, cost, reliability, prompt versions and A/B tests visible enough to pick the right model per workload.",
    "lessons": [
      {
        "category": "Product",
        "body": "Compatibility removes adoption friction. A familiar request shape lets people try the gateway without rewriting anything."
      },
      {
        "category": "Engineering",
        "body": "Streaming proxies should stay simple. Passing chunks through untouched protects first-token latency and removes parsing risk."
      },
      {
        "category": "Design",
        "body": "A visible pricing calculator beats vague enterprise copy."
      },
      {
        "category": "Security",
        "body": "Keep human sessions and machine keys in separate systems. Most gateway compromises start where the two meet."
      }
    ],
    "differentiators": [
      "OpenRouter: the closest comparison. Clex AI focuses on zero retention, a free starting path through NVIDIA NIM, and a tighter playground.",
      "Direct provider SDKs: fine until you want to compare providers, at which point every call site changes.",
      "Hosted inference endpoints: a different job. They host models; Clex AI routes requests."
    ]
  },
  {
    "slug": "driped",
    "title": "Driped",
    "label": "Subscriptions, found in receipts",
    "type": "Spend tracker",
    "description": "Finds recurring charges by reading the receipts already in your inbox. No bank connection.",
    "detail": "Deterministic parsing handles most receipts on the device. A model on Cloudflare Workers AI takes only the low-confidence ones, and only a trimmed slice of the message leaves the phone.",
    "securityNote": "The Gmail scope is read-only and as narrow as the feature allows. What leaves the device is the decision I spent the longest on.",
    "tags": [
      "Finance",
      "Applied AI",
      "Flutter"
    ],
    "points": [
      "Gmail receipt scanning with the narrowest read scope",
      "Merchant, amount and billing-cycle extraction",
      "Reminders before a renewal charges",
      "Category and forecast views",
      "Web and Android",
      "Model fallback only when confidence is low"
    ],
    "liveUrl": "https://github.com/Abhinavv-007/DRIPED-Web",
    "repoUrl": "https://github.com/Abhinavv-007/DRIPED-Web",
    "caseLabel": "The subscription leak",
    "headline": "Your inbox already knows what you pay for",
    "subtitle": "A subscription tracker that reads receipts instead of bank accounts.",
    "issue": "Inbox / Spend / Forecast",
    "version": "Web and Android",
    "stack": [
      "Next.js",
      "React",
      "Flutter",
      "Riverpod",
      "Hive",
      "Cloudflare Workers AI",
      "Firebase",
      "Gmail API"
    ],
    "lead": [
      "Every subscription sends a receipt. Driped reads those receipts, works out the merchant, the amount and the billing cycle, and shows what is about to renew. It never asks for bank access.",
      "Most receipts are handled by deterministic parsing on the device in milliseconds. The ones that parsing is unsure about go to a small model on Cloudflare Workers AI, and only a trimmed slice of the message makes that trip.",
      "It works on web and Android, and it works outside the US, where bank-linking products often do not."
    ],
    "deepDive": [
      "The pipeline has two tiers. Tier one is a set of merchant rules, cadence inference and confidence scoring that runs locally and handles most mail. Tier two is a Llama 3.1 8B model on Workers AI, called only when overall confidence falls below a threshold, and given only a sanitised body slice.",
      "An earlier version shipped an on-device model. Removing it in v3.1.1 cut roughly 570 MB from the Android package. The cloud model is more accurate and the app is lighter. The privacy line is drawn at what content leaves the device, not at where the model runs.",
      "Cycle inference is the hard part. A single receipt rarely says ‘monthly’, so Driped combines repeated merchant evidence, dates and price history before it commits to a forecast."
    ],
    "flow": [
      "Connect inbox",
      "Scan receipts",
      "Parse merchant and amount",
      "Infer the cycle",
      "Show the forecast",
      "Remind before renewal"
    ],
    "features": [
      "Gmail receipt scan",
      "Subscription detection",
      "Renewal forecast",
      "Reminders before a charge",
      "Category analytics",
      "Savings view"
    ],
    "anatomy": [
      {
        "title": "Frontend",
        "body": "Next.js and React on the web. Flutter with Riverpod and Hive on Android, so the app stays fast and works from local state."
      },
      {
        "title": "AI",
        "body": "A deterministic classifier first. Workers AI handles the messy tail: unknown senders, new templates, other languages."
      },
      {
        "title": "Data",
        "body": "Firebase handles identity and sync. Local state keeps the app responsive during background scans."
      },
      {
        "title": "Privacy",
        "body": "No bank credentials, the narrowest read-only Gmail scope the feature allows, and a hard limit on what leaves the device."
      }
    ],
    "challenges": [
      {
        "title": "A 570 MB app",
        "problem": "The on-device model made the Android build far too heavy.",
        "solution": "Moved the fallback to Workers AI and kept deterministic parsing local.",
        "result": "A much smaller app that handles more receipt formats."
      },
      {
        "title": "Receipts that look like promotions",
        "problem": "Marketing mail and receipts share templates.",
        "solution": "Merchant rules, cadence inference and confidence scoring, layered.",
        "result": "Detected subscriptions are reliable and editable."
      },
      {
        "title": "Currency formats",
        "problem": "Symbols, separators and billing language differ by country.",
        "solution": "Normalised currency extraction with fallback parsing.",
        "result": "Non-US receipts work as a first-class case."
      },
      {
        "title": "Cycle inference",
        "problem": "One email rarely states the billing cycle.",
        "solution": "Repeated merchant evidence, dates and price history combined.",
        "result": "Forecasts hold up even when a single receipt is incomplete."
      }
    ],
    "impact": [
      "Subscription visibility without bank access",
      "Most receipts handled without the model",
      "Web and Android parity",
      "Daily background scan",
      "Receipts from outside the US handled as normal"
    ],
    "securityLens": [
      {
        "title": "Scope is the product",
        "body": "The Gmail scope Driped asks for is the smallest one that makes the feature work. Asking for more would have been easier and worse. On targets, over-broad OAuth scopes are one of the first things I check."
      },
      {
        "title": "What leaves the device",
        "body": "Deciding exactly which slice of a message may travel to the model was the longest design argument in the project. Trust boundaries are drawn at content, not at compute."
      },
      {
        "title": "Model output is untrusted input",
        "body": "Whatever the model returns is validated before it touches the ledger. A model is another upstream, and upstreams get checked."
      }
    ],
    "closing": [
      "Financial visibility can come from a lighter trust boundary. Receipts were enough for the first useful version.",
      "Next is a correction loop: every edit a user makes should improve the next extraction without making the app feel like accounting software."
    ],
    "vision": "Subscription receipts already live in the inbox. Reading them gives useful recurring-spend visibility without bank access, which most tools demand as step one.",
    "longTerm": "From detection to action: category insight, forecasts, reminders, merchant links, and a correction loop that improves the next extraction.",
    "lessons": [
      {
        "category": "Product",
        "body": "The privacy boundary is what content leaves the device, not where the model runs. A lighter app with selective cloud fallback was the better product."
      },
      {
        "category": "Engineering",
        "body": "Two-tier extraction suits messy data. Deterministic parsing handles the known cases; a model handles unusual templates when confidence is low."
      },
      {
        "category": "Design",
        "body": "Cross-platform parity is shared language as much as shared code: the same screen names, gestures and correction model."
      },
      {
        "category": "Market",
        "body": "Non-US payment behaviour deserves first-class design. UPI, app-store billing, wallets and multi-currency receipts change the requirements."
      }
    ],
    "differentiators": [
      "Rocket Money and similar: strong in supported markets, but bank linking and regional coverage do not fit everyone.",
      "Manual trackers: useful until you forget what renews, which is the problem.",
      "Card-data products: miss UPI, app-store billing, wallets and prepaid charges."
    ]
  },
  {
    "slug": "trgt",
    "title": "trgt",
    "label": "Race weekend intelligence",
    "type": "Formula 1 platform",
    "description": "Formula 1 session data, podium predictions with server-side lockouts, and AI race notes in one place.",
    "detail": "Predictions lock when a session starts and score when it ends. Snapshot mode keeps pages working when the upstream feed stalls.",
    "securityNote": "The lockout is enforced on the server, not in the client. A prediction game is only fair if the deadline cannot be argued with.",
    "tags": [
      "Realtime",
      "Sports",
      "Applied AI"
    ],
    "points": [
      "Live session state and circuit context",
      "Predictions locked server-side at session start",
      "Badges and leaderboard scoring",
      "Gemini race notes built from session snapshots",
      "Snapshot mode for unstable feeds",
      "Cloudflare D1 with Prisma"
    ],
    "liveUrl": "https://trgt.in",
    "repoUrl": "https://github.com/Abhinavv-007/f1",
    "caseLabel": "The grid report",
    "headline": "Predict before the lights, argue after",
    "subtitle": "Formula 1 session data, podium predictions with server-side lockouts, and AI race notes.",
    "issue": "F1 / Predictions / Race intel",
    "version": "Race-weekend product",
    "stack": [
      "Next.js",
      "React",
      "Tailwind",
      "Framer Motion",
      "Prisma",
      "Cloudflare D1",
      "Firebase",
      "Gemini"
    ],
    "lead": [
      "trgt is a Formula 1 platform for fans who follow more than the podium. It combines live session state, circuit context, podium predictions, badges and a leaderboard.",
      "The loop is strict: predict before the lockout, follow the session, then let the platform turn what happened into scoring and context.",
      "It is part sports paper, part pit wall, part game. Keeping those three feelings in one coherent product was the design problem."
    ],
    "deepDive": [
      "Lockouts are enforced on the server. A prediction is accepted only before the session’s start time as the server sees it, and scoring runs at session end. The client shows a countdown; the client does not decide.",
      "Race feeds lag, stall and disagree. Snapshot mode captures a consistent view of session state and serves it when the upstream is unreliable, so a race-weekend page never goes blank at the moment people care most.",
      "Gemini writes short race notes from structured session snapshots rather than from a live stream, which keeps the AI cost bounded and the notes tied to real data."
    ],
    "flow": [
      "Read the race state",
      "Make a prediction",
      "Lock at session start",
      "Watch the results",
      "Earn badges",
      "Climb the board"
    ],
    "features": [
      "Server-side prediction lockout",
      "Live session state",
      "AI race notes",
      "Weather and circuit context",
      "Badge engine",
      "Leaderboard"
    ],
    "anatomy": [
      {
        "title": "Frontend",
        "body": "Next.js, React, Tailwind and Framer Motion. Monochrome newspaper structure with one crimson accent reserved for trgt itself."
      },
      {
        "title": "Data",
        "body": "Prisma on Cloudflare D1 stores predictions, badges, sessions and leaderboard state."
      },
      {
        "title": "AI",
        "body": "Gemini generates race notes from snapshots, so cost and latency stay predictable."
      },
      {
        "title": "Reliability",
        "body": "Snapshot mode is a normal path, not an error handler. Volatile weekends are the expected case."
      }
    ],
    "challenges": [
      {
        "title": "Unreliable feeds",
        "problem": "Motorsport data feeds lag, fail and contradict each other.",
        "solution": "Snapshot mode and defensive session-state handling.",
        "result": "Pages stay usable when upstream data is rough."
      },
      {
        "title": "Fair lockouts",
        "problem": "A prediction game is meaningless if the deadline can be argued with.",
        "solution": "Lockout enforcement moved to the server.",
        "result": "A competitive boundary that holds."
      },
      {
        "title": "AI cost",
        "problem": "Generating context on every refresh gets expensive.",
        "solution": "Structured snapshots and a limited set of note surfaces.",
        "result": "AI adds context without becoming the cost centre."
      },
      {
        "title": "Loud brand",
        "problem": "F1 visuals turn noisy fast.",
        "solution": "Newspaper structure with crimson used only for trgt-specific emphasis.",
        "result": "Aggressive, but still legible."
      }
    ],
    "impact": [
      "Race-weekend prediction loop",
      "Server-side lockout model",
      "Seven-badge progression",
      "Snapshot reliability mode",
      "AI notes tied to session data"
    ],
    "securityLens": [
      {
        "title": "The client does not decide",
        "body": "Moving the lockout to the server is the same rule I apply to every business-logic test: any deadline, price or limit that only the client enforces is not enforced."
      },
      {
        "title": "State machines have gaps",
        "body": "Predict, lock, score is a state machine. Testing what happens when steps arrive late, twice or out of order on trgt is why I look for the same gaps on targets."
      },
      {
        "title": "Fallbacks are part of the design",
        "body": "Snapshot mode exists because upstreams fail. A system that is only correct when everything else works is not correct."
      }
    ],
    "closing": [
      "trgt is where the portfolio gets loud. The same engineering holds up under a faster, more competitive product.",
      "Next is explainability during the race: why a prediction moved, which events mattered, and what to watch next."
    ],
    "vision": "A richer race weekend: prediction, context, live state and post-session feedback in one product, without turning the experience into a spreadsheet.",
    "longTerm": "Driver strategy notes, tyre-compound deltas, sprint modes, historical accuracy badges, friend leagues and better race-weekend explanations.",
    "lessons": [
      {
        "category": "Product",
        "body": "The lockout timer is the game boundary. It has to be enforced on the server and shown clearly."
      },
      {
        "category": "Engineering",
        "body": "Snapshot mode is a normal reliability path, not an error fallback. Race-weekend data is volatile by nature."
      },
      {
        "category": "Design",
        "body": "A strong sports identity needs restraint. One accent colour and a newspaper grid kept it legible."
      },
      {
        "category": "Audience",
        "body": "The best user is the engaged fan who wants context before and after a session, not only the result."
      }
    ],
    "differentiators": [
      "The official F1 app: built for broadcast and official content, not for prediction loops.",
      "F1 Fantasy: a strong game layer, more spreadsheet than story.",
      "Forums and social feeds: good conversation, hard to turn into a repeatable game."
    ]
  },
  {
    "slug": "modih-mail",
    "title": "Modih Mail",
    "label": "Disposable email, done properly",
    "type": "Disposable email",
    "description": "Temporary @modih.in inboxes with OTP extraction, owner tokens, automatic expiry and a developer API.",
    "detail": "Inbound mail arrives through Cloudflare Email Routing, is parsed and sanitised in a Worker, and is stored in D1 and KV until it expires. Turnstile and quotas keep the free tier usable.",
    "securityNote": "Every message body is sanitised before it is rendered, and owner tokens are scoped to one inbox. Untrusted HTML is the whole product, so rendering it safely is the whole job.",
    "tags": [
      "Email",
      "Cloudflare",
      "API"
    ],
    "points": [
      "Instant inbox creation",
      "OTP pulled out of the message body",
      "Owner tokens instead of accounts",
      "HTML mail sanitised before render",
      "Hourly cleanup of expired mail",
      "API keys for automated testing"
    ],
    "liveUrl": "https://modih.in",
    "repoUrl": "https://github.com/Abhinavv-007/modih-email",
    "caseLabel": "The burner post",
    "headline": "Disposable email that does not feel disposable",
    "subtitle": "Temporary @modih.in inboxes with OTP extraction, owner tokens, expiry and a developer API.",
    "issue": "Mail / Utility / Edge",
    "version": "Cloudflare-native",
    "stack": [
      "Cloudflare Pages",
      "Workers",
      "Email Routing",
      "D1",
      "KV",
      "Turnstile",
      "Firebase",
      "Resend"
    ],
    "lead": [
      "Modih Mail gives you a temporary @modih.in address in one click. Messages arrive, the one-time code is pulled out and shown first, and everything expires on a schedule.",
      "Most disposable mail tools look temporary in the worst way. Modih Mail is built to feel controlled: owner tokens instead of accounts, sanitised rendering, and a developer API for test automation.",
      "The whole thing runs on Cloudflare, from the MX record to the page."
    ],
    "deepDive": [
      "Inbound mail hits Cloudflare Email Routing and lands in a Worker. The Worker parses the message, sanitises the HTML, classifies it, extracts any one-time code and stores the record in D1. KV holds short-lived sessions and owner tokens.",
      "Owner tokens give a person control of an inbox without an account. Each token is scoped to one inbox and expires with it. Turnstile, quotas, API keys and hourly cleanup keep the free tier usable without becoming unmanaged infrastructure.",
      "Every message body is untrusted HTML from a stranger. Sanitising it before render is not a hardening step in Modih Mail; it is the product."
    ],
    "flow": [
      "Create an inbox",
      "Receive mail",
      "Read the code",
      "Let it expire",
      "Automate with the API"
    ],
    "features": [
      "Instant inboxes",
      "OTP extraction",
      "Owner tokens",
      "Custom prefixes",
      "Developer API",
      "Hourly cleanup"
    ],
    "anatomy": [
      {
        "title": "Inbound mail",
        "body": "Cloudflare Email Routing receives messages. A Worker parses, sanitises, classifies and stores the record."
      },
      {
        "title": "Storage",
        "body": "D1 stores message metadata and inbox records. KV holds short-lived access and owner tokens."
      },
      {
        "title": "Security",
        "body": "Turnstile, owner tokens, Firebase verification for the dashboard, and aggressive cleanup."
      },
      {
        "title": "Delivery",
        "body": "Pages serves the interface, Workers serve the API, and Resend handles outbound product mail."
      }
    ],
    "challenges": [
      {
        "title": "Control without accounts",
        "problem": "Disposable email needs ownership without a sign-up wall.",
        "solution": "Owner tokens scoped to a single inbox.",
        "result": "Control without killing the instant-use flow."
      },
      {
        "title": "Untrusted HTML",
        "problem": "Inbound mail is arbitrary markup from arbitrary senders.",
        "solution": "Parse and sanitise before anything is rendered.",
        "result": "Useful content, no script execution."
      },
      {
        "title": "Free-tier abuse",
        "problem": "Temporary inboxes attract bots and scripted signups.",
        "solution": "Turnstile, quotas, API keys and cleanup jobs.",
        "result": "Open to use, closed to abuse."
      },
      {
        "title": "Auth at the edge",
        "problem": "Server-side Firebase patterns do not fit Workers.",
        "solution": "Edge-safe token verification boundaries.",
        "result": "Authentication that works in the runtime it runs in."
      }
    ],
    "impact": [
      "71-test API suite",
      "MX record to interface on Cloudflare",
      "Owner-token access model",
      "OTP extraction in production",
      "Hourly expiry and cleanup"
    ],
    "securityLens": [
      {
        "title": "Rendering untrusted content",
        "body": "Modih Mail is a machine for showing strangers’ HTML safely. Every unsafe-rendering pattern I test for elsewhere was something I first had to defend against here."
      },
      {
        "title": "Scoped tokens",
        "body": "An owner token opens one inbox and nothing else. Scope is the difference between a token and a master key."
      },
      {
        "title": "Abuse is a design input",
        "body": "Quotas, Turnstile and cleanup were designed in, not bolted on. A free service without limits is an incident waiting to be scheduled."
      }
    ],
    "closing": [
      "Utility software can still be careful. Disposable does not have to mean careless.",
      "Next is deeper developer access: API analytics, team keys and inbox automation."
    ],
    "vision": "Disposable email with a proper product surface: instant inboxes, OTP extraction, expiry controls and an API, on a Cloudflare-native backend.",
    "longTerm": "Reply support, aliases, custom domains, team accounts, QA workflows and better API analytics.",
    "lessons": [
      {
        "category": "Product",
        "body": "OTP extraction is the core use case. It should be visible and fast, not buried in a message view."
      },
      {
        "category": "Engineering",
        "body": "Cloudflare’s mail stack fits the job: Email Routing, Workers, D1, KV and Pages share one deployment model."
      },
      {
        "category": "Design",
        "body": "A light frontend is a product advantage when first paint is what people notice."
      },
      {
        "category": "Security",
        "body": "Every message is untrusted HTML from a stranger. Sanitising before render is the product, not a hardening task."
      }
    ],
    "differentiators": [
      "TempMail, Mailinator, 10MinuteMail: familiar, often ad-heavy, limited for developer use.",
      "SimpleLogin, AnonAddy: strong alias products for a different workflow.",
      "Proton Mail, Hey: primary mail, not temporary inboxes."
    ]
  }
];

export const papers = [
  {
    "title": "Data for Sale",
    "slug": "data-for-sale",
    "number": 1,
    "date": "April 2025",
    "label": "Privacy and the data economy",
    "deck": "How your digital life fuels an unseen empire",
    "spot": "#d9301c",
    "url": "https://abhnv.in/p1/",
    "type": "Interactive research paper",
    "description": "How personal data is collected, auctioned and sold, who buys it, what it costs the people it describes, and how the trade could be fixed. Sixteen figures you can operate, from a 110-millisecond ad auction to a broker pipeline.",
    "tags": [
      "Privacy",
      "Data markets",
      "Surveillance"
    ]
  },
  {
    "title": "The Glass Ballot Box",
    "slug": "glass-ballot",
    "number": 2,
    "date": "June 2025",
    "label": "Elections, cryptography and public trust",
    "deck": "Verifiable voting without giving up the secret ballot",
    "spot": "#1f45d6",
    "url": "https://abhnv.in/p2/",
    "type": "Interactive research paper with a verified live log",
    "description": "How an election can prove it counted correctly without revealing a vote: encrypted ballots, threshold trustees, and a public append-only Merkle log with signed checkpoints and independent witnesses. Includes a read-only live board of sealed commitments and a separate credentialed voting booth.",
    "tags": [
      "Civic tech",
      "Cryptography",
      "Elections"
    ]
  },
  {
    "title": "Risk, Uncertainty and Decision-Making",
    "slug": "risk-uncertainty-decision-making",
    "number": 3,
    "date": "August 2025",
    "label": "Decision science, a comparative study",
    "deck": "How risk is defined, measured, felt and managed across frameworks",
    "spot": "#e06c00",
    "url": "https://abhnv.in/p3/",
    "type": "Interactive research paper",
    "description": "Why no single definition of risk works everywhere: probability, expected utility, Bayesian reasoning, psychology and institutions compared on the same questions, with all 41 equations explained and proved, and simulations you can run.",
    "tags": [
      "Decision science",
      "Probability",
      "Risk"
    ]
  },
  {
    "title": "The Outsourced Reality",
    "slug": "outsourced-reality",
    "number": 4,
    "date": "October 2025",
    "label": "AI, synthetic media and human judgment",
    "deck": "What happens when machines both make the evidence and interpret it",
    "spot": "#c4127c",
    "url": "https://abhnv.in/p4/",
    "type": "Interactive research paper",
    "description": "How synthetic media and AI assistants together change what counts as evidence and who does the judging: the liar’s dividend, automation bias, provenance and watermarking, and the design of systems that keep people thinking.",
    "tags": [
      "AI",
      "Synthetic media",
      "Trust"
    ]
  },
  {
    "title": "The Delegated Identity",
    "slug": "delegated-identity",
    "number": 5,
    "date": "November 2026",
    "label": "AI agents, digital identity and human authority",
    "deck": "Who holds power when AI acts on our behalf",
    "spot": "#6b2ed6",
    "url": "https://abhnv.in/p5/",
    "type": "Interactive research paper with a working Delegation Lab",
    "description": "What happens to a person’s authority when an AI agent books, pays and speaks in their name: identity with nobody at the keyboard, permission against consent, chains of agents, divided loyalty and who answers. Seven proofs, twenty things to try, and a Delegation Lab that signs real receipts.",
    "tags": [
      "AI agents",
      "Identity",
      "Authorization"
    ]
  }
];

export const certifications = [
  {
    "title": "Google Cybersecurity",
    "issuer": "Google",
    "url": "https://coursera.org/verify/professional-cert/AOHLGIZVO0HM",
    "tags": [
      "Security",
      "Professional certificate"
    ]
  },
  {
    "title": "Cybersecurity Fundamentals",
    "issuer": "IBM",
    "url": "https://www.credly.com/badges/20def4c9-8b04-4fa0-ac5f-30e42802f0b0",
    "tags": [
      "Security"
    ]
  },
  {
    "title": "Cryptography I",
    "issuer": "Stanford University",
    "url": "https://coursera.org/verify/68X34EAOUTGZ",
    "tags": [
      "Cryptography",
      "Security"
    ]
  },
  {
    "title": "Introduction to Applied Cryptography",
    "issuer": "University of London",
    "url": "https://coursera.org/verify/HYQB0ZG2VEAC",
    "tags": [
      "Cryptography",
      "Security"
    ]
  },
  {
    "title": "CS50’s Introduction to Artificial Intelligence with Python",
    "issuer": "Harvard University",
    "url": "https://cs50.harvard.edu/certificates/b2a3a725-fafe-4a0e-bb10-7e7f55433bc7",
    "tags": [
      "AI",
      "Python"
    ]
  },
  {
    "title": "CS50’s Introduction to Programming with Python",
    "issuer": "Harvard University",
    "url": "https://cs50.harvard.edu/certificates/f45543c6-4430-4399-b015-e4f0a19118dc",
    "tags": [
      "Programming",
      "Python"
    ]
  },
  {
    "title": "CS50x: Introduction to Computer Science",
    "issuer": "Harvard University",
    "url": "https://cs50.harvard.edu/certificates/62867486-5c48-4ef8-8c93-c01c59f27dca",
    "tags": [
      "Computer science"
    ]
  },
  {
    "title": "Gemini Certified Educator",
    "issuer": "Google for Education",
    "url": "https://edu.google.accredible.com/f4ac1b13-b273-4d5a-b99a-4dc08c3b1f24",
    "tags": [
      "AI",
      "Education"
    ]
  },
  {
    "title": "Generative AI Fundamentals",
    "issuer": "IBM",
    "url": "https://coursera.org/verify/specialization/5Z7BSFCR8TZ3",
    "tags": [
      "AI",
      "Specialization"
    ]
  },
  {
    "title": "AI Foundations for Everyone",
    "issuer": "IBM",
    "url": "https://coursera.org/verify/specialization/HLLF7L2BHM8E",
    "tags": [
      "AI",
      "Specialization"
    ]
  },
  {
    "title": "Elements of AI",
    "issuer": "University of Helsinki",
    "url": "https://certificates.mooc.fi/validate/v3u4c9jcesr",
    "tags": [
      "AI"
    ]
  },
  {
    "title": "Ethics of AI",
    "issuer": "University of Helsinki",
    "url": "https://certificates.mooc.fi/validate/lassvl2cm4",
    "tags": [
      "AI",
      "Ethics"
    ]
  },
  {
    "title": "AI in Society: Introduction",
    "issuer": "University of Helsinki",
    "url": "https://courses.mooc.fi/certificates/validate/vh4r8mxx7y4j3nd",
    "tags": [
      "AI",
      "Society"
    ]
  },
  {
    "title": "AI in Society: AI and One Health",
    "issuer": "University of Helsinki",
    "url": "https://courses.mooc.fi/certificates/validate/k5ikuyi9xvnxffu",
    "tags": [
      "AI",
      "Society"
    ]
  },
  {
    "title": "AI in Society: AI and Justice",
    "issuer": "University of Helsinki",
    "url": "https://courses.mooc.fi/certificates/validate/sgnqdw3z98dnm9a",
    "tags": [
      "AI",
      "Society"
    ]
  },
  {
    "title": "AI in Society: AI and Discrimination",
    "issuer": "University of Helsinki",
    "url": "https://courses.mooc.fi/certificates/validate/2jhkpufuytud4pd",
    "tags": [
      "AI",
      "Society"
    ]
  },
  {
    "title": "AI in Society: AI and Democracy",
    "issuer": "University of Helsinki",
    "url": "https://courses.mooc.fi/certificates/validate/4c6wbs6v6k7mt9g",
    "tags": [
      "AI",
      "Society"
    ]
  },
  {
    "title": "Intro to AI",
    "issuer": "Newton School of Technology",
    "url": "https://my.newtonschool.co/course/yubnkx5qb3s7/certificate/744iiktw86iz/verify/",
    "tags": [
      "AI"
    ]
  },
  {
    "title": "Deep dive into ChatGPT and other AI tools",
    "issuer": "Newton School of Technology",
    "url": "https://my.newtonschool.co/course/yubnkx5qb3s7/certificate/3hppu3jaatch/verify/",
    "tags": [
      "AI"
    ]
  },
  {
    "title": "The Introduction to the Internet of Things",
    "issuer": "University of Helsinki",
    "url": "https://courses.mooc.fi/certificates/validate/vqgbszbeu79jare",
    "tags": [
      "IoT",
      "Systems"
    ]
  },
  {
    "title": "Introduction to Augmented Reality and ARCore",
    "issuer": "Google",
    "url": "https://coursera.org/verify/RZRMAXMZ6JF0",
    "tags": [
      "AR",
      "Mobile"
    ]
  },
  {
    "title": "Blockchain Basics",
    "issuer": "University at Buffalo",
    "url": "https://coursera.org/verify/YRQDRYVTPE6T",
    "tags": [
      "Blockchain",
      "Web3"
    ]
  },
  {
    "title": "Decentralized Finance (DeFi): The Future of Finance",
    "issuer": "Duke University",
    "url": "https://coursera.org/verify/specialization/QCJKZ0828MR9",
    "tags": [
      "Finance",
      "Web3",
      "Specialization"
    ]
  },
  {
    "title": "Financial Markets",
    "issuer": "Yale University",
    "url": "https://coursera.org/verify/16N19GG1SQRJ",
    "tags": [
      "Finance"
    ]
  },
  {
    "title": "Entrepreneurship",
    "issuer": "Wharton Online",
    "url": "https://coursera.org/verify/specialization/9ZVCVEY4IL0A",
    "tags": [
      "Business",
      "Specialization"
    ]
  },
  {
    "title": "Introduction to Psychology",
    "issuer": "Yale University",
    "url": "https://coursera.org/verify/T5LFR8551QNE",
    "tags": [
      "Humanities"
    ]
  },
  {
    "title": "Global Diplomacy: The United Nations in the World",
    "issuer": "University of London",
    "url": "https://coursera.org/verify/6866MOD89SQ3",
    "tags": [
      "Humanities",
      "Policy"
    ]
  }
];
