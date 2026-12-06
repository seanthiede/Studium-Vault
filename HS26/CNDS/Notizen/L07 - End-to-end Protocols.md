---
course: CNDS
week: 7
sources:
  - "[[M07-1up.pdf]]"
  - "[[HS26_CNDS_Exercise_07.pdf]]"
  - "Book, Sec. 6.1.2–6.1.3, 6.2.1–6.2.4, 6.2.6 (end), 6.3.1–6.3.3, 6.4.1, 6.5.1–6.5.11"
tags: [cnds]
---

# L07 – End-to-end Protocols

## Overview
Week 7 (module M07, "End-to-end Protocols") climbs from the network layer to the **transport layer (Layer 4)**. IP from [[L05 - Packet Switching and Internetworking]] only delivers packets on a best-effort basis: it loses, reorders and duplicates them, and it delays them by arbitrary amounts. The transport layer runs only in the **end systems**. It turns this unreliable host-to-host service into what applications actually need: communication between **processes** (ports), and for TCP a **reliable, ordered byte stream**. The lecture presents the two Internet transport protocols, **UDP** (connectionless, minimal) and **TCP** (connection setup and teardown, header, retransmission timers, flow control). Its largest topic is **congestion control**: why end-to-end retransmissions can make the Internet collapse, and how TCP prevents this with slow start and AIMD. It ends with the **socket API** that programs use to reach the transport layer and a look at newer transport protocols. This matters because almost all Internet traffic runs over TCP. Its behavior largely determines how the whole Internet behaves under load.

> [!warning] Exercise sheet does not match this module
> The exercise sheet in `Quellen/Week07/` is **E7 – "Applications and Mechanisms"** (application-layer protocols, MIME, e-mail spoofing, DNS, HTTP, URLs). That is the topic of module **M08**, which is in `Quellen/Week08/`. It does not cover the M07 content (UDP, TCP, congestion control, sockets). So the sheet could not guide which topics get extra depth. Instead, depth and the "Check Your Understanding" questions follow the emphasis of the M07 slides. The sheet will become relevant for the M08 note. Its tasks are neither solved nor used here.

> [!warning] Slides with figures
> Some slides are mostly figures whose content could not be extracted: M07-22 ("Congestion Effects", no text at all), the "Prevention approaches" part of M07-23, and the diagrams on M07-26/27 and M07-29. Where possible, the explanation comes from the matching book figures (Fig. 6-19, 6-44 to 6-47). Several Greek symbols in the formulas on M07-19 were also lost during extraction (see Sec. 10.3).

---

## Key Concepts

### 1. Objectives and topics (M07-2)
- Understand that **end systems have a different view** of the communication network than the nodes inside it.
- Present the **two key transport protocols** of the Internet (UDP and TCP).
- Learn which **negative impacts the end-to-end view has** (congestion), and which countermeasures exist.
- Look at a simple **communication implementation** (sockets).

Topics: end-to-end characteristics · UDP and TCP · congestion control · implementations and sockets.

---

### 2. End-to-end characteristics

#### 2.1 Hop-by-hop vs. end-to-end services (M07-3)
The **underlying best-effort network** (IP) can do all of the following to a message:
- **drop** it,
- **re-order** messages,
- deliver **duplicate copies** of a message,
- limit messages to some **finite size**,
- deliver messages after an **arbitrarily long delay**.

Applications, on the other hand, typically want these **common end-to-end services**:
- **guaranteed** message delivery,
- delivery **in the same order** as sent,
- **at most one copy** of each message,
- support for **arbitrarily large** messages,
- **flow control**: the receiver can slow down the sender,
- support for **multiple application processes** on each host.

The transport layer's job is to bridge this gap. Each item in the second list repairs an item in the first: sequence numbers fix reordering and duplicates, retransmissions fix drops, segmentation fixes the size limit, ports add multiplexing.

The book phrases the same idea *(Book, Sec. 6.1.2, p. 498)*: the network service models real networks "warts and all" and is therefore unreliable. The connection-oriented transport service is meant to **hide these imperfections**. Two processes on different machines can then act as if they were connected by a perfect UNIX pipe. A second difference: the network service is used only by transport entities, while **many programmers use the transport primitives directly**. So the transport interface must be convenient to use.

**Terminology** *(Book, Sec. 6.1.2, p. 499)*: a message exchanged between transport entities is called a **segment** (older term: **TPDU**, Transport Protocol Data Unit). Segments are carried in **packets** (network layer), and packets are carried in **frames** (data link layer).

#### 2.2 Transport vs. link layer protocols (M07-4)

| Link layer protocols | Transport protocols |
|---|---|
| Entities are connected via a **single point-to-point link** | Entities **do not reside in neighbor systems** |
| Mostly **fixed and small RTTs** (round-trip times) | Mainly **variable and much larger RTTs**, so a **larger bandwidth-delay product** |
| **No change of packet sequence** | **Ordered delivery not guaranteed** |
| The **link** limits the sending rate | A **bottleneck may exist on any intermediate link** |

The book explains why these environmental differences matter *(Book, Sec. 6.2, pp. 507–509)*:
1. **Addressing:** on a point-to-point link each outgoing line leads to exactly one partner. At the transport layer the destination must be **addressed explicitly**.
2. **Connection establishment:** over a wire "the other end is always there". Across a network, setting up a connection is complicated (see Sec. 3).
3. **Storage in the network:** this is the most annoying difference. A packet sent over a wire either arrives or is lost. In a datagram network it can "go into hiding" and **reappear much later**, after newer packets, or be duplicated. Special protocols are needed so that such **delayed duplicates** do no harm.
4. **Buffering and flow control:** these are needed in both layers. But a host has a large and changing number of connections whose bandwidth fluctuates. So dedicating fixed buffers to each connection, as some link protocols do, is unattractive.

#### 2.3 Why have error control at both layers? The end-to-end argument
The transport layer uses the same tools as the link layer from [[L03 - Basic Reliability Concepts]]: checksums, sequence numbers, ARQ and sliding windows. Why is this not wasteful duplication? *(Book, Sec. 6.2.4, pp. 522–523)*
- **Difference in function:** the link checksum protects a frame only **while it crosses one link**. The transport checksum protects a segment along the **whole path**. Saltzer et al. describe packets that were corrupted **inside a router**. Every link check passed, yet the data arrived corrupted.
- This led to the **end-to-end argument**: the **end-to-end check is essential for correctness**. Link-layer checks are **not essential but valuable for performance**, because without them a corrupted packet would travel the whole path for nothing.
- **Difference in degree:** a wireless link usually has room for at most one frame "in flight", so stop-and-wait is enough (802.11 uses it). A TCP connection across the US at 1 Mbit/s with 100 ms RTT already stores 200 kbit in flight. Stop-and-wait would limit it to 5 segments/s, so **large sliding windows** are necessary.

A related point *(Book, Sec. 6.2.6, p. 530)*: "recovery from a layer N crash can only be done by layer N + 1". Even a transport-layer ACK does not prove that the remote *application* has finished its work (e.g., updated a database). A truly end-to-end acknowledgement is probably impossible.

---

### 3. Connections and their reliability

#### 3.1 Transport layer latencies (M07-5)
A connection-oriented transport service is used with **service primitives** (see [[L01 - Networks, Architectures, Services, and Protocols]]) at the two Transport Service Access Points:

```mermaid
sequenceDiagram
    participant A as Initiator (TSAP)
    participant B as Responder (TSAP)
    Note over A,B: Connection setup latency
    A->>B: T-Connect.req → T-Connect.ind
    B->>A: T-Connect.rsp → T-Connect.cnf
    Note over A,B: Transmission delay
    A->>B: T-Data.req → T-Data.ind
    Note over A,B: Connection tear-down latency
    A->>B: T-Disconnect.req → T-Disconnect.ind
```

The slide names three latencies:
- **Connection setup latency:** from `T-Connect.req` until `T-Connect.cnf`. At least one round trip passes before data can flow.
- **Transmission delay** of the data itself.
- **Connection tear-down latency.**

The book uses a minimal set of five primitives for a simple transport service *(Book, Sec. 6.1.2, pp. 498–500, Fig. 6-2)*: **LISTEN** (block until someone connects), **CONNECT** (sends a CONNECTION REQUEST), **SEND** (sends DATA), **RECEIVE** (block until DATA arrives), **DISCONNECT** (sends a DISCONNECTION REQUEST). All acknowledgements, timers and retransmissions are handled by the transport entities and are **invisible to the transport user**. For the user, a connection is just a reliable bit pipe. Release can be **asymmetric** (one DISCONNECT ends everything) or **symmetric** (each direction is closed separately; the connection ends when both sides have done a DISCONNECT).

#### 3.2 Loss of a connect request and the three-way handshake (M07-6)
The slide shows what can go wrong with a two-message setup (CR = Connection Request, CC = Connection Confirm, DT = Data). The initiator sends CR, the responder answers with CC and considers the connection open. But if the CR, the CC or data are lost, or an **old** CR arrives, the two sides disagree about whether a connection exists. Data sent into this situation ("?") may be lost.

The solution is the **three-way handshake**:
- The connection counts as established only after **CR and CC have both been acknowledged**.
- This **requires one additional message** (the final ACK).

```mermaid
sequenceDiagram
    participant A as Initiator
    participant B as Responder
    A->>B: CR (T-Connect.req → .ind)
    B->>A: CC (T-Connect.rsp → .cnf)
    A->>B: ACK
    Note over A,B: Connection established
```

#### 3.3 Why it is hard: delayed duplicates *(Book, Sec. 6.2.2, pp. 512–517)*
The book gives a "nightmare" scenario. A user tells a bank to transfer money. The packets take a detour, the sender times out and resends, the second copy arrives quickly, and the connection is released. Later the **original packets come out of hiding** and ask the bank to open a new connection and transfer the money again. The bank cannot tell they are duplicates.

Approaches the book discusses:
1. **Throwaway transport addresses** (a new port every time): duplicates find no process. But this makes it hard to connect to a process in the first place.
2. **Unique connection identifiers** stored in a table of obsolete connections: this needs history to be kept **forever**, and the history is lost when a machine crashes.
3. **Bound the packet lifetime** (the approach used in practice). Three ways to do this: restricted network design, a **hop counter** in each packet (IP's TTL), or **timestamps** (needs synchronized clocks). A period $T$, a small multiple of the maximum packet lifetime, is introduced. After waiting $T$, no packet *and no acknowledgement* of it can still exist. For the Internet, the maximum packet lifetime is (somewhat arbitrarily) **120 s**.

Once lifetimes are bounded, **sequence numbers that are not reused within $T$** solve the problem (Tomlinson 1975). For the initial sequence number, each host has a **time-of-day clock** that keeps running even when the host crashes. The low-order $k$ bits of the clock become the **initial sequence number (ISN)**. So every connection starts at a different number. Segments must never use a sequence number from the **forbidden region**, the numbers the clock will hand out within the next $T$. Otherwise a delayed copy could impersonate a later segment. Constraints: at most one segment per clock tick, and for clock rate $C$ and sequence space $S$ we need $S/C > T$ so the numbers do not wrap too fast.

The clock scheme still cannot tell whether an arriving CONNECTION REQUEST is a duplicate, because the receiver does not remember sequence numbers across connections. This is exactly what the **three-way handshake** solves *(Book, Sec. 6.2.2, pp. 516–517, Fig. 6-11)*:
- **(a) Normal case:** Host 1 sends CR(seq = x). Host 2 replies ACK(seq = y, ACK = x). Host 1 confirms with DATA(seq = x, ACK = y).
- **(b) Old duplicate CR:** Host 2 receives an old CR(seq = x) and replies ACK(seq = y, ACK = x). Host 1 knows it never asked and sends **REJECT(ACK = y)**. Host 2 abandons the connection.
- **(c) Old duplicate CR and old duplicate ACK/DATA:** Host 2 replies to the old CR with its fresh $y$. When an old DATA segment arrives acknowledging **z** instead of **y**, Host 2 sees that it is also old. Because $y$ was freshly chosen, no old segment can acknowledge it.

The key point: **no combination of old segments can open a connection that nobody wants**. The decisive ingredient is that *each side* proposes a fresh number and must see that exact number acknowledged.

> [!note] Additional explanation (not from slides or book)
> Why not two messages? With only CR and CC, the responder would commit to the connection as soon as it sends CC. An old duplicate CR would then create a "ghost" connection at the responder, which might even accept old duplicate data for it. The third message proves to the responder that the initiator is *currently* alive and actually wants a connection with the responder's freshly chosen sequence number $y$.

---

### 4. Internet transport layer addressing

#### 4.1 Ports and transport addresses (M07-7)
- **Goal:** communication between **application processes**, not just between hosts.
- The **process ID** of the operating system **cannot** be used for this. It is local, changes every time a program restarts, and a remote host cannot know it.
- **Full transport address = IP address + port number.** It is **globally unique**.
- A **port** is an **end-point of a communication**, the OSI **CEP** (connection end point).

Layering: application process → transport entity (**transport address** = port) → network (**network address** = IP address).

The book uses generic OSI terms *(Book, Sec. 6.2.1, p. 509, Fig. 6-8)*: a **TSAP** (Transport Service Access Point) is a transport-layer endpoint; in the Internet it is a **port**. An **NSAP** (Network Service Access Point) is a network-layer address such as an IP address. TSAPs are needed because a host usually has a single NSAP shared by many transport endpoints.

How does a client learn the server's port? *(Book, Sec. 6.2.1, pp. 510–512)*
- **Stable, well-known TSAPs**, listed e.g. in `/etc/services`. This works for long-lived key services.
- A **portmapper**: a directory service at a well-known port that maps service names to ports. Services register with it.
- The **initial connection protocol** with a **process server** (`inetd` on UNIX): one daemon listens on many ports and, when a request arrives, spawns the right server and hands it the connection. So rarely used servers do not sit idle all day.

A TCP **connection** is identified by both endpoints. The book calls this the **5-tuple**: protocol (TCP), source IP, source port, destination IP, destination port *(Book, Sec. 6.5.4, p. 557)*. A port plus an IPv4 address forms a **48-bit endpoint**. One socket can therefore take part in several connections at once, for example a web server's port 80 with many clients *(Book, Sec. 6.5.2, p. 553)*.

#### 4.2 Well-known ports (M07-8)
Transport services, in particular TCP services, are identified by **ports** (cf. SAPs/CEPs). **IANA** reserves port numbers: the **ports below 1024** for frequently used services (**well-known ports**). Examples on the slide:

| Port | Service (as on slide) |
|---|---|
| 13 | "NTP (Network Time Protocol)", see warning below |
| 20 | FTP data |
| 21 | FTP control |
| 25 | SMTP (Simple Mail Transfer Protocol) |
| 53 | DNS (Domain Name Service) |
| 80 | HTTP (Hypertext Transfer Protocol) |
| 119 | NNTP (Network News Transfer Protocol) |

The slide's example `telnet walapai 13` connects to port 13. The server replies with the current date and time ("Mon Aug 5 16:57:19 2002") and closes the connection.

> [!warning] Port 13 is not NTP
> The slide lists port 13 as "NTP". According to IANA, port **13 is the *Daytime* protocol**, which sends back the date as a text line. This matches the telnet example exactly. **NTP uses port 123** (over UDP). For the exam, learn what the slide says but be aware of the discrepancy.

The book adds *(Book, Sec. 6.5.2, pp. 553–554, Fig. 6-34)*: well-known ports (< 1024) can usually only be bound by **privileged users** (root). Ports **1024–49151** can be **registered** with IANA by unprivileged users. Further examples: **22 SSH, 110 POP-3, 143 IMAP, 443 HTTPS, 631 IPP**, plus RTSP for media player control.

---

### 5. UDP – User Datagram Protocol (M07-9, M07-10)

**Purpose:** add process-to-process multiplexing (ports) and optional error detection on top of IP, and nothing else. **Layer:** 4 (transport). **Standard:** RFC 768 (August 1980).

#### 5.1 Properties (M07-9)
- **Connection-less:** an **unreliable and unordered datagram service**.
- **Message-based**, including **multicast**. Each `send` produces one datagram, and message boundaries are preserved.
- Adds **simple multiplexing** (ports) and **no flow control**.
- **Endpoints identified by ports.** Servers have well-known ports (see `/etc/services` on Unix).
- **Optional checksum:** error *detection*, using the same checksum algorithm as IPv4. **No error correction.**

#### 5.2 Header format
The header is only **8 bytes**:

| Field | Size | Meaning |
|---|---|---|
| Source port | 16 bit | Port of the sending process. Needed so the reply can be addressed back to it. |
| Destination port | 16 bit | Port of the receiving process; selects which process gets the payload. |
| Length | 16 bit | Length of header **plus** data in bytes (minimum 8). |
| Checksum | 16 bit | Optional; covers pseudo header, UDP header and data. |

The book adds details *(Book, Sec. 6.4.1, pp. 541–543)*:
- The main value of UDP over raw IP is the **two port fields**. Without them the transport layer would not know which application gets the packet. Think of ports as "mailboxes that applications rent".
- The source port lets the receiver copy it into the destination port of the reply.
- Maximum length: **65,515 bytes**, less than $2^{16}-1$ because of the IP packet size limit.
- UDP does **no flow control, no congestion control and no retransmission**. That is left to the application.
- **Typical use:** short request–reply interactions, above all **DNS**. One request packet and one reply packet, no setup and no release. If one is lost, the client just times out and retries. Also used for real-time multimedia.

#### 5.3 UDP checksumming and the pseudo header (M07-10)
For the checksum a **pseudo header** (here for IPv4) is placed in front of the UDP segment:

| Field | Size |
|---|---|
| Source IP address | 32 bit |
| Destination IP address | 32 bit |
| Zero byte, **Protocol** (UDP = **17**), **Segment length** | 8 + 8 + 16 bit |
| *followed by the real UDP/TCP header and data* | |

- The checksum is computed over **pseudo header + real UDP header + data**.
- The **pseudo header is NOT transmitted**. It is used **only for the calculation**. The receiver rebuilds it from the IP header of the arriving packet.
- **Why include it?** It secures the UDP data and also **detects delivery to the wrong destination**: if a packet reaches the wrong host, the destination IP in the receiver's pseudo header differs and the checksum fails.

How it is computed *(Book, Sec. 6.4.1, p. 542)*: set the checksum field to 0, pad the data with a zero byte if its length is odd, **add all 16-bit words in one's complement arithmetic** and take the **one's complement of the sum**. The receiver adds up the whole segment *including* the checksum field and must get 0, i.e. all ones before the final complement. If the checksum is not used, the field is 0. A real computed 0 is sent as all ones (0xFFFF), which is equivalent in one's complement. The book also notes that the pseudo header **violates the protocol hierarchy**, because IP addresses belong to the network layer, not to UDP. TCP uses the same pseudo header, with protocol number **6** *(Book, Sec. 6.4.1, p. 543)*.

> [!note] Additional explanation (not from slides or book)
> **Worked example: one's complement checksum over three 16-bit words** `0x6660`, `0x5555`, `0x8F0C`:
> 1. `0x6660 + 0x5555 = 0xBBB5` (no overflow).
> 2. `0xBBB5 + 0x8F0C = 0x14AC1`. This overflows 16 bits, so the carry `1` is added back to the low part ("end-around carry"): `0x4AC1 + 0x1 = 0x4AC2`.
> 3. One's complement (flip all bits): `~0x4AC2 = 0xB53D`. This is the checksum that is sent.
> 4. Receiver check: `0x4AC2 + 0xB53D = 0xFFFF` (all ones). Complemented, that gives `0`, so no error is detected.
>
> The end-around carry makes the sum independent of byte order and of where the overflow happens. This is why the check is so cheap to compute.

---

### 6. TCP – Transmission Control Protocol: overview (M07-11)

**Purpose:** a reliable, ordered, full-duplex byte stream between two processes, plus protection of the receiver (flow control) and of the network (congestion control). **Layer:** 4. **Standard:** RFC 793 (September 1981).

- **Connection-oriented and reliable**
  - Between **two sockets** (a connection), in **full duplex** mode.
  - **Reliable:** three-way handshake, ordered delivery.
  - **Error control:** sequence numbering, checksum, acknowledgements and their numbers, retransmissions.
  - **Flow control:** keeps the sender from **overrunning the receiver**.
  - **Congestion control:** keeps the sender from **overrunning the network**.
- **Byte-stream driven** data transfer
  - The sending process writes some number of bytes.
  - TCP breaks them into **segments** (TCP packets) and sends them via IP. The **segment size** is determined by the **MTU** (Maximum Transmission Unit) of the local link.
  - The receiving process reads some number of bytes.

The book explains the details *(Book, Sec. 6.5.1–6.5.3, pp. 552–557)*:
- TCP was designed for an **internetwork** whose parts have very different topologies, bandwidths, delays and packet sizes. It must **adapt dynamically** to them.
- **Byte stream, not message stream:** message boundaries are **not preserved**. Four 512-byte writes may arrive as one 2048-byte read, two 1024-byte reads, etc. (Fig. 6-35). TCP does not know or care what the bytes mean.
- **Every byte has its own 32-bit sequence number.** A segment consists of a **fixed 20-byte header** (plus options) and 0 or more data bytes.
- Two limits on segment size: it must fit into the **65,515-byte IP payload**, and into the **MTU** of the link (usually **1500 bytes** for Ethernet). That gives typically **1460 data bytes** per segment (1500 − 20 IP − 20 TCP). Modern TCP uses **path MTU discovery** (ICMP-based) to avoid fragmentation on the path.
- The basic protocol is a **sliding window with dynamic window size**. The sender starts a timer per segment. The receiver acknowledges with the **next sequence number it expects** and the **remaining window size**.
- TCP connections are **point-to-point**: exactly two endpoints. **No multicast or broadcast** (unlike UDP).
- **PUSH** forces data to be sent immediately instead of being buffered. Applications cannot set it directly; operating systems offer options such as `TCP_NODELAY`. **Urgent data** (e.g., Ctrl-C) exists but is rarely used and now discouraged *(Book, Sec. 6.5.2, p. 555)*.

#### 6.1 UDP vs. TCP

| Property | UDP | TCP |
|---|---|---|
| Connection | Connectionless | Connection-oriented (3-way handshake) |
| Reliability | Unreliable, unordered | Reliable, ordered |
| Data unit | Messages (boundaries preserved) | Byte stream (no boundaries) |
| Header size | 8 bytes | 20 bytes + options |
| Checksum | Optional | Mandatory |
| Flow control | No | Yes (advertised window) |
| Congestion control | No | Yes (slow start, AIMD) |
| Multicast/broadcast | Yes | No (point-to-point only) |
| State in end systems | None | Per-connection state (FSM, buffers, timers) |
| RFC | 768 (1980) | 793 (1981) |
| Typical use | DNS, real-time media, short request–reply | Web, e-mail, file transfer, SSH |

---

### 7. The TCP header (M07-12, M07-13)

#### 7.1 Layout (M07-12)
```
 0                   16                  31
+-------------------+-------------------+
|    Source Port    | Destination Port  |
+-------------------+-------------------+
|            Sequence Number            |
+---------------------------------------+
|            Acknowledgement            |
+------+------+------+------------------+
|HdrLen| 6x 0 |6 Flgs| Advertised Window|
+------+------+------+------------------+
|     Checksum      |  Urgent Pointer   |
+-------------------+-------------------+
|    Options (0 or more 32-bit words)   |
+---------------------------------------+
|                 Data                  |
+---------------------------------------+
```
The slide marks which fields belong to which direction: the **sequence number** refers to the data in this segment. The **acknowledgement and advertised window** refer to data flowing in the **opposite** direction (piggybacking).

#### 7.2 Fields (M07-13, book details from Sec. 6.5.4, pp. 557–560)

| Field | Size | Meaning |
|---|---|---|
| Source / destination port | 16 bit each | Part of the transport layer address. |
| Sequence number | 32 bit | Sending sequence number: number of the **first data byte** in this segment. |
| Acknowledgement | 32 bit | Receiving sequence number: the **next byte expected**, not the last byte received. Cumulative *(Book, p. 558)*. |
| HdrLen | 4 bit | Header length in **32-bit words**, needed because options make the header variable. It also tells where the data starts. |
| Reserved | slide: 6 bits | Must be 0 (see warning). |
| Flags | slide: 6 bits | URG, ACK, PSH (EOM), RST, SYN, FIN. |
| Advertised window | 16 bit | Flow-control window: how many more bytes the receiver can accept, counted **from the acknowledged byte**. |
| Checksum | 16 bit | Over header, data and pseudo header (protocol 6). **Mandatory** in TCP. |
| Urgent pointer | 16 bit | Points to important (urgent) data, as an offset from the sequence number. |
| Options | 0–40 bytes | Extra facilities, e.g. MSS, window scale, timestamps, SACK. |

**Flags** (M07-13):
- **URG:** set to 1 if the urgent pointer is used.
- **SYN:** used at **connection set-up**.
- **ACK:** signals that the **acknowledgement field is valid**.
- **FIN:** the sender **will not send further data**.
- **RST:** **restart (reset)** of a connection.
- **EOM or PSH:** the **end of the message** has been reached (End of Message or Push flag).

The book adds details about how they are used *(Book, Sec. 6.5.4, pp. 558–559)*:
- **SYN = 1, ACK = 0** means connection request. **SYN = 1, ACK = 1** means connection accepted. So the SYN bit stands for both CONNECTION REQUEST and CONNECTION ACCEPTED, and the ACK bit tells them apart.
- **RST** is also used to reject an invalid segment or refuse a connection attempt (e.g., no process listens on the port). "If you get a segment with the RST bit on, you have a problem on your hands."
- **SYN and FIN consume one sequence number each**, so they can be acknowledged unambiguously and are processed in the correct order.
- **Window size 0** is legal: "I have received everything up to ACK − 1, but send nothing more for now." In TCP, **acknowledgement and permission to send are decoupled**, unlike the fixed-window protocols of Chap. 3.

> [!warning] Slides vs. book: reserved bits and flags
> The slide shows **6 reserved bits and 6 flags** (the original RFC 793 layout). The book shows **4 unused bits and 8 flags**, because two reserved bits were later reused for **CWR** (Congestion Window Reduced) and **ECE** (ECN-Echo) for Explicit Congestion Notification (RFC 3168) *(Book, Sec. 6.5.4, p. 558)*. Following the course rule, the slide layout is used above. Just remember that modern TCP has the two ECN flags (see Sec. 12.4).

#### 7.3 Important options *(Book, Sec. 6.5.4, pp. 559–560)*
- **MSS (Maximum Segment Size):** each side announces the largest segment it accepts. The default without this option is a **536-byte payload**. Every host must accept 536 + 20 = **556-byte** segments.
- **Window scale:** shifts the 16-bit window field up to **14 bits to the left**, which allows windows up to $2^{30}$ bytes. This is needed for "long fat" paths: on a 600 Mbit/s line with 50 ms RTT, a 64 KB window would leave the sender idle **more than 98 %** of the time.
- **Timestamp:** used for RTT measurement and as a **logical extension of the sequence number**. **PAWS** (Protection Against Wrapped Sequence numbers) discards segments with old timestamps.
- **SACK (Selective ACK):** reports ranges of received bytes beyond the cumulative ACK (see Sec. 10.2).

---

### 8. TCP connection setup (M07-14, M07-15)

#### 8.1 Opening a socket (M07-14)
- **Active mode:** a request for a TCP connection **from a specific socket** (`connect`).
- **Passive mode:** the user tells TCP that it is **able to accept an incoming connection** (`listen`/`accept`).
  - Option (`accept`): a **well-known socket** accepts **all incoming connections**.
- **Functional view:** a **3-way handshake** with an **exchange of initial sequence numbers**. Fresh ISNs **avoid conflicts with "old" connections** that used the same port, and with old packets still in the network (exactly the delayed-duplicate problem of Sec. 3.3).

#### 8.2 Message sequence (M07-15)
```mermaid
sequenceDiagram
    participant C as Active entity (client)
    participant S as Passive entity (server)
    Note over S: LISTEN (passive open)
    C->>S: SYN (SeqNum = x)
    Note over C: SYN SENT
    Note over S: SYN RCVD
    S->>C: SYN+ACK (SeqNum = y, Ackn. = x+1)
    Note over C: ESTABLISHED
    C->>S: ACK (Ackn. = y+1)
    Note over S: ESTABLISHED
```
The acknowledgement is **x + 1** (not x) because the SYN itself **consumes one sequence number**.

#### 8.3 State machine for connection setup (M07-15)
Transitions are labeled **event received / event sent**:

```mermaid
stateDiagram-v2
    [*] --> CLOSED
    CLOSED --> LISTEN: LISTEN / – (passive open)
    CLOSED --> SYN_SENT: CONNECT / SYN (active open)
    LISTEN --> SYN_RCVD: SYN / SYN+ACK
    LISTEN --> SYN_SENT: SEND / SYN
    LISTEN --> CLOSED: CLOSE / –
    SYN_SENT --> SYN_RCVD: SYN / SYN+ACK (simultaneous open)
    SYN_SENT --> ESTABLISHED: SYN+ACK / ACK
    SYN_SENT --> CLOSED: CLOSE / –
    SYN_RCVD --> ESTABLISHED: ACK / –
```

#### 8.4 Additional details from the book *(Book, Sec. 6.5.5, pp. 560–562)*
- If **no process listens** on the destination port, the server replies with **RST**.
- **Simultaneous open:** if both hosts send a SYN to each other at the same time, only **one** connection is created, because a connection is identified by its two endpoints (Fig. 6-37b).
- ISNs should not start at 0. Originally they came from a clock that ticked every 4 µs. Because clock-based ISNs are **predictable**, attackers could forge connections. So today **pseudorandom ISNs** are used, which still must not repeat within the packet lifetime *(Book, Sec. 6.2.2, pp. 516–517)*.
- **SYN flood:** the server must store state as soon as it answers a SYN. An attacker sends many SYNs and never completes the handshake, which exhausts the server's resources (this crippled many web servers in the 1990s).
- **SYN cookies** defend against this: the server computes its ISN $y$ **cryptographically** from the client's IP and port and a local secret, sends it, and **forgets it**. When the final ACK with $y+1$ arrives, it recomputes $y$ and checks it. No state is kept until the handshake completes. Drawback: TCP options cannot be handled, so they are only used during a flood.

---

### 9. TCP connection teardown (M07-16)

#### 9.1 Message sequence
```mermaid
sequenceDiagram
    participant E1 as Entity 1
    participant E2 as Entity 2
    E1->>E2: FIN (SeqNum = x)
    E2->>E1: ACK (Ackn. = x+1)
    Note over E1,E2: Direction 1→2 closed, 2→1 can still carry data
    E2->>E1: FIN (SeqNum = y)
    E1->>E2: ACK (Ackn. = y+1)
    Note over E1: TIME_WAIT for 2·MSL, then CLOSED
```
- **Both entities close the connection**, each for its own direction (symmetric release).
- **All data being sent will reach the receiver**: a FIN only means "I have no more to send". The other direction stays open until its own FIN.
- Three situations: the **receiver closes first**, the **sender closes first**, or **both close at the same time**.
- **MSL = Maximum Segment Lifetime.** The waiting time in TIME_WAIT is **2 · MSL = 240 s** (so MSL = 2 min).

#### 9.2 State machine for teardown (M07-16)
```mermaid
stateDiagram-v2
    ESTABLISHED --> FIN_WAIT_1: Close / FIN (active close)
    SYN_RCVD --> FIN_WAIT_1: Close / FIN
    FIN_WAIT_1 --> FIN_WAIT_2: ACK / –
    FIN_WAIT_1 --> CLOSING: FIN / ACK (simultaneous close)
    FIN_WAIT_1 --> TIME_WAIT: ACK+FIN / ACK
    FIN_WAIT_2 --> TIME_WAIT: FIN / ACK
    CLOSING --> TIME_WAIT: ACK / –
    TIME_WAIT --> CLOSED: Timeout (2·MSL = 240 s)
    ESTABLISHED --> CLOSE_WAIT: FIN / ACK (passive close)
    CLOSE_WAIT --> LAST_ACK: Close / FIN
    LAST_ACK --> CLOSED: ACK / –
```

The meaning of the states *(Book, Sec. 6.5.7, p. 563, Fig. 6-38)*:

| State | Description |
|---|---|
| CLOSED | No connection is active or pending |
| LISTEN | The server is waiting for an incoming call |
| SYN RCVD | A connection request has arrived; wait for ACK |
| SYN SENT | The application has started to open a connection |
| ESTABLISHED | The normal data transfer state |
| FIN WAIT 1 | The application has said it is finished |
| FIN WAIT 2 | The other side has agreed to release |
| TIME WAIT | Wait for all packets to die off |
| CLOSING | Both sides have tried to close simultaneously |
| CLOSE WAIT | The other side has initiated a release |
| LAST ACK | Wait for all packets to die off |

Normal paths: the **client** goes CLOSED → SYN SENT → ESTABLISHED → FIN WAIT 1 → FIN WAIT 2 → TIME WAIT → CLOSED. The **server** goes CLOSED → LISTEN → SYN RCVD → ESTABLISHED → CLOSE WAIT → LAST ACK → CLOSED.

Normally 4 segments are needed (FIN + ACK per direction). If the first ACK and the second FIN are combined into one segment, 3 are enough *(Book, Sec. 6.5.6, p. 562)*. This is the `ACK+FIN / ACK` transition from FIN_WAIT_1 directly to TIME_WAIT.

> [!note] Additional explanation (not from slides or book)
> **Why TIME_WAIT lasts 2·MSL**, two reasons:
> 1. **The final ACK may be lost.** Then the other side retransmits its FIN. The closing side must still be around to answer it with another ACK. One MSL for the lost ACK to "die", plus one MSL for the retransmitted FIN to arrive, makes 2·MSL.
> 2. **Old duplicates must die out** before the same 5-tuple (same ports and addresses) can be reused. Otherwise a delayed segment from the old connection could be accepted by a new "incarnation".

#### 9.3 Why releasing is surprisingly hard: the two-army problem *(Book, Sec. 6.2.3, pp. 517–522)*
- **Asymmetric release** (like hanging up the phone) is abrupt and can **lose data**: if host 2 disconnects while a segment from host 1 is still on its way, that segment is lost (Fig. 6-12).
- **Symmetric release** avoids this but needs agreement: "I am done. Are you done too?"
- **Two-army problem:** two blue armies on two hills must attack a white army in the valley **at the same time**. Their messengers may be captured. Can a protocol guarantee agreement? **No.** Proof idea: take a protocol with the fewest messages, so every message is essential. The sender of the **last** message cannot know whether it arrived. If it was lost, the attack fails, so the sender will not risk attacking, and the other side knows this. So no protocol works.
- **In practice:** give up on perfect agreement and use **timers**. With a three-way release (DR, DR, ACK) and timeouts, every loss case ends in release (Fig. 6-14). In theory a **half-open connection** can remain if the first DR and all N retries are lost. This is cleaned up by an **inactivity rule**: no segments for some time means automatic disconnect.
- TCP: if a FIN is not answered within **two maximum packet lifetimes**, the sender releases anyway *(Book, Sec. 6.5.6, p. 562)*. Many web servers even end connections with an abrupt **RST**. This works because the application knows that all data has been exchanged. The lesson: **the transport user must be involved in deciding when to disconnect** *(Book, Sec. 6.2.3, p. 522)*.

---

### 10. TCP error control

#### 10.1 Error detection and correction (M07-17)
- **Piggybacking:** acknowledgements and window information ride along in data segments of the opposite direction.
  - The **16-bit window field** allows a transmission volume of $2^{16} = 65{,}536$ bytes.
  - A variable "receiver window": **high speed requires up to $2^{32}$ bytes**.
- **Checksumming** reliably secures the TCP header, the payload (user data) and the **TCP pseudo header**: IP source and destination address, IP protocol field (**6**) and TCP segment size.
- **Acknowledgement:** sent **as soon as possible** after receiving a segment, **or delayed** (delayed acknowledgement). It can be **cumulative**, or **selective** (optional).

> [!warning] Maximum window: slide vs. book
> The slide says high speed "requires $2^{32}$ Byte" windows. The book's **window scale option** shifts the window by at most 14 bits, which gives a maximum of $2^{16} \cdot 2^{14} = 2^{30}$ bytes *(Book, Sec. 6.5.4, p. 560)*. (Own explanation, not from slides or book: the window is limited to $2^{30}$ because it must stay well below half of the $2^{32}$ sequence space; otherwise old and new data could not be told apart.) Read the slide as "far more than 16 bits is needed", not as an exact maximum.

#### 10.2 Retransmission schemes (M07-18)
Retransmission happens when an **acknowledgement is missing**:
- **Standard: Go-Back-N.**
  - Acknowledgement number $n$ acknowledges receipt of **all bytes up to sequence number $n-1$**.
  - Retransmission is driven by the **timeout of the retransmission timer**.
  - The scheme can be **negotiated during connection setup**: **Selective Repeat (RFC 1106)**, where a **NAK** explicitly requests the erroneous segment.
- **Optional: Selective ACKs (SACK, 1996, RFC 2018)**: SACK **acknowledges single, well-received segments**.
- **Retransmission timer:** started when a segment is sent. Retransmission starts if the timer runs out and no ACK has arrived.

The book shows what cumulative ACKs do with a gap *(Book, Sec. 6.5.8, p. 568)*: if segments 0, 1, 2, 4, 5, 6, 7 arrive, the receiver can only ACK up to the end of segment 2. It buffers 4–7. When the sender times out and resends 3, the receiver can acknowledge everything up to the end of 7 at once. (Strictly, TCP receivers buffer out-of-order data, so TCP is a hybrid: Go-Back-N-style cumulative ACKs, but no discarding of correct segments.)

**SACK** in detail *(Book, Sec. 6.5.10, pp. 580–581, Fig. 6-48)*: both sides send "SACK permitted" at setup. The ACK field keeps its cumulative meaning. The SACK option lists up to **three byte ranges** received above it. Example: packets 2 and 5 are lost. The receiver sends ACK: 1, then ACK: 1 SACK: 3, then ACK: 1 SACK: 3–4, then ACK: 1 SACK: 6, 3–4. The sender concludes "retransmit 2 and 5". SACK is **advisory**: loss detection and congestion window adjustment work as before. It helps most when **several packets are lost in one window**.

#### 10.3 Choosing the timeout: the Jacobson/Karels algorithm (M07-19)
The new calculation for the average RTT:

$$\text{Diff} = \text{Sample\_RTT} - \text{Estimated\_RTT}$$
$$\text{Estimated\_RTT} = \text{Estimated\_RTT} + \delta \cdot \text{Diff}$$
$$\text{Deviation} = \text{Deviation} + \delta \cdot (|\text{Diff}| - \text{Deviation})$$

where $\delta$ is a fraction between 0 and 1. The timeout also takes the **variance** into account:

$$\text{Time\_Out} = \mu \cdot \text{Estimated\_RTT} + \varphi \cdot \text{Deviation}, \qquad \mu = 1,\ \varphi = 4$$

Remarks on the slide:
- The algorithm is **only as good as the granularity of the clock** (500 ms on Unix).
- An **accurate timeout mechanism is important for congestion control**: a lost packet is the congestion signal (Sec. 13).

> [!warning] Reconstructed symbols
> The Greek letters on M07-19 did not survive text extraction. The symbols $\delta$, $\mu$, $\varphi$ above follow the standard form of the Jacobson/Karels algorithm, which matches the remaining slide text ("where … is a fraction between 0 and 1", "where … = 1 and … = 4"). Check them against the original slide.

**Why the timeout is harder than at the link layer** *(Book, Sec. 6.5.9, pp. 568–569, Fig. 6-42)*: at the link layer, ACK delays are in microseconds with **low variance**, so the timer can be set just after the expected ACK. For TCP the RTT distribution is **wide and changes quickly**. A timeout that is **too short** ($T_1$) causes useless retransmissions that clog the network. One that is **too long** ($T_2$) makes every loss expensive. Queueing theory predicts that near capacity, delay becomes both large and highly variable. A fixed rule like $2 \cdot RTT$ then fires while the original is still in transit, at exactly the worst moment.

**Book notation** *(Book, Sec. 6.5.9, p. 570)*: the book writes the same algorithm as exponentially weighted moving averages (**EWMA**, a low-pass filter):
$$SRTT = \alpha \cdot SRTT + (1-\alpha) \cdot R, \qquad \alpha = 7/8$$
$$RTTVAR = \beta \cdot RTTVAR + (1-\beta) \cdot |SRTT - R|, \qquad \beta = 3/4$$
$$RTO = SRTT + 4 \cdot RTTVAR$$
This is the slide formula with $\delta = 1-\alpha = 1/8$ for the mean: $SRTT + \frac18(R - SRTT) = \frac78 SRTT + \frac18 R$. The book uses a different weight for the deviation ($1/4$). The slide uses one $\delta$ for both. The factor 4 is chosen because multiplying by 4 is a single shift, and fewer than 1 % of packets arrive more than four (mean) deviations late. RFC 2988 also sets a **minimum RTO of 1 second**.

**Karn's algorithm** *(Book, Sec. 6.5.9, pp. 570–571)*: if a segment was retransmitted and then an ACK arrives, it is unclear whether the ACK belongs to the first or the second transmission. A wrong guess corrupts the estimate. So: **do not update the RTT estimate from retransmitted segments**, and **double the timeout on each successive retransmission** (exponential backoff).

> [!note] Additional explanation (not from slides or book)
> **Worked example** with $\delta = 1/8$, $\mu = 1$, $\varphi = 4$. Current state: Estimated_RTT = 100 ms, Deviation = 10 ms, so Time_Out = 100 + 4·10 = 140 ms.
> A new sample arrives: Sample_RTT = 180 ms.
> 1. Diff = 180 − 100 = 80 ms
> 2. Estimated_RTT = 100 + 80/8 = **110 ms**
> 3. Deviation = 10 + (80 − 10)/8 = 10 + 8.75 = **18.75 ms**
> 4. Time_Out = 110 + 4 · 18.75 = **185 ms**
>
> One unusual sample raised the mean by only 10 ms but the timeout by 45 ms. The deviation term reacts strongly to jitter, which is exactly the point: when the RTT becomes unpredictable, TCP waits longer instead of retransmitting segments that are only late.

**Other TCP timers** *(Book, Sec. 6.5.9, p. 571)*:
- **Persistence timer:** prevents deadlock when the receiver advertised window 0 and the later window update was lost. When it fires, the sender sends a **window probe**.
- **Keepalive timer:** checks whether an idle partner still exists (controversial).
- **TIME WAIT timer:** 2 × maximum packet lifetime when closing.

---

### 11. TCP flow control (M07-20)
Flow control was covered in M04, see [[L03 - Basic Reliability Concepts]]. Flow control **maintains the flow of user data** without overrunning the receiver. TCP uses the **sliding window** mechanism:
- The **ACK** acknowledges receipt of **all bytes numbered lower than** the acknowledgement number.
- The **Advertised Window** gives the number of **additional bytes** the receiver is able to accept.
- The receiver allows the sender to send data **up to: Acknowledgment + Advertised Window**.

So the sender may have bytes up to sequence number $\text{ACK} + \text{Window} - 1$ outstanding.

**Example** *(Book, Sec. 6.5.8, pp. 565–566, Fig. 6-40)*: the receiver has a 4096-byte buffer.
```mermaid
sequenceDiagram
    participant S as Sender
    participant R as Receiver (4 KB buffer)
    S->>R: 2 KB, SEQ = 0
    R->>S: ACK = 2048, WIN = 2048 (buffer half full)
    S->>R: 2 KB, SEQ = 2048
    R->>S: ACK = 4096, WIN = 0 (buffer full)
    Note over S: Sender is blocked
    Note over R: Application reads 2 KB
    R->>S: ACK = 4096, WIN = 2048 (same ACK, new window)
    S->>R: 1 KB, SEQ = 4096
```
Note how the third ACK repeats the same acknowledgement number and only opens the window. This is the **decoupling of ACK and permission to send**. With window 0 the sender may only send **urgent data** or a 1-byte **window probe** (to avoid deadlock if a window update is lost).

**Performance tricks** *(Book, Sec. 6.5.8, pp. 566–567)*:
- **Delayed acknowledgements:** wait up to **500 ms** with an ACK or window update, hoping to piggyback it on data. For a remote terminal that echoes every keystroke, this halves the packet count: without it, every typed character costs 4 segments and 162 bytes.
- **Nagle's algorithm** (sender side): when data arrives in small pieces, send the first piece and **buffer the rest until the first is acknowledged**. Then send everything in one segment. **Only one small segment may be outstanding at a time.** It is disabled with `TCP_NODELAY` for interactive games, and because it can interact badly with delayed ACKs (each side waits for the other).
- **Silly window syndrome** (receiver side, Clark 1982): the sender delivers big blocks but the receiving application reads **1 byte at a time**. The receiver advertises a 1-byte window, the sender sends 1 byte, the buffer is full again, and so on forever. **Clark's solution:** the receiver does **not advertise a window update until it can accept one MSS or its buffer is half empty**, whichever is smaller. The sender also avoids tiny segments.
- Nagle and Clark are **complementary**: Nagle stops the *sender* from sending small segments, Clark stops the *receiver* from asking for them.

---

### 12. Congestion control: the problem

#### 12.1 The Internet traffic problem (M07-21)
- **Internet USA, 1987: congestion collapse!** The network was **fully loaded, but throughput = 0**. **Only retransmissions** were observed.
- **Van Jacobson, LBL Labs, 1988:** the **TCP congestion control** mechanism. The initial version was **TCP Tahoe**.
- **Traffic characteristics of the Internet** are **extremely difficult to describe mathematically**. **Many Internet flows are TCP-based.**
- Question from the slide: *what is the gain if the performance of a congestion control mechanism is enhanced by 1 %?*

The book puts the start at **1986** and quantifies the collapse: goodput dropped "by more than a factor of 100" *(Book, Sec. 6.5.10, p. 572)*. Jacobson's clever trick was to add congestion control **without changing any message formats**, so it was **instantly deployable**.

> [!note] Additional explanation (not from slides or book)
> On the 1 % question: because most Internet traffic is TCP and every TCP connection runs the same congestion control, a 1 % improvement is not 1 % of one connection. It is roughly 1 % of the capacity of the **entire Internet**, which is an enormous amount of bandwidth at zero hardware cost. This is why so much research goes into small tweaks to congestion control (CUBIC, BBR, etc.).

#### 12.2 Congestion effects (M07-22)
The slide is a figure only. The book's matching figure shows **goodput** (rate of useful packets at the receiver) and **delay** as functions of the **offered load** *(Book, Sec. 6.3.1, pp. 531–532, Fig. 6-19)*:
- **Goodput:** at low load, goodput grows as fast as the load. Near capacity it grows more slowly, because bursts cause occasional losses in router buffers. If the transport protocol **retransmits packets that were only delayed, not lost**, goodput can fall towards zero. This is **congestion collapse**: senders are busy, but little useful work gets done.
- **Delay:** at low load it equals the propagation delay. Near capacity it rises, slowly at first and then very steeply. It does not become infinite only because routers have finite buffers. Packets are dropped instead.
- Both curves start to get worse at the **onset of congestion**, which is **below** capacity.

#### 12.3 Principles and prevention (M07-23)
Congestion control works as a control loop:
1. **Monitor the system:** detect **when and where** congestion occurs.
2. **Pass this information** to where action can be taken.
3. **Adjust system operation** to correct the problem.

The "prevention approaches" on the slide are a figure that could not be extracted.

> [!warning] Missing figure content
> The list of prevention approaches on M07-23 is in a figure. Check the original slide for what it contains. The book discusses network-layer approaches (provisioning, traffic-aware routing, admission control, throttling, load shedding) in Sec. 5.3, which was not part of this week's reading.

#### 12.4 TCP congestion control: the feedback view (M07-24, M07-25)
**Congestion control** (M07-24):
- addresses the **queueing situation in routers**;
- congestion leads to **retransmissions in the transport layer**;
- these **increase the congestion further** (positive feedback, which is what causes collapse);
- so congestion control must **adapt the sending rate(s)**;
- **queue management** in routers needs to **drop packets**.

In the protocol view, congestion control runs **end-to-end between the two TCP entities**, while **queue management** happens inside the IP routers in between. The end systems can only observe the network indirectly.

**Feedback control loop** (M07-25): a source sends at rate $r(p, RTT)$ towards a sink through a router output port with bottleneck bandwidth $b$.
- The **queue size** $q(r, b)$ depends on the sending rate and the bottleneck bandwidth.
- The **loss probability** $p(q)$ and the **RTT** $RTT(q)$ depend on the queue.
- The **rate** $r(p, RTT)$ is set by the source as a function of loss and RTT. This closes the loop.
- In the router, an **AQM** (Alternate Queue Management, sometimes called "Active" Queue Management) control law decides when to drop or mark packets.
- Symbols: $b$ bottleneck bandwidth, $q$ queue size, $p$ loss probability, $d$ propagation delay, $r$ rate.

**Approaches for TCP:**
- **Implicit mechanisms** (no help from the network):
  - **increase** the sending credit when an ACK is received;
  - **decrease** the sending credit when an ACK is missing.
- **Explicit mechanisms:** **Explicit Congestion Notification (ECN)**, RFC 2481.

The book explains ECN *(Book, Sec. 6.5.10, p. 581)*: both hosts signal ECN capability at setup with the **ECE and CWR** flags. ECN-capable routers **mark** packets in the IP header when congestion is *approaching*, **instead of dropping them**. The receiver echoes the mark to the sender with **ECE**. The sender reduces its window as if a loss had been detected and confirms with **CWR**. This is "strictly better" than loss, because the signal arrives and **no packet is harmed**. It requires support in hosts and routers. The book cites **RFC 3168**; RFC 2481 on the slide is its earlier, experimental predecessor.

**Kinds of congestion signals** *(Book, Sec. 6.3.2, pp. 535–537, Fig. 6-23)*:

| Protocol | Signal | Explicit? | Precise? |
|---|---|---|---|
| XCP | Rate to use | Yes | Yes |
| TCP with ECN | Congestion warning | Yes | No |
| FAST TCP | End-to-end delay | No | Yes |
| Compound TCP | Packet loss & end-to-end delay | No | Yes |
| CUBIC TCP | Packet loss | No | No |
| TCP | Packet loss | No | No |

The book also stresses *(Book, Sec. 6.3.2, p. 535, Fig. 6-22)* that **flow control and congestion control look the same to the sender** (packets get lost when it sends too fast) but have **different causes**: a small receiver bucket vs. a narrow network pipe. TCP therefore runs both and slows down if either one requires it.

#### 12.5 What is a "good" allocation? *(Book, Sec. 6.3.1, pp. 531–535)*
- **Efficiency and power:** the best operating point is *below* capacity, just before delay starts to rise steeply. Kleinrock's metric is
  $$\text{power} = \frac{\text{load}}{\text{delay}}$$
  It rises with load while delay is flat, peaks, and falls when delay explodes. The maximum is the efficient operating point.
- **Max-min fairness:** an allocation is max-min fair if **no flow's bandwidth can be increased without decreasing the bandwidth of a flow that has no more**. Intuition: all rates start at 0 and grow together. A flow stops growing when it hits a bottleneck. The others keep growing until they hit theirs. Example (Fig. 6-20): three flows share a link, so each gets 1/3. Flow A shares another link only with B, so it gets the remaining 2/3.
- Fairness is usually considered **per connection**, so opening many connections (as BitTorrent does) gets more bandwidth. In practice it matters more that **no connection starves** than that all are exactly equal.
- **Convergence:** demand changes all the time. A good algorithm must reach the fair, efficient point **quickly** and **track** it without oscillating (Fig. 6-21).

#### 12.6 Why AIMD? *(Book, Sec. 6.3.2, pp. 537–539, Fig. 6-24/6-25)*
Chiu and Jain (1989) studied two users sharing one link, with **binary feedback** (congested or not). Plot user 1's bandwidth on the x-axis and user 2's on the y-axis. The **fairness line** is $x = y$, the **efficiency line** is $x + y = 100\,\%$. The optimum is where they cross.
- **Additive increase + additive decrease:** both move at 45° up and down along the same line. This stays near efficient but **never becomes fair**.
- **Multiplicative increase + multiplicative decrease:** both move along a line through the origin. The ratio of the rates never changes, so it **never becomes fair** either.
- **Additive increase + multiplicative decrease (AIMD):** the increase moves at 45° (it keeps the *difference*), the decrease moves towards the origin (it shrinks the difference proportionally). Each cycle the difference between the users shrinks, so the path **converges to the optimal point from any start**.
- (Multiplicative increase + additive decrease would diverge.)
- Stability argument: it is **easy to drive a network into congestion and hard to recover**, so increase gently and decrease aggressively.
- AIMD in TCP is **not perfectly fair**: windows grow once per RTT, so **connections with short RTTs get more bandwidth** than distant ones.

> [!note] Additional explanation (not from slides or book)
> **Numerical illustration of AIMD convergence.** Link capacity 10, user 1 starts at 1, user 2 at 7. Each step both add +1; if the sum exceeds 10, both halve.
> - (1, 7) → (2, 8) → sum 10, ok → (3, 9) = 12 > 10, halve → (1.5, 4.5), difference 3
> - → (2.5, 5.5) → (3.5, 6.5) → (4.5, 7.5) = 12 > 10, halve → (2.25, 3.75), difference 1.5
> - → … → next halving gives difference 0.75, and so on.
>
> Additive steps never change the difference; each halving cuts it in half. So the two rates approach each other geometrically. That is the whole reason for AIMD.

---

### 13. Window-based congestion control (M07-26 to M07-28)
TCP does not control a *rate* directly but a **window** $W$: the number of packets allowed to be sent per received ACK. The book explains why *(Book, Sec. 6.3.2, p. 539)*: rates are hard to measure with bursty traffic. A window combines easily with flow control (which already uses one). And the sender automatically slows down within one RTT if ACKs stop coming back.

#### 13.1 Bursty window control (M07-26)
- **ACK step = W:** the receiver acknowledges the whole window at once, then the sender sends the next $W$ packets as one burst (figure: $W = 4$, one ACK per RTT).
- **Advantage:** small overhead because there are few ACKs.
- **Drawbacks:** **bursty** traffic, and **loss of an ACK** stalls the whole window.

#### 13.2 Sliding window control (M07-27)
- **ACK step = 1 (of W):** every packet is acknowledged, and each ACK lets one new packet go (figure: $W = 5$).
- **Advantages:** **not bursty**, and **loss of ACKs is bearable** (the next cumulative ACK covers it).
- **Drawbacks:** **large overhead** from many ACKs, and an **interdependency between error control and window size**.

#### 13.3 The optimal window (M07-28)
TCP controls the transmission volume, in bytes or packets.

$$\text{Effective rate} = \frac{W(t)}{RTT(t)}, \qquad W(t) = f(p(t)), \qquad RTT(t) = q(t) + 2d$$

The window is a function of the loss probability. The RTT is the two-way propagation delay $2d$ plus the queueing delay $q(t)$.

**Optimal window:**
$$W_{opt} = b \cdot 2d$$
- **Optimal link utilization:** with no queue, $RTT = 2d$, so the effective rate is $\frac{b \cdot 2d}{2d} = b$. The bottleneck is fully used.
- **No queue at the bottleneck:** with $W = b \cdot 2d$ exactly, packets never wait. This gives **optimal network performance (power)**, with
  $$\text{Power} = \frac{\text{Throughput}}{\text{Delay}}$$
  maximal at throughput $b$ (the slide's figure shows power peaking there).

Why this is the optimum: if $W < b \cdot 2d$, the pipe is not full and the rate is below $b$. If $W > b \cdot 2d$, the extra packets cannot go faster than $b$. They only **sit in the bottleneck queue** and increase $q(t)$, so the RTT grows while throughput stays at $b$, and power falls. $b \cdot 2d$ is the **bandwidth-delay product** of the path.

> [!note] Additional explanation (not from slides or book)
> **Example:** bottleneck $b = 10$ Mbit/s, one-way propagation delay $d = 20$ ms.
> $W_{opt} = 10 \cdot 10^6 \text{ bit/s} \cdot 0.04 \text{ s} = 400{,}000$ bit $= 50{,}000$ bytes ≈ 34 segments of 1460 bytes.
> With $W = 25$ KB the rate is only 25 KB / 40 ms = 5 Mbit/s (half the link unused). With $W = 100$ KB the rate stays at 10 Mbit/s, but 50 KB sit in the router queue, which adds $50{,}000 \cdot 8 / 10^7 = 40$ ms of queueing delay: the RTT doubles to 80 ms for nothing.

---

### 14. Adapting the TCP window: slow start and AIMD (M07-29)

#### 14.1 What the slide shows
**Slow start:**
- **Below the threshold:** exponential increase of $W$ by **doubling $W$** (per RTT).
- **Above the threshold:** additive increase of $W$ by **1 packet** (per RTT).
- On a **lost ACK** (congestion): the threshold is set to half the window ("reduction of W achieved to 50 %"), and the window starts again from a **minimum of 1 packet**.

**Additive Increase Multiplicative Decrease (AIMD):** the window grows linearly and is **halved** on each loss, which gives the characteristic **sawtooth**.

#### 14.2 How it really works *(Book, Sec. 6.5.10, pp. 571–580)*
TCP keeps a **congestion window** `cwnd` in addition to the **flow-control window** (advertised window `rwnd`). The sender may have outstanding at most

$$\text{effective window} = \min(cwnd,\ rwnd)$$

"It takes two to tango": the sender respects both what the network and what the receiver can take. All TCP versions assume that **a lost packet means congestion**. This is reasonable on wired links with very low bit-error rates. On wireless links the link layer hides transmission errors by retransmitting itself.

**The ACK clock** (Fig. 6-43): a burst from a fast link queues at the bottleneck and leaves it at the **slow link's rate**. The ACKs come back with that spacing. If the sender sends a new packet for each ACK, it automatically sends **at the bottleneck rate** without building queues. The ACK clock is "an essential part of TCP".

**Slow start** (Fig. 6-44):
- Initial `cwnd` = a small value, **at most 4 segments** (RFC 3390; older: 1 segment).
- For **each acknowledged segment**, `cwnd` grows by one segment. Each ACK therefore lets **two** new segments go (one replacement, one increase), so `cwnd` **doubles every RTT**. It is called "slow" only in comparison with the earlier practice of sending a whole flow-control window at once.
- Why not start large? A path with 10 Mbit/s and 100 ms RTT needs a window of 100 packets. Growing from 1 by +1/RTT would take 100 RTTs = 10 s. A large start window, on the other hand, would overload slow paths.

**Slow start threshold** `ssthresh`:
- Initially arbitrarily high (the flow-control window).
- **On loss** (timeout): $ssthresh = cwnd / 2$, and $cwnd$ is reset to the initial value. Slow start begins again. The idea: the current window caused congestion, but half of it worked before.
- **Above** `ssthresh`: **additive increase** (congestion avoidance), +1 segment per RTT. In practice per ACK: $cwnd \mathrel{+}= MSS \cdot MSS / cwnd$.

**Fast retransmission:** after a loss the receiver keeps sending the same ACK number for each later segment (**duplicate ACKs**). **Three duplicate ACKs** are taken as a loss signal (reordering rarely causes that many), and the missing segment is resent **immediately, without waiting for the timeout**.

**TCP Tahoe** (4.2BSD Tahoe, 1988): slow start + additive increase + fast retransmit. After every loss, `ssthresh = cwnd/2` and `cwnd = 1` (Fig. 6-46: a timeout at 64 KB gives threshold 32 KB; a loss in round 13 at 40 KB gives a new threshold of 20 KB).

**TCP Reno** (4.3BSD Reno, 1990) = Tahoe + **fast recovery**: after fast retransmit, the ACK clock is still running (each dup ACK means a packet left the network). So TCP does **not** fall back to `cwnd = 1`. It continues from the new threshold: $cwnd = ssthresh = cwnd_{old}/2$, then additive increase. Slow start is used only at the start and after a **timeout**. The result is the pure **AIMD sawtooth** (Fig. 6-47), and the connection spends most of its time near the bandwidth-delay product.

Later variants *(Book, Sec. 6.5.10, p. 580)*: **NewReno** (better recovery from several losses in one window), **CUBIC** (Linux), **Compound TCP** (Windows), and **SACK** and **ECN** support.

```mermaid
stateDiagram-v2
    [*] --> SlowStart: cwnd = initial (1–4 MSS)
    SlowStart --> SlowStart: ACK / cwnd += 1 MSS (doubling per RTT)
    SlowStart --> CongestionAvoidance: cwnd ≥ ssthresh
    CongestionAvoidance --> CongestionAvoidance: ACK / cwnd += MSS·MSS/cwnd (+1 MSS per RTT)
    SlowStart --> FastRecovery: 3 dup ACKs / ssthresh = cwnd/2, retransmit (Reno)
    CongestionAvoidance --> FastRecovery: 3 dup ACKs / ssthresh = cwnd/2, retransmit (Reno)
    FastRecovery --> CongestionAvoidance: new ACK / cwnd = ssthresh
    SlowStart --> SlowStart: timeout / ssthresh = cwnd/2, cwnd = 1
    CongestionAvoidance --> SlowStart: timeout / ssthresh = cwnd/2, cwnd = 1
    FastRecovery --> SlowStart: timeout / ssthresh = cwnd/2, cwnd = 1
```

> [!note] Additional explanation (not from slides or book)
> **Worked trace** (in segments, per RTT). Start: cwnd = 1, ssthresh = 16, rwnd large.
>
> | RTT | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 |
> |---|---|---|---|---|---|---|---|---|---|---|---|---|
> | cwnd (Tahoe) | 1 | 2 | 4 | 8 | 16 | 17 | 18 | 19 | 20 → loss | 1 | 2 | 4 |
> | cwnd (Reno) | 1 | 2 | 4 | 8 | 16 | 17 | 18 | 19 | 20 → loss | 10 | 11 | 12 |
>
> - RTT 1–5: slow start doubles until cwnd reaches ssthresh = 16.
> - RTT 6–9: congestion avoidance, +1 per RTT.
> - RTT 9: three duplicate ACKs. Both versions set ssthresh = 20/2 = 10 and retransmit at once.
> - **Tahoe** restarts at cwnd = 1 and slow-starts up to 10 (reached at RTT 14: 1, 2, 4, 8, then 10), then grows linearly.
> - **Reno** (fast recovery) continues directly at cwnd = 10 and grows linearly, which is the sawtooth.
> - If the loss had been detected by a **timeout** instead, Reno would behave like Tahoe (cwnd = 1).

#### 14.3 Limits of loss-based congestion control *(Book, Sec. 6.3.3, pp. 539–540; Sec. 6.5.11, pp. 581–582)*
- **Wireless:** TCP throughput falls roughly with the **inverse square root of the loss rate**. 1 % loss is moderate, 10 % stops a connection, but 802.11 frame loss of 10 % is common. The solution is to **mask** losses with link-layer retransmissions. This works because the two mechanisms act on **different timescales**: link retransmissions take µs to ms, TCP timers take ms to s, about three orders of magnitude apart.
- **Very fast networks:** for 1 Gbit/s at 100 ms RTT with 1500-byte packets, TCP may lose only about **one packet every 10 minutes** (loss rate $2 \cdot 10^{-8}$). That is too rare to be a useful signal, and bit errors can easily dominate it. This motivates delay-based signals (e.g., FAST TCP).
- **TCP-friendliness:** new protocols should compete fairly with TCP. Early streaming protocols did not, and they starved TCP flows *(Book, Sec. 6.3.2, p. 539)*.

---

### 15. Practical TCP considerations (M07-30)
- **Wrap-around of TCP sequence numbers:** on high-speed networks the 32-bit sequence space can **overflow within one MSL**. An old segment could then carry the same number as a new one.
- **Bandwidth-delay product:** the 16-bit advertised window limits the window to **64 KB**. If the BDP is larger, the pipe cannot be kept full.

Table from the slide (RTT = 100 ms, MSL = 2 min):

| Bandwidth | Time until wrap-around | Bandwidth-delay product |
|---|---|---|
| T1 (1.5 Mbit/s) | 6.4 h | 18 kByte |
| Ethernet (10 Mbit/s) | 57 min | 122 kByte |
| FDDI (100 Mbit/s) | 6 min | 549 kByte |
| STM-1 (155 Mbit/s) | 4 min | 1,200 kByte |
| STM-3 (622 Mbit/s) | 55 s | 1,800 kByte |
| STM-16 (2.49 Gbit/s) | 14 s | 29,800 kByte |

How the columns are computed:
$$t_{wrap} = \frac{2^{32}\ \text{bytes}}{\text{bandwidth in bytes/s}}, \qquad BDP = \text{bandwidth} \cdot RTT$$
Example for Ethernet: $t_{wrap} = \frac{2^{32} \cdot 8}{10^7} \approx 3436\text{ s} \approx 57$ min, and $BDP = 10^7 \cdot 0.1 = 10^6$ bit $= 125{,}000$ bytes ≈ 122 KiB.

The danger zone: from STM-3 upwards, wrap-around is **shorter than MSL (120 s)**. From about Ethernet speed upwards, the BDP is **larger than 64 KB**. The fixes are the **timestamp option with PAWS** (against wrap-around) and the **window scale option** (against the 64 KB limit) *(Book, Sec. 6.5.4, pp. 559–560; Sec. 6.2.2, p. 516)*.

> [!warning] Inconsistent values in the slide's table
> The wrap-around times and the T1, Ethernet and STM-16 BDP values check out with the formulas above. But the BDP values for FDDI, STM-1 and the 622 Mbit/s line do not. With RTT = 100 ms they should be about **1,220 KB** (100 Mbit/s), **1,890 KB** (155 Mbit/s) and **7,600 KB** (622 Mbit/s). The listed 549 / 1,200 / 1,800 KB look like shifted or mistyped entries (the PDF text order may also be scrambled). Also, 622 Mbit/s is **STM-4** in SDH terminology. There is no STM-3. Check the original slide; for the exam, the method matters more than the exact numbers.

> [!note] Additional explanation (not from slides or book)
> The 64 KB window also caps throughput regardless of link speed: $\text{max rate} = W/RTT = 65{,}535 \cdot 8 / 0.1\text{ s} \approx 5.2$ Mbit/s at 100 ms RTT. A 1 Gbit/s link would be used to only about 0.5 %. This is why window scaling is essential on long, fast paths.

---

### 16. Protocol implementations and sockets (M07-31 to M07-35)

#### 16.1 Implementations and interfaces (M07-31)
- Protocol **implementations** should be separated from the protocol **interfaces** they export.
- This is especially important at the transport layer, because this is where **applications access the network**.
- The interface is called the **API** (Application Programming Interface). It is **defined by the operating system**.
- The specific API: **sockets**, defined by **BSD Unix** and ported to many other systems (**Windows Sockets 2**, Apple: **SocketPort class** and companion classes for local connections).
- Layering: application → API (open: **active open** / **passive open**) → transport protocol.

The book adds *(Book, Sec. 6.1.3, pp. 500–503)*: sockets first appeared in **Berkeley UNIX 4.2BSD (1983)** and are the de facto standard. A successful `socket` call returns an ordinary **file descriptor**. The socket API is used with TCP for a **reliable byte stream**, but it also works for connectionless service and for other protocols (e.g., DCCP, UDP with congestion control). A weakness: applications often use **groups of related streams** (a browser fetching many objects). With sockets each stream gets its own congestion control. SCTP and SST try to address this.

#### 16.2 Socket calls (M07-32, M07-33)

| Call | Meaning |
|---|---|
| `socket(domain, type, protocol)` | Create a new communication end point |
| `bind(socket, address, addr_len)` | Bind (server) address to the socket |
| `listen(socket, backlog)` | Listen for incoming connections; `backlog` = queue size |
| `accept(socket, address, addr_len)` | **Blocks** at passive open; **creates a new socket** for the server side of the connection |
| `connect(socket, address, addr_len)` | Active connection setup |
| `send(socket, message, msg_len, flags)` | Send |
| `recv(socket, buffer, buf_len, flags)` | Receive |
| `close(socket)` | Connection teardown |

Parameter values (M07-33):
- `domain = PF_INET` (Internet) or `PF_UNIX` (local).
- `type = SOCK_STREAM` (byte stream, i.e. TCP) or `SOCK_DGRAM` (datagrams, i.e. UDP).
- Passive open on the server: `bind`, `listen`, `accept`. Active open on the client: `connect`.
- Sending and receiving can also use `write(socket, message, msg_len, flags)` and `read(socket, buffer, buf_len, flags)`.

Code examples in C: http://cs.baylor.edu/~donahoo/practical/CSockets/textcode.html (named on the slide).

The book explains the design choices *(Book, Sec. 6.1.3, p. 502)*:
- `socket` does **not** assign an address, because some processes care about their address (a well-known server port) and others do not. That is what `bind` is for. Clients usually skip `bind`; the OS picks a port.
- In the socket model, `listen` is **not blocking**. It only allocates the queue. `accept` is the call that blocks.
- `accept` returns a **new socket** (file descriptor) for the connection. The server can hand it to a new process or thread and go back to accepting on the original socket. This is how one server handles many clients.
- Release is **symmetric**: the connection ends when both sides have called `close`.

#### 16.3 TCP client and server (M07-34)
```mermaid
sequenceDiagram
    participant C as Client
    participant S as Server (well-known port)
    Note over S: socket()<br/>bind()<br/>listen()<br/>accept() — blocking
    Note over C: socket()
    C->>S: connect() — 3-way handshake
    Note over S: accept() returns new socket
    C->>S: send() → server recv()
    S->>C: send() → client recv()
    C->>S: close() — teardown
    Note over S: recv() returns 0 (end of stream)<br/>close()
```

#### 16.4 UDP client and server (M07-35)
There is no connection: no `listen`, `accept` or `connect`. Every datagram carries its destination address explicitly.

```mermaid
sequenceDiagram
    participant C as Client
    participant S as Server (well-known port)
    Note over S: socket()<br/>bind()<br/>recvfrom() — blocking
    Note over C: socket()
    C->>S: sendto() (data)
    Note over S: recvfrom() returns data + sender address
    S->>C: sendto() (reply to that address)
    Note over C: recvfrom()<br/>close()
    Note over S: close()
```

- `recvfrom(socket, buffer, buf_len, flags, from, from_len)`: also returns **who** sent the datagram.
- `sendto(socket, message, msg_len, flags, to, to_len)`: names the destination **for every datagram**.

---

### 17. "New" modern transport protocols (M07-36)
Besides basic UDP and TCP, **application-specific services** have arisen, creating **new Layer-4 demands**:

| Demand | Protocol (as named on the slide) |
|---|---|
| Real-time | "Real-time TCP (RTP)" |
| Multipath communication across many communication technologies in one device | Multi-path TCP (MTCP) |
| Multimedia and video streaming | Real-time Streaming Protocol (RTSP) |
| Fast adaptation, security requirements, mobile devices | **QUIC** (formerly "Quick UDP Internet Connections") |
| Large-scale data centers: short messages under very high load, load balancing, no congestion | **Homa** |

It is a **hard path to replace TCP/UDP**, but things are moving.

> [!warning] Naming on the slide
> - **RTP** is the **Real-time Transport Protocol**. It runs on top of **UDP** and is not a TCP variant. The book covers it in Sec. 6.4.3 (not part of this week's reading).
> - Multipath TCP is usually abbreviated **MPTCP** (RFC 8684), not MTCP.
> - The slide writes QUIC was "formally" Quick UDP Internet Connections. "Formerly" is meant: today QUIC is just a name (RFC 9000).

> [!note] Additional explanation (not from slides or book)
> Why is it so hard to replace TCP/UDP? Many middleboxes on the Internet (firewalls, NATs) only let TCP and UDP through, and they look into TCP headers. A new Layer-4 protocol with its own IP protocol number would simply be dropped on many paths. This is why **QUIC runs on top of UDP** and implements reliability, congestion control and encryption itself, in user space. Encrypting almost the entire header also stops middleboxes from depending on its details, so QUIC can keep evolving.

---

## Connections
- **Builds on:**
  - [[L01 - Networks, Architectures, Services, and Protocols]]: service primitives (`T-Connect.req/.ind/.rsp/.cnf`), SAPs and CEPs, connection-oriented vs. connectionless services, the transport layer's place in the OSI and Internet models.
  - [[L02 - Basic Concepts - Links, Multiplexing, Physical Media and Modulation]]: delay, data rate and the bandwidth-delay product, which now decides TCP window sizes.
  - [[L03 - Basic Reliability Concepts]]: sliding windows, credits, Go-Back-N vs. selective repeat, ACK types and checksums. TCP reuses all of them, end to end instead of per link. M07-20 refers back to these slides directly.
  - [[L04 - Shared Direct Links]]: binary exponential backoff in Ethernet is the same "back off when the shared resource is overloaded" idea as Karn's timer doubling and TCP's multiplicative decrease. MTU sizes (1500 bytes) come from Ethernet.
  - [[L05 - Packet Switching and Internetworking]]: the best-effort datagram service of IP that TCP must repair, the TTL hop counter that bounds packet lifetime (needed for safe sequence numbers), the ECN bits in the IPv4 header, ICMP for path MTU discovery, and BGP running over TCP.
- **Prepares for:** the application layer (M08: e-mail/SMTP on port 25, DNS over UDP port 53, HTTP over TCP port 80). The Week07/E7 exercise sheet already targets this. It also prepares for **distributed systems** (M09: client–server interaction, request–reply over sockets, RPC) and **security** (SYN floods, sequence-number prediction, TLS on top of TCP).

---

## Check Your Understanding

> [!question]- The best-effort network can drop, reorder, duplicate and delay packets. For each of these, name the TCP mechanism that repairs it. Which item from the slide's list of end-to-end services does UDP actually provide?
> - **Drop** → acknowledgements + retransmission timer (and fast retransmit on 3 duplicate ACKs).
> - **Reorder** → byte sequence numbers; the receiver buffers out-of-order data and delivers in order.
> - **Duplicate** → sequence numbers let the receiver discard bytes it already has; fresh ISNs and the three-way handshake reject duplicates from old connections.
> - **Arbitrary delay** → adaptive timeout (Jacobson/Karels), bounded packet lifetime (MSL) plus TIME_WAIT.
> - **Finite size** → segmentation of the byte stream according to MSS/MTU.
>
> UDP provides only "support multiple application processes on each host" (ports), plus optional error *detection*. Order, delivery, at-most-once, large messages and flow control are all left to the application.

> [!question]- What would go wrong if TCP used a two-way handshake (SYN, SYN+ACK) and then considered the connection open at the server?
> An old, delayed duplicate SYN from an earlier connection could arrive at the server. The server would answer and consider a connection open, allocating state (a "ghost" connection) that the client never wanted. Worse, old duplicate data with fitting sequence numbers could be accepted into it, as in the book's bank example. With the third message, the client must acknowledge the server's **freshly chosen** sequence number $y$. An old segment cannot do that because $y$ did not exist when it was sent. Only a client that is alive and currently wants the connection can complete the handshake. The extra message costs half an RTT, but it guarantees that no combination of old segments creates an unwanted connection.

> [!question]- Explain in your own words why a host stays in TIME_WAIT for 2·MSL after the active close, and what could happen if it closed immediately.
> Two reasons. (1) Its final ACK might be lost. The peer, still in LAST_ACK, would then retransmit its FIN. If the host had already deleted the connection, it would answer with RST, and the peer would see an error instead of a clean close. (2) Segments of the old connection might still be in the network. If a new connection with the same 5-tuple were opened right away, a late old segment could fall into the new connection's window and be accepted as valid data. Waiting 2·MSL (240 s on the slide) ensures that the ACK has either arrived or that a retransmitted FIN would have shown up, and that all old segments have died.

> [!question]- The Jacobson/Karels timeout is $\mu \cdot \text{Estimated\_RTT} + \varphi \cdot \text{Deviation}$. Why is the deviation term needed, and why must retransmitted segments be excluded from RTT sampling (Karn)?
> Without the deviation term (e.g., timeout = 2·RTT), the timer ignores jitter. Under high load the RTT becomes large *and* very variable. Late but not lost segments would be retransmitted, adding load exactly when the network is congested. That is the positive feedback behind congestion collapse. With $\varphi = 4$, the timeout widens automatically when RTTs fluctuate, and stays tight when they are stable.
> Karn: after a retransmission, the sender cannot know whether an ACK answers the original or the copy. If it assumes the copy but the ACK was for the original, the sample is far too small. If it assumes the original but the ACK was for the copy, the sample is far too large. Either way the estimate is contaminated. So retransmitted segments are not sampled, and the timeout is doubled per retransmission until a segment gets through first time.

> [!question]- A path has bottleneck bandwidth 20 Mbit/s and a one-way propagation delay of 25 ms. What is the optimal window (M07-28)? What happens to throughput and RTT if the window is set to (a) half and (b) double that value?
> $W_{opt} = b \cdot 2d = 20 \cdot 10^6 \cdot 0.05 = 10^6$ bit = 125,000 bytes ≈ 122 KiB. This is above the 64 KB limit of the plain 16-bit window, so window scaling is needed.
> (a) $W = 62.5$ KB: RTT stays 50 ms (no queue), effective rate = 62.5 KB / 50 ms = 10 Mbit/s. Only half the bottleneck is used.
> (b) $W = 250$ KB: the rate cannot exceed 20 Mbit/s. The extra 125 KB sit in the bottleneck queue: $q = 125{,}000 \cdot 8 / (20 \cdot 10^6) = 50$ ms, so the RTT doubles to 100 ms. Throughput is the same as optimal, but delay doubles. Power = throughput/delay halves, and if the buffer is smaller than 125 KB, packets are dropped.

> [!question]- Compare additive increase/additive decrease with AIMD for two TCP flows sharing one link. Why does only AIMD lead to fairness?
> Additive increase and additive decrease change both rates by the same *absolute* amount, so the **difference** between the flows never changes. If one starts with much more bandwidth, it keeps that advantage forever. The system oscillates around the efficiency line but never moves towards the fairness line. With AIMD, the increase still keeps the difference constant, but each multiplicative decrease (halving) also **halves the difference**. After every congestion event the flows are closer together, so from any starting point they converge to the fair and efficient point. Additionally, the aggressive decrease removes congestion quickly, and the gentle increase makes new congestion unlikely, which is the stability argument.

> [!question]- A TCP Reno sender has cwnd = 24 segments and ssthresh = 32 when (a) three duplicate ACKs arrive, or (b) the retransmission timer fires instead. Give ssthresh and cwnd after each event, and explain why Reno treats the two cases differently.
> (a) 3 dup ACKs → fast retransmit + fast recovery: ssthresh = 24/2 = 12. After recovery cwnd = 12, then additive increase (+1 per RTT).
> (b) Timeout: ssthresh = 12, cwnd = 1 (or the initial window). Slow start doubles to 12, then additive increase.
> Why: duplicate ACKs prove that later segments **are still arriving**. The ACK clock is running and only one segment is missing, so the network is merely somewhat overloaded and halving is enough. A timeout means **nothing has come back** for a long time: the ACK clock has stopped and the state of the path is unknown. TCP restarts carefully with slow start to re-establish the clock without sending a large burst into a possibly heavily congested network.

> [!question]- Sketch which socket calls a UDP-based echo server and a TCP-based echo server need. Where does each one block, and why does the TCP server get a second socket from `accept` but the UDP server does not?
> TCP server: `socket(PF_INET, SOCK_STREAM, …)`, `bind` (well-known port), `listen` (not blocking, sets the queue), then in a loop `accept` (**blocks** until a handshake completes) → new socket → `recv`/`send` on it (recv blocks for data) → `close` it. UDP server: `socket(PF_INET, SOCK_DGRAM, …)`, `bind`, then in a loop `recvfrom` (**blocks** until a datagram arrives; returns the sender's address) → `sendto` that address. No `listen`/`accept`.
> TCP has **per-connection state** (sequence numbers, windows, buffers, FSM state) identified by the 5-tuple. `accept` returns a separate socket per connection, so the listening socket stays free for new clients and each connection can be served by its own thread. UDP has no connections. One socket receives datagrams from everyone, and the address in each datagram tells the server whom to answer.

---

## Flashcards
#flashcards/cnds

Which layer do UDP and TCP belong to?::Layer 4, the transport layer (end-to-end; runs only in the end systems).

Name the five things a best-effort network may do to messages (M07-3).::Drop them, reorder them, deliver duplicates, limit them to a finite size, and deliver them after an arbitrarily long delay.

What is a full Internet transport address?::IP address + port number; it is globally unique.

Why can't the OS process ID be used to address a remote process?::It is only locally meaningful, changes when a program restarts, and is unknown to remote hosts.

What does a port correspond to in OSI terms?::A communication end point (CEP); in book terms a TSAP.

What is a TSAP and what is an NSAP?::TSAP = Transport Service Access Point (e.g., a port); NSAP = Network Service Access Point (e.g., an IP address).

Which port range are the well-known ports?::Below 1024 (reserved by IANA; usually require privileges to bind).

Well-known port of SMTP?::25

Well-known port of DNS?::53

Well-known port of HTTP?::80

Well-known ports of FTP?::20 (data) and 21 (control).

Well-known port of NNTP?::119

Well-known port of HTTPS?::443

Well-known port of SSH?::22

What is the TCP connection identifier called in the book, and what does it contain?::The 5-tuple: protocol, source IP, source port, destination IP, destination port.

What is the RFC for UDP and when was it published?::RFC 768, August 1980.

What is the RFC for TCP and when was it published?::RFC 793, September 1981.

How large is the UDP header?::8 bytes.

Name the four UDP header fields.::Source port, destination port, length, checksum (16 bit each).

What does the UDP Length field cover?::Header plus data, in bytes (minimum 8).

Is the UDP checksum mandatory?::No, it is optional in UDP (IPv4). In TCP it is mandatory.

What does the UDP/TCP pseudo header contain (IPv4)?::Source IP address, destination IP address, a zero byte, the protocol number, and the segment length.

Is the pseudo header transmitted?::No. It is only used for computing the checksum; the receiver rebuilds it from the IP header.

Why is the pseudo header included in the checksum?::To detect delivery to the wrong destination (wrong IP address) in addition to errors in the segment.

IP protocol number of UDP?::17

IP protocol number of TCP?::6

How is the Internet checksum computed?::Sum all 16-bit words in one's complement arithmetic (with end-around carry), then take the one's complement of the sum.

Does UDP provide flow control, congestion control or retransmission?::No, none of them.

Name a typical UDP application and why it suits UDP.::DNS: one short request and one short reply, no setup or release needed; on loss the client simply retries.

Is TCP message-based or byte-stream based?::Byte stream; message boundaries are not preserved.

Does TCP support multicast?::No, TCP connections are point-to-point (exactly two end points) and full duplex.

How large is the TCP header without options?::20 bytes.

What does the TCP HdrLen field count?::The header length in 32-bit words (also marks where the data starts).

How many bits are the TCP sequence and acknowledgement numbers?::32 bits each.

What does the TCP acknowledgement number n mean?::All bytes up to n−1 have been received; n is the next byte expected (cumulative).

How large is TCP's advertised window field and what maximum window does it allow?::16 bits, i.e., 64 KB (65,535 bytes) without window scaling.

What does the TCP SYN flag signal?::Connection setup (SYN=1, ACK=0: request; SYN=1, ACK=1: accept).

What does the TCP FIN flag signal?::The sender will not send any further data.

What does the TCP RST flag do?::Resets (restarts/aborts) a connection; also used to refuse a connection or reject an invalid segment.

What does the TCP ACK flag signal?::That the acknowledgement field is valid.

What does the TCP PSH (EOM) flag signal?::End of message: the data should be delivered to the application immediately (push).

What does the TCP URG flag signal?::That the urgent pointer is in use (points to urgent data).

Which two flags were added to TCP for ECN?::CWR (Congestion Window Reduced) and ECE (ECN-Echo).

Why is the ACK in a SYN+ACK x+1 and not x?::The SYN itself consumes one sequence number.

What are the three messages of the TCP three-way handshake?::SYN(seq=x); SYN+ACK(seq=y, ack=x+1); ACK(ack=y+1).

Why does TCP exchange initial sequence numbers instead of starting at 0?::To avoid confusion with old connections that used the same ports and with old packets still in the network.

What is a SYN flood?::An attack sending many SYNs without completing the handshake, exhausting the server's state for half-open connections.

How do SYN cookies work?::The server derives its ISN cryptographically from the connection's addresses/ports and a secret, keeps no state, and verifies the returned ACK number by recomputing it.

What is the active open and passive open in TCP?::Active open: requesting a connection (connect). Passive open: announcing willingness to accept connections (listen/accept).

How many states does the TCP connection management FSM have?::11 (CLOSED, LISTEN, SYN RCVD, SYN SENT, ESTABLISHED, FIN WAIT 1, FIN WAIT 2, TIME WAIT, CLOSING, CLOSE WAIT, LAST ACK).

Which TCP state is entered when the other side has initiated a release?::CLOSE WAIT.

Which TCP state means both sides tried to close simultaneously?::CLOSING.

What does MSL stand for and what is its value on the slides?::Maximum Segment Lifetime; 2 minutes (120 s).

How long does TCP stay in TIME_WAIT?::2 · MSL = 240 s.

How many segments are normally needed to release a TCP connection?::Four (FIN + ACK per direction); three if the first ACK and the second FIN are combined.

What does the two-army problem show?::That no protocol over an unreliable channel can guarantee that both sides agree; perfect connection release is impossible, so timers are used instead.

What is TCP's standard retransmission scheme?::Go-Back-N with cumulative ACKs, driven by the retransmission timer.

What does SACK do and in which RFC is it defined (slides)?::Selective acknowledgement of individual well-received segments/byte ranges; RFC 2018 (1996).

Write the Jacobson/Karels timeout formula and constants (slides).::Time_Out = μ·Estimated_RTT + φ·Deviation with μ = 1 and φ = 4.

What is Karn's algorithm?::Do not update the RTT estimate from retransmitted segments, and double the timeout on each successive retransmission.

What does the TCP persistence timer prevent?::Deadlock when a window update (after window 0) is lost; it triggers a window probe.

Up to which sequence number may a TCP sender send?::Acknowledgment + Advertised Window (minus 1).

What is Nagle's algorithm?::When data arrives in small pieces, send the first piece and buffer the rest until it is acknowledged; only one small segment outstanding at a time.

What is the silly window syndrome?::The receiving application reads 1 byte at a time, so the receiver advertises tiny windows and the sender sends tiny segments.

What is Clark's solution to the silly window syndrome?::The receiver advertises a window update only once it can accept one MSS or its buffer is half empty, whichever is smaller.

What is the default TCP MSS if no option is given?::536 bytes of payload (556-byte segment with header).

When and where was the first Internet congestion collapse observed (slides)?::In the USA in 1987: network fully loaded, throughput 0, only retransmissions.

Who introduced TCP congestion control and what was the first version?::Van Jacobson (LBL), 1988; TCP Tahoe.

What is the difference between flow control and congestion control?::Flow control keeps the sender from overrunning the receiver; congestion control keeps the sender from overrunning the network.

Name the implicit and explicit TCP congestion control approaches (slides).::Implicit: increase the sending credit on ACK, decrease it on missing ACK. Explicit: ECN (Explicit Congestion Notification, RFC 2481).

What does AQM stand for?::Alternate (or Active) Queue Management.

Effective rate of a window-based sender?::W(t) / RTT(t), where RTT(t) = q(t) + 2d.

What is the optimal congestion window (M07-28)?::W = b · 2d (bottleneck bandwidth times round-trip propagation delay, i.e., the bandwidth-delay product).

How is network power defined?::Power = Throughput / Delay (book: load / delay).

Bursty vs. sliding window control: what is the ACK step?::Bursty: ACK step = W (one ACK per window). Sliding: ACK step = 1 (one ACK per packet).

How does slow start grow the window?::Exponentially: cwnd doubles every RTT (+1 segment per ACK) while below the threshold.

How does TCP grow the window above the slow-start threshold?::Additively: +1 segment per RTT (congestion avoidance).

What happens to ssthresh on a loss?::It is set to half the current congestion window.

What does AIMD stand for?::Additive Increase, Multiplicative Decrease.

How many duplicate ACKs trigger fast retransmit?::Three.

What is the difference between TCP Tahoe and TCP Reno?::Reno adds fast recovery: after 3 dup ACKs, cwnd continues at ssthresh (half) instead of restarting from 1.

Which window limits a TCP sender?::The minimum of the congestion window (cwnd) and the receiver's advertised window (rwnd).

What is the ACK clock?::ACKs return at the rate of the bottleneck link; sending one new packet per ACK paces the sender to the bottleneck rate without building queues.

Why is TCP congestion control not perfectly fair?::Windows grow per RTT, so connections with shorter RTTs gain bandwidth faster.

Which two TCP options address high bandwidth-delay paths?::Window scale (larger windows) and timestamps/PAWS (protection against wrapped sequence numbers).

What is the main API to the transport layer and where does it come from?::Berkeley sockets, from BSD Unix (4.2BSD, 1983).

List the TCP server socket calls in order.::socket, bind, listen, accept, (recv/send), close.

List the TCP client socket calls in order.::socket, connect, (send/recv), close.

Which socket call blocks on the server and what does it return?::accept; it blocks until a connection arrives and returns a new socket for it.

Which socket type is used for TCP and which for UDP?::SOCK_STREAM for TCP, SOCK_DGRAM for UDP.

Which calls does UDP use instead of send/recv?::sendto and recvfrom (they carry the destination/source address with each datagram).

Name five "new" transport protocols from M07-36.::RTP (real time), Multipath TCP, RTSP (streaming), QUIC (fast, secure, mobile), Homa (data centers).
