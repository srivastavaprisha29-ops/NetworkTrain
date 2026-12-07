# Curriculum coverage audit (incremental)

Source inspected: Transport Layer 1 - UDP(2).pptx, slides 4–6 and 28–32, and supplied UDP presentation excerpts on encapsulation and queues. Original explanations, not reproduced slides.

| Concept | Implementation |
|---|---|
| Process-to-process addressing | Ports and sockets topic; delivery experiment |
| Connectionless service | UDP topic and lab |
| Flow/error/congestion control distinctions | UDP and TCP topics; expand explicit UDP limitations |
| Encapsulation/decapsulation | Integrated journey; dedicated conceptual comparison still needed |
| Multiplexing/demultiplexing | Ports and sockets; destination port experiment |
| Receive queues | Delivery experiment, bounded queue |

Accuracy clarification: queue overflow need not generate ICMP Port Unreachable; absent listening socket may generate it. The experiment is a simplified receiver model, not an OS socket implementation.

Other presentations and complete slide-by-slide audit remain pending. No claim of full source coverage.

## Application-layer source review

| Source inspected | Concepts mapped | Remaining limitations |
|---|---|---|
| CNP_Chap-18_DHCP_L14(2).pptx slides 2–5, 12–15, 23–32 | Four configuration values, static/dynamic allocation, relay, ports, fields, client states, lease timers | Reservation and relay forwarding not simulated end-to-end |
| CNP_Chap-19_DNS_L13 (1)(1).pptx slides 2–5, 34–39, 42–43 | Distributed naming, registrar, recursive/iterative lookup, PTR, caching | Referral trace is synthetic; no live DNS |
| HTTP - 2025 (2).ppt excerpts on messages, status, conditions and persistence | Request/response, status classes, conditional requests, connection reuse | If-Modified-Since explained, not implemented in HTTP engine |

UDP encapsulation and lack of built-in flow/congestion control now explicitly explained. Source excerpts inspected, not exhaustive slide-by-slide certification. Technical clarifications distinguish DHCP relay address from default router and HTTP 304 from ordinary redirects.
