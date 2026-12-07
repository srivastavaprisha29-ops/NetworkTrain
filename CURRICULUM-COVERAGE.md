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
