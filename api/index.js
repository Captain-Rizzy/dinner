// Vercel serverless entry point
// This file wraps the compiled Express server for Vercel deployment.
// The build step compiles server/_core/index.ts → dist/index.js
// Vercel will run this as a serverless function.

import "../dist/index.js";
