# NetworkTrain

An interactive networking lab for following packets and signals through the seven OSI layers. Select a layer and scenario, then drag the packet, scroll, or jump to a stage. The packet inspector shows the fields for that stage, and **Definitions** links networking terms to worked explanations.

[Open NetworkTrain](https://srivastavaprisha29-ops.github.io/NetworkTrain/) · [Fundamentals workspace](https://srivastavaprisha29-ops.github.io/NetworkTrain/fundamentals.html)

The fundamentals workspace includes seven layer workspaces, 28 topics, 13 selectable protocol panels, six header inspectors and eight configurable numerical exercise types. See [curriculum coverage](CURRICULUM-COVERAGE.md) for source review scope.

## Explore the labs

| Layer | Examples |
| --- | --- |
| Physical | NRZI, bipolar AMI, serialization and propagation |
| Data Link | Ethernet framing and switching, Stop-and-Wait, Go-Back-N and Selective Repeat |
| Network | IPv4 forwarding, ARP, fragmentation, switching and routing protocols |
| Transport | TCP setup, data, loss recovery and close, plus UDP headers and checksums |
| Session | Dialogue setup, checkpoints and resumption |
| Presentation | Serialization, encoding, compression and encryption |
| Application | Client/server behavior, DHCP, DNS, HTTP, and the Open a website walkthrough |

Start with **L7 Application → Open a website** to connect DHCP, DNS, TCP and HTTP in one exchange. For router internals, open **L3 Network → Router map**.

## Run locally

Serve the repository root with Python or another static file server. No package installation is required.

```sh
python3 -m http.server 8000
```

Open <http://localhost:8000/>.

## Source layout

| File | Responsibility |
| --- | --- |
| `index.html` | Interface markup and asset loading |
| `styles.css` | Grayscale theme and responsive layouts |
| `labs.js` | OSI layers, scenario data, packet exchanges and topology |
| `lessons.js` | Worked examples, explanations and glossary terms |
| `app.js` | Canvas rendering, stage navigation, inspector and glossary UI |

## Interactive laboratories

Open [the laboratory directory](laboratories.html) for 21 labs, including the original ten: event simulation, packet inspection, topology, routing, TCP congestion, transport comparison, numericals, adaptive practice, diagnostics and fault injection.

## Validation

Run engine tests with `node --test tests/*.test.mjs`. For browser tests install `@playwright/test@1.51.1`, run `npx playwright install chromium`, then `npx playwright test`. See [VALIDATION.md](VALIDATION.md) for scope and limitations.

## Static deployment

The Pages workflow stages all root HTML, CSS, JS and MJS files. GitHub Pages must be configured to use GitHub Actions. Public deployment URL: https://srivastavaprisha29-ops.github.io/NetworkTrain/. GitHub Actions reported successful deployment of merge commit `4e1ede0`; independent live-browser verification remains outstanding. No application login is required by the static labs. The legacy hosted version is separate.

The educational models are simplified and do not claim full protocol conformance.

## Expanded application and transport curriculum

The curriculum branch adds eleven laboratory pages (21 total), including UDP, TCP headers, lifecycle, flow control, reliability, timing, client-server scheduling, DNS, DHCP, HTTP and the integrated packet journey. Open `laboratories.html` from the static site. The journey exports a classic Ethernet PCAP of routed DNS, ARP and TCP traffic; DHCP messages are displayed separately. All services are offline educational models, not live sockets. TCP is ordered and loss-free in the integrated journey, with synthetic capture timestamps and no TLS. Run `node --test tests/*.test.mjs` and the documented Playwright suite; independent capture validation uses tshark in CI. Release readiness requires all checks on the final commit and production deployment verification.
