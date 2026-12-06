---
course: CNDS
tags: [cnds, overview]
---

# CNDS – Overview

Computer Networks and Distributed Systems, HS26, UZH (Prof. Dr. Burkhard Stiller, CSG).
Part I: Computer Networks · Part II: Distributed Systems · Part III: Security.

Book chapters and pages: [[CNDS - Book Index]]

## Lecture notes
| Week | Note | Summary |
|---|---|---|
| 01 | [[L01 - Networks, Architectures, Services, and Protocols]] | What a computer network is (components, data vs. signal, PAN–GAN, standardization) and how it is structured: OSI reference model, SAP/CEP/PDU/SDU, service vs. protocol, service primitives and types, Internet architecture. |
| 02 | [[L02 - Basic Concepts - Links, Multiplexing, Physical Media and Modulation]] | Point-to-point links and topologies, multiplexing (SDM/FDM/TDM/CDM), circuit vs. packet switching, physical-layer formulas (delay, baud/data rate, bit length, path capacity), Nyquist/Shannon, media (twisted pair, coax, fiber), PSTN and DTE/DCE, modulation (ASK/FSK/PSK, QPSK/QAM), ADSL and cable. |
| 03 | [[L03 - Basic Reliability Concepts]] | Making unreliable links reliable: line codes and clock recovery, framing (sentinel/counter/clock, bit and character stuffing, PPP), flow control (XON/XOFF, stop-and-wait/IRQ, sliding and jumping windows, credits, rate-based pacing), error control (sequence numbers, ACK/NACK types, Go-Back-N vs. selective repeat), parity, CRC and FEC. |
| 04 | [[L04 - Shared Direct Links]] | Sharing one medium among many stations: static vs. dynamic allocation, pure/slotted ALOHA (throughput derivations), CSMA variants, CSMA/CD (minimum frame length, binary exponential backoff, β), Ethernet (frame format, MAC addresses, hubs vs. switches, Fast/Gigabit/10G/100G), token ring and FDDI (timed token, claim frames). |
| 05 | [[L05 - Packet Switching and Internetworking]] | Circuit/message/virtual-circuit/datagram switching, interconnection devices per layer (repeater, hub, bridge/switch with backward learning, router), spanning tree algorithm, IPv4/IPv6 headers, classful vs. CIDR addressing and longest-prefix match, ARP/DHCP/ICMP, routing (static, flooding, Bellman-Ford, Dijkstra, distance vector vs. link state), autonomous systems and BGP. |
| 07 | [[L07 - End-to-end Protocols]] | The transport layer: end-to-end vs. hop-by-hop services, ports and addressing, UDP (header, pseudo-header checksum), TCP (header, 3-way handshake, teardown FSM and TIME_WAIT, Go-Back-N/SACK, Jacobson/Karels timeout, sliding-window flow control), congestion collapse and control (feedback loop, ECN, optimal window b·2d, slow start, AIMD, Tahoe/Reno), BDP and wrap-around, sockets, new protocols (QUIC, MPTCP, Homa). |
| 08 | [[L08 - Applications and Distributed Systems]] | M08 + M09. Applications: e-mail (UA/MTA, SMTP dialog, envelope/header/body, POP3 vs. IMAP and its states, MIME types and base64/quoted-printable), DNS (hierarchical name space, zones, resource records, name servers, recursive vs. iterative resolution, caching/TTL, message format, DNSSEC), WWW (URLs, HTTP methods/messages/status codes, persistent connections, caching, cookies, HTTPS, HTML). Distributed systems: definition, examples, six key challenges (8 transparencies, failure classes, scalability techniques), multiprocessors vs. multicomputers, DOS vs. NOS vs. middleware, network interaction types. |
