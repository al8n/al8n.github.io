export const profile = {
  name: 'Al Liu',
  title: 'Senior Rust Systems Engineer & Open-Source Maintainer',
  introduction: 'I build ultra-low-latency infrastructure, Sans-I/O networking protocols, lock-free storage engines, and developer tooling in Rust.',
  summary: 'Rust systems engineer and open-source maintainer with 4+ years building low-latency real-time pipelines, Sans-I/O networking protocols, lock-free storage engines, and compiler/parsing infrastructure. My experience spans performance-critical financial systems, decentralized networking, blockchain consensus simulation, and reusable Rust libraries emphasizing zero-copy memory layout, no_std portability, and deterministic verification.',
  publicWork: [
    'Author and maintainer of a broad collection of public Rust infrastructure libraries spanning file locking and atomic time primitives (fs4, atomic-time, wg), Sans-I/O networking and cluster membership (memberlist, serf, hick), zero-copy parsing and GraphQL tooling (tokora, smear), concurrent caching (stretto, caches-rs), and lock-free MVCC storage (skipdb, skl).',
    'Emphasizes Sans-I/O protocol boundaries, runtime-independent async abstractions, zero-copy memory layout, no_std portability, and verification with Miri, sanitizers, and differential testing.',
  ],
  email: 'scygliu1@gmail.com',
  site: 'https://al8n.github.io',
  github: 'https://github.com/al8n',
  linkedin: 'https://linkedin.com/in/al8n',
  crates: 'https://crates.io/users/al8n',
  education: {
    school: 'University of Auckland',
    degree: 'Bachelor of Science with Honours in Computer Science',
    dates: '2019 - 2022',
    graduation: 'Graduated November 2022',
    context: 'Completed the degree while also working full-time as a Rust and Go engineer during 2022.',
    award: '2022 University of Auckland Sub-Doctoral Postgraduate Accommodation Scholarship',
  },
};
export const skills = [
  { name: 'Languages', items: ['Rust (unsafe & no_std)', 'Go', 'SQL'] },
  { name: 'Low-latency & runtime', items: ['Thread-per-core', 'Busy-loop SPSC', 'Zero-copy', 'CPU affinity', 'jemalloc', 'Durable mmap / WAL', 'io_uring / mio / compio'] },
  { name: 'Networking & protocols', items: ['Sans-I/O', 'HTTP / WebSocket / JSON-RPC', 'TCP / UDP / QUIC', 'TLS', 'SWIM gossip', 'Mixnets', 'Protobuf', 'GraphQL'] },
  { name: 'Storage & verification', items: ['MVCC (SSI)', 'Arena lock-free skiplists', 'TinyLFU / ARC caching', 'Miri & sanitizers', 'Deterministic & differential testing', 'WASM / WASI'] },
];
export const expertise = [
  { name: 'Low-latency & real-time Rust', detail: 'Thread-per-core services, mutex-free busy-loop pipelines, pre-allocated memory, CPU affinity, jemalloc tuning, zero-copy deserialization, and tail-latency optimization.' },
  { name: 'Networking & distributed protocols', detail: 'Sans-I/O protocol cores, HTTP/WebSocket/JSON-RPC, TCP/UDP/QUIC/TLS transports, SWIM gossip membership, decentralized discovery, mixnets, and consensus simulation.' },
  { name: 'Storage & concurrency', detail: 'In-memory MVCC with serializable snapshot isolation, arena-backed lock-free skiplists, durable memory-mapped journaling/replay, concurrent caches, and atomic primitives.' },
  { name: 'Parsing, compilers & verification', detail: 'Deterministic zero-copy parser combinators, on-demand lexing, GraphQL validation/execution, procedural macros, no_std portability, and Miri/differential verification.' },
];
