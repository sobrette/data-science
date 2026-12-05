export type OutputLine = { kind: 'stdout' | 'stderr' | 'error' | 'result' | 'info'; text: string };

export interface RunResult {
  ok: boolean;
  images: string[];
  elapsed?: number;
}

type Listener = (e: { type: 'status'; text: string } | { type: 'ready'; version: string } | { type: 'line'; line: OutputLine }) => void;

/**
 * Owns the Pyodide worker. Stopping a run terminates the worker (the only reliable way to interrupt
 * CPython running in WebAssembly) — the next run starts a fresh interpreter.
 */
export class PythonRunner {
  private worker: Worker | null = null;
  private nextId = 1;
  private pending = new Map<number, (r: RunResult) => void>();
  private listeners = new Set<Listener>();
  version: string | null = null;

  on(fn: Listener) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  private emit(e: Parameters<Listener>[0]) {
    this.listeners.forEach((l) => l(e));
  }

  private ensureWorker() {
    if (this.worker) return this.worker;
    const w = new Worker(new URL('./pyodide.worker.ts', import.meta.url), { type: 'module' });
    w.onmessage = (ev: MessageEvent) => {
      const m = ev.data;
      switch (m.type) {
        case 'status':
          this.emit({ type: 'status', text: m.text });
          break;
        case 'ready':
          this.version = m.version;
          this.emit({ type: 'ready', version: m.version });
          break;
        case 'stdout':
          this.emit({ type: 'line', line: { kind: 'stdout', text: m.text } });
          break;
        case 'stderr':
          this.emit({ type: 'line', line: { kind: 'stderr', text: m.text } });
          break;
        case 'error':
        case 'fatal':
          this.emit({ type: 'line', line: { kind: 'error', text: m.text } });
          break;
        case 'done': {
          if (m.repr !== null && m.repr !== undefined) this.emit({ type: 'line', line: { kind: 'result', text: m.repr } });
          const resolve = this.pending.get(m.id);
          this.pending.delete(m.id);
          resolve?.({ ok: m.ok, images: m.images ?? [], elapsed: m.elapsed });
          break;
        }
      }
    };
    w.onerror = (e) => this.emit({ type: 'line', line: { kind: 'error', text: `Worker error: ${e.message}` } });
    this.worker = w;
    return w;
  }

  preload() {
    this.ensureWorker().postMessage({ type: 'init' });
  }

  run(code: string, opts: { files?: { name: string; content: string }[]; stdin?: string } = {}): Promise<RunResult> {
    const id = this.nextId++;
    const w = this.ensureWorker();
    return new Promise((resolve) => {
      this.pending.set(id, resolve);
      w.postMessage({ type: 'run', id, code, files: opts.files ?? [], stdin: opts.stdin ?? '' });
    });
  }

  stop() {
    this.worker?.terminate();
    this.worker = null;
    this.version = null;
    for (const [, resolve] of this.pending) resolve({ ok: false, images: [] });
    this.pending.clear();
    this.emit({ type: 'line', line: { kind: 'info', text: 'Execution stopped. The interpreter was restarted, so earlier variables are gone.' } });
  }
}

let shared: PythonRunner | null = null;
export const getRunner = () => (shared ??= new PythonRunner());
