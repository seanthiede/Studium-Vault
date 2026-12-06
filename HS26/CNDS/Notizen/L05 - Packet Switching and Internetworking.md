---
course: CNDS
week: 5
sources:
  - "[[M06-1up.pdf]]"
  - "[[HS26_CNDS_Exercise_05.pdf]]"
  - "Book, Sec. 2.6.5, 4.8.1–4.8.4, 5.1, 5.2.1–5.2.6, 5.6.1–5.6.4, 5.6.6–5.6.7"
tags: [cnds]
---

# L05 – Packet Switching and Internetworking

## Overview
Week 5 (module M06, "Packet Switching and Internetworking") moves from a single link or LAN to **interconnected networks**. It starts with the basic ways to set up a path through a network: **circuit, message, virtual-circuit and datagram switching**. It then goes up the stack through the devices that connect networks: **repeaters and hubs** (Layer 1), **bridges and switches** (Layer 2, with backward learning and the **spanning tree algorithm**) and **routers** (Layer 3). The Layer-3 part covers the Internet itself: design principles, the **IPv4/IPv6 headers**, **IP addressing** (classes, subnetting, **CIDR**, longest-prefix match), the helper protocols **ARP, DHCP and ICMP**, and finally **routing algorithms** (static routing, flooding, Bellman-Ford, Dijkstra, **distance vector** and **link state**) and **inter-domain routing** with autonomous systems and **BGP**. This matters because it explains how a packet actually finds its way across the Internet: forwarding decides what to do with each packet, and routing decides how the tables behind that decision are built.

> [!info] How the exercise sheet shaped this note
> Exercise 5 ("Routing and Switching") focuses on: virtual circuit vs. datagram switching and which switching method fits which application; which OSI layer an interconnection device works on; hub vs. switch; what the spanning tree algorithm guarantees; working with /24 networks (number of hosts, subnet mask, address ranges); and routing decisions with a static routing table and the **longest matching prefix** rule (the sheet points to slides M06-33/34 and the book section on CIDR). These topics get extra depth below. The exercises themselves are not solved here.

> [!warning] Slides with figures
> Several slides are mostly figures (M06-10, -22, -29, -30, -31, -45/46, -62, -64, -66/67). Only their text could be extracted. The IPv4/IPv6 header layouts below therefore come from the book (Fig. 5-46 and 5-56), and graph examples whose edges could not be read reliably are replaced by marked own examples.

---

## Key Concepts

### 1. Objectives and topics (M06-2)
- Understand how to **find a suitable path** between parties.
- Present the most relevant **devices for "connecting" parties**.
- Learn how the Internet is interconnected on **Layer 3**.

Topics: switching and signaling; internetworking devices on Layers 1+2 (addresses, spanning tree algorithm); routers and IP on Layer 3 (IP, routing table, addresses, address resolution); routing algorithms (shortest path, Bellman-Ford, Dijkstra, distance vector, link state); inter-domain aspects.

---

### 2. Switching and signaling

#### 2.1 Definitions (M06-3)
- **Switching** = on-demand provisioning of a **temporary path** across one or more networks. It can be done in two ways:
  1. by **interconnected switching centers**, as in the traditional telephone network POTS (*circuit switching*);
  2. by **independent routers**, the Internet approach (*connectionless switching → routing*).
- **Signaling** = the communication needed to *perform* the switching, both between **end systems and the network** and between **intermediate systems inside the network**. Example: dialing a number and the exchanges negotiating a path is signaling; the phone conversation itself is not.

#### 2.2 Taxonomy of transmission methodologies (M06-4)

```mermaid
graph TD
  T[Transmission methodologies] --> CS["Circuit switching<br/>(e.g. telephone system)"]
  T --> SF[Store-and-forward switching]
  SF --> MS["Message switching<br/>(historical precursor of packet switching)"]
  SF --> PS[Packet switching]
  PS --> VC["Virtual circuit switching<br/>connection-oriented<br/>(e.g. Frame Relay, ATM, MPLS)"]
  PS --> DG["Datagram switching<br/>connectionless<br/>(e.g. the Internet)"]
```

**Store-and-forward** means an intermediate node first receives a unit (message or packet) **completely** before forwarding it. Circuit switching is the only method here that does not store anything along the way.

#### 2.3 Circuit switching (M06-5)
- Also called **line switching**. It was the dominant switching technology of the public telephone network.
- An **end-to-end, non-storing line/circuit** is set up first, through local exchanges (LE) and long-haul exchanges (LHE).
- The transmission delay in the circuit is determined only by the **physical transmission delays**.
- All bits are sent **sequentially** with **fixed bandwidth**, so the **order is kept unchanged** ("wire-like" features).
- A classic technology; fully digital switching is possible.

The book adds the timing view *(Book, Sec. 2.6.5, pp. 161–164)*:
- An end-to-end path must be set up **before any data is sent**. The call request must travel all the way to the destination and be acknowledged. Setup can easily take 10 s for a phone call, which is too long for short transactions such as credit card checks.
- After setup, the only delay is propagation (about 5 ms per 1000 km), and there is **no congestion during the call**: you can get a busy signal while setting up, but not once the call is running. Congestion happens at **setup time**.
- Reserved but unused bandwidth is **wasted**.
- If a switch fails, **all circuits through it are terminated**.

#### 2.4 Message switching (M06-6)
- Implemented **on top of** packet-switching or circuit-switching networks.
- Each **message is received in full before it is forwarded** (store-and-forward) by every relay.
- A message has a **header** (source, destination, length) and the **message text**.
- Examples: **e-mail**, Usenet over UUCP.
- Drawback: a relay must buffer whole messages, and the next hop can only start once the full message has arrived.

#### 2.5 Virtual circuit (VC) switching (M06-7)
- A **VC** makes transmission over a **packet-switched** network look as if there were a **dedicated physical link** between sender and receiver.
- The VC is **set up by a signaling protocol**.
- **All packets follow the same path** and carry a **virtual circuit ID** instead of the full address.
- Every intermediate node stores the **path context** (state).

How this works inside routers *(Book, Sec. 5.1.4, pp. 359–360)*: each router keeps a table that maps *(incoming line, incoming VC ID)* to *(outgoing line, outgoing VC ID)*. Routers may **rewrite the VC ID** on each hop. This is needed because two different hosts can both pick ID 1 for their connection, and a downstream router could not tell them apart. This rewriting is called **label switching**. The Internet example is **MPLS** (MultiProtocol Label Switching), which puts a 20-bit label in front of IP packets inside ISP networks. When the virtual circuits are used for a whole session, the route is decided only once at setup. The book calls this **session routing** *(Book, Sec. 5.2, p. 362)*.

#### 2.6 Packet (datagram) switching (M06-8)
- Switching of **packets of limited but variable length**.
- Packets are **received in full before being forwarded** (store-and-forward).
- A packet has a **header** with switching and length information. Switching is based on the **source/destination address** (datagram) or on a **VC ID** (virtual circuit). Then comes the packet content.
- Example: the PDU of the **Internet Protocol (IP)**.

In a datagram network, each packet is **routed independently**. A router can change its table between two packets of the same message, so packets of one message can take **different paths** and arrive **out of order** *(Book, Sec. 5.1.3, pp. 358–359)*. The book explains the **packet size limit** like this: it stops one user from monopolizing a line for many milliseconds, and it lets the first packet of a long message be forwarded before the second has fully arrived (pipelining) *(Book, Sec. 2.6.5, p. 163)*.

#### 2.7 Comparison (M06-9)
The slide compares the four methods in timing diagrams over the same path:
- **Circuit switching:** call request → (trunk allocation time, propagation delay) → call accepted → the data `ABCD` flows continuously.
- **Message switching:** the whole message `Msg` is stored at each hop and then sent on, with **queuing delay** at each node.
- **Virtual circuit switching:** call request/call accepted first, then packets Pkt1–Pkt3 **pipelined** along the fixed path.
- **Datagram switching:** no setup. Pkt1–Pkt3 are sent at once and pipelined.

| Issue | Circuit switching | Message switching | Virtual circuit | Datagram |
|---|---|---|---|---|
| Setup needed? | Yes (call setup) | No | Yes (signaling) | No |
| Dedicated path/bandwidth | Yes, reserved | No | Path fixed; resources *can* be reserved | No |
| Store-and-forward | No | Yes (whole message) | Yes (per packet) | Yes (per packet) |
| Addressing per unit | None (the circuit is the address) | Full address | Short VC ID | Full source + destination address |
| State in intermediate nodes | Per circuit | None | Per VC | None |
| Order preserved? | Yes | Per message | Yes (same path) | Not guaranteed |
| Effect of a node failure | All circuits through it are lost | Messages stored there may be lost | All VCs through it are terminated | Only queued packets are lost; others are rerouted |
| QoS / congestion control | Easy (reserved) | Hard | Easy if resources are reserved at setup | Difficult |
| Wasted capacity | Idle reserved bandwidth | — | Possibly reserved resources | None (statistical multiplexing) |

The rows on addressing, state, failures and QoS for VC vs. datagram follow *(Book, Sec. 5.1.5, Fig. 5-4, pp. 361–362)*. The book's key trade-offs:
- **Setup time vs. address parsing time.** A VC router just indexes a table by the VC number. A datagram router needs a more complex lookup of the destination address in every packet.
- **Header overhead.** Full addresses in every datagram cost bandwidth when packets are short.
- **Robustness.** If a VC router crashes, every VC through it is aborted. A datagram network just routes around the failure.
- **Fit for the traffic.** For short transactions, VC setup can "dwarf the use of the circuit". For long-lived flows (e.g., VPN between offices), permanent VCs make sense.

Behind this is the debate over what service the network layer should offer *(Book, Sec. 5.1.2, pp. 356–357)*. The **Internet camp** argues that the network is inherently unreliable anyway, so hosts should do error and flow control themselves. The network then only needs connectionless `SEND PACKET`/`RECEIVE PACKET`. This is the **end-to-end argument**. The **telephone camp** argues for a reliable, connection-oriented service because QoS is hard without connections. IP (connectionless) won. But connection-oriented features keep coming back inside the Internet: MPLS and VLANs.

> [!note] Additional explanation (not from slides or book)
> A useful rule of thumb: the more **bursty and short** the traffic, the more datagram switching wins, because setup cost and idle reserved capacity dominate. The more **long-lived, steady and delay-sensitive** the traffic, the more circuits or VCs win, because their one-time setup cost is spread over a long time and they offer guarantees.

---

### 3. Internetworking and interconnection devices

#### 3.1 Internetworking (M06-10, -11)
A real internet combines different technologies: Ethernet segments, token ring, WLANs (IEEE 802.11) with mobile participants, and a backbone. Devices on different layers connect them:
- a **repeater** joins two Ethernet segments on Layer 1;
- a **bridge** joins Ethernet and token ring on Layer 2;
- a **router** joins networks on Layer 3 (towards the Internet);
- a **gateway** joins applications on higher layers (e.g., e-mail).

#### 3.2 Devices and layers (M06-12)

| Layer | Device | Decides based on |
|---|---|---|
| Application | **Application gateway** (e.g., mail forwarder, firewall) | Content/format of application data |
| Transport | **Transport gateway**, firewall | Transport connections (ports) |
| Network | **Router** | Network-layer (IP) addresses in the packet header |
| Data link (MAC) | **Bridge, switch** | MAC addresses in the frame header |
| Physical | **Repeater, hub** | Nothing; only signals |

A **frame** (built by the data link layer) = frame header + **packet** (supplied by the network layer: packet header + TCP header + user data) + checksum (CRC). Each layer has its own headers (and possibly trailers) and its **own addresses** (MAC, network, ...).

The book's key point: *the layer matters because different devices use different pieces of information to decide how to switch* *(Book, Sec. 4.8.4, p. 340)*. A router strips the frame header and trailer and looks only at the packet. It does not even know whether the packet came in over a LAN or a point-to-point line. A bridge looks only at the MAC header and must not look inside the payload.

#### 3.3 Repeater (Layer 1) (M06-13)
- Couples physical media by **signal regeneration/amplification**.
- The media may differ, e.g., twisted pair and fiber (electric-optical repeater). The **Layer-2 protocol must be identical** on both sides.
- **No intermediate storage**, no handling of PDUs or frames.
- Main uses: **extend the physical size** of LANs; **change the physical medium** (e.g., copper → fiber).
- **Advantages:** simple and cheap; no data processing; only regenerates the signal; very long-haul connections possible (transatlantic cabling).
- **Drawbacks:** **no filtering**, so all signals are forwarded; **no increase in network capacity**.

Book example: classic Ethernet allowed four repeaters to extend the maximum cable length from 500 m to 2500 m *(Book, Sec. 4.8.4, pp. 340–341)*.

#### 3.4 Hub (Layer 1) (M06-14)
- **Hub = repeater with multiple ports.**
- Typical **star topology** with a separate line to each device; hubs can be cascaded.
- Aggregates (concentrates) many connections.
- **Total throughput does not increase** (unlike a switch). All ports form **one collision domain**.

The book adds: all lines into a hub must run at the **same speed**. If two frames arrive at once, they collide, just as on a coax cable *(Book, Sec. 4.8.4, p. 341)*.

#### 3.5 Bridges (Layer 2) (M06-15, -16)
- A bridge couples networks on **Layer 2** and needs a **MAC address per port**.
- **Non-translating:** couples networks of the same type (e.g., IEEE 802.x with 802.x). **Translating:** couples different types (802.x with 802.y, x ≠ y).
- Traffic is either **intra-networking** (stays within Net A) or **inter-networking** (crosses the bridge to Net B/C).
- **Main tasks:** accept and forward frames, using a **learning mechanism**. A bridge adds **no extra frame headers**.
- **Advantage:** **more network capacity through partitioning**. Each partition can run with the full number of stations and full length specifications.
- Synonyms: bridges, **Layer-2 switches, LAN switches**.

Bridge types (M06-16):

| Dimension | Options |
|---|---|
| Number of ports | 2-port / multiport |
| Location | Local / remote (historic: LAN–LAN or LAN–WAN–LAN coupling) |
| MAC types coupled | Translating (different) / non-translating (same) |
| Visibility to end systems | **Transparent** (invisible) / **source routing** (visible, hosts specify the route) |

**Switch = transparent, multiport bridge.**

Why bridges are worth having *(Book, Sec. 4.8.1, pp. 332–333)*: organizations end up with multiple LANs because of (1) autonomous departments, (2) geographic spread and cable length limits (e.g., 200 m for twisted-pair Gigabit Ethernet), and (3) **load**: on one shared LAN, all stations share a fixed bandwidth. *Two separate LANs have twice the capacity of one*, as long as the bridge does not send traffic where it is not needed. Bridges also act like **fire doors**: a broken node spewing garbage cannot clog other LANs. The book notes that translating bridges "never worked well": different frame formats, different maximum frame lengths (too-long frames must be dropped), and different security/QoS features. So modern bridges join one network type, and **routers** join different types *(Book, Sec. 4.8.4, p. 341–342)*.

#### 3.6 MAC addresses (M06-17)
- **Medium Access Control (MAC) address**, also "hardware address" or "physical address".
- Every **port/network interface** of a communicating device has a unique identifier.
- Valid **within this network only** (e.g., within an 802.3 Ethernet LAN or an 802.11 WLAN).
- Usually **assigned by the manufacturer**.
- IEEE number space: **48 bit (6 byte)** → $2^{48} = 281{,}474{,}976{,}710{,}656$ possible addresses. Example: `00-21-CC-B6-62-7A` (hex).

> [!note] Additional explanation (not from slides or book)
> Compare this with IP addresses (Sec. 5). MAC addresses are **flat**: the number says nothing about *where* the device is. That is why a bridge must learn every single address. IP addresses are **hierarchical** (network + host part), so a router only needs one entry per network.

#### 3.7 Transparent bridges and backward learning (M06-18)
**Transparent bridges (IEEE 802.1D):**
- Hosts **do not need to know** that bridges exist.
- The **bridge makes the forwarding decision** itself ("self-decisive"):
  - do **not forward when unnecessary** (destination on the same side);
  - **always forward broadcast frames**.
- The bridge keeps a **forwarding table** (filter database): host → port.
  - It **learns** host locations by examining frames, using the **source address**.
  - The table is an **optimization** and does not need to be complete.
- Bridges are therefore more complex devices.

Slide example: hosts A, B, C (and a router) behind port 1, hosts X, Y, Z behind port 2. Table: A→1, B→1, C→1, X→2, Y→2, Z→2.

The complete algorithm *(Book, Sec. 4.8.2, pp. 334–336)*:
1. The bridge runs in **promiscuous mode** and accepts every frame on every port.
2. **Backward learning:** when a frame from source S arrives on port p, store (S → p, current time). The frame's *origin* tells the bridge where S lives.
3. **Forwarding decision** for a frame to destination D that arrived on port p:
   - If D's port is **the same as p** → **discard** (the frame is already on the right segment, e.g., behind a hub).
   - If D's port is **known and different** → forward **only** to that port.
   - If D is **unknown** (or broadcast) → **flood**: send to all ports except p.
4. **Aging:** entries are timestamped and purged after a few minutes without traffic. So a host that **moves** works again within minutes without manual configuration. A host that stays **silent** for a few minutes will receive flooded traffic until it sends something again.

```mermaid
flowchart TD
  F[Frame from S arrives on port p, destination D] --> L["Learn/refresh: table[S] = p, timestamp now"]
  L --> Q{Is D in the table?}
  Q -- "No / broadcast" --> FL[Flood on all ports except p]
  Q -- Yes --> S{"table[D] == p?"}
  S -- Yes --> DR[Discard: already on the right segment]
  S -- No --> FW["Forward only on port table[D]"]
```

Because only the MAC header is needed, a bridge can start forwarding as soon as the destination field has arrived. This is **cut-through switching** (wormhole routing). It reduces latency and buffering *(Book, Sec. 4.8.2, p. 336)*.

#### 3.8 Redundant paths and broadcast storms (M06-19)
Bridge-coupled networks may have **redundant paths** (wanted for reliability). The problems:
- **Replication**: the same frame is received many times, along different paths.
- **Endlessly circulating frames (looping)**: redundant paths cause network breakdown through **broadcast storms**.

Possible solutions:
- Do not allow redundant paths, or throw frames away.
- **Make bridges smarter:**
  - **Spanning Tree Algorithm** (Radia Perlman, 1985, IEEE 802.1D);
  - **Rapid Spanning Tree Protocol** (IEEE 802.1D, revision 2004);
  - **Shortest Path Bridging** (IEEE 802.1aq, 2012).

The book shows why the loop never ends *(Book, Sec. 4.8.3, pp. 337–338)*: bridges B1 and B2 are connected by two parallel links. A frame F0 to an unknown destination is flooded by B1 on both links (F1, F2). B2 cannot know they are copies of one frame, so it floods each back (F3, F4), and so on forever. Unlike IP packets, **Ethernet frames have no TTL field**, so nothing ever removes them.

#### 3.9 LAN switches (M06-20) and switches vs. hubs (M06-21)
- **Switch = powerful transparent bridge with high port density.** It is the device in charge of frame forwarding.
- Inside: per-port interfaces, a **forwarding table** (MAC address → port) and a **coupling matrix** (switch fabric) that allows **parallel forwarding** (e.g., 1→3 and 2→4 at the same time).
- **Switched LAN:** star topology with the switch at the center.
  - Every attached host gets the **full link capacity**.
  - Send/receive are separate: **full duplex** (otherwise half duplex).
  - Several received PDUs are forwarded **in parallel**.

Comparison:

| | Hub (Layer 1) | LAN switch (Layer 2) |
|---|---|---|
| What it does with a frame | **Repeats** every signal to all ports | **Examines** every frame and forwards it only where needed |
| Address handling | None | Address examination, learning, forwarding table |
| Capacity | Shared by all ports (one collision domain) | Full link capacity per port; parallel forwarding |
| Forwarding mode | Bit-by-bit | **Store-and-forward** or **cut-through** |
| Internal architecture | — | **Blocking** vs. **non-blocking** |
| Duplex | Half duplex | Half or **full duplex** |
| CSMA/CD | Needed | **Not used** on full-duplex point-to-point links |

In the slide figure, A sends "BCDE" to E. The hub puts it on every port. The switch delivers it only to E's port.

> [!note] Additional explanation (not from slides or book)
> - **Store-and-forward:** the switch receives the whole frame and checks the CRC before forwarding. Corrupted frames are dropped, but every frame waits its full transmission time.
> - **Cut-through:** forwarding starts after the destination address. Latency is lower, but corrupted frames get forwarded too.
> - **Non-blocking:** the switch fabric can carry traffic between all port pairs at full rate at the same time. A **blocking** fabric cannot, so some transfers have to wait even if their output ports are free.

---

### 4. The spanning tree algorithm (STA)

#### 4.1 Idea (M06-22)
Overlay the physical topology with a **loop-free tree**. Some bridge ports are put into **blocked** state (link unused). The others are **forwarding** ports. The blocked links remain physically present as **backup** and are reactivated if the topology changes.

Key property: **exactly one active path between any two LANs**, and still **all LANs and bridges connected** *(Book, Sec. 4.8.3, p. 338)*. "Spanning" = reaches every node; "tree" = no cycles.

#### 4.2 Overview (M06-23)
- Every bridge has a **unique ID** (e.g., B1, B2, B3). Control frames can be sent to bridges.
- Every **port** of a bridge has a **weight (access cost)** and is uniquely identified per bridge.

Steps:
1. Select the bridge with the **smallest ID as root**.
2. Select a **root port** for each bridge.
3. On each LAN, select the bridge **"closest" to the root** as that LAN's **designated bridge** (the ID breaks ties).
4. Each bridge **forwards frames over each LAN for which it is the designated bridge**.

#### 4.3 Details (M06-24)
1. **Root election.** Every bridge first assumes it is the root and sends **hello messages** with its ID. When a bridge receives a hello with a **smaller ID**, it **steps back** and forwards the received hello (broadcast).
2. **Root port.** The root port of a bridge is its **cheapest weighted port towards the root**: the one that **minimizes the sum of access costs on the path to the root**. Link capacity can be used as the cost function.
3. **Designated bridge.** On each LAN, the bridge with the **cheapest root access** becomes the designated bridge. The **root bridge is the designated bridge for all LANs attached to it**.
4. **Forwarding.** Frames are forwarded on ports for which the bridge is the designated bridge, or on its root port. All other ports are blocked.

The book's version *(Book, Sec. 4.8.3, pp. 338–340)*: bridges periodically broadcast **configuration messages** to their neighbors. These messages are *not* forwarded. Each message contains the sender's ID (based on its MAC address, which is globally unique), the ID of the bridge it believes is the root, and its **distance to the root**. Every bridge remembers the shortest path to the root and **turns off ports that are not on a shortest path**. The algorithm keeps running during normal operation to detect topology changes. It was revised in 2001 (Rapid STP) to converge faster after changes.

> [!warning] Cost model: slides vs. book
> The slides weigh each **port** with an access cost and add up the costs of the ports a frame leaves through on its way to the root (see the example). The book uses **hop count** in its example (Fig. 4-44) and breaks ties by the lowest bridge ID. The principle is the same. For exercises, use the slides' port-cost model.

#### 4.4 Worked example (M06-25 to M06-27)
Topology (reconstructed from the text of the slides): five bridges and five LANs. The number next to a bridge's connection is that **port's cost**.

| Bridge (ID) | Ports (LAN: cost) |
|---|---|
| B1 (93) | LAN 1: 12, LAN 3: 20 |
| B2 (27) | LAN 1: 5, LAN 3: 5, LAN 4: 8 |
| B3 (18) | LAN 3: 10, LAN 2: 7 |
| B4 (3) | LAN 3: 5, LAN 5: 10 |
| B5 (9) | LAN 4: 6, LAN 5: 10 |

**Step 1 – root:** the smallest ID is 3 → **B4 is the root bridge**.

**Step 2 – root ports.** Path cost = sum of the costs of the ports used *towards* the root (the root's own ports cost nothing):

| Bridge | Candidate paths to the root | Cost | Root port |
|---|---|---|---|
| B3 | via LAN 3 (directly to B4) | 10 | **LAN 3** |
| B1 | via LAN 3 directly | 20 | |
| | via LAN 1 → B2 → LAN 3 | 12 + 5 = **17** | **LAN 1** |
| B2 | via LAN 3 directly | **5** | **LAN 3** |
| | via LAN 4 → B5 → LAN 5 | 8 + 10 = 18 | |
| | via LAN 1 → B1 → LAN 3 | 5 + 20 = 25 | |
| B5 | via LAN 5 directly | **10** | **LAN 5** |
| | via LAN 4 → B2 → LAN 3 | 6 + 5 = 11 | |

**Step 3 – designated bridges** (cheapest root access *from that LAN*):

| LAN | Candidates | Designated bridge |
|---|---|---|
| LAN 1 | B2 (cost 5 to root) vs. B1 (whose own path to the root goes *through* LAN 1 and B2) | **B2** |
| LAN 2 | only B3 | **B3** |
| LAN 3 | root is attached | **B4 (root)** |
| LAN 4 | B2 (5) vs. B5 (10) | **B2** |
| LAN 5 | root is attached | **B4 (root)** |
| — | B1 and B5 are designated for **no** LAN | — |

**Step 4 – result.** Forwarding ports are the designated ports plus the root ports. **Blocked: B1's port to LAN 3 and B5's port to LAN 4.**

```mermaid
graph TD
  B4["B4 (ID 3)<br/>ROOT"] --- L3[LAN 3]
  B4 --- L5[LAN 5]
  L3 --- B2["B2 (ID 27)"]
  L3 --- B3["B3 (ID 18)"]
  B2 --- L1[LAN 1]
  B2 --- L4[LAN 4]
  B3 --- L2[LAN 2]
  L1 --- B1["B1 (ID 93)"]
  L5 --- B5["B5 (ID 9)"]
  B1 -. blocked .- L3
  B5 -. blocked .- L4
```

Check: there is exactly one path between any two LANs (e.g., LAN 1 ↔ LAN 5: LAN 1 – B2 – LAN 3 – B4 – LAN 5). If B2 failed, the blocked ports of B1 and B5 would become active after the algorithm re-converges.

> [!warning] Reconstruction
> The port costs above were read from the text layer of the figure. They are consistent with every path cost and result listed on M06-25/26. Still, check them against the slide drawing.

---

### 5. Layer 3: the Internet and IP

#### 5.1 Internet design principles (M06-28)
- **Separate network technologies and services.** Services are provided independently of the network. Service providers are usually distinct from network providers.
- **End-to-end architecture / end-to-end principle.** The network provides **best-effort packet delivery** (routing). **Routers** interconnect networks via a **standardized protocol (IP)**. **Intelligent processing happens at the edge** (in the hosts).
- **Scalability through distributed design and decentralized control.** Network providers operate independently as **Autonomous Systems (AS)** with their own routers. **Delegation principle**, e.g., hierarchical routing or DNS.

The book states the goals for the network layer service *(Book, Sec. 5.1.2, pp. 356–357)*: it should be independent of the router technology; the transport layer should be shielded from the number, type and topology of routers; and addresses should follow a **uniform numbering plan** across LANs and WANs.

#### 5.2 IP networks and subnetworks (M06-29)
The slide shows an example of a network made of several IP subnetworks connected by routers (figure only). The concept: **all interfaces in one subnetwork share an address prefix**, and routers connect different subnetworks.

#### 5.3 IPv4 header (M06-30, RFC 791, Sept. 1981)
The slide notes: **IHL** = IP Header Length (in 32-bit words), **DF** = Don't Fragment, **MF** = More Fragments. The header layout and field meanings follow *(Book, Sec. 5.6.1, Fig. 5-46, pp. 439–442)*:

| Bits 0–3 | 4–7 | 8–15 | 16–18 | 19–31 |
|---|---|---|---|---|
| Version | IHL | Differentiated services | Total length (16) | |
| Identification (16) | | | unused, DF, MF | Fragment offset (13) |
| Time to live (8) | | Protocol (8) | Header checksum (16) | |
| Source address (32) | | | | |
| Destination address (32) | | | | |
| Options (0 or more 32-bit words), padded | | | | |

The header has a **20-byte fixed part** plus options. It is sent **big-endian** (network byte order).

| Field | Size | Meaning and *why* |
|---|---|---|
| **Version** | 4 bit | 4 for IPv4. Having it first allows a long transition between versions. |
| **IHL** | 4 bit | Header length in 32-bit words. Min. 5 (20 bytes, no options), max. 15 → **60 bytes**, so at most **40 bytes of options**. |
| **Differentiated services** | 8 bit | Originally *Type of service*. Now 6 bits for the service class plus 2 bits for **ECN** (explicit congestion notification). |
| **Total length** | 16 bit | Header + data, max. **65,535 bytes**. |
| **Identification** | 16 bit | All fragments of one datagram carry the same value, so the receiver knows which datagram a fragment belongs to. |
| unused bit | 1 bit | (Joke proposal: the "evil bit".) |
| **DF** (Don't Fragment) | 1 bit | Routers must not fragment. Used for **path MTU discovery**: the packet either arrives in one piece or an error comes back. |
| **MF** (More Fragments) | 1 bit | Set in all fragments except the last, so the receiver knows when all have arrived. |
| **Fragment offset** | 13 bit | Position of the fragment in the datagram, in units of **8 bytes** → max. 8192 fragments. |
| **Time to live (TTL)** | 8 bit | Originally seconds, in practice a **hop counter**. Decremented at every hop; at 0 the packet is discarded and a warning is sent to the source. Prevents packets from circling forever. |
| **Protocol** | 8 bit | Which transport protocol gets the payload (e.g., TCP, UDP). Numbers are managed by IANA. |
| **Header checksum** | 16 bit | One's-complement sum of all 16-bit header words. Covers **only the header** and must be **recomputed at every hop** (because TTL changes). |
| **Source / Destination address** | 32 bit each | IP addresses of the source and destination **interfaces**. |
| **Options** | variable | Security, strict/loose source routing, record route, timestamp. Rarely used today. |

#### 5.4 IPv6 header (M06-31, RFC 2460, Dec. 1998)
Layout and meaning *(Book, Sec. 5.6.3, Fig. 5-56, pp. 458–461)*. The **fixed header is 40 bytes**:

| Bits 0–3 | 4–11 | 12–31 |
|---|---|---|
| Version (=6) | Differentiated services (8) | Flow label (20) |
| Payload length (16) | Next header (8) | Hop limit (8) |
| Source address (128 bit = 16 bytes) | | |
| Destination address (128 bit = 16 bytes) | | |

- **Flow label:** marks packets that belong together and need the same treatment (a "pseudo-connection"). This tries to combine the flexibility of datagrams with the guarantees of virtual circuits.
- **Payload length:** bytes *after* the 40-byte header (unlike IPv4's Total length).
- **Next header:** the type of the next (extension) header, or of the transport protocol if this is the last IP header.
- **Hop limit:** the same as TTL in practice; renamed to reflect how it is really used.
- **Notation:** 8 groups of 4 hex digits, e.g., `8000:0000:0000:0000:0123:4567:89AB:CDEF` → `8000::123:4567:89AB:CDEF`. Leading zeros can be dropped, and one run of zero groups can be replaced by `::`.

**What IPv6 removed, and why** *(Book, Sec. 5.6.3, pp. 460–461)*:

| IPv4 field | IPv6 | Reason |
|---|---|---|
| IHL | gone | Fixed header length |
| Protocol | → Next header | Says what follows the last IP header |
| Identification, DF, MF, Fragment offset | gone (fragmentation extension header) | Hosts use **path MTU discovery**. Routers do not fragment; they drop too-large packets and send an error back. The minimum packet size was raised from 576 to 1280 bytes. |
| Header checksum | gone | Costs performance; data link and transport layers already have checksums |
| Options | → extension headers | Hop-by-hop options, destination options, routing, fragmentation, authentication, encrypted security payload |

IPv6 has 7 fields instead of 13, so routers can process packets faster *(Book, Sec. 5.6.3, p. 457)*.

#### 5.5 Global IP addresses and address classes (M06-32, -33)
Properties of IP addresses: **globally unique** and **hierarchical** (network part + host part), **32 bits** long, written in **dotted decimal notation**, e.g., `10.3.2.4`, `137.193.66.81`, `192.12.69.77`.

**Classful addressing (RFC 870, Oct. 1983) – historical, no longer used:**

| Class | Leading bits | Network bits | Host bits | Networks | Hosts per network | Address range (book) |
|---|---|---|---|---|---|---|
| A | `0` | 7 | 24 | $2^7 = 128$ | $2^{24} = 16{,}777{,}216$ | 1.0.0.0 – 127.255.255.255 |
| B | `10` | 14 | 16 | $2^{14} = 16{,}384$ | $2^{16} = 65{,}536$ | 128.0.0.0 – 191.255.255.255 |
| C | `110` | 21 | 8 | $2^{21} = 2{,}097{,}152$ | $2^8 = 256$ | 192.0.0.0 – 223.255.255.255 |
| D (multicast) | `1110` | — | — | — | — | 224.0.0.0 – 239.255.255.255 |
| Reserved | `11110` (slide) / `1111` (book) | — | — | — | — | 240.0.0.0 – 255.255.255.255 |

The ranges in the last column are from *(Book, Sec. 5.6.2, Fig. 5-53, p. 449)*. Notice that the class could be read from the first bits, so the prefix length was implicit.

> [!warning] Minor notation difference
> The slide labels the reserved class with leading bits `11110`. The book's Fig. 5-53 shows class E as `1111`. The slide's version is the historic class E/F split. Neither is used today.

**Why classes failed** *(Book, Sec. 5.6.2, pp. 449–450)*: block sizes are fixed. Class A (16 M hosts) is too big for almost everyone, class C (256) is too small, so everyone asked for class B. More than half of all class B networks had fewer than 50 hosts. This is the "three bears problem", and it wasted millions of addresses.

**Today: classless addressing (CIDR, RFC 1519 Sept. 1993, RFC 4632 Aug. 2006).** The address is split into **network, subnetwork and host parts of variable length**, defined by a **netmask**. **CIDR = Classless Inter-Domain Routing.**

**Slide efficiency example:** a **point-to-point link between two routers** needs **3 addresses** (one per router plus the broadcast address).
- Class-based: one class C network → $3/256 = 1.17\,\%$ of the addresses used.
- Classless: 2 host bits ($2^2 = 4$ addresses) → $3/4 = 75\,\%$ used.

> [!note] Additional explanation (not from slides or book)
> Strictly, a /30 block (2 host bits) has 4 addresses: network address, two router addresses and broadcast. The slide counts the 3 addresses that are "in use" (two hosts + broadcast) out of 4. Either way, the point is the same: classless prefixes let the block size match the need.

#### 5.6 IPv4 address structure, prefixes and netmasks (M06-34)
All host interfaces in the **same subnetwork share a common address prefix**: the **network part**. The rest is the **host part**.

Slide example: hosts A = 10.90.12.195, B = 10.90.12.205, C = 10.90.12.221 in one IP subnet behind a router.
- C in binary: `00001010.01011010.00001100.11011101`.
- Network notation: **10.90.12.192/26** → the first **26 bits** are the network part.
- **Netmask** = all network bits set to 1: `11111111.11111111.11111111.11000000` = **255.255.255.192**.

Step by step for why A, B and C are in this subnet:
1. /26 means 32 − 26 = **6 host bits** → block size $2^6 = 64$.
2. Only the last byte is split: 2 network bits + 6 host bits. The mask byte is `11000000` = 192.
3. Blocks in the last byte: 0–63, 64–127, **128–191**, **192–255**.
4. 195, 205 and 221 all lie in **192–255** → network address 10.90.12.192, broadcast 10.90.12.255.
5. Formally: `address AND netmask = network prefix`. For example, 221 = `11011101`, and `11011101 AND 11000000` = `11000000` = 192. ✓

The book's view *(Book, Sec. 5.6.2, pp. 443–444)*:
- A **prefix** is a contiguous block of addresses. It is written as the lowest address plus the prefix length, so the block size is always a **power of two**.
- Because the prefix length cannot be inferred from the address alone, **routing protocols must carry the prefixes**.
- An IP address identifies a **network interface**, not a host. A router with several interfaces has several IP addresses.
- **Advantage of hierarchy:** routers forward only on the network part, so they need about 300,000 prefixes instead of a billion host entries.
- **Disadvantages:** a host's address depends on its location (mobility needs extra mechanisms), and address space is wasted if blocks are too large.

**Subnetting** *(Book, Sec. 5.6.2, pp. 444–446)*: an organization splits its block internally into several networks. This is invisible from the outside. Book example: 128.208.0.0/16 is split into CS 128.208.128.0/17 (half), EE 128.208.0.0/18 (a quarter), Art 128.208.96.0/19 (an eighth), with one eighth left unallocated. Each piece must be **aligned** to its size. For destination 128.208.2.151: AND with 255.255.128.0 gives 128.208.0.0 ≠ 128.208.128.0, so it is not CS. AND with 255.255.192.0 gives 128.208.0.0 = the EE prefix → forward to EE.

**Route aggregation and CIDR** *(Book, Sec. 5.6.2, pp. 446–449)*: CIDR is the reverse of subnetting. Several small prefixes are **combined into one larger prefix (supernet)** to keep routing tables small. Book example (block of 8192 addresses from 194.24.0.0):

| University | First address | Last address | Count | Prefix |
|---|---|---|---|---|
| Cambridge | 194.24.0.0 | 194.24.7.255 | 2048 | 194.24.0.0/21 |
| Edinburgh | 194.24.8.0 | 194.24.11.255 | 1024 | 194.24.8.0/22 |
| (available) | 194.24.12.0 | 194.24.15.255 | 1024 | 194.24.12.0/22 |
| Oxford | 194.24.16.0 | 194.24.31.255 | 4096 | 194.24.16.0/20 |

Oxford cannot start at 194.24.8.0 because a block of 4096 must be **aligned on a 4096 boundary**. The London router needs three entries. It advertises a single aggregate **194.24.0.0/19** to New York.

> [!warning] Typo in the book
> The book's text uses 194.24.x.x, but its Figures 5-51/5-52 show 192.24.x.x. The text version (194.24) is used here.

#### 5.7 Longest matching prefix
Prefixes may **overlap**. The rule: a packet goes in the direction of the **most specific route**, the **longest matching prefix**, which contains the fewest addresses *(Book, Sec. 5.6.2, p. 448)*. Example: New York sends 194.24.0.0/19 to London, but a more specific 194.24.12.0/22 to San Francisco. An address in 194.24.12.0–194.24.15.255 matches both. /22 is longer, so it goes to San Francisco. All other addresses in the /19 go to London. If both a /20 and a /24 match, the /24 wins. The **default route** (0.0.0.0/0) matches everything with length 0, so it is used only if nothing else matches.

> [!note] Additional explanation (not from slides or book)
> Why does "longest" mean "best"? A longer prefix describes a *smaller* set of addresses, so it is more specific information. Someone made the effort to install a special route for exactly that smaller set, and that exception should override the general rule. Real routers do not scan the table linearly. They use tries and special hardware (TCAM), which the book mentions as "complex algorithms ... in custom VLSI chips" *(Book, p. 449)*.

**Special addresses** *(Book, Sec. 5.6.2, Fig. 5-54, p. 451)*: 0.0.0.0 = "this host" (used while booting); network 0 = "this network"; **255.255.255.255 = broadcast on the local network**; network + all-ones host part = broadcast on a distant network (usually disabled); **127.x.y.z = loopback**.

**Private ranges and NAT** *(Book, Sec. 5.6.2, pp. 451–455)*: three ranges are declared **private** and must never appear on the Internet: **10.0.0.0/8**, **172.16.0.0/12**, **192.168.0.0/16**. A **NAT box** replaces the private source address (and the TCP/UDP source port) of outgoing packets with the customer's public address and an index into its translation table. Replies are mapped back via this port. Problems: it breaks global uniqueness and end-to-end connectivity (no unsolicited incoming connections), it adds per-connection state (the Internet becomes "connection-oriented"), and it violates layering because it looks into the transport header. NAT is not on the slides, but it explains why a host's local address differs from what servers see.

#### 5.8 Forwarding vs. routing, hop by hop (M06-35)
- **Forwarding:** select the output port based on the **destination address** and the **routing table**. This happens for every packet.
- **Routing:** the process by which the routing table is **built**.

The book's picture: a router runs two processes. One handles each arriving packet (forwarding). The other fills and updates the tables (the routing algorithm) *(Book, Sec. 5.2, p. 363)*.

How a sender (host or router) delivers a packet:
- **Destination in the same subnetwork:** map the destination IP address to its **MAC address** and send it **directly**.
- **Destination outside:** find the matching **router's IP address** (next hop / default router), map **that** to the router's MAC address, and send the frame to the router.

#### 5.9 The IP routing table (M06-36)
**Required configuration:** host IP address and network mask for every network interface; IP address of the **default router** (more if needed).

**Hosts and routers maintain a single routing table.** It gives the **next IP hop** for a destination. The **forwarding decision uses the entry with the longest matching prefix** of the destination address.

Slide example (a host with two interfaces en0, en1 plus loopback lo0):

| Destination | Gateway | Netif | Meaning |
|---|---|---|---|
| default/0 | 10.5.16.254 | en0 | Default router via en0 |
| default/0 | 10.5.222.254 | en1 | Default router via en1 |
| 10.5.16/21 | link#4 | en0 | Directly connected network on en0 (deliver via ARP) |
| 10.5.222/23 | link#5 | en1 | Directly connected network on en1 |
| 10.5.21.9/32 | 127.0.0.1 | lo0 | Own address on en0 → deliver locally |
| 10.5.222.14/32 | 127.0.0.1 | lo0 | Own address on en1 → deliver locally |
| 127/8 | 127.0.0.1 | lo0 | Loopback network |
| 127.0.0.1/32 | 127.0.0.1 | lo0 | Loopback address |
| 169.254/16 | link#4 | en0 | Link-local addresses |

> [!note] Additional explanation (not from slides or book)
> How to read the slide table, with a destination of my own choosing, **10.5.20.33**:
> 1. 10.5.16/21: 21 bits = 8 + 8 + 5. The third byte, 16 = `00010000`, has its top 5 bits `00010` as the prefix, so the range is 16–23 (10.5.16.0 – 10.5.23.255). 20 lies in it → match, length 21.
> 2. 10.5.222/23 covers 222–223 → no match. The /32 entries and 127/8 → no match. default/0 → match, length 0.
> 3. Longest match: /21 → "link#4, en0", so the host is directly reachable. ARP for 10.5.20.33 on en0 and send directly.
>
> "link#N" means "no gateway, directly attached". A /32 entry with gateway 127.0.0.1 means "this is my own address". The two equal default routes are a tie. Which one is used depends on the system (e.g., first entry or interface priority).

---

### 6. Address mapping: ARP, InARP, DHCP, ICMP

#### 6.1 The problem (M06-37, -40)
IP needs the **MAC address** of either (a) the **destination host** (same subnet) or (b) the **next-hop router**. Slide example: host 10.5.21.9 (MAC `10:0:5a:4f:cd:f9`) wants to connect to 10.5.22.17. Both are in 10.5.16/21, so this is case (a), but the MAC of 10.5.22.17 is unknown ("?????").

Techniques:
- **Encode the physical address in the host part** of the IP address;
- **table-based** mapping (static configuration file);
- or create table entries **on the fly** → ARP.
- Results are **cached** for efficiency.

**Manual, static configuration** of a network interface needs: IP address/subnet mask, default router, DNS server.

#### 6.2 ARP – Address Resolution Protocol (M06-38, -41; RFC 826, Nov. 1982)
ARP creates mapping table entries **on the fly** using the **broadcast capability of the local network**:
1. Look up the IP address in the **ARP table** (IP → physical address bindings).
2. If it is missing, send an **ARP Request as broadcast**: "Who has 10.5.22.17?"
3. Every host receives it. Only the **target machine responds** with its physical address: "**ARP Reply:** 10.5.22.17 is `10:0:5a:4f:f7:20`" (sent directly back).
4. The sender caches the binding. **Table entries are discarded if not refreshed.**

```mermaid
sequenceDiagram
  participant H as Host 10.5.21.9<br/>10:0:5a:4f:cd:f9
  participant LAN as All hosts on the LAN
  participant T as Host 10.5.22.17<br/>10:0:5a:4f:f7:20
  H->>LAN: ARP Request (broadcast): who has 10.5.22.17? (tell 10.5.21.9)
  LAN-->>T: (all hosts receive it, only the owner reacts)
  T->>H: ARP Reply (unicast): 10.5.22.17 is at 10:0:5a:4f:f7:20
  Note over H: cache entry (with timeout)
  H->>T: Ethernet frame to 10:0:5a:4f:f7:20 containing the IP packet
```

Book refinements *(Book, Sec. 5.6.4, pp. 467–469)*:
- The requester puts **its own IP/MAC mapping into the request**, so the target (and every listener) can cache it without another ARP.
- Cache entries **time out after a few minutes** so that changed mappings are picked up.
- **Gratuitous ARP:** a host ARPs for **its own** address at boot. Normally nobody answers, and everyone updates their caches. If someone *does* answer, two hosts have the same IP address.
- **Off-network destinations:** the host ARPs for the **default gateway** (router), not the destination. ARP broadcasts do not cross routers. In the book's example (Fig. 5-61), a packet from host 1 (CS LAN) to host 4 (EE LAN) keeps source IP1 / destination IP4 the whole way. But the Ethernet addresses change per network: E1→E3 on the CS LAN, then E4→E6 on the EE LAN. **IP addresses are end-to-end; MAC addresses are hop-by-hop.**
- **Proxy ARP:** a router answers ARP requests on behalf of a host on another network (e.g., a mobile host away from home).
- In IPv6, ARP's role is taken by **NDP (Neighbor Discovery Protocol)** *(Book, p. 465)*.

#### 6.3 Inverse ARP (M06-39)
Used on connections where the **link-layer endpoint is known but the IP address of the other side is not**, e.g., a **permanent ATM connection** (a VC). The direction is reversed: "I know the circuit, who are you (which IP)?"
1. 130.92.68.1 sends **InARP REQUEST** (source IP 130.92.68.1, destination IP: unknown), "Who are you?".
2. The other end learns 130.92.68.1 and answers **InARP RESPONSE** (source 130.92.68.2, destination 130.92.68.1), "I am ...".
3. Both sides now know each other's IP address.

#### 6.4 DHCP – Dynamic Host Configuration Protocol (M06-41, -42)
- **Automated configuration** of a new IP address.
- The **DHCP server allocates an IP address for a specific duration** (lease).
- **Renewal** of the allocation uses a shorter process.
- **DHCP options:** default router and network mask, **NTP** server (Network Time Protocol), **DNS** server (Domain Name System).
- Roles: DHCP server, **DHCP relays** (forward broadcasts across routers), DHCP clients.

```mermaid
sequenceDiagram
  participant C as DHCP client (no IP yet)
  participant S as DHCP server(s) (possibly via relay)
  C->>S: DHCP DISCOVER (broadcast to 255.255.255.255)
  S->>C: DHCP OFFER (configuration parameters)
  Note over C: may receive several offers
  C->>S: DHCP REQUEST (confirms one offer, rejects the others)
  S->>C: DHCP ACK
  Note over C,S: client uses the address for the lease time,<br/>renews before it expires
  C->>S: DHCP RELEASE (gives the address back)
```

Why leasing *(Book, Sec. 5.6.4, p. 470)*: a host that leaves without returning its address would otherwise **lose it permanently** from the pool. With leases, unused addresses come back automatically. The server identifies a client that has no IP yet by its **Ethernet address** carried in DISCOVER. DHCP replaced the older RARP and BOOTP.

#### 6.5 ICMP – Internet Control Message Protocol (M06-43)
ICMP reports unexpected events and is used for testing. Its messages are carried **inside IP packets**. The slide lists:
- **Echo** (ping);
- **Redirect** (router → source host: "use a better route");
- **Destination unreachable** (protocol, port or host);
- **TTL exceeded** (so datagrams do not cycle forever);
- **Checksum failed**;
- **Reassembly failed**;
- **Cannot fragment** (DF set but fragmentation needed).

Book additions *(Book, Sec. 5.6.4, pp. 465–467)*:
- **Parameter problem** (illegal header field).
- **Source quench** (old choke packet, rarely used).
- **Timestamp request/reply**.
- **Router advertisement/solicitation**.
- **traceroute** cleverly misuses TIME EXCEEDED: it sends packets with TTL = 1, 2, 3, .... Each router along the path drops one and replies, revealing its address.
- "Destination unreachable" is also returned when a DF packet cannot pass a "small-packet" network. This is the basis of **path MTU discovery**.

---

### 7. Routing

#### 7.1 Data path and control path (M06-44)
- The **data path** is in the network layer: data PDUs arrive, are switched using the **routing table**, and leave.
- The **control path** sits on top: **routing PDUs** (encapsulated in N-PDUs or T-PDUs) carry routing information obtained from a **routing protocol**. The **routing algorithm** maintains the routing table.

> [!note] Additional explanation (not from slides or book)
> So a routing protocol is itself traffic in the network it controls. OSPF messages are sent directly in IP packets *(Book, Sec. 5.6.6, p. 478)*, BGP runs over TCP (M06-75), and RIP runs over UDP (port 520).

#### 7.2 Routing table and link failure (M06-45, -46)
Example network with routers A–H and links l1–l8. Router B's table (to → via) and router A's table:

| Destination | Router B: via (before) | Router B: via (after l4 fails) |
|---|---|---|
| A | – (l1) | – (l1) |
| C | – (l2) | – (l2) |
| D | A (l1) | A (l1) |
| E | A (l1) | A (l1) |
| F | – (l4) | **A (l1)** |
| G | C (l2) | C (l2) |
| H | F (l4) | **A (l1)** |

"–" means directly connected. When **link l4 (B–F) fails**, B must reach F and H over another neighbor, here A via l1. This is exactly what a dynamic routing algorithm has to compute automatically.

#### 7.3 Routing problem and classification (M06-47)
**Problem:** find the **lowest-cost path** between any two nodes in the network graph.

**Basis for the computation:** the **topology** (static or dynamic) and the **costs** for traversing a link (static or dynamic).

**Classification:**

| | Static (non-adaptive) | Dynamic (adaptive) |
|---|---|---|
| **Centralized** (management center) | Static routing | Centralized routing |
| **Distributed** (among routers) | Broadcast routing (flooding) | **Distance vector**, **link state** |

- **Non-adaptive:** routing tables are constant.
- **Adaptive:** routing depends on network status (topology or load).
- **Conflict:** using old or incomplete status information vs. the effort of exchanging routing information between routers.

Desirable properties of a routing algorithm *(Book, Sec. 5.2, pp. 363–364)*: **correctness, simplicity, robustness, stability, fairness, efficiency**. Fairness and efficiency often conflict. Minimizing mean delay and maximizing throughput also conflict, because a queue near capacity means long delays. A common compromise is to minimize hops or distance.

#### 7.4 Link metrics (M06-48 to -50)
Paths are computed from **metrics**:
- **Restrictive metrics:** $\text{metric(path)} = \min_i \text{metric}(\text{link}_i)$. Examples: available bandwidth, "transit restricted". The path is only as good as its weakest link.
- **Additive metrics:** $\text{metric(path)} = \sum_i \text{metric}(\text{link}_i)$. Examples: hop count, delay, configured weight.
- A metric can be **static** (configured, e.g., weight, hop count) or **dynamic** (measured, e.g., delay, available bandwidth).

**History of the ARPANET metric:**
1. **Original:** measured the **number of packets queued** on each link. It took **neither latency nor bandwidth** into account.
2. **"New" metric:** stamp each packet with its **arrival time (AT)**, record its **departure time (DT)**. When the link-level ACK arrives, compute
   $$\text{Delay} = (DT - AT) + \text{Transmit} + \text{Latency}$$
   On a timeout, reset DT to the retransmission's departure time. **Link cost = average delay over a time period.**
3. **Problems with it:** under low load, static factors dominated and it worked OK. Under **high load, congested links got very high costs**, so traffic **oscillated** between congested and idle links. The range of costs was too large.
4. **Revised metric:** use **link utilization** instead of measured delay and **compress the dynamic range**. A highly loaded link never costs more than **3×** its idle cost. The most expensive link costs **7×** the cheapest. A high-speed satellite link is now more attractive than a low-speed terrestrial link.

> [!note] Additional explanation (not from slides or book)
> Why does a delay metric oscillate? Suppose links X and Y are parallel and X is congested. All routers see X as expensive and switch to Y at the same time. Now Y is congested and X is idle, so everyone switches back in the next round. The routing decision changes the load, and the load changes the routing decision: a feedback loop. Compressing the cost range (max 3× idle cost) weakens this feedback so routes stay stable.

#### 7.5 Static routing (M06-51 to -53)
**Static (directory) routing** is non-adaptive, simple and frequently used:
- every router keeps a table with **one row per possible destination**;
- it is the most stable "routing";
- it is suitable for **small networks only**.

Slide example, node C's table (Dest, Port, Distance): A via port 1 (1 hop), D via port 2 (1 hop), and B via port 1 **or** port 2 (2 hops each).

**Weighted alternatives:** a row can hold N entries (best, second, third outgoing link) with weights. Node A's row for destination E: B 0.6, C 0.3, D 0.1. Draw a random number $x \in [0, 1]$: forward to **B if x < 0.6**, to **C if 0.6 ≤ x < 0.9**, else to **D**. This spreads load over several paths.

**Problem with static routing (M06-53):** if C's table lists only the first route to B (via port 1) and that link is busy or broken, the **call blocks**. With a second entry (via D) in the table, it can be **rerouted over D**. But a static table cannot react to failures it was not configured for.

The book: static routing is computed offline and loaded at boot. It is useful where the choice is obvious, e.g., a customer router with a single link into the ISP *(Book, Sec. 5.2, p. 364)*. A typical static route is the **default route**.

#### 7.6 Flooding (M06-54, -55, -57)
- **Simplest algorithm, non-adaptive, distributed. It does not use a routing table.**
- **Every incoming packet is forwarded on every link except the one it came in on.**
- **Reducing traffic** is the key concern:
  - **duplicate detection by sequence numbers** or message IDs;
  - **time-to-live control via hops**.
- **Variants:** **selective flooding** (forward only on selected links); **random walk** (forward on a randomly selected link).

Book details *(Book, Sec. 5.2.3, pp. 368–370)*:
- The hop counter should ideally start at the path length, otherwise at the network diameter.
- Duplicate suppression: the source puts a sequence number into each packet. Each router keeps per source a counter $k$ ("all sequence numbers up to $k$ seen") plus a list, so the list does not grow forever.
- **Why flooding is useful:** it **always finds the shortest path** because it tries all paths in parallel, so it is a benchmark for other algorithms. It is **extremely robust** (finds a path if one exists, even if many routers are destroyed). It needs almost no setup. It is used for **broadcasting** and as a **building block**, e.g., for distributing link state packets.

#### 7.7 Hot potato routing (M06-56)
- Every node tries to **forward incoming packets as fast as possible**: it picks the **link with the shortest queue**, regardless of where the link leads.
- Combined with static routing: use the **static best link** while its queue is **below a threshold**; otherwise take the link with the shortest queue, as long as its static weight is not too low.

> [!warning] Same name, different meaning in the book
> The slides use "hot potato routing" for **queue-length-based local forwarding**. The book uses "**hot-potato routing**" (early exit) in the context of BGP: an ISP hands traffic to the next ISP at the **nearest exit point** to save its own resources, which makes routes asymmetric *(Book, Sec. 5.6.7, pp. 483–484)*. The common idea is "get rid of the packet quickly", but they are different mechanisms. Use the slides' meaning when the term appears alone.

#### 7.8 Decentralized routing (M06-57)
- Routing is configured by **interacting, autonomous routers** that **exchange control and topology information** (status, errors).
- **High fault tolerance.** Widely used in small and large networks.
- Flooding is the simplest decentralized scheme (see above). Distance vector and link state are the "smart" ones.

#### 7.9 Graph basics: minimum spanning tree vs. shortest path tree (M06-58, -59)
- A network is modeled as a **graph**: **nodes (vertices)** connected by **links (edges)**, **directed or undirected**. Each link has a traversal **cost** (link metric/weight). Undirected links have symmetric costs. Directed links have a cost per direction.
- **Minimum spanning tree (MST):** a set of links that connects **all nodes** such that the **sum of link costs is minimal**. A graph can have more than one MST.
- **Path cost** = sum of the costs of all links along a path. The **shortest path** is the path with minimum cost.
- **Shortest path tree (SPT):** a spanning tree such that the path cost **from the root to every node** is the shortest path.
- **An SPT is not necessarily an MST!**

> [!note] Additional explanation (not from slides or book): SPT ≠ MST
> Triangle X, Y, Z with costs X–Y = 2, Y–Z = 2, X–Z = 3.
> - **MST:** {X–Y, Y–Z}, total 4 (cheapest way to connect everyone).
> - **SPT rooted at X:** X→Y costs 2. X→Z costs 3 directly vs. 2 + 2 = 4 via Y → use X–Z. SPT = {X–Y, X–Z}, total **5**.
>
> The MST minimizes the *total* cost of the tree. The SPT minimizes the cost *from the root to each node* separately. Routing needs SPTs, because each packet cares only about its own path. The spanning tree algorithm for bridges (Sec. 4) builds an SPT towards the root bridge, not an MST.

#### 7.10 Bellman's principle of optimality (M06-60)
**Statement:** if a shortest path from A to C contains node B, then the shortest path from B to C is a sub-path of the shortest path from A to C.

**Proof idea:** assume the contrary. Then there is a shorter B→C path, and replacing the B→C part with it gives a shorter A→C path. That contradicts the assumption that the original path was shortest.

The book's formulation *(Book, Sec. 5.2.1, pp. 364–365)*: if J is on the optimal path from I to K, the route splits into $r_1$ (I→J) and $r_2$ (J→K). A better route than $r_2$ could be joined with $r_1$ to improve I→K, a contradiction. **Consequence:** the optimal routes from all sources to one destination form a **tree rooted at the destination, the sink tree**. A sink tree has no loops, so each packet arrives within a bounded number of hops. *The goal of all routing algorithms is to discover and use the sink trees.* The sink tree need not be unique (ties). With all equal-cost paths it becomes a DAG.

> [!note] Additional explanation (not from slides or book)
> The optimality principle is *why* hop-by-hop forwarding works. Each router only decides the next hop. If every router chooses its next hop on its own shortest path, the concatenation of these local decisions is automatically a globally shortest path. A router never needs to know the full path.

#### 7.11 Bellman-Ford algorithm (M06-61, -62)
`cost[u]` = current estimate of the cost of the shortest path from `src` to `u`.

```
cost[] = ∞; cost[src] = 0;
pred[] = NULL;
for k := 1 ... N-1 do
    for all links (u,v) with cost w do
        if (cost[u] + w < cost[v]) then
            cost[v] := cost[u] + w;
            pred[v] := u;
```

> [!note] Additional explanation (not from slides or book)
> - **Idea:** "relax" every link repeatedly. After round $k$, all shortest paths with **at most $k$ links** are correct. A shortest path visits each node at most once, so it has at most $N-1$ links, and **N − 1 rounds suffice**.
> - **Runtime:** $O(N \cdot E)$ (N nodes, E links).
> - **Works with negative link costs** as long as there is no negative cycle (not relevant for networks, but a difference from Dijkstra).
> - `pred[v]` stores the predecessor of v on the best path, so the shortest path tree can be read backwards.

**Slide example run (M06-62)**, source A, 9 nodes. Each cell is cost/predecessor:

| Node | k = 0 | k = 1 | k = 2 | k ≥ 3 |
|---|---|---|---|---|
| A | 0 – | 0 – | 0 – | 0 – |
| B | ∞ | 15 A | 15 A | 15 A |
| C | ∞ | 7 A | 7 A | 7 A |
| D | ∞ | ∞ | 20 B | 20 B |
| E | ∞ | 5 A | 5 A | 5 A |
| F | ∞ | ∞ | 13 C | 13 C |
| G | ∞ | ∞ | 11 E | 11 E |
| H | ∞ | ∞ | 14 C | 14 C |
| I | ∞ | ∞ | ∞ | 23 H |

So A's direct links are A–B = 15, A–C = 7 and A–E = 5. Then B–D = 5, C–F = 6, E–G = 6, C–H = 7 and H–I = 9. The values grow "one hop per round", which shows the hop-bounded interpretation. The Dijkstra run on the same graph (M06-64) ends with the same final costs: B 15, C 7, D 20, E 5, F 13, G 11, H 14, I 23.

> [!warning] Interpretation of the table
> The slide table only changes values "one hop per round". That is true if each round uses the values from the *previous* round (synchronous rounds, like routers exchanging vectors). The pseudocode updates `cost[]` in place, so depending on the order of the links, one round can already propagate several hops. The final result is the same either way.

> [!note] Additional explanation (not from slides or book): worked example
> Own graph (undirected): A–B 4, A–C 1, C–B 2, B–D 1, C–D 5, D–E 3, C–E 8. Source A, synchronous rounds:
>
> | Node | k=0 | k=1 | k=2 | k=3 | k=4 |
> |---|---|---|---|---|---|
> | A | 0 | 0 | 0 | 0 | 0 |
> | B | ∞ | 4 (A) | **3 (C)** | 3 (C) | 3 (C) |
> | C | ∞ | 1 (A) | 1 (A) | 1 (A) | 1 (A) |
> | D | ∞ | ∞ | 5 (B) | **4 (B)** | 4 (B) |
> | E | ∞ | ∞ | 9 (C) | 8 (D) | **7 (D)** |
>
> - k=2: B improves via C (1 + 2 = 3 < 4). D = min(B 4 + 1, C 1 + 5) = 5. E = C 1 + 8 = 9.
> - k=3: D = B 3 + 1 = 4. E = min(9, D 5 + 3 = 8) = 8.
> - k=4: E = D 4 + 3 = 7. N − 1 = 4 rounds, done.
>
> Shortest path to E: E ← D ← B ← C ← A, cost 7.

#### 7.12 Dijkstra's algorithm (M06-63, -64)
A **greedy** algorithm that explores the network **node by node**. Data structures: cost from the source, the set of unvisited nodes, the previous node.

```
cost[] = ∞; cost[source] = 0;
Q := set of all nodes (not yet visited);
while (Q is not empty) do
    u := node in Q with minimal cost;
    remove u from Q;
    for each link (u,v) starting in u with cost w do
        if (cost[u] + w < cost[v]) then
            cost[v] := cost[u] + w;
            pred[v] := u;
```

**Why it is correct** *(Book, Sec. 5.2.2, pp. 366–368)*. The book calls nodes removed from Q **permanent** and the others **tentative**. When the tentative node u with the smallest label is made permanent, no shorter path to u can exist. Any other path would have to leave the permanent set through some tentative node Z with label ≥ label(u). **Since costs are non-negative**, the rest of that path can only add cost. If Z's label were smaller, Z would have been chosen first. This is why Dijkstra **requires non-negative weights**. The book's code (Fig. 5-8) starts at the destination and stores predecessors, so the path comes out in the right order.

> [!note] Additional explanation (not from slides or book)
> **Runtime:** $O(N^2)$ with a simple array, $O(E \log N)$ with a priority queue. That is faster than Bellman-Ford, but it needs the **whole graph** at one place.

> [!note] Additional explanation (not from slides or book): worked example
> Same graph as the Bellman-Ford example above, source A.
>
> | Step | Visit (make permanent) | Updates | Tentative after the step |
> |---|---|---|---|
> | 1 | A (0) | B = 4 (A), C = 1 (A) | B 4, C 1, D ∞, E ∞ |
> | 2 | C (1) | B: 1+2 = 3 < 4 → 3 (C); D = 6 (C); E = 9 (C) | B 3, D 6, E 9 |
> | 3 | B (3) | D: 3+1 = 4 < 6 → 4 (B) | D 4, E 9 |
> | 4 | D (4) | E: 4+3 = 7 < 9 → 7 (D) | E 7 |
> | 5 | E (7) | — | — |
>
> Same result as Bellman-Ford. Resulting shortest path tree:
> ```mermaid
> graph LR
>   A((A 0)) -- 1 --> C((C 1))
>   C -- 2 --> B((B 3))
>   B -- 1 --> D((D 4))
>   D -- 3 --> E((E 7))
> ```

The slides then ask: *"How are these computations now embedded into routing protocols?"* There are two answers. **Distance vector** runs Bellman-Ford in a **distributed** way. **Link state** gives every router the full graph and runs **Dijkstra locally**.

#### 7.13 Distance vector routing (M06-65 to -67; RIP, RFC 1058, June 1989)
- Each router maintains a set of triples **(Destination, Cost, NextHop)**.
- Each node **exchanges updates with its directly connected neighbors**:
  - **periodically** (on the order of several seconds);
  - whenever its table changes (**triggered update**).
- Each update is a **distance vector: (Destination, Cost)** pairs.
- The local table is updated if a **"better" route** is received: **smaller cost**, or the update **comes from the current next hop** (then it must be accepted even if worse, because it is the current truth about that route).
- Existing routes are **refreshed** and **deleted if they time out**.
- Used in the **Routing Information Protocol (RIP)**.

It is also called the **distributed Bellman-Ford** algorithm. It was the original ARPANET routing algorithm *(Book, Sec. 5.2.4, p. 370)*. The update rule is Bellman's equation: router J's new distance to destination i is
$$D_J(i) = \min_{X \in \text{neighbors}(J)} \big( c(J,X) + D_X(i) \big)$$
where $c(J,X)$ is the cost of J's link to X and $D_X(i)$ is what X advertised. **The old table is not used in the calculation** *(Book, p. 371)*.

**Book example** *(Book, Sec. 5.2.4, Fig. 5-9, pp. 371–372)*. J has neighbors A, I, H, K with delays 8, 10, 12, 6 ms. The neighbors report their delays to G as A: 18, I: 31, H: 6, K: 31.
- via A: 8 + 18 = 26
- via I: 10 + 31 = 41
- via H: 12 + 6 = **18** ← minimum
- via K: 6 + 31 = 37

→ J's new entry: **G, 18 ms, via H**.

The slide example (M06-66) shows the same on a small network A, B, C, D. Each node starts with only its neighbors (distance 1) and learns 2-hop destinations through its neighbors' vectors ("1 + 1 = 2").

**Count-to-infinity problem (M06-67).** Convergence after errors can take a long time. On the slide, in the chain A — B — C (cost 1 each), when C becomes unreachable, A and B keep reporting paths to C that actually go through each other. Their distances count up step by step (3, 4, 5, 6, ...).
- C is declared unreachable when a threshold ("**infinity**") is reached.
- **The larger the threshold, the slower the convergence.**
- **The smaller the threshold, the smaller the maximum network diameter.**

The book's version *(Book, Sec. 5.2.4, Fig. 5-10, pp. 372–373)*: linear network A–B–C–D–E, hop metric. B, C, D, E have distances to A of 1, 2, 3, 4. Then **A goes down**:

| Exchange | B | C | D | E |
|---|---|---|---|---|
| initially | 1 | 2 | 3 | 4 |
| after 1 | 3 | 2 | 3 | 4 |
| after 2 | 3 | 4 | 3 | 4 |
| after 3 | 5 | 4 | 5 | 4 |
| after 4 | 5 | 6 | 5 | 6 |
| after 5 | 7 | 6 | 7 | 6 |
| after 6 | 7 | 8 | 7 | 8 |
| ... | → ∞ | → ∞ | → ∞ | → ∞ |

- After exchange 1: B hears nothing from A, but C says "I reach A in 2". B does not know that C's path goes **through B itself**, so B sets 2 + 1 = 3.
- **Good news travels fast** (one hop per exchange: when A comes back up, everyone knows within N exchanges). **Bad news travels slowly**: no router is ever more than 1 above the minimum of its neighbors.
- **Set infinity to the longest path + 1.**
- Heuristic fixes like **split horizon with poisoned reverse** (RFC 1058: do not advertise a route back to the neighbor you learned it from, or advertise it as ∞) help but "do not work well in practice". *The core problem: when X tells Y it has a path, Y cannot know whether it is itself on that path.*

> [!note] Additional explanation (not from slides or book)
> RIP uses **16 as "infinity"**, so RIP networks are limited to a diameter of 15 hops. This is the slide's trade-off in practice: small enough to count up quickly, big enough for small and medium networks.

#### 7.14 Link state routing (M06-68 to -70; OSPF, RFC 1584 March 1994; RFC 3626 Oct. 2003)
- Routers **distribute their local view (the "link state") to all other routers**.
- **Each router has a complete view of the topology** and computes the **shortest path tree** on it.
- Used in **Open Shortest Path First (OSPF)**.
- Slide example: F's link state packet lists its neighbors and costs (B 10, C 20, E 10) and is **flooded** through the network. Router A then computes its shortest path tree on the learned topology.

**Semi-formal algorithm (M06-69):**
1. **Detect neighbors:** broadcast **HELLO** packets.
2. **Measure latency or cost** to each neighbor: **ECHO** packet, RTT (round-trip time).
3. **Build a "Link State Packet" (LSP)**: sender, list of neighbors and their latencies, timestamp. Generated **periodically or event-driven** (new neighbor, failure).
4. **Distribute the LSP to all routers:** **flooding** with refinements such as discarding duplicates and discarding information that is too old.
5. **Failure detection:** no more HELLOs from a neighbor.
6. **Compute the shortest path** to all routers with **Dijkstra's algorithm**.

Book details *(Book, Sec. 5.2.5, pp. 373–378)*:
- **Names must be globally unique** so that every router can tell whether three reports about "F" mean the same F.
- A **broadcast LAN** is modeled as an **artificial node** (played by a *designated router*) instead of a full mesh of links.
- **Link cost:** often **inversely proportional to bandwidth** (e.g., 1 Gbps = 1, 100 Mbps = 10). Delay can be measured with ECHO (RTT/2).
- **LSP format:** sender identity, **sequence number**, **age**, list of (neighbor, cost). Book Fig. 5-12: A: (B 4, E 5); B: (A 4, C 2, F 6); C: (B 2, D 3, E 1); D: (C 3, F 7); E: (A 5, C 1, F 8); F: (B 6, D 7, E 8).
- **Flooding control:** routers remember (source, sequence) pairs. New → forward on all lines except the incoming one. Duplicate → discard. Lower than the highest seen → obsolete, reject.
- **Why an age field?** It solves three problems: sequence numbers wrapping around (solved with 32-bit numbers: 137 years at one LSP per second), a router restarting at 0 after a crash (its new LSPs would look old), and a corrupted sequence number (e.g., 65,540 instead of 4 would make 5–65,540 look obsolete). The age is decremented once per second and during flooding. At 0, the information is discarded.
- LSPs are **acknowledged** and briefly held before forwarding, so newer versions can replace older ones.
- Every link appears twice (once per direction) and may have different costs per direction.
- **Cost:** memory is proportional to $k \cdot n$ (n routers with k neighbors), and computation grows faster than that.
- The ARPANET switched from distance vector to link state in **1979** because of slow convergence. Today's link state protocols are **IS-IS** (common at ISPs) and **OSPF**.

**Discussion (M06-70):**

| | Distance vector (RIP) | Link state (OSPF, IS-IS) |
|---|---|---|
| What is exchanged | Own distance vector (whole table) | Own link state (neighbors + costs) |
| With whom | Only direct neighbors | **All** routers (by flooding) |
| Knowledge of each router | Distances + next hop only | **Complete topology** |
| Computation | Distributed Bellman-Ford | **Local Dijkstra** |
| Convergence after changes | Slow, **count-to-infinity** | **Fast**: a single link state update suffices |
| Stability | Can loop during convergence | **High**, since every router has the complete view |
| Memory | Small (one entry per destination) | **Larger** (topology database) |
| Complexity | Simple to implement and configure | **More complex** to implement and configure |

The book's general caution: both rely on **all routers computing correctly**. A router that claims a non-existent link, forgets a link, or corrupts packets can wreak havoc across the network *(Book, Sec. 5.2.5, p. 378)*.

---

### 8. Inter-domain routing

#### 8.1 Scalability issues in the Internet (M06-71)
- Scalability in the **number of participants** is a major concern of Internet design.
- Scalability in the **number of subnetworks** is another major concern for routing protocols.
- The design of IP and the Internet evolved to tackle this:
  - **efficient use of IP addresses** with flexible subnetting (**CIDR**);
  - **IPv6** to enlarge the address space;
  - **hierarchical and autonomous routing domains** with decentralized control.

#### 8.2 Hierarchical routing (M06-73)
**Inter-AS view:** the internal details of ASes are **not visible**. Inter-AS routers run the **Border Gateway Protocol (BGP-4)**.
**Intra-AS view:** only internal details are visible. Routers run **Interior Gateway Protocols (IGPs)**, e.g., OSPF.

Why hierarchy helps, with numbers *(Book, Sec. 5.2.6, pp. 378–380)*:
- In a network of 720 routers without hierarchy, each router needs **720** entries.
- With 24 regions of 30 routers: 30 local + 23 remote = **53** entries.
- With 3 levels (8 clusters × 9 regions × 10 routers): 10 + 8 + 7 = **25** entries.
- Optimum (Kamoun & Kleinrock): $\ln N$ levels with $e \ln N$ entries per router.
- **The price:** paths can get longer. All traffic to a region uses the one entry point that is best *on average*, not necessarily the best for every destination (book example: 1A → 5C).

#### 8.3 Autonomous systems (M06-72; RFC 1930 March 1996, RFC 5398 Dec. 2008)
An **AS** is a **routing domain** that corresponds to an **administrative domain** and has a **unique number (AS number)**. Examples: a university, a company, a backbone network. Swiss example: **AS559 = SWITCH** (the Swiss research network).

| AS type | Connections | Carries |
|---|---|---|
| **Stub AS** | **Only one** connection to one other AS | **Only local traffic** |
| **Multi-homed AS** | Connected to **more than one** other AS | Local traffic only. It **refuses to carry transit traffic** |
| **Transit AS** (routing backbone) | Connected to **more than one** other AS | **Both transit and local traffic** |

The book adds the business view *(Book, Sec. 5.6.7, pp. 480–481)*: **transit** = a customer pays a provider to reach the whole Internet. The provider advertises all routes to the customer, and the customer advertises only its own prefixes. **Peering** = two ASes exchange traffic for their own customers for free. Peering is **not transitive**. A stub network does not even need BGP; a **default route** is enough. **Multihoming** (several ISPs) improves reliability and usually requires running BGP.

#### 8.4 EGP – Exterior Gateway Protocol (M06-74)
- Designed for the **tree-structured** early Internet. Concerned with **reachability, not optimal routes**.
- Protocol messages:
  - **Neighbor acquisition:** one router asks another to be its peer. Peers exchange reachability information.
  - **Neighbor reachability:** periodic tests whether the peer is still reachable with **HELLO/ACK** messages and a **k-out-of-n rule** (the peer is declared down only if k of the last n tests fail, so single lost messages do not cause flapping).
  - **Routing updates:** peers periodically exchange their routing tables (**distance vector**).

#### 8.5 BGP-4 – Border Gateway Protocol (M06-75, -76; RFC 1771 March 1995, RFC 4271 Jan. 2006)
- BGP is the **recommended inter-AS routing protocol**.
- It is a **path vector protocol** defined by the IETF: a **distance vector protocol with loop protection**. It distributes reachability information **including the complete path of traversed ASes**.
- Instead of a single metric, a **set of attributes** is used: **AS path**, **origin** of the route, **next hop** towards the destination, **multi-exit discriminator** (MED, chooses among parallel links into an AS), ...
- After the **initial database exchange, only updates** are sent.
- BGP uses **TCP** for reliable transport of routing updates.

**Slide example (M06-76):** AS "A" owns the prefixes 9.0.0.0/8, 129.132.0.0/16 and 220.25.61.0/24. AS "B" is a **pass-through (transit) AS** with interior BGP (IBGP) inside. AS "C" receives the route.

```mermaid
sequenceDiagram
  participant A as AS "A" (border router 129.132.1.1)
  participant B as AS "B" pass-through (IBGP inside, exit 134.128.1.1)
  participant C as AS "C"
  A->>B: BGP UPDATE: Unfeasible: none, Origin=IGP, AS-Path="A",<br/>Next-Hop=129.132.1.1, Reachability: 9.0.0.0/8, 129.132.0.0/16, 220.25.61.0/24
  Note over B: distributes the route internally via IBGP
  B->>C: BGP UPDATE: Unfeasible: none, Origin=IGP, AS-Path="A,B",<br/>Next-Hop=134.128.1.1, Reachability: same three prefixes
```

- "**Unfeasible**" lists withdrawn routes (none here).
- **Origin = IGP** says the prefixes were learned from the interior routing of AS A.
- At each AS boundary, the **AS path grows** ("A" → "A,B") and the **next hop** is replaced by the address of the new border router.

Why path vector and not plain distance vector *(Book, Sec. 5.6.7, pp. 479–484)*:
- **Policy instead of shortest distance.** Interdomain routing is about **politics**: who pays whom, who carries whose traffic ("do not carry commercial traffic on the educational network", "traffic from Apple must not transit Google"). ASes do not want to reveal their internal metrics, and metrics of different IGPs are not comparable anyway.
- **Loop detection.** A router that finds **its own AS number in the AS path** discards the advertisement. This fixes the core problem of distance vector (not knowing whether you are on the path yourself). Even so, BGP can show transient loops and slow convergence (a version of count-to-infinity).
- **Route selection** is ISP policy. Common strategies: prefer **customer** routes, then **peer** routes, over (paid) **transit** routes; then a **shorter AS path**; then the **lowest internal cost** to the exit (**early exit / hot-potato**, which makes routes asymmetric).
- **iBGP vs. eBGP:** eBGP runs between ASes. iBGP spreads the learned routes to all boundary routers inside one AS.
- BGP and the IGP are tightly integrated. It is *not* true that BGP picks the AS path and OSPF independently picks the path inside each AS.

**OSPF in more detail** *(Book, Sec. 5.6.6, pp. 474–479)*, the IGP mentioned on M06-68/73:
- "Open" because it is published. It supports several metrics, adapts quickly, does **load balancing over equal-cost paths (ECMP)**, supports **hierarchy** and has some security.
- An AS can be split into **areas**. **Area 0 is the backbone**, and every area connects to it.
- Router roles: **internal router**, **area border router** (summarizes its area into other areas), **backbone router**, **AS boundary router** (injects external routes).
- On a LAN, a **designated router** (plus a backup) is elected, so not every router has to exchange information with every other.
- Five message types: **Hello**, **Link state update**, **Link state ack**, **Database description**, **Link state request**. They are sent **directly in IP packets**.

**Summary of the Internet routing hierarchy:**

| Level | Protocol | Algorithm type | Optimizes |
|---|---|---|---|
| Inside an AS (intra-domain, IGP) | RIP | Distance vector | Hop count |
| | OSPF, IS-IS | Link state | Configured link costs |
| Between ASes (inter-domain, EGP) | EGP (historic) | Distance vector, reachability only | Reachability |
| | **BGP-4** | **Path vector** | **Policies** (AS path, attributes) |

---

## Connections
- **Builds on [[L01 - Networks, Architectures, Services, and Protocols]]:** the OSI layers (which explain *where* repeaters, bridges, routers and gateways sit), connection-oriented vs. connectionless service (VC vs. datagram), PDUs and encapsulation (frames carry packets), and the Internet architecture.
- **Builds on [[L02 - Basic Concepts - Links, Multiplexing, Physical Media and Modulation]]:** circuit vs. packet switching was introduced there. Here it is extended with message and virtual-circuit switching. Propagation delay and media changes (copper ↔ fiber) explain repeaters.
- **Builds on [[L03 - Basic Reliability Concepts]]:** sequence numbers and timers (used again for flooding duplicate detection, LSP sequence numbers/age and DHCP leases), checksums (IPv4 header checksum, why IPv6 dropped it), and store-and-forward vs. bit-wise processing.
- **Builds on [[L04 - Shared Direct Links]]:** Ethernet frames and 48-bit MAC addresses, hubs vs. switches, collision domains, and why full-duplex switched Ethernet no longer needs CSMA/CD. The broadcast capability of a shared LAN is what ARP and DHCP DISCOVER rely on.
- **Prepares for:** the transport layer (TCP/UDP on top of best-effort IP; ports, which NAT misuses; BGP over TCP; path MTU and fragmentation interacting with TCP segment sizes), congestion control (why the network layer leaves it to the hosts), DNS (the DNS server handed out by DHCP; delegation as an Internet design principle) and network security (firewalls on different layers, spoofing of MAC/IP addresses, routers lying in routing protocols).

---

## Check Your Understanding

> [!question]- A learning bridge has just been switched on and its table is empty. Host P (port 1) sends a frame to Q (port 3), then Q replies to P, then P sends again to Q. Which of these frames are flooded, and why does the bridge need aging of its table entries at all?
> 1. P → Q: the bridge learns "P is on port 1". Q is unknown → **flood** to all ports except 1.
> 2. Q → P: the bridge learns "Q is on port 3". P is known (port 1) → forward **only to port 1**.
> 3. P → Q: Q is now known → forward **only to port 3**.
>
> So only the first frame is flooded. Learning always uses the **source** address, because a frame's origin tells you where the sender lives. The destination says nothing about location.
>
> **Aging** is needed because the table can become **wrong**: if Q is unplugged and plugged in behind port 2, the old entry "Q → 3" would send all frames for Q into the void forever. With aging, the stale entry expires after a few minutes, frames for Q are flooded again, and the bridge relearns Q's new port as soon as Q sends. The price: a host that stays silent longer than the aging time will receive flooded traffic until it speaks again.

> [!question]- In the spanning tree example of the slides (root B4), suppose the cost of B5's port to LAN 5 is raised from 10 to 12. What changes in the result?
> - **Root:** still B4 (smallest ID). Costs do not affect the election.
> - **B5's root port:** via LAN 5 directly now costs 12. Via LAN 4 → B2 → LAN 3 costs 6 + 5 = **11**. → B5's root port moves to **LAN 4**.
> - **Designated bridges:** LAN 5 is still served by the root B4. LAN 4: B2 has root access 5; B5's own path now goes through LAN 4 and B2, so B2 remains designated. Nothing else changes.
> - **Blocked port:** before, B5 blocked its LAN 4 port and used LAN 5. Now it is the other way round: B5 forwards on LAN 4 (root port) and **blocks its LAN 5 port**, because it is neither the root port nor designated for LAN 5.
>
> The tree is still loop-free and spans all LANs. Only *which* redundant link is cut has changed. This shows that costs choose the paths, while IDs choose the root and break ties.

> [!question]- Two university campuses want to run a lecture video stream between them for 3 hours every day with guaranteed bandwidth and low jitter. Students on both campuses also browse the web. Which switching method suits each traffic type, and why could an ISP use both on the same infrastructure?
> - **Video stream: virtual circuit switching** (e.g., an MPLS path). The flow is long-lived and steady, so the one-time setup cost is negligible. Resources (bandwidth, buffers) can be **reserved at setup**, which gives the QoS guarantees, and all packets follow the same path, so ordering and delay are predictable.
> - **Web browsing: datagram switching.** The traffic is bursty and consists of many short transfers. Setup per transfer would add delay, and reserved capacity would sit idle most of the time. Datagrams share links through statistical multiplexing and are rerouted automatically around failures.
> - **Both together:** MPLS runs *under* IP. The ISP can put the video into a label-switched path with reserved resources and let everything else be routed hop-by-hop as normal IP datagrams. This is the book's point that the Internet "evolves connection-oriented features" where QoS matters.
> - Circuit switching would also give guarantees, but it would waste the reserved capacity during the other 21 hours unless the circuit is set up and torn down every day, and it cannot share idle capacity with the web traffic.

> [!question]- An organization owns 10.90.12.0/24 and needs three subnets: one with up to 100 hosts, one with up to 50, and one with up to 20. Give suitable prefixes (aligned, as large as needed but no larger), their netmasks, and say which subnet host 10.90.12.205 is in.
> Remember: a block needs room for hosts + network address + broadcast address, and it must start at a multiple of its size.
> - 100 hosts → $2^7 = 128$ addresses (126 usable) → **/25**: **10.90.12.0/25** (0–127), mask 255.255.255.128.
> - 50 hosts → $2^6 = 64$ (62 usable) → **/26**: **10.90.12.128/26** (128–191), mask 255.255.255.192.
> - 20 hosts → $2^5 = 32$ (30 usable) → **/27**: **10.90.12.192/27** (192–223), mask 255.255.255.224.
> - Left over: 10.90.12.224/27 (224–255).
>
> Allocating the largest block first avoids alignment holes.
>
> **10.90.12.205:** 205 lies in 192–223 → **10.90.12.192/27**. Check: 205 = `11001101`, 205 AND 224 (`11100000`) = `11000000` = 192 ✓.
>
> Compare with the slide: there, .195/.205/.221 were all in one /26 (192–255). With the finer split, .221 is still in 192–223, so all three would still share one subnet.

> [!question]- A router has the entries 194.24.0.0/19 → London and 194.24.12.0/22 → San Francisco, plus a default route. Where do packets to 194.24.13.7, 194.24.17.1 and 195.1.1.1 go? What would go wrong if the router used the *first* matching entry instead of the longest one?
> - **194.24.13.7:** the /19 covers 194.24.0.0–194.24.31.255 ✓. The /22 covers 194.24.12.0–194.24.15.255 ✓ (13 is in 12–15). Both match; **/22 is longer → San Francisco**.
> - **194.24.17.1:** /19 ✓, /22 ✗ (17 is not in 12–15) → **London**.
> - **195.1.1.1:** only the default (/0) matches → **default route**.
>
> With **first match**, the result would depend on the order of the table. If the /19 came first, the San Francisco customers would be sent to London: wrong. With longest match the order does not matter, and aggregation works: a big aggregate can be announced while specific exceptions (more specific prefixes) still override it. That is what allows CIDR to shrink routing tables without losing precision.

> [!question]- Explain in your own words why distance vector routing reacts quickly to good news but slowly to bad news, and why link state routing does not have this problem.
> **Good news:** if a neighbor advertises a *shorter* path, the router just takes it. The new information spreads one hop per exchange, so the network converges within (diameter) exchanges.
>
> **Bad news:** when a destination disappears, a router only hears *numbers* from its neighbors, not *paths*. Its neighbor may still advertise an old route to the destination that actually runs **through the router itself**. The router believes it, adds its link cost, and advertises the result back. The two routers keep raising each other's estimate by one step per exchange until "infinity" is reached. The basic flaw: **a distance vector carries no path information**, so you cannot detect that you are part of the route you are being offered.
>
> **Link state:** the router that sees the failure floods one LSP saying "this link is gone". Every router then has the **complete, consistent topology** and simply recomputes Dijkstra. No router relies on another router's computed distance, so there is nothing to count up.
>
> BGP solves the same flaw differently: it keeps distance-vector-style exchange but adds the **AS path**, so a router can see itself in the path and drop the route.

> [!question]- Host H1 in LAN 1 sends an IP packet to host H2 in LAN 2. Between them is one router R. Describe which ARP requests happen and how the source/destination IP and MAC addresses look on each LAN. Why are the two address types handled so differently?
> 1. H1 looks up H2's IP address in its routing table. It does not match H1's own subnet → next hop = **default router R**.
> 2. H1 ARPs for **R's IP address on LAN 1** (not for H2, because ARP broadcasts do not cross routers) and learns MAC(R, LAN 1).
> 3. Frame on LAN 1: **src MAC = H1, dst MAC = R(LAN 1); src IP = H1, dst IP = H2.**
> 4. R removes the frame, does a longest-prefix match on dst IP = H2, finds that LAN 2 is directly connected, decrements TTL and recomputes the header checksum. It ARPs for **H2 on LAN 2** if H2 is not cached.
> 5. Frame on LAN 2: **src MAC = R(LAN 2), dst MAC = H2; src IP = H1, dst IP = H2.**
>
> **Why:** IP addresses name the **end points** across the whole internetwork, so they stay the same end-to-end (without NAT). MAC addresses are valid only **within one network** (M06-17), so they are rewritten on every hop. Each hop is a separate data-link delivery. This is the layering principle in action: the network layer decides the route, the link layer just crosses one link.

> [!question]- The IPv4 header checksum must be recomputed at every router, but IPv6 has no header checksum at all. Why does IPv4 need the recomputation, and why could IPv6 drop the checksum without making the Internet unreliable?
> **Recomputation in IPv4:** the checksum covers the header, and at least one header field changes at every hop: **TTL** is decremented (and fragmentation may change length, flags and offset). A changed header means a changed checksum, so every router must recompute it. That costs processing time on every packet.
>
> **Why IPv6 could drop it:**
> - Almost every link layer already has a strong **CRC** (e.g., Ethernet's CRC-32), which catches bit errors on each hop.
> - The **transport layer** (TCP/UDP) has its own end-to-end checksum, which (with a pseudo-header containing the IP addresses) also catches packets delivered to the wrong place.
> - Today's links are very reliable, so a third check was not worth slowing down every router.
>
> This is the **end-to-end argument** again: do the check where it really matters (at the end points), and keep the routers simple and fast. IPv6 applied the same idea to fragmentation, moving it from routers to hosts (path MTU discovery).

---

## Flashcards
#flashcards/cnds

What is switching (as defined in the lecture)?::The on-demand provisioning of a temporary path across one or more networks.

What is signaling?::The communication needed to perform the switching, between end systems and the network and between intermediate systems inside the network.

Which two switching methods belong to packet switching?::Virtual circuit (connection-oriented) switching and datagram (connectionless) switching.

What does store-and-forward mean?::An intermediate node receives a unit (message or packet) completely before it forwards it.

Name two examples of message switching.::E-mail and Usenet (UUCP).

Name three examples of virtual circuit technologies.::Frame Relay, ATM, MPLS.

What does a packet carry in a VC network instead of the full destination address?::A short virtual circuit ID (label), which routers may rewrite on each hop.

What is label switching?::Forwarding based on a connection identifier (label) that each router replaces with a new one for the next hop, e.g., in MPLS.

When does congestion show up in circuit switching vs. packet switching?::Circuit switching: at setup time (busy signal). Packet switching: when packets are sent (queuing delay, loss).

What happens to virtual circuits when a router on their path crashes?::All VCs through that router are terminated.

What is the end-to-end argument?::Functions such as error and flow control should be implemented at the end hosts, because they must be done there anyway; the network only delivers packets best-effort.

On which layer do a repeater and a hub work?::Layer 1 (physical layer).

On which layer do a bridge and a switch work?::Layer 2 (data link / MAC layer).

On which layer does a router work?::Layer 3 (network layer).

What is a hub?::A repeater with multiple ports; it repeats every signal to all ports and does not increase the total throughput.

Name two drawbacks of a repeater.::No filtering (all signals are forwarded) and no increase in network capacity.

What is the difference between a translating and a non-translating bridge?::A non-translating bridge couples LANs of the same MAC type (802.x–802.x); a translating bridge couples different MAC types (802.x–802.y).

What is a switch, in terms of bridges?::A transparent multiport bridge with high port density.

How long is a MAC address, and how many exist?::48 bits (6 bytes), i.e., 2^48 = 281,474,976,710,656 addresses.

Which IEEE standard defines transparent bridges and the spanning tree algorithm?::IEEE 802.1D.

From which address does a learning bridge learn, the source or the destination?::The source address: it tells the bridge on which port the sender is located.

What does a learning bridge do with a frame for an unknown destination?::It floods it on all ports except the one it arrived on.

What does a bridge do with a frame whose destination is on the same port it arrived on?::It discards the frame.

Why do bridge table entries age out?::So that hosts that moved or disappeared are relearned automatically within a few minutes.

What is cut-through switching?::The switch starts forwarding a frame as soon as the destination address has arrived, before the rest of the frame is received.

What problem do redundant paths cause in bridged networks?::Frames are duplicated and circulate endlessly (looping), causing broadcast storms.

Who invented the spanning tree algorithm, and when?::Radia Perlman, 1985.

What key property does the spanning tree algorithm establish?::A loop-free topology with exactly one active path between any two LANs, while all LANs stay connected.

How is the root bridge chosen in STA?::The bridge with the smallest ID becomes the root.

What is the root port of a bridge?::The port with the lowest total path cost towards the root bridge.

What is the designated bridge of a LAN?::The bridge on that LAN with the cheapest access to the root; it forwards frames for that LAN.

Which LANs is the root bridge the designated bridge for?::All LANs attached to it.

On which ports does a bridge forward frames after STA?::On its root port and on ports to LANs for which it is the designated bridge; all others are blocked.

Name the successors of the spanning tree algorithm mentioned in the lecture.::Rapid Spanning Tree Protocol (IEEE 802.1D, 2004) and Shortest Path Bridging (IEEE 802.1aq, 2012).

Name the three Internet design principles from the lecture.::Separate network technologies and services; end-to-end principle (best-effort network, intelligence at the edge); scalability through distributed design and decentralized control (ASes, delegation).

What is the size of the IPv4 header without options?::20 bytes.

What does IHL mean, and what is its maximum value?::IP Header Length in 32-bit words; max. 15, i.e., a 60-byte header (at most 40 bytes of options).

What do DF and MF stand for in IPv4?::DF = Don't Fragment; MF = More Fragments (set in all fragments except the last).

In what unit is the IPv4 fragment offset measured?::In units of 8 bytes.

What is the maximum IPv4 total length?::65,535 bytes.

Why must the IPv4 header checksum be recomputed at every hop?::Because the TTL field (part of the header) changes at every hop.

What does the IPv4 Protocol field indicate?::Which transport protocol (e.g., TCP, UDP) the payload belongs to.

How large is the IPv6 fixed header?::40 bytes.

How long is an IPv6 address?::128 bits (16 bytes).

Which IPv6 field replaces the IPv4 TTL?::Hop limit.

Which IPv6 field replaces the IPv4 Protocol field?::Next header.

Which IPv4 fields were removed in IPv6?::IHL, the fragmentation fields (Identification, DF, MF, Fragment offset), the header checksum, and options (replaced by extension headers).

What is the IPv6 flow label for?::Marking packets that belong to one flow and need the same treatment (a pseudo-connection).

Leading bits and default prefix length of class A, B, C?::A: 0, /8; B: 10, /16; C: 110, /24.

Which address class is used for multicast, and what is its range?::Class D (leading bits 1110), 224.0.0.0 – 239.255.255.255.

What does CIDR stand for?::Classless Inter-Domain Routing.

What is a netmask?::A 32-bit mask with all bits of the network part set to 1; ANDing it with an address gives the network prefix.

What is the netmask for a /26?::255.255.255.192.

How many addresses does a /24 contain?::256 (2^8), of which 254 are usable for hosts.

What is route aggregation (supernetting)?::Combining several smaller prefixes into one larger prefix to reduce routing table size.

What is the longest matching prefix rule?::If several routing entries match a destination, the one with the longest (most specific) prefix is used.

Which three IPv4 address ranges are private?::10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16.

What is the loopback address range in IPv4?::127.0.0.0/8 (typically 127.0.0.1).

What is the difference between forwarding and routing?::Forwarding selects the output port for each packet using the routing table; routing is the process that builds the routing table.

How does a host send a packet to a destination outside its own subnet?::It sends the packet to the router (next hop): it looks up the router's IP address, maps it to the router's MAC address and sends the frame to the router.

Which configuration does a host need for IP?::IP address and netmask per interface, a default router, and usually a DNS server.

What does ARP do?::It maps an IP address to a MAC address on the local network by broadcasting a request; the owner of the address replies.

Is an ARP request sent as broadcast or unicast? And the reply?::The request is a broadcast; the reply is sent directly (unicast) to the requester.

What is gratuitous ARP?::A host sends an ARP request for its own IP address; it updates other hosts' caches and detects duplicate IP addresses.

What is Inverse ARP used for?::Finding the IP address of the other end of a known link-layer connection (e.g., a permanent ATM VC).

What is the equivalent of ARP in IPv6?::NDP (Neighbor Discovery Protocol).

List the four main DHCP messages in order.::DISCOVER (broadcast), OFFER, REQUEST, ACK (plus RELEASE at the end).

Why does DHCP lease addresses only for a limited time?::So that addresses of hosts that leave without releasing them return to the pool.

Name three parameters a DHCP server typically provides besides the IP address.::Netmask and default router, DNS server, NTP server.

Name four ICMP message types.::Echo (ping), redirect, destination unreachable, TTL exceeded (also: cannot fragment, parameter problem, timestamp).

How does traceroute work?::It sends packets with TTL = 1, 2, 3, ...; each router where the TTL reaches 0 sends back an ICMP TIME EXCEEDED, revealing its address.

What is the difference between a restrictive and an additive metric?::Restrictive: the path metric is the minimum over all links (e.g., bandwidth). Additive: the path metric is the sum over all links (e.g., hop count, delay).

What was the problem with the delay-based ("new") ARPANET metric?::Under high load, congested links got very high costs, so traffic oscillated between congested and idle links; the cost range was too large.

How did the revised ARPANET metric limit link costs?::It used link utilization; a loaded link cost at most 3× its idle cost, and the most expensive link at most 7× the cheapest.

What is static (directory) routing?::Non-adaptive routing with fixed tables (one row per destination); stable but only suitable for small networks.

What is flooding?::Every incoming packet is forwarded on every link except the one it arrived on.

Name two ways to limit flooding.::Duplicate detection with sequence numbers and a hop counter (TTL).

What are selective flooding and random walk?::Selective flooding: forward only on selected links. Random walk: forward on one randomly selected link.

What is hot potato routing (slides' definition)?::Each node forwards a packet as fast as possible on the link with the shortest queue (optionally combined with static routing).

What is the difference between a minimum spanning tree and a shortest path tree?::An MST minimizes the total cost of all tree links; an SPT minimizes the path cost from the root to every node. An SPT is not necessarily an MST.

State Bellman's principle of optimality.::If the shortest path from A to C contains B, then the shortest path from B to C is a sub-path of it.

What is a sink tree?::The tree formed by the optimal routes from all sources to one destination.

How many rounds does Bellman-Ford need for N nodes?::N − 1.

What requirement does Dijkstra's algorithm have on link costs?::Link costs must be non-negative.

What kind of algorithm is Dijkstra's (strategy)?::A greedy algorithm: it always makes the unvisited node with the minimal cost permanent next.

What triples does a distance vector router store?::(Destination, Cost, NextHop).

When does a distance vector router send updates?::Periodically (every few seconds) and whenever its table changes (triggered update).

Which protocol uses distance vector routing?::RIP (Routing Information Protocol, RFC 1058).

What is the count-to-infinity problem?::After a failure, distance vector routers keep increasing each other's distance estimates step by step, because they cannot tell that a neighbor's advertised route goes through themselves.

What does the choice of "infinity" trade off in distance vector routing?::A larger value means slower convergence; a smaller value limits the maximum network diameter.

Which protocol uses link state routing?::OSPF (Open Shortest Path First), also IS-IS.

What does a link state packet contain?::Sender ID, sequence number, age, and the list of neighbors with their costs.

How are link state packets distributed?::By flooding, with duplicate detection via sequence numbers and discarding of old information (age).

How does a link state router detect a failed neighbor?::It no longer receives HELLO packets from it.

Name two advantages and two disadvantages of link state compared to distance vector.::Advantages: fast convergence, no count-to-infinity, high stability. Disadvantages: more memory for the topology database, more complex to implement and configure.

What is an autonomous system (AS)?::A routing domain that corresponds to one administrative domain and has a unique AS number.

What is a stub AS?::An AS with only one connection to another AS; it carries only local traffic.

What is a multi-homed AS?::An AS connected to more than one other AS that refuses to carry transit traffic.

What is a transit AS?::An AS connected to several ASes that carries both transit and local traffic (a routing backbone).

What is the AS number of SWITCH (Swiss research network)?::AS559.

What is an interior gateway protocol? Give an example.::A routing protocol inside one AS (intra-domain), e.g., OSPF or RIP.

What was EGP concerned with?::Reachability, not optimal routes, in a tree-structured Internet.

What is a path vector protocol?::A distance vector protocol with loop protection: it advertises the complete AS path of each route.

Which transport protocol does BGP use?::TCP.

How does BGP detect routing loops?::A router discards an advertisement if its own AS number is already in the AS path.

Name four BGP path attributes.::AS path, origin, next hop, multi-exit discriminator (MED).

What happens to the AS path when a BGP update crosses an AS?::The AS prepends its own AS number (e.g., "A" becomes "A,B"), and the next hop is set to its border router.

Why does inter-domain routing use policies instead of shortest paths?::ASes have business and political constraints (who pays whom, who carries transit), and internal metrics of different ASes are neither comparable nor public.
