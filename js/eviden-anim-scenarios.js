/* Scenario data for eviden-anim.js. Grid cells: c1..c5 (columns) x r1..r3 (rows).
   Actions: ['send', from, to, {label, tone, icon, delay, dur}], ['stream', …, {count, gap}],
   ['link', a, b, {label, style}], ['badge', id, text, tone], ['glow', id], ['state', id, 'ok'|'deny'|'lock'|null],
   ['show', ids…], ['hide', ids…]. Rendered as the in-docs player and as MP4 (scripts/render-animations.mjs). */
(function () {
    'use strict';
    function o(label, tone, extra) { return Object.assign({ label: label }, tone ? { tone: tone } : null, extra); }
    function S(a, b, label, tone, extra) { return ['send', a, b, o(label, tone, extra)]; }
    function St(id, s) { return ['state', id, s]; }
    function B(id, text, tone) { return ['badge', id, text, tone]; }
    function G(id) { return ['glow', id]; }
    function L(a, b, label, style) { return ['link', a, b, { label: label, style: style }]; }
    function A(id, icon, label, pos, sub) { return { id: id, icon: icon, label: label, sub: sub, pos: pos }; }
    function Z(label, tone, from, to) { return { label: label, tone: tone, from: from, to: to, at: 0 }; }
    function step(at, caption) { return { at: at, caption: caption, do: [].slice.call(arguments, 2) }; }

    window.EVIDEN_ANIM = {
        kms: {
            name: 'Eviden KMS',
            scenarios: [
                {
                    id: 'centralize', title: 'Centralize keys', duration: 20,
                    zones: [Z('Your infrastructure', 'trusted', 'c2r1', 'c5r3')],
                    actors: [
                        A('admin', 'user', 'Security admin', 'c1r2'),
                        A('kms', 'server', 'Eviden KMS', 'c3r2'),
                        A('db', 'database', 'Key database', 'c3r3', 'keys stored wrapped'),
                        A('hsm', 'cpu', 'HSM', 'c5r3', 'Proteccio, Luna, Utimaco…'),
                        A('payroll', 'app', 'Payroll app', 'c5r1'),
                        A('lake', 'app', 'Data lake', 'c5r2')
                    ],
                    steps: [
                        step(0, 'A security admin creates keys from the Web UI or the Eviden CLI.',
                            L('admin', 'kms', 'Web UI / CLI'), S('admin', 'kms', 'Create AES-256 key', null, { icon: 'key' })),
                        step(4, 'The KMS wraps each key with a key that never leaves the HSM, then stores it.',
                            L('kms', 'hsm', 'PKCS#11'), G('hsm'), S('kms', 'db', 'wrapped key', 'cipher', { delay: 1 }), B('db', 'wrapped keys', 'cipher')),
                        step(8, 'Applications use keys by ID over KMIP, REST or PKCS#11.',
                            L('payroll', 'kms', 'KMIP'), L('lake', 'kms', 'REST'), S('payroll', 'kms', 'Encrypt(key-42, data)')),
                        step(12, 'Rotation and access rights are set once and apply everywhere.',
                            B('kms', 'key-42 rotated to v2', 'ok'), St('payroll', 'ok'), St('lake', 'ok')),
                        step(16, 'Revoke the key and every application loses access at once.',
                            B('kms', 'key-42 revoked', 'deny'), St('payroll', 'deny'), St('lake', 'deny'))
                    ]
                },
                {
                    id: 'scale', title: 'Encrypt at scale', duration: 18,
                    zones: [Z('Your side', 'trusted', 'c1r1', 'c3r3'), Z('Public cloud', 'untrusted', 'c5r1', 'c5r3')],
                    actors: [
                        A('app', 'app', 'Your application', 'c1r2', 'client-side library'),
                        A('kms', 'server', 'Eviden KMS', 'c3r1'),
                        A('store', 'database', 'Cloud storage', 'c5r2', 'S3, data lake…')
                    ],
                    steps: [
                        step(0, 'Your application holds the data; the Eviden KMS holds the keys.', L('app', 'kms', 'KMIP')),
                        step(3.5, 'The application fetches a data key once, not once per record.',
                            S('kms', 'app', 'data key', 'secret', { icon: 'key' })),
                        step(7, 'It encrypts records locally, with no round trip to the KMS for each one.',
                            B('app', 'AES-256-GCM, on the fly'), ['stream', 'app', 'store', o('ciphertext', 'cipher', { count: 3 })]),
                        step(11, 'Only ciphertext reaches the cloud; the key stays under your control.',
                            B('store', 'ciphertext only', 'cipher'), St('store', 'lock')),
                        step(14.5, 'Eviden factsheet: 5 million messages encrypted in 5 s on a 10-core server.', G('app'))
                    ]
                },
                {
                    id: 'hyok', title: 'Hold your own key', duration: 20,
                    zones: [Z('Your premises', 'trusted', 'c1r1', 'c1r3'), Z('Public cloud (AWS, Google, Microsoft)', 'untrusted', 'c3r1', 'c5r3')],
                    actors: [
                        A('kms', 'server', 'Eviden KMS', 'c1r2'),
                        A('svc', 'cloud', 'Cloud service', 'c4r2', 'S3, BigQuery, Gmail…'),
                        A('user', 'user', 'Cloud user', 'c5r1'),
                        A('cdata', 'database', 'Cloud data', 'c5r3', 'encrypted')
                    ],
                    steps: [
                        step(0, 'Your data lives in the cloud; your keys stay on your premises.',
                            L('svc', 'kms', 'XKS · EKM · CSE · DKE'), B('cdata', 'encrypted', 'cipher')),
                        step(4, 'To read data, the cloud service must ask your KMS to unwrap its key.',
                            S('user', 'svc', 'Open file'), S('svc', 'kms', 'unwrap request', 'cipher', { delay: 1.2 })),
                        step(8, 'Your KMS checks the request against your policy, then answers.',
                            G('kms'), S('kms', 'svc', 'unwrapped key', 'secret', { delay: 1 }), St('svc', 'ok')),
                        step(12, 'Every access lands in your audit log, not only the provider\'s.', B('kms', 'audit: unwrap by S3')),
                        step(15.5, 'Disable the key and the cloud can no longer decrypt anything.',
                            L('svc', 'kms', null, 'cut'), St('svc', 'deny'), B('cdata', 'unreadable', 'deny'))
                    ]
                },
                {
                    id: 'pki', title: 'Issue and revoke certificates', duration: 18,
                    actors: [
                        A('device', 'cpu', 'Device or server', 'c1r2'),
                        A('kms', 'server', 'Eviden KMS', 'c3r2', 'certificate authority'),
                        A('hsm', 'cpu', 'HSM', 'c3r3', 'CA private key'),
                        A('rp', 'app', 'Relying party', 'c5r2')
                    ],
                    steps: [
                        step(0, 'A device enrolls over EST or SCEP with a certificate request.',
                            S('device', 'kms', 'CSR (EST)', null, { icon: 'doc' })),
                        step(4, 'The KMS CA signs it; the CA key can stay in an HSM.',
                            L('kms', 'hsm'), G('kms'), S('kms', 'device', 'certificate', 'ok', { icon: 'cert', delay: 1 })),
                        step(8, 'The device proves its identity; the relying party checks it over OCSP.',
                            S('device', 'rp', 'TLS + certificate', null, { icon: 'cert' }), S('rp', 'kms', 'OCSP: valid?', null, { delay: 1.4 }),
                            S('kms', 'rp', 'good', 'ok', { delay: 2.6 }), St('rp', 'ok')),
                        step(13, 'Revoke the certificate: CRL and OCSP report it at once.',
                            B('kms', 'certificate revoked', 'deny'), S('rp', 'kms', 'OCSP: valid?'),
                            S('kms', 'rp', 'revoked', 'deny', { delay: 1.4 }), St('rp', 'deny'))
                    ]
                }
            ]
        },

        findex: {
            name: 'Findex Server',
            scenarios: [
                {
                    id: 'index', title: 'Build an encrypted index', duration: 18,
                    zones: [Z('Your side', 'trusted', 'c1r1', 'c2r3'), Z('Untrusted server', 'untrusted', 'c4r1', 'c5r3')],
                    actors: [
                        A('records', 'doc', 'Records', 'c1r1'),
                        A('app', 'app', 'Your application', 'c1r2', 'Findex client'),
                        A('kms', 'server', 'Eviden KMS', 'c1r3'),
                        A('findex', 'search', 'Findex Server', 'c4r2'),
                        A('redis', 'database', 'Redis', 'c5r3', 'index + datasets')
                    ],
                    steps: [
                        step(0, 'Records to protect: names, cities, departments…', S('records', 'app', 'Alice · Paris · HR')),
                        step(3.5, 'The application gets its index key from the Eviden KMS.',
                            S('kms', 'app', 'index key', 'secret', { icon: 'key' })),
                        step(7, 'Keywords become encrypted index entries, on the client side.', B('app', '"Alice" → 9f3a…'), G('app')),
                        step(10.5, 'Findex Server stores opaque entries: no keyword or identifier in clear.',
                            L('app', 'findex', 'REST'), ['stream', 'app', 'findex', o('9f3a…', 'cipher', { count: 3 })],
                            L('findex', 'redis'), B('redis', 'opaque entries', 'cipher')),
                        step(14.5, 'The records are stored encrypted too, under the same Index ID.',
                            S('app', 'findex', 'encrypted records', 'cipher'))
                    ]
                },
                {
                    id: 'search', title: 'Search without revealing', duration: 18,
                    zones: [Z('Untrusted server', 'untrusted', 'c4r1', 'c5r3')],
                    actors: [
                        A('analyst', 'user', 'Analyst', 'c1r1'),
                        A('app', 'app', 'Your application', 'c1r2', 'Findex client'),
                        A('findex', 'search', 'Findex Server', 'c4r2')
                    ],
                    steps: [
                        step(0, 'An analyst searches for "Alice".', S('analyst', 'app', 'search "Alice"')),
                        step(3.5, 'The client turns the keyword into a token: the server never sees "Alice".',
                            B('app', 'token 9f3a…'), S('app', 'findex', '9f3a…', 'cipher', { delay: 0.8 })),
                        step(7.5, 'The server returns matching entries without understanding them.',
                            G('findex'), S('findex', 'app', 'encrypted results', 'cipher')),
                        step(11, 'The client decrypts them locally and gets the matching records.', B('app', 'records #12, #87', 'ok')),
                        step(14.5, 'Findex factsheet: about 8 µs per search and 12 µs per insert.', G('findex'))
                    ]
                },
                {
                    id: 'share', title: 'Share an index', duration: 16,
                    actors: [
                        A('alice', 'user', 'Alice', 'c1r1', 'admin'),
                        A('bob', 'user', 'Bob', 'c1r2'),
                        A('carol', 'user', 'Carol', 'c1r3'),
                        A('findex', 'search', 'Findex Server', 'c4r2')
                    ],
                    steps: [
                        step(0, 'Alice creates Index ID 7 and becomes its admin.',
                            S('alice', 'findex', 'create index'), B('findex', 'Index 7 · admin: Alice')),
                        step(4, 'She grants Bob the reader role.', S('alice', 'findex', 'grant reader → Bob'), B('bob', 'reader', 'ok')),
                        step(8, 'Bob can search index 7.',
                            S('bob', 'findex', 'search'), S('findex', 'bob', 'encrypted results', 'cipher', { delay: 1.4 }), St('bob', 'ok')),
                        step(12, 'Carol has no permission on index 7: the server refuses.', S('carol', 'findex', 'search'), St('carol', 'deny'))
                    ]
                }
            ]
        },

        vm: {
            name: 'Eviden VM',
            scenarios: [
                {
                    id: 'protect', title: 'Protect data in use', duration: 18,
                    zones: [Z('Public cloud (AWS, Azure, GCP)', 'untrusted', 'c1r1', 'c5r3'), Z('Eviden VM · AMD SEV-SNP or Intel TDX', 'tee', 'c3r1', 'c4r3')],
                    actors: [
                        A('users', 'users', 'Your users', 'c1r2'),
                        A('app', 'app', 'Your application', 'c3r2', 'unchanged'),
                        A('mem', 'cpu', 'VM memory', 'c4r2'),
                        A('op', 'user', 'Cloud operator', 'c5r1', 'and hypervisor')
                    ],
                    steps: [
                        step(0, 'Your application runs unchanged inside an Eviden VM.', ['show', 'app', 'mem']),
                        step(3.5, 'Users send sensitive data over TLS.', S('users', 'app', 'patient record', 'secret')),
                        step(7, 'The CPU encrypts the VM memory with a key the cloud never sees.', B('mem', 'encrypted by the CPU', 'cipher'), G('mem')),
                        step(10.5, 'The cloud operator and hypervisor see only ciphertext.',
                            S('op', 'mem', 'memory dump'), S('mem', 'op', 'x8#f…', 'cipher', { delay: 1.4 }), St('op', 'deny')),
                        step(14.5, 'Files that must persist go to a LUKS folder bound to the VM\'s TPM.', B('app', 'encrypted folder (LUKS)'))
                    ]
                },
                {
                    id: 'verify', title: 'Snapshot, then verify', duration: 20,
                    zones: [Z('Eviden VM', 'tee', 'c4r1', 'c5r3')],
                    actors: [
                        A('cli', 'terminal', 'cosmian_vm CLI', 'c1r2', 'your laptop'),
                        A('agent', 'shield', 'cosmian_vm_agent', 'c4r2'),
                        A('tee', 'cpu', 'TEE', 'c5r1', 'SEV-SNP or TDX'),
                        A('tpm', 'cpu', 'TPM or vTPM', 'c5r3')
                    ],
                    steps: [
                        step(0, 'After installing your app, take a snapshot of the VM.',
                            S('cli', 'agent', 'snapshot'), S('agent', 'cli', 'snapshot.json', 'ok', { icon: 'doc', delay: 1.6 })),
                        step(4.5, 'The snapshot records the hash of every executable and config file.', B('cli', 'reference: IMA hashes')),
                        step(8.5, 'Later, the CLI asks the agent for fresh evidence.',
                            S('cli', 'agent', 'verify'), G('tee'), G('tpm'), S('agent', 'cli', 'TEE · TPM · IMA evidence', null, { icon: 'cert', delay: 1.6 })),
                        step(13, 'The evidence matches the snapshot: the VM is trusted.', St('agent', 'ok'), B('cli', 'verified', 'ok')),
                        step(16.5, 'Change one binary and its hash no longer matches: verification fails.',
                            B('agent', '/usr/bin/app modified', 'deny'), St('agent', 'deny'), B('cli', 'verification failed', 'deny'))
                    ]
                },
                {
                    id: 'kms', title: 'Run the KMS in a verified VM', duration: 18,
                    zones: [Z('Public cloud', 'untrusted', 'c2r1', 'c5r3'), Z('Eviden VM', 'tee', 'c3r1', 'c4r3')],
                    actors: [
                        A('cli', 'terminal', 'cosmian_vm CLI', 'c1r1', 'your laptop'),
                        A('apps', 'app', 'Your applications', 'c1r3'),
                        A('kms', 'server', 'Eviden KMS', 'c3r2', 'marketplace image'),
                        A('luks', 'lock', 'Encrypted folder', 'c4r3', 'LUKS, bound to the TPM'),
                        A('op', 'user', 'Cloud operator', 'c5r1')
                    ],
                    steps: [
                        step(0, 'Launch the Eviden KMS marketplace image: it runs inside an Eviden VM.', ['show', 'kms', 'luks']),
                        step(4, 'Before trusting it, verify the VM from your laptop.',
                            S('cli', 'kms', 'verify'), S('kms', 'cli', 'TEE · TPM · IMA evidence', null, { icon: 'cert', delay: 1.4 }), St('kms', 'ok')),
                        step(8, 'Keys in use sit in memory encrypted by the CPU.', B('kms', 'keys in encrypted memory', 'cipher')),
                        step(12, 'Applications call the KMS as usual, over KMIP or REST.', S('apps', 'kms', 'Encrypt')),
                        step(15, 'The cloud operator cannot read the keys.', S('op', 'kms', 'memory dump'), St('op', 'deny'))
                    ]
                }
            ]
        },

        ai: {
            name: 'Eviden AI',
            scenarios: [
                {
                    id: 'summarize', title: 'Summarize a confidential document', duration: 16,
                    zones: [Z('Public cloud', 'untrusted', 'c3r1', 'c5r3'), Z('Eviden VM', 'tee', 'c4r1', 'c4r3')],
                    actors: [
                        A('emp', 'user', 'Employee', 'c1r2'),
                        A('runner', 'sparkles', 'AI Runner', 'c4r2', 'model inside the VM'),
                        A('op', 'user', 'Cloud operator', 'c5r1')
                    ],
                    steps: [
                        step(0, 'An employee sends a confidential report to Eviden AI over HTTPS.',
                            S('emp', 'runner', 'report.pdf', 'secret', { icon: 'doc' })),
                        step(4, 'The model runs inside an Eviden VM, whose memory the CPU encrypts.', G('runner'), B('runner', '/summarize')),
                        step(8, 'The summary goes back to the employee only.', S('runner', 'emp', 'summary', 'ok', { icon: 'doc' })),
                        step(11.5, 'The cloud operator sees neither the prompt nor the answer.',
                            S('op', 'runner', 'inspect memory'), S('runner', 'op', 'ciphertext', 'cipher', { delay: 1.4 }), St('op', 'deny'))
                    ]
                },
                {
                    id: 'rag', title: 'Ask your documents (RAG)', duration: 18,
                    zones: [Z('Eviden VM', 'tee', 'c4r1', 'c5r3')],
                    actors: [
                        A('emp', 'user', 'Employee', 'c1r2'),
                        A('runner', 'sparkles', 'AI Runner', 'c4r2'),
                        A('refs', 'database', 'Vector DB', 'c5r3', 'your references')
                    ],
                    steps: [
                        step(0, 'Upload reference documents once: PDF, DOCX or EPUB.',
                            S('emp', 'runner', 'policies.pdf', 'secret', { icon: 'doc' }), S('runner', 'refs', 'embeddings', null, { delay: 1.4 })),
                        step(4.5, 'Ask a question in plain language.', S('emp', 'runner', 'Travel policy for Japan?', 'secret')),
                        step(8.5, 'The runner retrieves the relevant passages from your references.', S('refs', 'runner', 'passages'), G('refs')),
                        step(12.5, 'It answers with that context; your data stays in the VM.', S('runner', 'emp', 'answer + sources', 'ok'))
                    ]
                },
                {
                    id: 'verify', title: 'Verify before you send', duration: 14,
                    zones: [Z('Eviden VM', 'tee', 'c4r1', 'c4r3')],
                    actors: [
                        A('client', 'terminal', 'Client', 'c1r2', 'with cosmian_vm CLI'),
                        A('runner', 'sparkles', 'AI Runner', 'c4r2')
                    ],
                    steps: [
                        step(0, 'Before sending data, the client checks the AI Runner\'s VM.', S('client', 'runner', 'verify')),
                        step(3.5, 'The VM returns hardware and software evidence.',
                            S('runner', 'client', 'TEE · TPM · IMA evidence', null, { icon: 'cert' })),
                        step(7, 'It matches the reference snapshot: the runner is trusted.', St('runner', 'ok'), B('client', 'VM verified', 'ok')),
                        step(10, 'Only then does the client send its prompt.', S('client', 'runner', 'prompt', 'secret'))
                    ]
                }
            ]
        },

        enclave: {
            name: 'Eviden Enclave',
            scenarios: [
                {
                    // 19 s, not 18: the last step (15.5 s) needs 3 s before the end.
                    id: 'deploy', title: 'Deploy confidential code', duration: 19,
                    zones: [Z('Untrusted host (cloud or third party)', 'untrusted', 'c3r1', 'c5r3'), Z('Intel SGX enclave', 'tee', 'c4r2', 'c4r2')],
                    actors: [
                        A('owner', 'user', 'Code owner', 'c1r2', 'your laptop'),
                        A('enclave', 'cpu', 'Eviden Enclave', 'c4r2', 'Intel SGX + Gramine'),
                        A('host', 'user', 'Host admin', 'c5r1')
                    ],
                    steps: [
                        step(0, 'The code owner encrypts each Python file with a random key.', B('owner', 'XSalsa20-Poly1305')),
                        step(4, 'The encrypted code goes to the enclave; the host only sees ciphertext.',
                            S('owner', 'enclave', 'encrypted app.py', 'cipher', { icon: 'doc' })),
                        step(8, 'The enclave proves what it runs: an SGX quote with its MRENCLAVE hash.',
                            G('enclave'), S('enclave', 'owner', 'SGX quote · MRENCLAVE', null, { icon: 'cert', delay: 0.6 })),
                        step(12, 'The quote checks out: the owner sends the code key to the enclave.',
                            St('owner', 'ok'), S('owner', 'enclave', 'code key', 'secret', { icon: 'key' }), B('enclave', 'code decrypted inside', 'ok')),
                        step(15.5, 'The host admin sees neither the code nor its data.', ['show', 'host'], St('host', 'deny'))
                    ]
                },
                {
                    id: 'ratls', title: 'Attest, then connect (RA-TLS)', duration: 16,
                    zones: [Z('Untrusted host', 'untrusted', 'c3r1', 'c5r3'), Z('Intel SGX enclave', 'tee', 'c4r2', 'c4r2')],
                    actors: [
                        A('client', 'app', 'Client app', 'c1r2'),
                        A('enclave', 'cpu', 'Eviden Enclave', 'c4r2')
                    ],
                    steps: [
                        step(0, 'A client first fetches the enclave\'s TLS certificate.',
                            S('client', 'enclave', 'get certificate'), S('enclave', 'client', 'RA-TLS certificate', null, { icon: 'cert', delay: 1.4 })),
                        step(4, 'The SGX quote inside it is checked against Intel\'s chain and MRENCLAVE.',
                            B('client', 'quote valid · MRENCLAVE ok', 'ok')),
                        step(8, 'The certificate is pinned: TLS ends inside the enclave.', L('client', 'enclave', 'TLS (pinned)', 'secure')),
                        step(12, 'Requests and responses stay encrypted past the host.',
                            S('client', 'enclave', 'request', 'secret'), S('enclave', 'client', 'response', 'secret', { delay: 1.6 }))
                    ]
                },
                {
                    id: 'seal', title: 'Send data only the enclave can read', duration: 14,
                    zones: [Z('Untrusted host', 'untrusted', 'c3r1', 'c5r3'), Z('Intel SGX enclave', 'tee', 'c5r2', 'c5r2')],
                    actors: [
                        A('partner', 'app', 'Third party', 'c1r2', 'no direct TLS'),
                        A('relay', 'server', 'Proxy or queue', 'c3r2'),
                        A('enclave', 'cpu', 'Eviden Enclave', 'c5r2')
                    ],
                    steps: [
                        step(0, 'A third party cannot open a TLS channel to the enclave directly.', ['show', 'partner', 'relay', 'enclave']),
                        step(3.5, 'It seals data with the enclave\'s public key, published in its quote.', B('partner', 'NaCl sealed box')),
                        step(7.5, 'Relays in between forward ciphertext they cannot open.',
                            S('partner', 'relay', 'sealed data', 'cipher'), S('relay', 'enclave', 'sealed data', 'cipher', { delay: 1.4 }), St('relay', 'lock')),
                        step(11, 'Only the enclave holds the private key and reads the data.', B('enclave', '/key/enclave.key'), St('enclave', 'ok'))
                    ]
                }
            ]
        },

        auth: {
            name: 'Authentication Verifier',
            scenarios: [
                {
                    id: 'login', title: 'One login, many methods', duration: 18,
                    actors: [
                        A('user', 'user', 'Alice', 'c1r2'),
                        A('verifier', 'shield', 'Authentication Verifier', 'c3r2'),
                        A('api', 'app', 'Your API', 'c5r2')
                    ],
                    steps: [
                        step(0, 'Alice signs in with a password and TOTP, a certificate, or company SSO.', S('user', 'verifier', 'password + TOTP')),
                        step(4, 'The verifier checks the credentials: Argon2id hashes, RFC 6238 codes.',
                            G('verifier'), S('verifier', 'user', 'session cookie', 'ok', { icon: 'id', delay: 1 })),
                        step(8, 'Each call to your API carries that session cookie.', S('user', 'api', 'GET /data + cookie')),
                        step(11.5, 'Your API asks the verifier to validate the session.',
                            S('api', 'verifier', 'validate'), S('verifier', 'api', 'alice · realm acme', 'ok', { delay: 1.4 }), St('api', 'ok')),
                        step(15, 'The same flow works with OIDC tokens, mTLS certificates and SAML.', B('verifier', 'password · JWT · mTLS · SAML'))
                    ]
                },
                {
                    id: 'machines', title: 'Machine identities', duration: 16,
                    actors: [
                        A('pod', 'box', 'Workload', 'c1r1', 'Kubernetes pod'),
                        A('job', 'app', 'Batch job', 'c1r3', 'AppRole'),
                        A('verifier', 'shield', 'Authentication Verifier', 'c3r2'),
                        A('api', 'app', 'Your API', 'c5r2')
                    ],
                    steps: [
                        step(0, 'Workloads have no password: a pod presents its service-account token…',
                            S('pod', 'verifier', 'service-account JWT', null, { icon: 'id' })),
                        step(4, '…and a batch job uses AppRole credentials.', S('job', 'verifier', 'role_id + secret_id', null, { icon: 'key' })),
                        step(8, 'The verifier returns an app token to each.',
                            S('verifier', 'pod', 'app token', 'ok'), S('verifier', 'job', 'app token', 'ok', { delay: 0.4 })),
                        step(12, 'Your API validates the token with the verifier before serving.',
                            S('pod', 'api', 'request + token'), S('api', 'verifier', 'validate', null, { delay: 1.2 }), St('pod', 'ok'))
                    ]
                },
                {
                    id: 'logout', title: 'Log out everywhere', duration: 16,
                    actors: [
                        A('laptop', 'app', 'Alice\'s laptop', 'c1r1', 'password session'),
                        A('phone', 'app', 'Alice\'s phone', 'c1r3', 'certificate session'),
                        A('api', 'app', 'Your API', 'c3r2'),
                        A('verifier', 'shield', 'Authentication Verifier', 'c5r2')
                    ],
                    steps: [
                        step(0, 'Alice is signed in on two devices, with two methods.', B('laptop', 'session A'), B('phone', 'session B')),
                        step(4, 'After suspicious activity, your API lists her sessions across methods.',
                            S('api', 'verifier', 'list sessions'), S('verifier', 'api', 'A, B', null, { delay: 1.4 })),
                        step(8, 'It revokes every session except the current one.', S('api', 'verifier', 'DELETE session B', 'deny')),
                        step(12, 'Her phone gets 401 on its next request.', S('phone', 'api', 'request'), St('phone', 'deny'))
                    ]
                }
            ]
        },

        covercrypt: {
            name: 'Covercrypt',
            scenarios: [
                {
                    id: 'encrypt', title: 'Encrypt once, with attributes', duration: 16,
                    actors: [
                        A('kms', 'server', 'Eviden KMS', 'c3r1', 'master keys'),
                        A('owner', 'user', 'Data owner', 'c1r2'),
                        A('store', 'database', 'Anywhere', 'c5r2', 'cloud, data lake…')
                    ],
                    steps: [
                        step(0, 'The data owner gets the public master key from the Eviden KMS.',
                            S('kms', 'owner', 'public master key', null, { icon: 'key' })),
                        step(4, 'One file, one policy: Department::HR && Security Level::Confidential.', B('owner', 'HR && Confidential')),
                        step(8, 'Covercrypt encrypts once; hybrid attributes add ML-KEM (Kyber).', S('owner', 'store', 'ciphertext', 'cipher')),
                        step(12, 'Store or share it anywhere: the policy travels with the ciphertext.', B('store', 'policy embedded', 'cipher'))
                    ]
                },
                {
                    id: 'access', title: 'Keys follow access rights', duration: 18,
                    actors: [
                        A('kms', 'server', 'Eviden KMS', 'c3r1'),
                        A('alice', 'user', 'Alice', 'c1r2', 'HR · Confidential'),
                        A('bob', 'user', 'Bob', 'c1r3', 'MKG · Protected'),
                        A('store', 'database', 'Shared storage', 'c5r2')
                    ],
                    steps: [
                        step(0, 'The KMS gives each user a key that carries their access rights.',
                            S('kms', 'alice', 'user key', 'secret', { icon: 'key' }), S('kms', 'bob', 'user key', 'secret', { icon: 'key', delay: 0.4 }),
                            B('store', 'HR && Confidential', 'cipher')),
                        step(4, 'Alice (HR, Confidential) fetches the file…', S('store', 'alice', 'ciphertext', 'cipher')),
                        step(7.5, '…and decrypts it: her rights match the policy.', St('alice', 'ok')),
                        step(11, 'Bob (Marketing, Protected) gets the same ciphertext…', S('store', 'bob', 'ciphertext', 'cipher')),
                        step(14.5, '…and cannot decrypt it. No key exchange or re-encryption needed.', St('bob', 'deny'))
                    ]
                },
                {
                    id: 'rekey', title: 'Rotate and revoke', duration: 18,
                    actors: [
                        A('kms', 'server', 'Eviden KMS', 'c3r1'),
                        A('alice', 'user', 'Alice', 'c1r2', 'HR, active key'),
                        A('leaked', 'user', 'Leaked old key', 'c1r3'),
                        A('store', 'database', 'Shared storage', 'c5r2')
                    ],
                    steps: [
                        step(0, 'An HR key has leaked: rekey Department::HR in the KMS.', G('kms'), B('kms', 'rekey HR')),
                        step(4, 'Active user keys, like Alice\'s, are refreshed automatically.',
                            S('kms', 'alice', 'refreshed key', 'secret', { icon: 'key' })),
                        step(8, 'New HR files are encrypted under the new keys.', B('store', 'new HR files', 'cipher')),
                        step(11.5, 'Alice reads them; the leaked key cannot.',
                            S('store', 'alice', 'ciphertext', 'cipher'), St('alice', 'ok'),
                            S('store', 'leaked', 'ciphertext', 'cipher', { delay: 0.4 }), St('leaked', 'deny')),
                        step(15, 'Prune HR to also drop access to old files with old keys.', B('kms', 'prune HR'))
                    ]
                }
            ]
        }
    };
})();
