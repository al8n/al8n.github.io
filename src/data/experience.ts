export interface Experience {
  company: string;
  role: string;
  start: string;
  end: string;
  arrangement: string;
  overview: string;
  scope: string[];
  bullets: string[];
}
export const experience: Experience[] = [
  {
    company: 'Confidential Financial Technology Company',
    role: 'Senior Rust Systems Engineer',
    start: 'Jan 2026', end: 'Present', arrangement: 'Full-time · Remote',
    overview: 'Build and own performance-sensitive Rust infrastructure across real-time financial data pipelines, low-latency streaming services, and high-fan-out WebSocket delivery.',
    scope: ['Rust', 'Thread-per-core', 'Shared-nothing', 'Pre-allocated', 'Mutex-free', 'Busy loop', 'Zero-copy', 'WebSocket'],
    bullets: [
      'Redesigned the concurrency model around a thread-per-core, shared-nothing architecture with pre-allocated resources, CPU affinity, jemalloc tuning, and mutex-free busy-loop execution.',
      "Reduced a critical service's p99.9 tail latency from several hundred milliseconds to 1-2 ms, p99 from tens of milliseconds to below 1 ms, and p90 from 100+ microseconds to 10-20 microseconds.",
      'Engineered zero-copy deserialization hot paths and durable memory-mapped queues for crash-safe journaling and deterministic replay across real-time data pipelines.',
      'Develop and maintain high-fan-out WebSocket broadcast and proxy services covering Protobuf decoding, session routing, per-frame compression, and admission control.',
    ],
  },
  {
    company: 'Self-Directed Open Source',
    role: 'Independent Open-Source Systems Engineer',
    start: 'Jul 2024', end: 'Dec 2025', arrangement: 'Full-time · Remote',
    overview: 'Designed, authored, and maintained production-grade Sans-I/O Rust infrastructure spanning networking protocols, storage engines, deterministic parsers, and zero-copy memory primitives.',
    scope: ['Rust', 'Sans-I/O', 'io_uring / mio', 'MVCC', 'GraphQL / Parsing', 'no_std'],
    bullets: [
      'Built and maintained reusable Rust infrastructure crates across networking, storage, parsing, and synchronization primitives, emphasizing zero-copy layouts, no_std portability, and Miri verification.',
      'Architected Sans-I/O protocol cores and runtime-agnostic abstractions spanning HTTP, WebSocket, JSON-RPC, SWIM gossip (memberlist, serf), and mDNS/DNS-SD (hick) with TCP, TLS, QUIC, and WASM/WASI support.',
      'Engineered tokora (deterministic zero-copy parser combinators with on-demand lexing), smear (GraphQL lexer, parser, validator, and Sans-I/O execution core), and skipdb / skl (in-memory MVCC over arena-backed lock-free skiplists).',
    ],
  },
  {
    company: 'Freenet', role: 'Rust Software Engineer',
    start: 'May 2024', end: 'Jul 2024', arrangement: 'Part-time · Remote',
    overview: 'Contributed to Freenet’s decentralized networking infrastructure across freenet-core and freenet-stdlib, strengthening node startup, configuration, transport handling, and runtime reliability.',
    scope: ['Rust', 'Decentralized networking', 'Node runtime'],
    bullets: [
      'Refactored node initialization, hostname resolution, transport-key handling, versioning, configuration, and CLI flows across freenet-core and freenet-stdlib.',
      'Diagnosed and resolved event-log truncation defects and test regressions to strengthen node runtime reliability and workspace maintainability.',
    ],
  },
  {
    company: 'Status', role: 'Rust Software Engineer — Nomos',
    start: 'Nov 2022', end: 'Mar 2024', arrangement: 'Full-time · Remote',
    overview: 'Built deterministic consensus simulation tooling and privacy-preserving peer-to-peer networking components supporting the Nomos Layer 1 blockchain infrastructure.',
    scope: ['Rust', 'Consensus simulation', 'Mixnets', 'Blockchain infrastructure'],
    bullets: [
      'Built deterministic simulation and verification tooling for the Carnot distributed consensus algorithm to validate base-layer safety and liveness properties.',
      'Implemented privacy-preserving peer-to-peer networking primitives, including mixnet transport components, in Rust.',
    ],
  },
  {
    company: 'Polar Sync', role: 'Rust and Go Engineer',
    start: 'Jan 2022', end: 'Sep 2023', arrangement: 'Full-time contract · Remote',
    overview: 'Designed Rust procedural macros, code-generation pipelines, and composable storage and query abstractions spanning GraphQL schemas, SQL backends, and The Graph subgraphs.',
    scope: ['Rust / Go', 'Procedural macros', 'GraphQL / SQL', 'Query integration'],
    bullets: [
      'Designed Rust procedural macros compiling GraphQL schemas, queries, and subgraph manifests into typed SQL pipelines and generated Rust backend code.',
      'Built core Graph subgraph indexing capabilities and composable trait abstractions connecting storage engines with GraphQL query execution.',
    ],
  },
];
