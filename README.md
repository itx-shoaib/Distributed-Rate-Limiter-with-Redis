# Distributed Rate Limiter for Public APIs

A high-performance, distributed rate-limiting middleware for Express.js powered by Redis. This project is designed to protect public APIs from abuse, DDoS attacks, and unexpectedly high cloud bills by strictly enforcing request quotas.

## 🛡️ Why use a Rate Limiter?
- **Cost Control:** Prevents malicious scripts from triggering massive auto-scaling events that result in huge cloud computing bills.
- **DDoS Prevention:** Protects servers from being overwhelmed by too many simultaneous connections.
- **Noisy Neighbor Protection:** Ensures no single user consumes all server CPU/RAM, keeping the API fast and fair for everybody else.
- **Security:** Stops brute-force attacks on sensitive endpoints (like `/login`).

---

## 🧠 Core Concepts & Architectures

This project implements rate-limiting using **Redis**, leveraging two distinct approaches. Here is a breakdown of how they work so you can review the system design concepts at any time.

### 1. Fixed Window Algorithm
The Fixed Window is the simplest algorithm. It starts a countdown clock (e.g., 60 seconds) on the user's first request. 

- **How it works:** We use Redis `INCR` to count requests and `EXPIRE` to set a rigid 60-second timer. 
- **The Pros:** Extremely fast processing, uses almost zero memory. Perfect for 90% of standard APIs.
- **The Cons (The "Burst" Hack):** Because the window is rigid and resets completely to 0 at exactly 60 seconds, a user can send double the allowed limit by sending a burst of requests at second `59` and another burst at second `61`.

### 2. Sliding Window Log Algorithm (Anti-Burst)
To solve the 2-second "Burst Hack" of the Fixed Window, we use a Sliding Window log.

- **How it works:** Instead of a simple counter, we store the *exact timestamps* of every request in a Redis Sorted Set (`ZSET`).
- **The Logic:**
  1. Measure the exact `Current Time`.
  2. Tell Redis: *Delete any timestamps in this list that are older than (Current Time - 60 seconds).*  (`ZREMRANGEBYSCORE`)
  3. Tell Redis: *Count how many timestamps are still in the list.* (`ZCARD`)
  4. If the count is below the limit, allow the request and save the new timestamp. (`ZADD`)
- **The Pros:** Perfectly smooth traffic. A user can never exceed the limit in *any* rolling 60-second window. Old requests fall off seamlessly one by one.
- **The Cons:** Uses more RAM and server CPU because it has to keep lists of timestamps and do continuous mathematical comparisons. 

---

## 🚀 Middleware Routing Strategies

In Express.js, this middleware can be targeted in multiple ways depending on the architectural needs:

1. **Global Protection (All APIs):**
   ```javascript
   app.use(rateLimiterMiddleware);
   ```
2. **Router Grouping (The Clean approach):**
   Group protected routes into their own Express Router so that you don't need to manually write hundreds of `if` statements to skip public APIs.
   ```javascript
   const protectedRouter = express.Router();
   protectedRouter.use(rateLimiterMiddleware);
   protectedRouter.post('/create-project', projectController);
   app.use(protectedRouter);
   ```

## Getting Started

1. Ensure **Redis** is installed and running.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the server:
   ```bash
   npm start
   ```
