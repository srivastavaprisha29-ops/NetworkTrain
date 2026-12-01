# NetworkTrain validation matrix

Reference targets (not a claim of full compliance):

| Area | Reference | Scope |
|---|---|---|
| Internet checksum | RFC 1071 | Published 16-bit word example |
| IPv4 | RFC 791 | Header checksum, TTL, fragmentation alignment |
| TCP | RFC 9293 | Sequence arithmetic only |
| Ethernet CRC | CRC-32/ISO-HDLC | 123456789 check vector |
| Classic PCAP | libpcap savefile format | Empty capture header |

Run `node --test tests/*.test.mjs`.

Not yet validated: external Wireshark decoding, ns-3 comparison, real ICMP, full TCP state machine, IEEE STP, browser end-to-end behavior. Existing simulations are educational approximations. Passing unit tests does not establish protocol conformance.
