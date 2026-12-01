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

Verified on commit `0c5060642e45d185c30ac00edc820db32b7596c0`: [90 engine regression tests](https://github.com/srivastavaprisha29-ops/NetworkTrain/actions/runs/46719845012) and [independent TShark decoding](https://github.com/srivastavaprisha29-ops/NetworkTrain/actions/runs/46719845031) of one Ethernet/IPv4/UDP capture, including addresses, ports, payload and both checksums. Earlier [22 Chromium smoke tests](https://github.com/srivastavaprisha29-ops/NetworkTrain/actions/runs/46649612359) passed at desktop and mobile viewport sizes.

Not yet validated: broader external protocol captures, ns-3 comparison, real ICMP, full TCP state machine, IEEE STP, comprehensive browser end-to-end behavior. Existing simulations are educational approximations. Passing unit tests does not establish protocol conformance.
