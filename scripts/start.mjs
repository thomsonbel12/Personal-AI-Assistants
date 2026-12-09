// Production entry: binds to localhost unless HOST is set (adapter-node defaults to 0.0.0.0).
process.env.HOST ??= '127.0.0.1';
await import('../build/index.js');
