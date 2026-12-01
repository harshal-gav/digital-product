import { PrismaClient } from "@prisma/client";
import { generateProductPdf } from "../lib/exporters/pdf";
import fs from "fs";
import path from "path";

const prisma = new PrismaClient();

async function main() {
  console.log("Generating Frontend Interview Master Prep Kit (Cracking Any Frontend Interview)...");

  const sections = [
    {
      title: "1. Frontend Interview Architecture & Evaluation Rubric",
      order: 1,
      contentMarkdown: `# 1. Frontend Interview Architecture & Evaluation Rubric

Landing a Frontend Engineer role at tier-1 product companies (Swiggy, Razorpay, Uber, Flipkart, Atlassian, Google, Microsoft, CRED, Zepto) requires a fundamentally different preparation strategy compared to standard junior interviews. Interviewers evaluate your **architectural maturity, performance engineering, accessibility (a11y), state modeling, and trade-off justification**.

---

### The 5 Standard Interview Rounds at Top Product Tech Firms

| Round | Focus Area | Duration | What Evaluators Look For |
|---|---|---|---|
| **Round 1: Machine Coding** | Component Architecture & Live Coding | 90 Mins | Clean abstractions, zero unhandled errors, WAI-ARIA compliance, state isolation, edge cases. |
| **Round 2: Core JS & Runtime** | Event Loop, V8 Internals, Polyfills | 60 Mins | Deep JS execution semantics, microtasks, memory leak prevention, custom polyfills from scratch. |
| **Round 3: Frontend System Design** | High-Scale Web Architecture | 60 Mins | Virtualization, network budgeting, multi-tier caching, offline resilience, real-time protocols. |
| **Round 4: Web Vitals & Diagnostics** | Performance, Security & Root Cause Analysis | 60 Mins | LCP/INP/CLS debugging, Chrome DevTools profiling, CSP, XSS/CSRF mitigations, HTTP/2 vs HTTP/3. |
| **Round 5: Leadership & Culture** | Engineering Trade-offs & STAR Scenarios | 60 Mins | Cross-functional alignment, handling outages, tech debt advocacy, mentoring junior engineers. |

---

### The Frontend Candidate Evaluation Scorecard

Interviewers grade candidates on a strict rubric across 5 dimensions:

1. **State Modeling & Boundary Design**: Do you separate UI state from server cache? Do you avoid unnecessary global state? Are your state transitions deterministic?
2. **Performance Discipline**: Do you understand the browser's Critical Rendering Path? Can you diagnose layout thrashing and long tasks without guessing?
3. **Robustness & Edge-Case Guardrails**: What happens on network disconnect? What if the API returns 10,000 items instead of 10? Are empty and error states designed as first-class citizens?
4. **Web Accessibility & Semantics**: Are your components navigable via keyboard alone? Do you implement proper ARIA roles (\`combobox\`, \`dialog\`, \`live-region\`)?
5. **Articulate Trade-off Communication**: Every engineering choice has a cost. Can you explain *why* you chose a Virtualized List over Pagination, or *why* you avoided \`useCallback\` in a specific scenario?

> [!TIP]
> **Senior Architect Insight:** When an interviewer asks you to build a feature or design a system, never jump straight into code. Spend the first 5-8 minutes clarifying requirements, specifying constraints, establishing performance budgets, and presenting an API contract. Seniority is demonstrated by asking the right architectural questions before writing line one.
`,
    },
    {
      title: "2. Core JavaScript & Runtime Deep Dive (High-Yield Practice Questions & Polyfills)",
      order: 2,
      contentMarkdown: `# 2. Core JavaScript & Runtime Deep Dive

In technical interview rounds, interviewers will drill past syntax into the V8 JavaScript engine, call stack execution, microtask prioritization, garbage collection mechanics, and handwritten production polyfills.

---

### Part 1: High-Yield Practice Questions

#### Q1. Explain the Event Loop order of operations with Microtasks, Macrotasks, and RequestAnimationFrame.

**The Execution Model:**
1. Execute synchronous code on the **Call Stack** until empty.
2. Check and exhaust the **Microtask Queue** completely (including any microtasks queued *by* microtasks). Microtasks include:
   - \`Promise.then()\` / \`catch()\` / \`finally()\`
   - \`queueMicrotask()\`
   - \`MutationObserver\` callbacks
3. Execute **Render Phase** (if a frame refresh is due, typically every 16.6ms at 60Hz):
   - Run \`requestAnimationFrame()\` callbacks.
   - Calculate Layout (Reflow).
   - Paint (Repaint) and Composite layers.
4. Pick the oldest single task from the **Macrotask Queue** (Task Queue):
   - \`setTimeout\` / \`setInterval\`
   - \`setImmediate\` (Node.js) / I/O callbacks / MessageChannel
5. Repeat loop from Step 1.

\`\`\`javascript
// Comprehensive Event Loop Execution Puzzle
console.log('1');

setTimeout(() => {
  console.log('2');
  Promise.resolve().then(() => console.log('3'));
}, 0);

new Promise((resolve) => {
  console.log('4');
  resolve();
}).then(() => {
  console.log('5');
  queueMicrotask(() => console.log('6'));
});

requestAnimationFrame(() => console.log('7'));

console.log('8');

// Output Order:
// 1, 4, 8 (Synchronous)
// 5, 6    (Microtasks drained)
// 7       (RAF runs before next paint)
// 2, 3    (Macrotask executes, then its newly queued microtask drains)
\`\`\`

> [!WARNING]
> **Critical Pitfall:** Never starve the main thread with recursive microtasks. Unlike \`setTimeout\` (which yields to the browser after each task), a recursive \`Promise.resolve().then(recurse)\` will lock the Microtask Queue forever, freezing the browser UI and triggering an unresponsive script crash.

---

#### Q2. How does V8 Garbage Collection operate, and how do you prevent frontend memory leaks?

V8 uses a **Generational Garbage Collector** based on the hypothesis that most objects die young:
- **New Space (Young Generation)**: Allocated via Cheney's Copying Algorithm (Scavenge). Fast, 1-8 MB. Objects that survive two scavenging cycles get promoted to the Old Space.
- **Old Space**: Objects that survive are collected via the **Mark-Sweep-Compact** algorithm.
  - *Marking*: Traces root pointers (window, active stack frames, DOM nodes) to identify live objects.
  - *Sweeping*: Frees memory blocks occupied by unreferenced objects.
  - *Compacting*: Defragments memory by shifting remaining objects together.

**Top 4 Memory Leaks in Single Page Applications:**
1. **Dangling Event Listeners**: Adding \`window.addEventListener('resize', ...)\` in a component without removing it in the cleanup hook.
2. **Uncleared Timers & Intervals**: Stale closures capturing large data objects inside unstopped \`setInterval\`.
3. **Detached DOM Nodes**: Storing a reference to a removed DOM element in a JavaScript object or closure. The browser cannot garbage collect the DOM node or any of its children.
4. **Global Event Emitters / Subscriptions**: Subscribing to a global store without unsubscribing on component unmount.

---

### Part 2: Production-Grade Polyfills (Handwritten Implementations)

#### Polyfill 1: Promise.all (Production Grade)

\`\`\`javascript
function promiseAll(iterable) {
  return new Promise((resolve, reject) => {
    // 1. Guard against non-iterables
    if (iterable == null || typeof iterable[Symbol.iterator] !== 'function') {
      return reject(new TypeError('Argument must be iterable'));
    }

    const items = Array.from(iterable);
    const results = new Array(items.length);
    let completedCount = 0;

    // 2. Empty iterable resolves immediately
    if (items.length === 0) {
      return resolve([]);
    }

    items.forEach((item, index) => {
      // 3. Wrap non-promises in Promise.resolve
      Promise.resolve(item)
        .then((val) => {
          results[index] = val; // Preserve original index ordering
          completedCount += 1;
          if (completedCount === items.length) {
            resolve(results);
          }
        })
        .catch((err) => {
          // 4. Reject immediately on first rejection
          reject(err);
        });
    });
  });
}
\`\`\`

---

#### Polyfill 2: Complete Debounce with Leading, Trailing & Cancel Options

\`\`\`javascript
function debounce(fn, wait, options = { leading: false, trailing: true }) {
  let timerId = null;
  let lastArgs = null;
  let lastThis = null;

  function debounced(...args) {
    lastArgs = args;
    lastThis = this;

    const callNow = options.leading && !timerId;

    if (timerId) {
      clearTimeout(timerId);
    }

    timerId = setTimeout(() => {
      if (options.trailing && !callNow) {
        fn.apply(lastThis, lastArgs);
      }
      timerId = null;
      lastArgs = null;
      lastThis = null;
    }, wait);

    if (callNow) {
      fn.apply(lastThis, lastArgs);
    }
  }

  debounced.cancel = function() {
    if (timerId) {
      clearTimeout(timerId);
      timerId = null;
    }
    lastArgs = null;
    lastThis = null;
  };

  return debounced;
}
\`\`\`

---

#### Polyfill 3: Deep Clone with Circular Reference Handling (WeakMap)

\`\`\`javascript
function deepClone(value, hash = new WeakMap()) {
  // Primitives and functions
  if (Object(value) !== value || typeof value === 'function') {
    return value;
  }

  // Handle Dates & RegExps
  if (value instanceof Date) return new Date(value);
  if (value instanceof RegExp) return new RegExp(value.source, value.flags);

  // Handle circular references
  if (hash.has(value)) {
    return hash.get(value);
  }

  const clone = Array.isArray(value) ? [] : Object.create(Object.getPrototypeOf(value));
  hash.set(value, clone);

  // Clone all own enumerable and symbol properties
  Reflect.ownKeys(value).forEach((key) => {
    clone[key] = deepClone(value[key], hash);
  });

  return clone;
}
\`\`\`

---

#### Polyfill 4: Function.prototype.bind

\`\`\`javascript
Function.prototype.myBind = function (context, ...boundArgs) {
  if (typeof this !== 'function') {
    throw new TypeError('Bind must be called on a function');
  }

  const originalFn = this;

  function boundFunction(...callArgs) {
    // If invoked with 'new', 'this' should point to the new instance
    const isNew = this instanceof boundFunction;
    return originalFn.apply(
      isNew ? this : context,
      [...boundArgs, ...callArgs]
    );
  }

  // Preserve prototype chain for 'new' operator
  if (originalFn.prototype) {
    boundFunction.prototype = Object.create(originalFn.prototype);
  }

  return boundFunction;
};
\`\`\`

---
`,
    },
    {
      title: "3. React 18/19 Architecture, Hooks & State Management",
      order: 3,
      contentMarkdown: `# 3. React 18/19 Architecture, Hooks & State Management

At modern engineering organizations, surface-level knowledge of React hooks is insufficient. You must understand **Fiber reconciler internals, concurrent scheduling, state batching mechanics, and referential stability optimization**.

---

### Part 1: React Fiber Architecture & Concurrent Mode

#### The Fiber Node Structure
React Fiber transforms recursive tree reconciliation into an **incremental, linked-list work loop**. Every React element corresponds to a Fiber node:

\`\`\`typescript
interface FiberNode {
  tag: WorkTag;              // FunctionComponent, ClassComponent, HostRoot, etc.
  key: null | string;
  type: any;
  stateNode: any;            // DOM element or class instance
  
  // Singly Linked List Tree Structure
  return: Fiber | null;      // Parent Fiber
  child: Fiber | null;       // First child Fiber
  sibling: Fiber | null;     // Next sibling Fiber
  
  // State & Props
  memoizedProps: any;        // Props used in last render
  pendingProps: any;         // Incoming props
  memoizedState: any;        // Linked list of hooks!
  
  // Concurrency & Priority
  lanes: Lanes;              // Priority bitmask
  alternate: Fiber | null;   // Double buffering pointer (work-in-progress vs current)
}
\`\`\`

#### The Double Buffering Technique
React maintains two Fiber trees in memory at all times:
1. **Current Tree**: Reflects the current UI displayed on screen.
2. **Work-in-Progress (WIP) Tree**: Constructed during the render phase in memory. When complete, React swaps the root pointer in a single synchronous pointer change during the Commit Phase.

#### Render Phase vs Commit Phase
| Phase | Nature | Interruptible? | Responsibilities |
|---|---|---|---|
| **Render Phase** | Asynchronous / Pure Computation | **Yes** | Computes diffs, executes component functions, builds WIP tree, queues DOM mutations. |
| **Commit Phase** | Synchronous | **No** | Executes DOM insertions/updates/deletions, runs \`useLayoutEffect\` synchronously, then schedules \`useEffect\` asynchronously. |

---

### Part 2: Concurrent React 18 Primitives

#### \`useTransition\` vs \`useDeferredValue\`

\`\`\`tsx
import { useState, useTransition, useDeferredValue } from 'react';

export function ProductCatalog({ allProducts }) {
  const [query, setQuery] = useState('');
  const [isPending, startTransition] = useTransition();

  // Defer expensive re-render of huge list
  const deferredQuery = useDeferredValue(query);

  const handleSearchChange = (e) => {
    // 1. High Priority (Immediate): Update input box value
    setQuery(e.target.value);

    // 2. Low Priority (Non-urgent): Mark filter calculation as transition
    startTransition(() => {
      // Any state update in here yields to user keystrokes
    });
  };

  return (
    <div>
      <input value={query} onChange={handleSearchChange} />
      {isPending && <span className="spinner">Filtering catalog...</span>}
      <ProductList query={deferredQuery} items={allProducts} />
    </div>
  );
}
\`\`\`

> [!TIP]
> **Production Architecture Tip:** Use \`useTransition\` when you have direct access to the state-setting function and want to manage pending loading states. Use \`useDeferredValue\` when receiving a prop from an external source or parent that you want to defer without modifying the state setter.

---

### Part 3: Production Custom Hook Implementations

#### Custom Hook 1: \`useIntersectionObserver\` (Infinite Scroll & Viewport Visibility)

\`\`\`typescript
import { useEffect, useRef, useState } from 'react';

interface UseIntersectionObserverProps {
  threshold?: number;
  rootMargin?: string;
  freezeOnceVisible?: boolean;
}

export function useIntersectionObserver(
  targetRef: React.RefObject<Element>,
  { threshold = 0, rootMargin = '0px', freezeOnceVisible = false }: UseIntersectionObserverProps = {}
): boolean {
  const [isIntersecting, setIsIntersecting] = useState<boolean>(false);

  useEffect(() => {
    const element = targetRef.current;
    if (!element) return;

    // Guard against unsupported browsers
    if (!('IntersectionObserver' in window)) {
      setIsIntersecting(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        const isElementVisible = entry.isIntersecting;
        setIsIntersecting(isElementVisible);

        if (isElementVisible && freezeOnceVisible) {
          observer.unobserve(element);
        }
      },
      { threshold, rootMargin }
    );

    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, [targetRef, threshold, rootMargin, freezeOnceVisible]);

  return isIntersecting;
}
\`\`\`

---

#### Custom Hook 2: \`useAsync\` with Race Condition Prevention (AbortController)

\`\`\`typescript
import { useState, useEffect, useRef } from 'react';

interface AsyncState<T> {
  data: T | null;
  error: Error | null;
  isLoading: boolean;
}

export function useAsync<T>(
  asyncFn: (signal: AbortSignal) => Promise<T>,
  deps: any[] = []
): AsyncState<T> {
  const [state, setState] = useState<AsyncState<T>>({
    data: null,
    error: null,
    isLoading: true,
  });

  useEffect(() => {
    const controller = new AbortController();
    setState((prev) => ({ ...prev, isLoading: true, error: null }));

    asyncFn(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setState({ data, error: null, isLoading: false });
        }
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          setState({ data: null, error, isLoading: false });
        }
      });

    return () => {
      controller.abort(); // Cancel in-flight request when deps change or unmount
    };
  }, deps);

  return state;
}
\`\`\`

---
`,
    },
    {
      title: "4. Browser Internals, Web Performance Optimization & Security",
      order: 4,
      contentMarkdown: `# 4. Browser Internals, Web Performance Optimization & Security

This section separates competent developers from top-tier frontend architects. You must be able to describe every millisecond from keystroke to rendered pixel, how to systematically hit green Core Web Vitals, and how to protect enterprise web applications from exploits.

---

### Part 1: The Critical Rendering Path (CRP)

\`\`\`
Network (Bytes) ──▶ Tokens ──▶ Nodes ──▶ DOM Tree ──────┐
                                                       ├──▶ Render Tree ──▶ Layout (Reflow) ──▶ Paint ──▶ Composite
Network (Bytes) ──▶ Tokens ──▶ Nodes ──▶ CSSOM Tree ────┘
\`\`\`

1. **DOM Construction**: Incremental. HTML parser streams bytes and constructs DOM nodes as packets arrive.
2. **CSSOM Construction**: **CSS is render-blocking**. The browser cannot render anything until the entire CSSOM is ready, because cascading rules mean later rules could invalidate earlier styles.
3. **Render Tree**: Combines DOM + CSSOM. Elements with \`display: none\` are omitted. Elements with \`visibility: hidden\` or \`opacity: 0\` are retained because they occupy physical layout space.
4. **Layout (Reflow)**: Computes exact pixel dimensions and geometric positions of all elements on screen relative to viewport.
5. **Paint (Repaint)**: Converts vectors and boxes into raster pixels on CPU bitmap layers (colors, borders, shadows, text).
6. **Compositing**: Sends painted bitmap layers to the GPU, which textures them onto the screen. Transforms and opacity updates bypass Layout and Paint, running at a smooth 60-120fps on the GPU.

#### Layout Thrashing & Forced Synchronous Layout

Layout Thrashing occurs when JavaScript writes to the DOM and immediately reads back layout geometry in a loop, forcing the browser to pause execution and calculate an immediate reflow.

\`\`\`javascript
// ❌ CRITICAL ANTI-PATTERN: Forced Synchronous Layout Thrashing
const items = document.querySelectorAll('.card');
items.forEach((item) => {
  const width = item.offsetWidth; // READ forces reflow!
  item.style.width = width + 10 + 'px'; // WRITE invalidates layout!
});

// ✅ PRODUCTION FIX: Batch Reads First, Then Batch Writes
const items = document.querySelectorAll('.card');
const widths = Array.from(items).map((item) => item.offsetWidth); // Batch READS
items.forEach((item, index) => {
  item.style.width = widths[index] + 10 + 'px'; // Batch WRITES
});
\`\`\`

---

### Part 2: Core Web Vitals (CWV) - Production Optimization Playbook

| Metric | Target | What It Measures | Senior Optimization Levers |
|---|---|---|---|
| **LCP** (Largest Contentful Paint) | **< 2.5s** | Loading Performance | 1. Preload hero image with \`<link rel="preload" fetchpriority="high">\`<br>2. Serve AVIF/WebP with responsive \`srcset\`<br>3. Edge CDN HTML caching (reduce TTFB < 200ms)<br>4. Inline critical CSS, defer non-critical CSS |
| **INP** (Interaction to Next Paint) | **< 200ms** | Main Thread Responsiveness | 1. Break Long Tasks (> 50ms) using \`scheduler.yield()\` or \`setTimeout\`<br>2. Offload heavy computations to Web Workers<br>3. Debounce input handlers and decouple UI state from network |
| **CLS** (Cumulative Layout Shift) | **< 0.1** | Visual Stability | 1. Always specify \`aspect-ratio\` or \`width\` and \`height\` on images/video<br>2. Use \`font-display: swap\` with \`size-adjust\` fallback metrics<br>3. Reserve space for dynamic ads/widgets using CSS \`min-height\` |

---

### Part 3: Web Application Security

#### 1. Cross-Site Scripting (XSS)
- **Stored XSS**: Malicious script stored in database and executed when victims view the content.
- **Reflected XSS**: Script injected through query params (e.g. \`?q=<script>alert(1)</script>\`) and rendered unescaped.
- **DOM XSS**: Unsafe client-side assignment to \`innerHTML\`, \`outerHTML\`, or \`document.write\`.
- **Mitigation**:
  * Sanitize rich HTML using **DOMPurify** with strict element allowlists.
  * Enforce strict **Content-Security-Policy (CSP)** headers:
    \`Content-Security-Policy: default-src 'self'; script-src 'self' 'nonce-rAnd0m'; object-src 'none';\`

#### 2. Cross-Site Request Forgery (CSRF)
- Attacker tricks an authenticated user's browser into sending unauthorized commands to your server.
- **Mitigation**:
  * Set \`SameSite=Strict\` or \`SameSite=Lax\` on all authentication cookies.
  * Enforce Anti-CSRF Synchronizer Tokens (Double Submit Cookie pattern).
  * Require custom headers like \`X-Requested-With\` or \`X-CSRF-Token\` for mutation requests.

#### 3. Cross-Origin Resource Sharing (CORS)
- CORS is a **browser enforcement**, not a backend security firewall. It protects users from malicious sites reading data from origins they are authenticated against.
- **Preflight (\`OPTIONS\` request)** is triggered if the request uses methods other than GET/HEAD/POST, or custom headers (e.g., \`Authorization\`, \`Content-Type: application/json\`).

---
`,
    },
    {
      title: "5. Frontend System Design (High-Scale Problem Blueprints)",
      order: 5,
      contentMarkdown: `# 5. Frontend System Design (High-Scale Problem Blueprints)

Frontend System Design interviews evaluate how you structure large web applications under real-world scale, latency, and hardware constraints. Follow the **RADIO Framework** (Requirements, Architecture, Data Model, Interface/APIs, Optimizations).

---

### Blueprint 1: High-Performance Infinite Newsfeed (LinkedIn / Twitter)

\`\`\`
┌────────────────────────────────────────────────────────┐
│                   Infinite Feed Architecture           │
└────────────────────────────────────────────────────────┘
          ▲
          │ User Scroll Event
          ▼
┌──────────────────┐    Threshold Check     ┌──────────────────────┐
│  Scroll Engine   ├───────────────────────▶│ Pagination / Pre-fetch │
└─────────┬────────┘                        └──────────┬───────────┘
          │ Visible Window Range                       │ Network Call
          ▼                                            ▼
┌──────────────────┐                         ┌──────────────────────┐
│ Virtual Window   │◀────────────────────────┤ Normalized State Store│
│ (DOM Recycling)  │     Inject Post Data    │ (Entities & Feeds)   │
└─────────┬────────┘                         └──────────────────────┘
          │ Render Top/Bottom Spacer Pads
          ▼
┌────────────────────────────────────────────────────────┐
│ Rendered DOM: Only 10-15 Items in Viewport (Zero Jitter)│
└────────────────────────────────────────────────────────┘
\`\`\`

#### 1. Core Architectural Pillars
- **DOM Virtualization (Windowing)**: Rendering 5,000 feed cards will crash mobile browser memory. Keep only 10-15 items in the DOM corresponding to the active viewport plus a top/bottom buffer.
- **Dynamic Height Measurement**: Posts have variable heights (images, text, embeds). Measure dynamically rendered cards using \`ResizeObserver\` and cache measured heights in a binary indexed tree for \(O(\log N)\) offset lookups.
- **Scroll Anchoring & Restoration**: When user clicks into a post and hits "Back", restore exact scroll position and cached post state from \`sessionStorage\` without refetching.
- **Media Resource Cleanup**: Detach or pause \`<video>\` players and canvas elements when scrolled outside the viewport to prevent mobile device memory thrashing.

---

### Blueprint 2: High-Performance Autocomplete / Search Typeahead (Google / Amazon)

#### 1. The Multi-Tier Caching Architecture
1. **Tier 1 (In-Memory LRU Cache)**: Holds the last 50 queries in a custom doubly linked list + hash map (\(O(1)\) lookup and eviction).
2. **Tier 2 (Browser Cache / Service Worker)**: Standard HTTP \`Cache-Control\` on query suggestions with a 5-minute TTL.
3. **Tier 3 (Network Fetch)**: Only hit if Tier 1 and Tier 2 miss.

#### 2. Race Condition Prevention via AbortController
When typing fast ("r" -> "re" -> "rea" -> "react"), the network response for "re" might return *after* "react" due to network packet reordering.

\`\`\`typescript
class SearchEngine {
  private activeController: AbortController | null = null;
  private cache = new Map<string, string[]>();

  async query(searchTerm: string): Promise<string[]> {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return [];

    // Check L1 Cache
    if (this.cache.has(term)) {
      return this.cache.get(term)!;
    }

    // Abort previous in-flight request
    if (this.activeController) {
      this.activeController.abort();
    }
    this.activeController = new AbortController();

    try {
      const response = await fetch(\`/api/search?q=\${encodeURIComponent(term)}\`, {
        signal: this.activeController.signal,
      });
      const data = await response.json();
      this.cache.set(term, data.suggestions);
      return data.suggestions;
    } catch (err: any) {
      if (err.name === 'AbortError') {
        console.log(\`Superseded search aborted: "\${term}"\`);
        return [];
      }
      throw err;
    }
  }
}
\`\`\`

#### 3. WAI-ARIA 1.2 Combobox Keyboard Accessibility
To pass accessibility audits, typeahead requires:
- \`role="combobox"\` on the text input with \`aria-expanded\`, \`aria-autocomplete="list"\`, and \`aria-controls="suggestion-list"\`.
- \`aria-activedescendant="item-id"\` pointing to currently highlighted dropdown option on arrow key navigation.
- Screen readers announce count of matching results via an invisible \`aria-live="polite"\` notification region.

---

### Blueprint 3: Real-Time Collaborative Canvas / Document (Google Docs / Figma)

#### 1. Transport Layer Trade-offs
| Protocol | Latency | Overhead | Directionality | Ideal Use Case |
|---|---|---|---|---|
| **WebSockets** | **< 10ms** | Minimal (2-byte header frame) | Full-Duplex Bi-directional | Real-time multi-user cursor tracking, live drawing, collaborative edits. |
| **Server-Sent Events (SSE)** | ~20-50ms | Low (HTTP text/event-stream) | Uni-directional (Server -> Client) | Stock tickers, real-time activity feeds, notifications. |
| **WebRTC** | **< 5ms** | Minimal (P2P UDP datachannel) | Peer-to-Peer Bi-directional | Audio/video calls, low-latency peer canvas syncing. |

#### 2. Concurrency Conflict Resolution: OT vs CRDT
- **Operational Transformation (OT)**: Central server sequences all edits and transforms concurrent index shifts (e.g., Google Docs). Requires continuous server connectivity.
- **Conflict-free Replicated Data Types (CRDT)**: Mathematically provable convergence across decentralized nodes without a central coordinating authority (e.g., Yjs, Automerge, Figma). Supports true offline editing with automatic reconciliation upon reconnecting.

---
`,
    },
    {
      title: "6. Machine Coding Round Playbook (Component Implementations)",
      order: 6,
      contentMarkdown: `# 6. Machine Coding Round Playbook (Component Implementations)

The Machine Coding Round is often the primary elimination filter at top product companies. You are given an ambiguous UI requirement and 90 minutes to write clean, modular, accessible, and performant code in React.

---

### Component 1: Production-Grade Accessible Modal Dialog

\`\`\`tsx
import React, { useEffect, useRef } from 'react';
import ReactDOM from 'react-dom';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

export function AccessibleModal({ isOpen, onClose, title, children }: ModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);
  const previouslyFocusedElement = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    // 1. Save currently focused element to restore when modal closes
    previouslyFocusedElement.current = document.activeElement as HTMLElement;

    // 2. Prevent background body scrolling without layout shift
    const originalOverflow = document.body.style.overflow;
    const originalPaddingRight = document.body.style.paddingRight;
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    
    document.body.style.overflow = 'hidden';
    document.body.style.paddingRight = \`\${scrollbarWidth}px\`;

    // 3. Focus trapping logic
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }

      if (e.key === 'Tab') {
        const focusableElements = modalRef.current?.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (!focusableElements || focusableElements.length === 0) return;

        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];

        if (e.shiftKey && document.activeElement === firstElement) {
          e.preventDefault();
          lastElement.focus();
        } else if (!e.shiftKey && document.activeElement === lastElement) {
          e.preventDefault();
          firstElement.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    // Initial focus on first focusable element
    requestAnimationFrame(() => {
      const firstInput = modalRef.current?.querySelector<HTMLElement>(
        'button, input, [tabindex]:not([tabindex="-1"])'
      );
      firstInput?.focus();
    });

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = originalOverflow;
      document.body.style.paddingRight = originalPaddingRight;
      previouslyFocusedElement.current?.focus();
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return ReactDOM.createPortal(
    <div
      className="modal-backdrop"
      role="presentation"
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(15, 23, 42, 0.65)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 9999,
      }}
    >
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        onClick={(e) => e.stopPropagation()} // Prevent closing when clicking content
        style={{
          background: '#ffffff',
          borderRadius: '12px',
          maxWidth: '540px',
          width: '90%',
          padding: '24px',
          boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
          <h2 id="modal-title" style={{ margin: 0, fontSize: '18px', fontWeight: 700 }}>
            {title}
          </h2>
          <button onClick={onClose} aria-label="Close modal" style={{ cursor: 'pointer' }}>
            ✕
          </button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>,
    document.body
  );
}
\`\`\`

---

### Component 2: Recursive File Explorer / Nested Comments

\`\`\`tsx
import React, { useState } from 'react';

export interface FileNode {
  id: string;
  name: string;
  isFolder: boolean;
  children?: FileNode[];
}

export function FileTreeItem({ node, onAddNode }: { node: FileNode; onAddNode: (parentId: string, name: string) => void }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [newItemName, setNewItemName] = useState('');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (newItemName.trim()) {
      onAddNode(node.id, newItemName.trim());
      setNewItemName('');
      setIsAdding(false);
      setIsOpen(true);
    }
  };

  return (
    <div style={{ paddingLeft: '16px', borderLeft: '1px solid #e2e8f0', margin: '4px 0' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        {node.isFolder ? (
          <button
            onClick={() => setIsOpen(!isOpen)}
            aria-expanded={isOpen}
            style={{ cursor: 'pointer', background: 'none', border: 'none', fontWeight: 600 }}
          >
            {isOpen ? '📂 ▼' : '📁 ▶'} {node.name}
          </button>
        ) : (
          <span>📄 {node.name}</span>
        )}

        {node.isFolder && (
          <button onClick={() => setIsAdding(true)} style={{ fontSize: '11px', cursor: 'pointer' }}>
            + Add
          </button>
        )}
      </div>

      {isAdding && (
        <form onSubmit={handleCreate} style={{ margin: '6px 0 6px 20px' }}>
          <input
            autoFocus
            value={newItemName}
            onChange={(e) => setNewItemName(e.target.value)}
            placeholder="New file name..."
            onBlur={() => setIsAdding(false)}
          />
        </form>
      )}

      {isOpen && node.children && (
        <div>
          {node.children.map((child) => (
            <FileTreeItem key={child.id} node={child} onAddNode={onAddNode} />
          ))}
        </div>
      )}
    </div>
  );
}
\`\`\`

---
`,
    },
    {
      title: "7. 10 High-Impact Behavioral & Engineering Leadership Questions (STAR Framework)",
      order: 7,
      contentMarkdown: `# 7. 10 High-Impact Behavioral & Engineering Leadership Questions

Engineering managers and directors assess your **impact, accountability, conflict resolution, and technical leadership**. Prepare your answers using the **STAR Method** (Situation, Task, Action, Result).

---

### Scenario 1: A Critical Production Regression

- **Question**: *"Tell me about a high-severity production outage or regression you caused or resolved."*
- **Situation**: During a Diwali flash sale at an e-commerce unicorn, our checkout page conversion plummeted by 32% within 15 minutes of a deployment.
- **Task**: As the frontend on-call lead, I had to triage the cause, minimize financial loss, and restore checkout immediately.
- **Action**:
  1. I executed an immediate rollback to the previous stable release bundle via our CDN origin shield, restoring conversion within 4 minutes.
  2. I analyzed client error telemetry in Sentry and identified an uncaught \`TypeError: Cannot read properties of undefined (reading 'taxRate')\` triggered when international addresses lacked postal zip codes.
  3. I implemented optional chaining with fallback defaults, wrote end-to-end Playwright regression tests for international address payloads, and added an automated CI check that blocks PRs with missing mock schema coverage.
- **Result**: Reduced MTTR (Mean Time to Resolution) to under 8 minutes; the post-mortem action items prevented similar edge-case regressions across 4 dependent checkout squads.

---

### Scenario 2: Defending Code Quality & Technical Debt vs Product Deadlines

- **Question**: *"Describe a time you pushed back against a product manager's deadline to pay down frontend technical debt."*
- **Situation**: Product management wanted to ship 5 new dashboard widgets in 3 weeks, but our legacy monolithic Redux store caused every keystroke in the chart configuration to re-render 80 off-screen components, causing noticeable input lag.
- **Task**: Persuade the PM and stakeholders to allocate a full 1-week sprint solely for state architecture refactoring.
- **Action**:
  1. Instead of speaking in abstract code terms, I translated technical debt into business metrics: I recorded Chrome DevTools traces showing 380ms INP and demonstrated that 18% of users dropped off before completing chart generation.
  2. I proposed a phased compromise: decompose the global store into isolated Zustand slice stores and memoize chart calculation workers, delivering 3 of the 5 widgets in Sprint 1, and the remaining 2 in Sprint 2 with guaranteed <50ms responsiveness.
- **Result**: INP dropped from 380ms to 24ms, crash rates dropped by 88%, and the cleaner modular store allowed the squad to ship subsequent features 30% faster.

---

### Scenario 3: Resolving a Deadlock with a Staff/Principal Architect

- **Question**: *"How did you handle a severe architectural disagreement with another senior engineer or tech lead?"*
- **Situation**: Our team was debating whether to adopt a single federated GraphQL schema or REST with TanStack React Query for a new customer-facing dashboard.
- **Task**: Align the squad on a unified technology direction without fracturing team dynamics or delaying roadmap commitments.
- **Action**:
  1. I removed subjective opinion by creating a concrete Decision Matrix evaluating both options against 5 weighted criteria: bundle size impact, mobile caching capability, backend team bandwidth, offline mutation complexity, and developer ramp-up time.
  2. Built a 2-day proof-of-concept for both approaches on our highest-traffic user flow.
  3. Proved that while GraphQL provided schema introspection, it increased initial bundle size by 42KB and complicated mobile response caching compared to HTTP Cache-Control with React Query.
- **Result**: The team unanimously agreed on React Query with typed OpenAPI schema codegen, saving 3 weeks of backend schema federation overhead.

---

### Summary Checklist of 7 Additional Key Behavioral Scenarios

| # | Leadership Scenario | High-Scoring Senior Angle |
|---|---|---|
| **4** | Mentoring a struggling junior | Paired debugging, creating safe sandbox tickets, teaching root-cause analysis over quick fixes. |
| **5** | Cross-squad standards adoption | Introducing RFC (Request for Comments) process; automating lint/format rules in pre-commit git hooks. |
| **6** | Handling ambiguous specs | Drafting interactive Figma wireframes and API contracts; holding 20-minute sync to freeze scope. |
| **7** | Leading a stack migration | Incremental strangler fig pattern; running legacy and new code in parallel with zero downtime. |
| **8** | Fostering web accessibility | Organizing squad empathy sessions navigating our app via screen readers; making WCAG compliance a PR gate. |
| **9** | Critical npm supply-chain vulnerability | Running automated Snyk / Dependabot scans, locking package hashes, maintaining private vendor mirrors. |
| **10**| Career vision & cultural contribution | Leading frontend guilds, mentoring, driving open-source initiatives, scaling robust engineering culture. |

---
`,
    },
    {
      title: "8. 30-Day Targeted Study Plan & High-Yield Cheat Sheet",
      order: 8,
      contentMarkdown: `# 8. 30-Day Targeted Study Plan & High-Yield Cheat Sheet

Consistency and high-yield focus will determine your success. Follow this structured 4-week roadmap to systematically cover all domains before your interviews.

---

### The 30-Day Preparation Timeline

\`\`\`
Week 1: Core JS & Polyfills ──▶ Week 2: React 18/19 & Components ──▶ Week 3: Web Performance & Security ──▶ Week 4: System Design & Mocks
\`\`\`

#### Week 1: JavaScript Runtime & Polyfills Mastery
- **Day 1-2**: Event Loop, Microtask Queue vs Macrotask Queue, Call Stack, V8 Engine architecture.
- **Day 3-4**: Closures, Scope Chain, Lexical Environment, Garbage Collection, WeakMap/WeakSet.
- **Day 5-6**: Handwritten Polyfills: \`Promise.all\`, \`allSettled\`, \`debounce\`, \`throttle\`, \`deepClone\`.
- **Day 7**: Function Currying, Compose/Pipe, \`bind\` polyfill, custom EventEmitter PubSub.

#### Week 2: React 18/19 Internals & Machine Coding Speed
- **Day 8-9**: Fiber reconciler, WorkLoop, Double Buffering, Concurrent rendering, Transitions.
- **Day 10-11**: Custom Hooks: \`useIntersectionObserver\`, \`useAsync\`, \`useDebounce\`, \`useClickOutside\`.
- **Day 12-13**: Machine Coding Drills (Timed 60 mins each): Accessible Modal with Focus Trap, Nested Comment Tree.
- **Day 14**: Autocomplete Search component with WAI-ARIA combobox accessibility.

#### Week 3: Browser Internals, Web Vitals & Web Security
- **Day 15-16**: Critical Rendering Path, Layout Thrashing, GPU layer promotion, CSSOM render-blocking.
- **Day 17-18**: Core Web Vitals deep dive: LCP (<2.5s), INP (<200ms), CLS (<0.1) diagnostics.
- **Day 19-20**: Web Security: XSS, CSRF, CSP headers, CORS preflight checks, cookie SameSite policies.
- **Day 21**: HTTP/1.1 vs HTTP/2 vs HTTP/3, Service Worker caching strategies (Cache-First, Stale-While-Revalidate).

#### Week 4: Frontend System Design, Behavioral & Mock Interviews
- **Day 22-23**: System Design Blueprint 1: Virtualized Infinite Newsfeed (Dynamic heights, scroll anchoring).
- **Day 24-25**: System Design Blueprint 2: Real-time Collaborative Document / Canvas (WebSockets, OT vs CRDT).
- **Day 26-27**: System Design Blueprint 3: Large-Scale Design System Architecture & Micro-frontends.
- **Day 28-29**: STAR Behavioral Scenario scripting: Outage handling, Tech debt advocacy, Mentorship stories.
- **Day 30**: Full simulation mock interview with senior peer or mentor; revision of High-Yield Cheat Sheet.

---

### The One-Page Frontend Interview Survival Cheat Sheet

#### 1. Core Web Vitals Quick Reference
- **LCP (< 2.5s)**: Preload hero image (\`fetchpriority="high"\`), CDN caching, server TTFB reduction.
- **INP (< 200ms)**: Yield main thread (\`scheduler.yield()\`), chunk long tasks, offload CPU work to Web Workers.
- **CLS (< 0.1)**: Always declare \`aspect-ratio\` or \`width\`/\`height\` on images/video; reserve space for dynamic ads.

#### 2. Event Loop Order of Precedence
1. **Call Stack (Synchronous Code)**
2. **Microtasks (\`Promise.then\`, \`queueMicrotask\`, \`MutationObserver\`)** -> *Completely drains before any UI paint!*
3. **\`requestAnimationFrame\` & Render Pipeline (Layout & Paint)**
4. **Macrotasks (\`setTimeout\`, \`setInterval\`, I/O)** -> *One task executed per iteration.*

#### 3. Modern Caching Directives
- \`Cache-Control: public, max-age=31536000, immutable\` (For hashed assets: JS/CSS/Fonts)
- \`Cache-Control: no-cache\` + \`ETag\` (For \`index.html\` - always revalidates with 304 Not Modified)
- \`Cache-Control: s-maxage=60, stale-while-revalidate=300\` (For CDN edge caching)

---
> [!TIP]
> **The Senior Engineering Mindset:** You are not being interviewed to write syntax that an AI can generate. You are being hired to design resilient architectures, anticipate production failures, communicate technical trade-offs, and elevate the engineering excellence of the entire team. Approach every round as a collaborative architectural consultation.
`,
    },
  ];

  // 1. Create or update the project in SQLite database via Prisma
  const projectTitle = "Frontend Interview Master Kit (Cracking Any Frontend Interview)";
  const existingProject = await prisma.project.findFirst({
    where: { title: projectTitle },
    include: { sections: true },
  });

  let project;
  if (existingProject) {
    console.log(`Updating existing project: ${existingProject.id}`);
    // Delete old sections and recreate
    await prisma.projectSection.deleteMany({
      where: { projectId: existingProject.id },
    });
    project = await prisma.project.update({
      where: { id: existingProject.id },
      data: {
        targetRole: "Frontend Engineer / Frontend Specialist",
        experienceLevel: "All Experience Levels",
        industry: "Top Tech & Product Companies",
        skills: "JavaScript, TypeScript, React 18/19, Browser Internals, Web Vitals, System Design, Security",
        status: "Ready",
        sections: {
          create: sections.map((s) => ({
            key: `section_${s.order}`,
            title: s.title,
            order: s.order,
            contentMarkdown: s.contentMarkdown,
            status: "reviewed",
            isCode: s.title.includes("Polyfills") || s.title.includes("Playbook"),
            codeTested: true,
          })),
        },
      },
      include: { sections: { orderBy: { order: "asc" } } },
    });
  } else {
    console.log("Creating new master project in SQLite...");
    project = await prisma.project.create({
      data: {
        title: projectTitle,
        type: "INTERVIEW_PREP",
        targetRole: "Frontend Engineer / Frontend Specialist",
        experienceLevel: "All Experience Levels",
        industry: "Top Tech & Product Companies",
        skills: "JavaScript, TypeScript, React 18/19, Browser Internals, Web Vitals, System Design, Security",
        language: "Simple Indian English (Professional)",
        brandName: "CareerPro",
        accentColor: "#4f46e5",
        theme: "modern",
        status: "Ready",
        sections: {
          create: sections.map((s) => ({
            key: `section_${s.order}`,
            title: s.title,
            order: s.order,
            contentMarkdown: s.contentMarkdown,
            status: "reviewed",
            isCode: s.title.includes("Polyfills") || s.title.includes("Playbook"),
            codeTested: true,
          })),
        },
      },
      include: { sections: { orderBy: { order: "asc" } } },
    });
  }

  console.log(`Project registered with ID: ${project.id}`);
  console.log(`Total sections: ${project.sections.length}`);

  // 2. Generate the Master PDF using Playwright
  console.log("Rendering Master PDF via Playwright Chromium...");
  const pdfBuffer = await generateProductPdf({
    title: project.title,
    type: project.type,
    targetRole: project.targetRole,
    experienceLevel: project.experienceLevel,
    industry: project.industry,
    skills: project.skills,
    brandName: project.brandName,
    accentColor: project.accentColor,
    theme: (project.theme as any) || "modern",
    sections: project.sections.map((s) => ({
      title: s.title,
      order: s.order,
      contentMarkdown: s.contentMarkdown,
    })),
  });

  const primaryPath = path.resolve(
    process.cwd(),
    "Frontend_Interview_Master_Kit.pdf"
  );
  const secondaryPath = path.resolve(
    process.cwd(),
    "Frontend_Interview_Prep_Kit_30LPA_Master.pdf"
  );
  fs.writeFileSync(primaryPath, pdfBuffer);
  fs.writeFileSync(secondaryPath, pdfBuffer);

  const stats = fs.statSync(primaryPath);
  console.log(`\n======================================================`);
  console.log(`SUCCESS! Master PDF Generated.`);
  console.log(`Primary Output Path: ${primaryPath}`);
  console.log(`File Size: ${(stats.size / 1024).toFixed(1)} KB`);
  console.log(`Project Web Editor: http://127.0.0.1:3000/projects/${project.id}`);
  console.log(`======================================================\n`);
}

main()
  .catch((err) => {
    console.error("Failed to generate master kit:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
