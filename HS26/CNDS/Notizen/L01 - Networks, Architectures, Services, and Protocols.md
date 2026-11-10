---
course: CNDS
week: 1
sources:
  - "[[M00-6up_Week1.pdf]]"
  - "[[M01-1up_Week1.pdf]]"
  - "[[M02-1up_Week1.pdf]]"
  - "Book, Ch. 1 intro (p. 2), Sec. 1.1.1 (pp. 3–5), 1.2–1.4, 1.5.1, 1.6, 2.2.1–2.2.2 (pp. 96–97), 5.2.9 (p. 385)"
tags: [cnds]
---

# L01 – Networks, Architectures, Services, and Protocols

## Overview
Week 1 lays the conceptual foundation for the entire Computer Networks part of CNDS. Module M01 answers *what a computer network is*: its components (end-systems, intermediate systems, links), the careful distinction between data, information, signals and messages, physical limits of transmission media, the classification of networks by scale (PAN → GAN), and why standardization is indispensable. Module M02 answers *how network communication is structured*: the four characteristics of communication (partners, transmission scheme, direction of use, quality), the layered **ISO/OSI Basic Reference Model** with its precise vocabulary (entity, SAP, CEP, PDU, SDU, PCI …), the difference between **service** and **protocol**, the four basic service types, and how all of this maps to the **Internet (TCP/IP) architecture**. Every later week (data link, network, transport, application layer) is one layer of the model introduced here, so the terminology of this week is used constantly afterwards.

Organizational frame (M00): the course has three parts. Part I is Computer Networks (CN), Part II Distributed Systems (DS), and Part III Security as a cross-cutting topic. The standing assignment is to read the corresponding book chapters, since "lecture slides only provide a basic overview".

---

## Key Concepts

### 1. Motivation: why networks?
- **Main goal of computer networks:** exchange of information.
- **Purposes:** human-to-human, human-to-machine, machine-to-machine communication (all three can be organized as client/server, e.g. a human client asking a machine server).
- **Means:** language, signals, characters, bits, waves …
- **Problems:** *semantics and mappings* (both sides must interpret symbols the same way) and *transmission media* (physical limits).

The book adds the classic motivation from businesses: **resource sharing** (programs, equipment and especially data available independent of physical location) and the **client-server model**, in which a client process sends a request message over the network and a server process returns a reply *(Book, Sec. 1.1.1, pp. 3–5)*.

### 2. A short history of communication
The slides trace a line from "antique" to electric systems:

| Era | Example | Key idea |
|---|---|---|
| Antiquity | (Riding) messengers, postal services | Need roads and relay stations; postal service still works the same way |
| Historic optical systems | Optical telegraph signals | Prerequisite: **coding** of messages; message transported by *technical* means |
| 1833 | Gauss & Weber telegraph in Göttingen (1 km) | First electric fixed-line transmission |
| 1851 / 1858 / 1866 | Dover–Calais cable; first transatlantic telegraph; durable transatlantic cable | Long-distance cable |
| 1876 | Bell patents the telephone (Reis in Germany) | Voice over wire |
| 1880 / 1881 | 50,000 US phone participants; first "Fernsprechamt" in Berlin | Switched telephone network |
| 1897 / 1901 | Marconi: Morse code by radio; radio telegraphy Europe–US | Wireless |
| 1914 | Teletype/telex (Fernschreiber) | |
| 1920–1935 | First public radio (Königs-Wusterhausen), entertainment radio (1923), first radio TV transmission (1929), regular public TV (1935) | Broadcast media |

Evolution of computer networks (slide timeline, non-linear scale): ENIAC (1946), IBM 701 (1952), silicon transistor (1954), Telstar satellite (1962), **ARPANET (1969)**, microprocessor (1971), Ethernet (1974), single-mode fiber (1981), **TCP/IP on ARPANET (1983)**, WWW and Ethernet switch (1989), 1 million Internet users (1990s), Facebook (2004), 1,000 million Internet users (2005).

**Bandwidth growth** (slide M01-26): from ~1 bit/s for early needle telegraphs, via carrier telephony (12 voice channels on a wire) and coaxial cable (up to 108,000 voice channels) to optical fiber (multimode 45 Mbit/s → DWDM 3.2 Tbit/s). In the last two decades lab records keep rising (e.g. 2012 NEC 1.05 Pbit/s over 52 km), though the slide notes a flattening effect and a trend towards longer distances.

### 3. Network components and terminology

**General network components** (M01-12):
- **End-systems** (also: terminals, computers, nodes, hosts) can be fixed or mobile.
- **Intermediate systems** (bridges, routers, gateways …).
- **Links** (lines, cables, circuits, radio links, channels …), divided into *access* and *backbone*.

**Standardized names** (M01-13):

| Component | OSI term | IETF term | Role / examples |
|---|---|---|---|
| Device at the edge | End-system | Host | Offers services to users; interfaces humans |
| Device in the network | Intermediate system | Router | Simple: concentrators, bridges. Complex: switches, IP routers |
| Connection | Link | Link | Phone lines, coaxial cables, fiber optics, radio links |

The book uses the term **communication subnet** (or just *subnet*) for "the collection of routers and communication lines that moved packets from the source host to the destination host". The subnet consists of **transmission lines** (move bits) and **switching elements** (routers, which choose an outgoing line for incoming data). A *network* = subnet + its hosts *(Book, Sec. 1.2.4, pp. 23–24; Sec. 1.2.5, p. 28)*.

#### Network, system, application
- **Computer network:** "A set of autonomous computers exchanging information, where each machine operates on a dedicated memory, processor, and operating system."
- **System:** "A regularly interacting or interdependent group of components forming a unified whole."
- **Distributed system:** "A set of geographically distributed, autonomous, and interconnected computers, which offer a service based on cooperation" (→ CNDS Part II).
- **Application:** single-host-based service offering (word processing, drawing …).
- **Distributed application:** "An application running on multiple, cooperating, geographically distributed computers and delivering a specific service to a user". It implements a special instance of a service in a distributed system.

**Key difference between network and distributed system: transparency of distribution.** In a network, distribution is *visible*; in a distributed system it is *invisible*. Slide examples: **DNS** is a distributed system (you ask "a name service" and never see which servers cooperate); **mail** is a network application (you explicitly configure a mail server and see the send/receive steps).

The book explains the same distinction: in a distributed system "a collection of independent computers appears to its users as a single coherent system", usually implemented by **middleware**, while in a computer network "users are exposed to the actual machines". The difference "lies with the software (especially the operating system), rather than with the hardware" *(Book, Ch. 1 intro, p. 2)*.

> [!note] Additional explanation (not from slides or book)
> The slides call the computers in a network *autonomous*: each has its own processor, memory and OS. This rules out, e.g., a multiprocessor with shared memory, or a terminal that only displays output from a mainframe. Neither of those is a "network of computers" in this sense.

#### Data, information, knowledge, signals, messages
The slides build a hierarchy from physical to abstract:

```mermaid
flowchart TB
    K["Knowledge<br/>practical understanding"] -- "rules to discuss" --> I
    I["Information<br/>objects of thinking"] -- "rules to represent thoughts" --> D
    D["Data<br/>formalized representation"] -- "rules to represent data" --> S["Signals<br/>physical representation of data"]
    D -- "rules to transmit data" --> M["(Communication) Messages"]
```

- **Data:** facts, "that what is given". *Digital* data are coded in discrete characters; *analog* data are represented as continuous functions.
- **Information:** data that is processed, interpreted, structured and organized *in a context* so that it becomes useful. This involves human rules and activities.
- **Knowledge:** the highest abstraction level, a practical understanding of a subject ("justified, true belief").
- **Signal:** the physical representation of data by well-defined space- or time-based changes of physical parameters (voltage, light, sound pressure …).
- **Message:** data in digital representation used for transmission. Its structure and exchange rules are defined in **communication protocols**. Examples on the slides: a MAC-layer PDU (preamble, frame control, address field, MAC SDU, frame check sequence) and an IP PDU (the IPv4 header with Version, IHL, Type of service, Total length, Identification, DF/MF, Fragment offset, TTL, Protocol, Header checksum, Source/Destination address, Options).

Slide example (Dow Jones 1929): the table of daily index values is **data**; the chart of the values over time is **information**; the insight "crashes may occur" is **knowledge**.

**Avoid confusing data and signal.** Data can only be captured, stored, transmitted or handled *in signal form*; every data representation needs a signal representation. Examples: the sounds of a language (data) travel as sound waves (signals); sounds (data) are represented by electrical currents (signals); printed characters on paper are optical signals of abstract alphabet characters (data).

#### (Tele-)communication
- **Communication:** the imparting or exchange of information (Latin *communis*, "to share").
- **Tele-communication:** communication with (diverse) technology support.
- **Data (tele-)communication:** exchange of data using **intangible carriers** (flows of energy, current, waves), as opposed to tangible carriers (letter, floppy disk, CD).
- Part I of the lecture is about the communication of **data**. The slides say the term "information" should *not* be used in this context.

> [!note] Additional explanation (not from slides or book)
> Why avoid "information"? A network moves bits without interpreting them. Whether those bits become *information* depends on a human (or application) interpreting them in a context, which is outside the network's job. Saying "the network transmits data" keeps that responsibility boundary clear.

### 4. Physical basics: attenuation and transmission links
- **Attenuation:** a signal loses strength (and shape) while traveling through a medium. The output signal of a cable has a lower level than the input signal.
- Slide M01-28 plots attenuation [dB/km] against frequency [MHz] (both logarithmic):
  - **Copper (UTP and coaxial):** attenuation rises steadily with frequency, highest for UTP, somewhat lower for coax.
  - **Fiber (multimode, gradient, monomode):** very low and nearly flat attenuation up to a cut-off frequency, then a sharp rise. The cut-off is lowest for multimode (~100 MHz), higher for gradient fiber (~1 GHz), and highest for monomode.
  - Slide statement: "10 Gbit/s for electric cable seems to be the max. Unknown limits for fiber optics!"

The book explains why twisted pair is twisted: two parallel wires form an antenna, and twisting makes the waves from different twists cancel out. The signal is carried as the *voltage difference* between the two wires, so noise that affects both equally cancels out. For longer distances the signal becomes too attenuated and **repeaters** are needed *(Book, Sec. 2.2.2, p. 96)*.

> [!note] Additional explanation (not from slides or book)
> The decibel is logarithmic: $\text{attenuation [dB]} = 10 \log_{10}\frac{P_\text{in}}{P_\text{out}}$. 10 dB means only 1/10 of the power arrives, 20 dB means 1/100. A cable with 20 dB/km therefore delivers only 1 % of the power after one kilometer, which is why copper needs repeaters at short intervals while fiber can span long distances.

### 5. Network classification by scale

| Distance | Coverage | Type | Example (slide) |
|---|---|---|---|
| 1 m | Desk | PAN | Wireless keyboard and mouse |
| 10 m | Room | LAN/SAN | |
| 100 m | Building | LAN | |
| 1 km | Campus | LAN | Interconnected LAN |
| 10 km | City | MAN | |
| 100 km | Country | WAN | |
| 1,000 km | Continent | WAN | |
| 10,000 km | Planet | GAN | The Internet |

PAN = Personal, SAN = Storage, LAN = Local, MAN = Metropolitan, WAN = Wide, GAN = Global Area Network.

The book's Fig. 1-6 has the same scale but calls the planet level simply "The Internet" and has no SAN or GAN *(Book, Sec. 1.2, p. 18)*. The book also explains *why* scale is used as a classification criterion: "different technologies are used at different scales" *(Book, Sec. 1.2, p. 17)*.

The book characterizes each type *(Book, Sec. 1.2.1–1.2.5, pp. 18–29)*:
- **PAN:** devices communicate over the range of a person, e.g. Bluetooth (master-slave: the PC tells mouse/keyboard which addresses, time slots and frequencies to use). RFID is another PAN technology.
- **LAN:** privately owned, within or near a single building. Because LANs are size-restricted, **the worst-case transmission time is bounded and known in advance**, which simplifies protocol design. Wired LANs: low delay, very few errors; wireless LANs (IEEE 802.11, WiFi) use an access point. Wired LANs today mostly use **switched Ethernet** (IEEE 802.3) built from point-to-point links to a switch. *VLANs* split one physical LAN into logical LANs.
- **MAN:** covers a city; classic example is the cable TV network, later also WiMAX (IEEE 802.16).
- **WAN:** spans a country or continent. Differences from a LAN: hosts and subnet are usually owned by *different* parties; routers usually connect *different* technologies; whole LANs can be attached. Variants: leased lines, **VPN** (virtual links over the Internet: flexible, but less control over capacity), or an **ISP network** run by a network service provider.
- **Internetwork (internet):** a collection of interconnected networks. Rules of thumb: different organizations paid for and maintain different parts, or the underlying technology differs. A **gateway** connects networks and translates. A **router** is a gateway that switches packets at the network layer.

Slide examples of LAN **topologies** (M01-30):

| Topology | Example technologies |
|---|---|
| Bus | Original Ethernet (10Base-2, 10Base-5) |
| Ring | Token Ring, FDDI |
| Star | Ethernet 10Base-T, 100Base-TX, 1000Base-TX |

#### Transmission technology: point-to-point vs. broadcast links
The book classifies networks along a second dimension, transmission technology *(Book, Sec. 1.2, p. 17)*:
- **Point-to-point links** connect individual pairs of machines. Packets may pass several intermediate machines, so finding good routes matters. Point-to-point transmission with exactly one sender and one receiver is called **unicasting**.
- **Broadcast links:** the channel is shared by all machines. An address field tells the intended recipient; others ignore the packet. A special address addresses *all* machines (**broadcasting**); some systems support a subset (**multicasting**).

#### The Internet as a combination of LAN, MAN, WAN
Slide M01-34 shows the Internet as a hierarchy of networks: **Tier 1 networks** at the top (connected to data centers), **Tier 2 networks** below, and **Tier 3 access networks** (cable operator, telephone network, fiber network) at the edge. They are interconnected at **Internet Exchange Points (IXPs)**. Access technologies: cable modem ↔ **CMTS** (Cable Modem Termination System), ADSL modem ↔ **DSLAM** (Digital Subscriber Line Access Multiplexer) → **BRAS** (Broadband Remote Access Server), **FTTH** (Fiber To The Home), and 3G/4G mobile phones.

The book explains the roles *(Book, Sec. 1.5.1, pp. 61–64)*:
- A user buys connectivity from an **ISP** (Internet Service Provider). The place where customer packets enter the ISP network is the **POP** (Point of Presence). From there on, everything is digital and packet-switched.
- The long-distance lines and routers of an ISP form its **backbone**.
- ISPs exchange traffic at **IXPs**, which are basically rooms full of routers connected by a LAN. Connected ISPs **peer** with each other. A small ISP may instead **pay for transit** from a larger one.
- **Tier 1 ISPs** (e.g. AT&T, Sprint) do not pay for transit; they form the backbone of the Internet.
- Because paths follow business relationships, a packet's path is often *not* the shortest one.

### 6. Standardization
**Standardization** is based on joint and public agreements on norms or requirements.
- Standards define **what** is needed for interoperability; they do **not** define *how* (and why) things work.
- **De facto standards:** informal convention or dominant use. HTTP and Bluetooth both started as de facto standards and are now also de jure standards.
- **De jure standards:** specified by a formal standardization body. The process is time-consuming and costly.
- "Standardization in communications is a MUST!", because it is the only way to achieve compatibility and interoperability.

The book adds two points *(Book, Sec. 1.6, pp. 75–76)*:
- Standards also **enlarge the market**, which leads to mass production, economies of scale, better implementations and lower prices.
- Because standards define only what is needed for interoperability, companies can **compete on implementation quality**. Example: 802.11 defines many transmission rates but not *when* to use which rate. Similarly, a protocol standard defines the protocol "over the wire" but not the service interface inside the box.

**Standards bodies** (slides):

| Body | Founded | Domain |
|---|---|---|
| ITU-T (International Telecommunication Union, Telecom Sector) | 1865 (International Telegraph Convention) | Phone network, worldwide; formerly PTT world |
| ETSI (European Telecommunications Standards Institute) | 1988 | European telecom (e.g. GSM, 1990) |
| IEC (International Electrotechnical Commission) | 1906 | Electrical and electronic technologies |
| ISO (International Organization for Standardization) | 1947 | Beyond telecommunications; "ISO" from Greek *isos* = similar/equal |
| IETF / IRTF (Internet Engineering / Research Task Force) | | Internet protocols and components; end-users and task forces with sample implementations |
| IEEE-SA (IEEE Standards Association) | | LANs and MANs (802 family), plus many other fields |

> [!warning] Founding year of ISO
> The slides give 1947 for ISO, the book says ISO was "founded in 1946" *(Book, Sec. 1.6.2, p. 78)*. Follow the slides for the exam. (Own note, not from slides or book: ISO was agreed at a conference in 1946 and formally started work in 1947, which probably explains the two dates.)

Slide examples of standards: ITU-T X.200 (OSI model, 1988), telefax V.27/V.29 (1988), JPEG T.81 (1992), ADSL G.992.1 (1999); ETSI GSM 900 (1990); ISO 216 paper sizes (1975), ISO/IEC 7498-1 OSI model (1984), ISO 8859-1 character sets (1998).

**IEEE 802 LAN/MAN standards** (slide M01-39):

| Number | Topic | Status |
|---|---|---|
| 802.1 | Bridging and network management, overview and architecture | active |
| 802.2 | Logical Link Control | hibernating |
| 802.3 | **Ethernet** | active |
| 802.4 | Token bus | disbanded |
| 802.5 | Token ring | hibernating |
| 802.6 | DQDB, early MAN | disbanded |
| 802.10 | Virtual LANs and security | disbanded |
| 802.11 | **Wireless LANs (WiFi)** | active |
| 802.14 | Cable-TV modems | disbanded ("industry consortium got there first") |
| 802.15 | **Wireless PANs (Bluetooth, ZigBee)** | active |
| 802.16 | **Wireless MANs (WiMAX)** | active |

**Internet standards** are published as **RFCs (Request for Comments)**. An RFC may define a standard or a best current practice, or be purely informational. Examples: RFC 768 UDP (1980), RFC 791 IP (1981), RFC 792 ICMP (1981), RFC 793 TCP (1981), RFC 959 FTP (1985), RFC 1149 "IP Datagrams on Avian Carriers" (1990, experimental, an April Fools' RFC), RFC 2616 HTTP/1.1 (1999), RFC 6860 Hiding Transit-Only Networks in OSPF (2013).

**IETF standardization process** (slide M01-41): Idea/motivation → either *Experimental/Informal* or the standards track **Proposed Standard → Draft Standard → Full Standard**, steered by the **IESG** (Internet Engineering Steering Group). Already for a Draft Standard, **two independent and interoperable implementations** are required. The book phrases this as "a working implementation must have been rigorously tested by at least two independent sites for at least 4 months" and summarizes the Internet's philosophy with David Clark's "rough consensus and running code" *(Book, Sec. 1.6.3, pp. 81–82)*.

```mermaid
flowchart LR
    A[Idea / Motivation] --> E[Experimental / Informal]
    A --> P[Proposed Standard]
    P --> D["Draft Standard<br/>(≥ 2 independent,<br/>interoperable implementations)"]
    D --> F[Full Standard]
```

**"Apocalypse of the two elephants"** (M01-42): the activity around a new subject shows two peaks: first research, then a billion-dollar investment wave. Standards must be written in the trough *between* them. Too early, the subject is poorly understood and the standard is bad. Too late, companies have already invested in different solutions and ignore the standard. If the trough is very short, the standard-makers get "crushed" *(Book, Sec. 1.4.5, pp. 51–52)*. The book uses this to explain why OSI protocols failed: TCP/IP was already widely used in universities when OSI arrived ("bad timing"). It also lists bad technology (seven layers chosen for political reasons, session/presentation nearly empty, data link/network overfull), bad implementations, and bad politics *(Book, Sec. 1.4.5, pp. 51–53)*.

---

### 7. The four characteristics of communication (M02)

#### 7.1 Communication partners
- **Dialog:** two hosts exchange data across a point-to-point link (*individual* communication).
- **Multicast:** a single host addresses **multiple known** other hosts (group communication).
- **Broadcast:** a single host addresses **many, usually unknown** other hosts (mass communication).

The book names the remaining delivery models *(Book, Sec. 5.2.9, p. 385)*:
- **Unicast:** a source sends to a single destination (the "dialog" of the slides).
- **Anycast:** a packet is delivered to the **nearest member of a group**. All members share the same address, and normal routing simply picks the shortest path to "that address". Use case: services where any node can deliver the right answer (time of day, content distribution); used in the Internet as part of **DNS**.

| Model | Receivers | Who is addressed |
|---|---|---|
| Unicast / Dialog | exactly 1 | one specific host |
| Multicast | a group | known members of a group |
| Broadcast | all | everyone on the network (often unknown) |
| Anycast | 1 of a group | the nearest member of a group *(book)* |

#### 7.2 Transmission schemes
- **Serial transmission:** 1 bit per interval on 1 line (example on the slide: the byte 10000010 sent bit by bit over time).
- **Parallel transmission:** 8 bits per interval on 8 lines (one line per bit, e.g. the classic printer cable).

> [!note] Additional explanation (not from slides or book)
> Parallel sounds faster, but at high clock rates the bits on different wires arrive at slightly different times (*skew*) and interfere with each other (*crosstalk*). That is why modern links (USB, SATA, PCIe, Ethernet) are serial, often with several independent serial lanes instead of one parallel bus.

#### 7.3 Directions of use
| Mode | Meaning | Slide examples |
|---|---|---|
| **Simplex** | Data flows in one direction only | Fire alarm, sensors, pager |
| **Duplex** (full duplex) | Both directions simultaneously | Telephone |
| **Half duplex** | Both directions, but only one at a time; sending rights must be handed over (no overlaps) | Intercom, some GSM connections |

The book uses the same terms with road/rail analogies: full-duplex = two-lane road, half-duplex = single-track railroad, simplex = one-way street *(Book, Sec. 2.2.2, p. 97)*.

#### 7.4 Quality of communications
- **User requirements:** *adequacy* (ease of use, satisfaction of needs) and *subjective ratings*, e.g. **MOS (Mean Opinion Score)**.
- **Technical requirements:**
  - **Performance:** bandwidth/capacity, latency/delay, throughput, sending/receiving rate …
  - **Reliability:** error tolerance, resilience (*Ausfallsicherheit*), noise immunity (*Störunanfälligkeit*), availability (*Verfügbarkeit*) …
  - **Security:** integrity, privacy, authentication, authorization, denial of service, non-repudiation (*Nichtabstreitbarkeit*) …
  - **Safety**
  - **Costs:** investment, operation, maintenance.

**Throughput (capacity)** = number of bits transmitted per second, unit bit/s.

> [!note] Additional explanation (not from slides or book)
> Throughput and delay are independent. A truck full of hard disks has huge throughput but a delay of hours. A satellite link can have good throughput but ~250 ms delay. The book makes the same point with "never underestimate the bandwidth of a station wagon full of tapes" *(Book, Sec. 2.2.1, p. 96)*.

---

### 8. Example: the telephone as service and protocol
The slides use an analog phone call to show the difference between the **service user view** and the **protocol view**.

- *Service user view:* Partner A picks up, dials (possibly from dial memory), hears a ringing tone. Partner B hears ringing and picks up, and the ringing tone ends. Then they exchange messages (talk) until someone hangs up. If B is busy, A hears a busy signal. The users only see this sequence of events and do not care how the network achieves it.
- *Protocol view (signaling):* the same events now pass through **access points** into a **switched network**. Between the access points, the network exchanges signaling messages to set up and tear down the call.

```mermaid
sequenceDiagram
    participant A as Partner A
    participant N as Phone network (service provider)
    participant B as Partner B
    A->>N: pick up
    N-->>A: dial tone
    A->>N: dial number
    N->>B: ringing
    N-->>A: ringing tone
    B->>N: pick up
    N-->>A: end of ringing tone
    A->>B: exchange of messages (conversation)
    A->>N: hang up
    N->>B: busy signal / call ended
    B->>N: hang up
```

> [!note] Additional explanation (not from slides or book)
> The call has three clear phases, setup, data exchange (talking) and tear-down. This is the template for the *connection-oriented service* in Section 11. The book also says connection-oriented service "is modeled after the telephone system" *(Book, Sec. 1.3.3, p. 35)*.

---

### 9. Layering: why and how
**Why layer?** The book: "To reduce their design complexity, most networks are organized as a stack of layers or levels, each one built upon the one below it." Each layer offers services to the layer above while hiding how they are implemented, like a *virtual machine*. This is the same idea as information hiding, abstract data types and encapsulation in software engineering *(Book, Sec. 1.3.1, p. 29)*.

Core terms from the book *(Book, Sec. 1.3.1, pp. 29–31)*:
- **Protocol (layer n):** the rules and conventions used when layer n on one machine converses with layer n on another machine, "an agreement between the communicating parties on how communication is to proceed".
- **Peers:** the entities in corresponding layers on different machines. They communicate *virtually* (horizontally) via the protocol, but *physically* data goes down the stack, over the medium, and up the other stack.
- **Interface:** between adjacent layers. It defines which primitive operations and services the lower layer offers to the upper one. Clean interfaces make it possible to replace a layer's implementation without the others noticing.
- **Network architecture:** a set of layers and protocols. Implementation details and interface specifications are *not* part of the architecture.
- **Protocol stack:** a list of the protocols used by a system, one per layer.

The book's **philosopher-translator-secretary** analogy *(Book, Sec. 1.3.1, pp. 31–32)*: two philosophers (layer 3) without a common language each hire a translator (layer 2). The translators agree on Dutch (the layer-2 protocol). Each translator hands the message to a secretary (layer 1), who sends it by fax or email (the layer-1 protocol). The translators can switch from Dutch to Finnish, or the secretaries from email to phone, **without the other layers noticing**, as long as interfaces stay the same.

---

### 10. The ISO/OSI Basic Reference Model (BRM)

#### 10.1 Purpose and history
- International standardization of services and protocols to implement **Open System Interconnection (OSI)**: communication between systems of *different vendors*.
- The BRM is a **guideline** to understand and model all tasks of communication.
- Major implementations existed in Europe in the late 1980s. The Internet model inherited from OSI and took over in the 1990s.
- Standard: **ISO/IEC IS 7498** (October 15, 1984), also ITU-T Recommendation **X.200**.

The book's design principles for the seven layers *(Book, Sec. 1.4.1, pp. 41–42)*: (1) a layer where a different abstraction is needed; (2) each layer performs a well-defined function; (3) functions chosen with an eye to international standard protocols; (4) layer boundaries minimize information flow across interfaces; (5) enough layers to keep distinct functions apart, few enough to stay manageable. The book also notes that the OSI model "itself is not a network architecture because it does not specify the exact services and protocols to be used in each layer" *(Book, Sec. 1.4.1, p. 42)*.

The seven layers (German names from slide M02-14 in brackets):

| # | Layer | German | Unit (book) |
|---|---|---|---|
| 7 | Application | Anwendungsschicht | APDU |
| 6 | Presentation | Darstellungsschicht | PPDU |
| 5 | Session | Kommunikationssteuerungsschicht | SPDU |
| 4 | Transport | Transportschicht | TPDU |
| 3 | Network | Vermittlungsschicht | Packet |
| 2 | Data Link | Sicherungsschicht | Frame |
| 1 | Physical | Bitübertragungsschicht | Bit |

*(Units: Book, Fig. 1-20, p. 42)*

#### 10.2 Basic principles and vocabulary
- **OSI end-system:** a system that operates according to OSI standards (Internet: *host*).
- **(N)-Layer:** all units of an (N)-hierarchy *in all end-systems*. The layer is a "horizontal slice" across the whole network, not a single box.
- **(N)-Entity:** the implementation of an (N)-service in an end-system. There can be many *(N)-entity types* (e.g. implementing different (N)-layer protocols). A running copy is an **(N)-entity instantiation**.
- **Peer entities:** entities in the same layer on different systems. They deliver the functions of a service by exchanging data.

**Connection vs. association:**
- **(N)-Connection:** a relation between two (or more) **(N+1)-entity instantiations**, supported by an **(N)-protocol** in the (N)-layer. Internet example: a transport connection (layer 4).
- **(N)-Association:** a cooperative relation between two (N)-entity instantiations *including the management of state information* (top layer). An association is supported by (N−1)-connections or an (N−1) connectionless service, and **may use multiple (N−1)-connections one after another**.

> [!note] Additional explanation (not from slides or book)
> The wording is easy to mix up: an **(N)-connection** is *provided by* layer N but *used by* layer N+1 entities. An association is the more abstract "we are cooperating and both keep state" relation. Example: a long application session (association) can survive several underlying TCP connections that are opened and closed over time.

**Service Access Point (SAP) and Connection End Point (CEP):**
- (N+1)-entities communicate with the (N)-layer across **(N)-SAPs**. An (N)-entity *offers* its (N)-service at the (N)-SAP and *uses* the services offered at the (N−1)-SAP.
- Internet example: **a SAP is an IP address**.
- An **(N)-CEP** determines the end point of an (N)-connection *within* an (N)-SAP, so one SAP can contain several CEPs (several connections).
- Internet example: **a CEP is a port number**.

```mermaid
flowchart TB
    U["(N+1)-Entity"]
    SAPN(["(N)-SAP<br/>(contains several (N)-CEPs)"])
    E["(N)-Entity"]
    SAPN1(["(N-1)-SAP"])
    L["(N-1)-Entity"]
    U --- SAPN --- E --- SAPN1 --- L
```

> [!warning] Slide mapping vs. strict OSI
> The slides map *SAP → IP address* and *CEP → port number* as Internet examples. Strictly speaking, a TCP connection is identified by the pair of (IP address, port) on both sides, so the mapping is an approximation that helps intuition. It is not an exact 1:1 correspondence. For the exam, use the slide mapping.

#### 10.3 Data units
The precise vocabulary for "what is passed where" (slides M02-20/21):

| Term | Full name | Definition |
|---|---|---|
| **(N)-SDU** | Service Data Unit | Data transmitted *transparently* between (N)-SAPs, the "payload" the user hands to layer N |
| **(N)-PCI** | Protocol Control Information | Data exchanged between (N)-entities to control the protocol (e.g. sequencing), i.e. the *header* |
| **(N)-PDU** | Protocol Data Unit | Data unit exchanged between (N)-peer entities using an (N−1)-service. **(N)-PDU = (N)-PCI + (N)-SDU**, and it **equals an (N−1)-SDU** |
| **(N)-ICI** | Interface Control Information | Parameters exchanged between the (N+1)- and (N)-layer to manage service functions (e.g. addresses). Not transmitted to the peer |
| **(N)-IDU** | Interface Data Unit | Unit exchanged between the (N+1)- and (N)-entity at an (N)-SAP. **(N)-IDU = (N)-ICI + (N)-SDU** |

$$
(N)\text{-PDU} = (N)\text{-PCI} + (N)\text{-SDU} = (N\!-\!1)\text{-SDU}
\qquad
(N)\text{-IDU} = (N)\text{-ICI} + (N)\text{-SDU}
$$

Walking through slide M02-20 step by step:
1. The (N+1)-layer passes an **(N)-IDU** across the (N)-SAP. It consists of the **(N)-SDU** (the payload) and the **(N)-ICI** (e.g. "send to address X").
2. The (N)-entity uses the ICI to decide what to do, then builds an **(N)-PDU** by putting its own **(N)-PCI** (header) in front of the SDU. The ICI itself is *not* sent.
3. The (N)-PDU is handed down as the **(N−1)-SDU**, together with new **(N−1)-ICI**, forming an **(N−1)-IDU**.
4. The process repeats at every layer down to the physical layer.

**Encapsulation** (slide M02-22): on the sending side each layer adds its header (AH, PH, SH, TH, NH, DLH). The data link layer also adds a **trailer** (DLT), and the physical layer sends **bits**. On the receiving side each layer strips its own header and passes the rest up.

```mermaid
flowchart TB
    A["L7: AH | Data"] --> P["L6: PH | AH | Data"]
    P --> S["L5: SH | PH | AH | Data"]
    S --> T["L4: TH | SH | PH | AH | Data"]
    T --> N["L3: NH | TH | ... | Data"]
    N --> D["L2: DLH | NH | ... | Data | DLT"]
    D --> B["L1: bits on the medium"]
```

The book illustrates the same idea with a 5-layer example *(Book, Sec. 1.3.1, pp. 31–33, Fig. 1-15)*. Layer 4 adds header H4 to message M. Because layer 3 has a maximum size, it splits the result into M1 and M2 and adds H3 to each. Layer 2 adds header H2 *and* trailer T2. At the receiver, "none of the headers for layers below n are passed up to layer n".

**Handling of data units** (slide M02-23). These are the mappings between SDUs and PDUs:

| Operation (sender / receiver) | What happens | Why |
|---|---|---|
| **Segmenting / Reassembling** | One (N)-SDU is split into *several* (N)-PDUs, each with its own (N)-PCI | The SDU is larger than the maximum PDU size |
| **Blocking / Deblocking** | *Several* (N)-SDUs (each with its own PCI) are packed into *one* (N)-PDU | Reduce overhead for many small SDUs |
| **Concatenation / Separation** | *Several* (N)-PDUs are packed into *one* (N−1)-SDU | Use the lower layer more efficiently |

> [!note] Additional explanation (not from slides or book)
> The difference between blocking and concatenation is the layer at which it happens. **Blocking** combines several *SDUs* within layer N into one (N)-PDU. **Concatenation** combines several finished *(N)-PDUs* into one (N−1)-SDU at the boundary to the next lower layer.

#### 10.4 Communication in and between OSI systems
Slide M02-24 shows the full picture: an (N)-entity receives (N)-IDUs from above (it *provides* the (N)-service) and exchanges **(N)-PDUs** with its peer according to the **protocol**. To do so it passes (N−1)-IDUs to the layer below (it *uses* the (N−1)-service). Vertical = service/interface, horizontal = protocol.

### 11. Service and protocol

#### 11.1 Definitions
- A single layer offers functionality in terms of **services**. These are provided by exchanging data between partner entities based on **rules and formats defined in protocols**.
- A service is offered by a **service provider** at the **SAP** to a **service user**.
- **(N)-Service:** the set of functions offered by the (N)-layer to the (N+1)-entities at the interface between them. *All details of how the service is provided are transparently hidden from the (N+1)-layer.*
- A **service definition** includes the services offered and their use specifications in the upper layer. A **service primitive** defines this interaction in detail.

The book stresses this distinction *(Book, Sec. 1.3.5, p. 40)*:
- A **service** is a set of primitives (operations) that a layer provides to the layer above. It says *what* the layer does, not *how*. It relates to the **interface between two layers**.
- A **protocol** is a set of rules governing the format and meaning of the packets exchanged by **peer entities within a layer**. Entities may change their protocol at will, as long as the service stays the same.
- Analogy: a service is like an abstract data type or an object's public methods; the protocol is the hidden implementation.
- Older designs that did not separate the two (e.g. a primitive SEND PACKET where the user hands over a fully assembled packet) are "regarded as a serious blunder", because every protocol change then becomes visible to users.

```mermaid
flowchart TB
    subgraph M1[Machine 1]
      U1["Layer k+1"]
      K1["Layer k"]
      L1["Layer k-1"]
    end
    subgraph M2[Machine 2]
      U2["Layer k+1"]
      K2["Layer k"]
      L2["Layer k-1"]
    end
    U1 -- "service provided by layer k" --- K1
    K1 -- "protocol (peer to peer)" --- K2
    U2 -- "service provided by layer k" --- K2
    K1 --- L1
    K2 --- L2
```

*(Structure after Book, Fig. 1-19, p. 41)*

#### 11.2 Service primitives
There are four primitive **types** at the SAPs (slide M02-26):

| Primitive | Direction | Meaning |
|---|---|---|
| **Request (Req)** | caller → provider | Service user asks the provider to do something |
| **Indication (Ind)** | provider → callee | Provider tells the peer user that something happened |
| **Response (Rsp)** | callee → provider | Peer user answers the indication |
| **Confirmation (Cnf)** | provider → caller | Provider tells the caller the outcome |

**Naming scheme:** `<Layer>-<Service>.<Type>(<Parameters>)`
- Layer/application: Physical (Ph), Data Link (DL), Network (N), Transport (T), HTTP, FTP …
- Service: Connect (Con), Data (Dat), Release (Rel), Abort (Abo), Provider Abort (PAbo), Disconnect (Dis) …
- Type: Req, Ind, Rsp, Cnf
- Examples: `T-Con.Req(Addresses)` is a connection request at the interface to the transport service. `HTTP-Get.[Req](URL)` is a request for an HTML page identified by a URL.

**Implementation view** (slide M02-28): in practice the primitives are system calls such as:

| Primitive | Meaning |
|---|---|
| LISTEN | Block waiting for an incoming connection |
| CONNECT | Establish a connection with a waiting peer |
| RECEIVE | Block waiting for an incoming message |
| SEND | Send a message to the peer |
| DISCONNECT | Terminate a connection |

A client-server interaction then needs six messages: (1) connect request, (2) ACK, (3) request for data, (4) reply, (5) disconnect, (6) disconnect. Client and server processes call into the OS kernel (protocol stack, drivers) via system calls.

```mermaid
sequenceDiagram
    participant C as Client process
    participant S as Server process
    Note over S: LISTEN (blocks)
    C->>S: (1) Connect request [CONNECT]
    S-->>C: (2) ACK [ACCEPT]
    Note over S: RECEIVE (blocks)
    C->>S: (3) Request for data [SEND]
    S-->>C: (4) Reply [SEND]
    C->>S: (5) Disconnect [DISCONNECT]
    S-->>C: (6) Disconnect [DISCONNECT]
```

> [!warning] Slide vs. book: five or six primitives
> The slide table lists **five** primitives and labels message (2) "ACK". The book's version has **six** primitives (an additional **ACCEPT**: "Accept an incoming connection from a peer") and labels message (2) "Accept response" *(Book, Sec. 1.3.4, Fig. 1-17/1-18, pp. 38–39)*. The diagram above follows the book's flow. Following the slides, (2) is the ACK.

The book explains the step-by-step flow and *why six messages are needed* *(Book, Sec. 1.3.4, pp. 38–40)*:
1. The server executes LISTEN, a blocking system call.
2. The client executes CONNECT with the server's address. The OS sends a connect packet (1); the client is suspended.
3. The server's OS finds the listener and unblocks it. The server calls ACCEPT, which sends the response (2) and releases the client.
4. The server calls RECEIVE (blocks). The client SENDs its request (3) and RECEIVEs. The server handles it and SENDs the reply (4).
5. The client calls DISCONNECT (5). The server answers with its own DISCONNECT (6), and the connection is released.

*Why not just two packets (request + reply)?* In a perfect world that would suffice. But with large replies (hundreds of packets), lost packets and repeated requests, the client could not tell whether pieces are missing, whether the last packet was really the last, or whether a late packet belongs to an old request. A reliable, ordered connection solves these problems.

#### 11.3 The four service types
**1. Unacknowledged service** (example: postal letter service)
- *Service user-initiated:* Request at the sender → Indication at the receiver. The sender gets no feedback.
- *Service provider-initiated:* the provider itself generates Indications at both users (e.g. to report a failure).

```mermaid
sequenceDiagram
    participant A as Service user A
    participant P as Service provider
    participant B as Service user B
    A->>P: X.Req
    P->>B: X.Ind
    Note over A,B: no feedback to A
```

**2. Acknowledged service** (example: booking)
- Request → Indication → Response → Confirmation. The sender learns that the receiver got and processed the request.

```mermaid
sequenceDiagram
    participant A as Service user A
    participant P as Service provider
    participant B as Service user B
    A->>P: X.Req
    P->>B: X.Ind
    B->>P: X.Rsp
    P->>A: X.Cnf
```

**3. Connection-oriented service**: the **three-phase concept**
1. **Connection setup:** generation of context in the network and host; resource allocation. (Connection Setup Request → Indication → Response → Confirmation)
2. **Data exchange:** Service Request → Service Indication, repeated. Example: simplex, where less context information is required.
3. **Connection tear-down:** context deletion; resource de-allocation. (Connection Tear Down Request → Indication)

```mermaid
sequenceDiagram
    participant A as User A
    participant P as Provider
    participant B as User B
    rect rgba(200,200,200,0.2)
    Note over A,B: Phase 1 – Connection setup
    A->>P: Con.Req
    P->>B: Con.Ind
    B->>P: Con.Rsp
    P->>A: Con.Cnf
    end
    rect rgba(200,200,200,0.2)
    Note over A,B: Phase 2 – Data exchange
    A->>P: Dat.Req
    P->>B: Dat.Ind
    A->>P: Dat.Req
    P->>B: Dat.Ind
    end
    rect rgba(200,200,200,0.2)
    Note over A,B: Phase 3 – Tear down
    A->>P: Dis.Req
    P->>B: Dis.Ind
    end
```

Discussion (slide M02-33): setup is done between (N)-layer users by (N−1)-entities using (N−1)-layer primitives. Transmission parameters (partners, Quality of Service, route) are **negotiated** depending on the protocol. Data transfer happens under the constraints of the connection's context (connection status). The connection must be torn down (implicitly or explicitly).

**4. Connectionless (datagram) service**
- One primitive pair: `UnitData.Req(Source Address, Destination Address, Quality Parameters, User Data)` → `UnitData.Ind(...)` with the same parameters.
- A connectionless service:
  - does not know any relation between transmissions,
  - does not support any sequence of delivery (arbitrary order),
  - does not allow negotiation between partners,
  - implements an **unacknowledged** service,
  - keeps **no context** about previous datagrams in the entities.

**Addressing** (slide M02-32): an address uniquely identifies a communication partner's host.
- *Connectionless:* **every** service request includes the destination address; the indication may include the source address (optional).
- *Connection-oriented:* addressing information is part of the context established during setup, so data units in the exchange phase do not need the full address.
- Everyday example: a phone number (079 1234 5678).

**Comparison:**

| | Connection-oriented | Connectionless |
|---|---|---|
| Phases | Setup, data exchange, tear-down | Single independent transfers |
| State/context | Stored in network and hosts | None |
| Addressing | Once, at setup | Full destination address in every unit |
| Order | Typically preserved | Arbitrary |
| Negotiation (QoS, route) | Possible | Not possible |
| Overhead | Setup/tear-down delay | Per-packet address overhead |
| Analogy | Telephone call | Postal letter |

The book refines this into **six service types**, combining connection orientation with reliability *(Book, Sec. 1.3.3, Fig. 1-16, p. 37)*:

| | Service | Example |
|---|---|---|
| Connection-oriented | Reliable message stream | Sequence of pages |
| | Reliable byte stream | Movie download |
| | Unreliable connection | Voice over IP |
| Connectionless | Unreliable datagram | Electronic junk mail |
| | Acknowledged datagram | Text messaging |
| | Request-reply | Database query |

Further book points *(Book, Sec. 1.3.3, pp. 35–37)*:
- A connection "acts like a tube": the sender pushes bits in at one end, the receiver takes them out at the other, usually in order. A **circuit** is a connection with associated resources such as fixed bandwidth.
- **Message sequence vs. byte stream:** message sequences preserve message boundaries (two 1024-byte messages arrive as two). Byte streams do not (2048 bytes arrive with no way to tell how they were sent).
- *Why would anyone want unreliable service?* (1) Reliability may not be available in a layer (e.g. Ethernet), and reliable services are often built *on top of* unreliable datagram services. (2) Acknowledgement delays are unacceptable for real-time traffic such as VoIP or video conferencing, where a bit of noise is better than stalling.
- **Store-and-forward switching:** an intermediate node receives the whole message before forwarding it. **Cut-through switching:** forwarding starts before the message is completely received.

> [!warning] Slides vs. book on "connectionless = unacknowledged"
> The slides state that a connectionless service "implements an unacknowledged service". The book additionally describes an **acknowledged datagram** service, which is connectionless but acknowledged (like a registered letter with return receipt) *(Book, Sec. 1.3.3, p. 37)*. So in general, "connected vs. connectionless" and "acknowledged vs. unacknowledged" are independent dimensions. The slides' statement describes the *basic* datagram service. Follow the slides for the definition, but be aware of the distinction.

---

### 12. The Internet architecture and its relation to OSI

**The Internet architecture** (slide M02-34):

| Layer | Function |
|---|---|
| **Application layer** | Application-specific functions supported by application protocols |
| **Transport layer** | End-to-end data transmission between two hosts |
| **Network layer** (also "Internet layer") | Routing in the network |
| **Net-to-Host** | Interface to the physical medium: "Network Interface Cards and Driver" (access to medium and physical details) |

**Major differences to OSI** (slide M02-35):
- The tasks of the **presentation and session layers (5, 6)** are included in the **application layer**.
- The tasks of the **data link and physical layers (1, 2)** are combined into a **host access layer** (in the figure: "host-to-network").

```mermaid
flowchart LR
    subgraph OSI
      direction TB
      o7[7 Application]
      o6[6 Presentation]
      o5[5 Session]
      o4[4 Transport]
      o3[3 Network]
      o2[2 Data link]
      o1[1 Physical]
    end
    subgraph TCPIP[TCP/IP]
      direction TB
      t4[Application]
      tx["(not present)"]
      t3[Transport]
      t2[Internet]
      t1[Host-to-network]
    end
    o7 --- t4
    o6 --- tx
    o5 --- tx
    o4 --- t3
    o3 --- t2
    o2 --- t1
    o1 --- t1
```

**Terminology mapping** (slide M02-36):

| ISO/OSI BRM | Internet architecture |
|---|---|
| Layers (7) | Layers (5) |
| End-system | Host |
| Intermediate system | Router (bridge, switch) |
| Protocol | Protocol |
| Service (connectionless, connection-oriented) | Service (connectionless, connection-oriented) |
| Service Access Point | IP address |
| Connection End Point | Port number |
| Protocol Data Unit | Packet, datagram, byte stream |
| Network | Internet |

> [!warning] How many layers does the Internet model have?
> The slides are inconsistent. M02-34 and M02-35 show **four** layers (Application, Transport, Network/Internet, Net-to-Host/Host-to-network), but the table on M02-36 says "Layers (5)". The book says the TCP/IP model has **four** layers (Application, Transport, Internet, Link) *(Book, Sec. 1.4.2, Fig. 1-21, p. 46; Sec. 1.4.4, p. 51)*. It then uses a **five-layer hybrid model** (Physical, Link, Network, Transport, Application) for the rest of the book *(Book, Sec. 1.4.3, p. 48)*. The "5" on M02-36 probably counts the host access layer as two (physical + data link) as in the hybrid model. Clarify with the assistants which count is expected in the exam.

The book adds more on the TCP/IP model *(Book, Sec. 1.4.2, pp. 45–48)*:
- **Design goals** (from the DoD/ARPANET background): seamless interconnection of multiple networks, and survival of subnet hardware loss without breaking existing conversations. This led to a **packet-switching network based on a connectionless internet layer**.
- **Internet layer:** "the linchpin that holds the whole architecture together". Hosts inject packets into any network, and the packets travel independently, possibly out of order. It defines IP plus the helper protocol ICMP.
- **Transport layer:** **TCP** is reliable, connection-oriented, a byte stream with flow control. **UDP** is unreliable and connectionless, for request-reply queries and real-time media.
- **No session/presentation layers:** "No need for them was perceived." Experience showed they are of little use to most applications.
- **Link layer:** not really a layer, but "an interface between hosts and transmission links".

**OSI vs. TCP/IP comparison** *(Book, Sec. 1.4.4–1.4.6, pp. 49–54)*:

| Aspect | OSI | TCP/IP |
|---|---|---|
| Layers | 7 | 4 |
| Services / interfaces / protocols | Explicitly distinguished, OSI's biggest contribution | Not clearly distinguished |
| Order of creation | Model first, protocols later: general, but designers lacked experience | Protocols first, model describes them: perfect fit, but useless for other stacks |
| Connection orientation | Network layer: both; transport layer: **only connection-oriented** | Network layer: **only connectionless**; transport layer: both (TCP/UDP) |
| Strength | The model (still used for discussion) | The protocols (used everywhere) |
| Weaknesses | Bad timing, bad technology, bad implementations, bad politics | Physical and data link not separated; link "layer" is just an interface; many ad hoc protocols |

**Example protocols per Internet layer** (slide M02-37):

| Layer | Protocols |
|---|---|
| Application | HTTP, SMTP, SNMP, RTP, TELNET, FTP, TFTP, NNTP, BOOTP, NTP, DHCP |
| Transport | TCP, UDP |
| Network | IP, ICMP, IGMP, RIP, OSPF, BGP, RSVP |
| Data link | ARP, RARP, SLIP, PPP |

### 13. Layer responsibilities (L1–L7)
**Physical layer (L1)**
- "Unsecured" connection between hosts/routers.
- Transmission of **unstructured bit sequences**.
- Covers physical connectivity, plugs, pins, and the mapping scheme of data to signals.
- Standardization of the physical system interface.
- Book: typical questions are which electrical signals represent 0 and 1, how many nanoseconds a bit lasts, whether both directions can be used simultaneously, and how many pins a connector has *(Book, Sec. 1.4.1, p. 43)*.

> [!note] Additional explanation (not from slides or book)
> "Unsecured" here translates the German *ungesichert*: the physical layer has **no error protection**, so bits can be flipped without anyone noticing. It does not refer to security in the cryptographic sense. That is why layer 2 is called *Sicherungsschicht* in German: it secures the link against transmission errors.

**Data link layer (L2)**
- **Error-free data transfer** between directly connected systems.
- Separates the bit stream of layer 1 into **frames**.
- Protocol functions: error detection and handling, acknowledgements, time and sequence control, retransmission, **flow control**, reset.
- Book: it transforms a raw transmission facility into a line "that appears free of undetected transmission errors". Broadcast networks additionally need a **medium access control (MAC) sublayer** to control access to the shared channel *(Book, Sec. 1.4.1, p. 43)*.

**Network layer (L3)**
- Interconnects link-layer connections into **host-to-host** connections (across intermediate systems).
- Connectionless or connection-oriented services.
- May show inter-network, sub-network or routing sublayers.
- Protocol functions: **routing** (in case of switching), **forwarding**, **congestion control**.
- Book: it "controls the operation of the subnet". Routes can be static, updated automatically, or determined per packet. It also handles quality of service and interconnection of heterogeneous networks (different addressing, packet sizes, protocols) *(Book, Sec. 1.4.1, pp. 43–44)*.

**Transport layer (L4)**
- Addressing of **transport service users**.
- Data transfer between users in end-systems: an **end-to-end (e2e)** connection.
- Transparently hides transmission and switching technology as well as any sub-network structure.
- Connection-oriented or connectionless services.
- Protocol functions: error control, flow control, acknowledgements …
- Book: "a true end-to-end layer". In layers 1–3 each protocol runs between a machine and its *immediate neighbors* (**chained**), while layers 4–7 run between the *ultimate source and destination* *(Book, Sec. 1.4.1, p. 44)*.

```mermaid
flowchart LR
    subgraph HA[End-system A]
      A7[L7] --- A4[L4] --- A3[L3] --- A2[L2] --- A1[L1]
    end
    subgraph R[Intermediate system]
      R3[L3] --- R2[L2] --- R1[L1]
    end
    subgraph HB[End-system B]
      B7[L7] --- B4[L4] --- B3[L3] --- B2[L2] --- B1[L1]
    end
    A4 -. "end-to-end (L4–L7)" .- B4
    A3 -. "hop-by-hop (L1–L3)" .- R3
    R3 -. "hop-by-hop" .- B3
```

**Session layer (L5)**
- Synchronization.
- Definition of sessions based on user requirements (→ Part II Distributed Systems).
- Book: dialog control (whose turn it is), token management (preventing two parties from doing the same critical operation), synchronization via checkpointing *(Book, Sec. 1.4.1, pp. 44–45)*.

**Presentation layer (L6)**
- Defines the **syntax** of data to be transferred, e.g. **ASN.1 (Abstract Syntax Notation One)**.
- Book: concerned with syntax and semantics. Abstract data structures plus a standard encoding "on the wire" let computers with different internal representations communicate *(Book, Sec. 1.4.1, p. 45)*.

**Application layer (L7)**
- Offers services to the user: file transfer, e-mail, remote terminal login …
- Offers generic services for distributed applications: reliable message transfer, **Remote Procedure Call (RPC)** … (→ Part II).

### 14. Network examples
Slide M02-42 compares three network structures:
- **(a) Public Switched Telephone Network (PSTN):** a hierarchy of switching offices connected to toll offices. It is **vulnerable**, because destroying a few key toll offices fragments the network.
- **(b) Decentralized and distributed switching system:** a mesh with many interconnections, far more reliable because there are many alternative paths.
- **(c) Original ARPANET**, the predecessor of the Internet: hosts connected to **IMPs (Interface Message Processors)**, the ARPANET packet-switching nodes. Protocols: host-IMP, IMP-IMP, source IMP to destination IMP, and host-host.

The book tells the story behind these figures *(Book, Sec. 1.5.1, pp. 55–57)*. In the Cold War the US DoD wanted a command-and-control network that could survive a nuclear war. Paul Baran (RAND, ~1960) proposed the distributed design (b) using **digital packet switching**, because the longer paths would distort analog signals. AT&T rejected it. Later ARPA (founded after Sputnik) built the ARPANET. IMPs were minicomputers connected by 56-kbps lines, each IMP to at least two others for reliability. It was a **datagram** subnet, so traffic could be rerouted around destroyed lines. Hosts sent messages of up to 8063 bits, which IMPs split into packets of at most 1008 bits. It was the first electronic **store-and-forward packet-switching** network.

Further slide examples: a sample view of the Internet (ISP, NAP = Network Access Point, PoP = Point of Presence, LAN); **SWITCH**, the network serving Swiss universities (redundant IP connectivity, up to 400 Gbit/s, 2,900 km of optical links, full monitoring, international access points); the **SEA-ME-WE 3** submarine cable (South-East Asia – Middle East – Western Europe); AT&T's IP backbone (2000); the ITU-T infrastructure connectivity map; and the top 100 network interconnection agreements.

---

## Connections
- This is the first note in the vault. Book chapters and page numbers: [[CNDS - Book Index]].
- **Builds on:** nothing course-specific. General software-engineering ideas (abstraction, information hiding, interfaces vs. implementation) are the basis of layering.
- **Prepares for:**
  - *Basic concepts and reliability* (next weeks): the data link functions listed for L2 (framing, error detection, acknowledgements, retransmission, flow control) will be studied in detail (book Ch. 3).
  - *Shared direct links / LANs*: Ethernet family, FDDI, topologies, IEEE 802 standards, MAC sublayer (book Ch. 4).
  - *Network layer*: IP, routing, forwarding, congestion control; unicast/multicast/broadcast/anycast routing (book Ch. 5).
  - *Transport layer*: UDP vs. TCP, i.e. the connectionless vs. connection-oriented service types and the LISTEN/CONNECT/… primitives in their real form (Berkeley sockets) (book Ch. 6).
  - *Application layer*: e-mail, DNS, WWW (book Ch. 7). DNS is also the slide example of a distributed system.
  - *Part II Distributed Systems*: transparency, session/presentation functions, RPC.
  - *Part III Security*: the "security" quality requirements (integrity, authentication, non-repudiation …).

---

## Check Your Understanding

> [!question]- A company replaces all its copper links between two buildings by fiber. Which layers' *protocols* must change, and which layers' *services* stay the same? Explain using the service/protocol distinction.
> Only the physical layer (and possibly the data link layer, if the framing technology changes) must change its protocol. As long as the data link layer still offers the *same service* to the network layer (e.g. "send a frame to a directly connected neighbor"), the network, transport and application layers notice nothing. A service describes *what* a layer offers at its SAP; the protocol is *how* peer entities implement it. Protocols can therefore be swapped freely as long as the service stays constant. This is the core benefit of layering (cf. the translators switching from Dutch to Finnish, *Book, Sec. 1.3.1, p. 31*).

> [!question]- An application hands a 3,000-byte message to the transport layer. Transport adds a 20-byte header; the network layer can carry at most 1,500 bytes per packet (including its own 20-byte header); the data link layer adds 14 bytes of header and 4 bytes of trailer per frame. How many frames are sent, and what fraction of the transmitted bytes is useful payload? Name the data-unit operation used at the network layer.
> The transport PDU is 3,000 + 20 = 3,020 bytes, which becomes the network-layer SDU. Each packet can carry 1,500 − 20 = 1,480 bytes of SDU, so $\lceil 3020/1480 \rceil = 3$ packets (1,480 + 1,480 + 60 bytes). This is **segmenting** (one (N)-SDU into several (N)-PDUs), and the receiver must **reassemble**.
> Bytes on the link: payload 3,000 + transport header 20 + 3 × 20 network headers + 3 × 18 link header/trailer = 3,000 + 20 + 60 + 54 = 3,134 bytes.
> Efficiency $= 3000/3134 \approx 95.7\,\%$. Each layer's PCI is overhead, and the overhead per frame grows when the network layer has to segment more.

> [!question]- For a network layer N, identify the (N)-SDU, (N)-PCI, (N)-PDU and (N)-ICI when a transport entity hands a TCP segment to IP to send to host 10.0.0.5.
> - (N)-SDU: the complete TCP segment (TCP header + data), which IP carries transparently.
> - (N)-PCI: the IP header (version, TTL, protocol, addresses …).
> - (N)-PDU: IP header + TCP segment = the IP packet. It becomes the (N−1)-SDU for the data link layer.
> - (N)-ICI: the parameters passed *across the interface* but not transmitted as such, here "destination = 10.0.0.5" (and e.g. the protocol number). IP uses them to fill in its header.

> [!question]- Voice over IP usually runs over a connectionless, unacknowledged transport, although reliability sounds desirable. Explain why, and say which quality requirement wins here.
> Acknowledgements and retransmissions add delay: a lost packet would only be repaired after at least one round trip, and later packets would wait for it. For a phone call, **latency** (performance) matters more than complete correctness. A short crackle is less disturbing than a stalled conversation. In addition, setting up context costs time and resources. Applications that need full correctness (file transfer) choose the opposite trade-off *(Book, Sec. 1.3.3, pp. 36–37)*.

> [!question]- Compare an (N)-connection with an (N)-association. Give an example where one association uses several connections over time.
> An (N)-connection is a relation between (N+1)-entity instantiations that is *provided* by the (N)-layer via its protocol, i.e. the "pipe" a lower layer offers. An (N)-association is a cooperative relation between two (N)-entity instantiations that includes the management of shared state. It is *supported by* (N−1)-connections or a connectionless (N−1) service. Example: an online banking session (association with login state) where the browser opens and closes several transport connections one after another. The session state survives even though individual connections end.

> [!question]- The slides say DNS is a distributed system, while mail is a network application. What criterion decides this, and how would mail have to change to count as a distributed system?
> The criterion is **transparency of distribution**. With DNS, the user asks for a name and gets an answer without seeing which of the many cooperating servers answered (distribution invisible). With mail, the user explicitly deals with the distribution: they configure a mail server and see send/receive steps (distribution visible). For mail to count as a distributed system, the system would have to hide where messages are stored and which servers are involved, presenting one coherent "mailbox" regardless of location, e.g. via middleware.

> [!question]- Why did the OSI protocols fail even though the OSI model is still used for teaching? Use the "two elephants" idea in your answer.
> Standards must be written in the trough between the research peak and the investment peak. When the OSI protocols appeared, TCP/IP was already widely used in universities and vendors were offering TCP/IP products. Vendors did not want a second stack, so OSI missed its window ("bad timing"). In addition, the model was politically motivated (7 layers, session/presentation almost empty), the specifications were very complex, early implementations were slow, and OSI was seen as imposed by governments. The **model** survived because its concepts (service, interface, protocol; clean layer functions) are general and useful for discussion *(Book, Sec. 1.4.5, pp. 51–53)*.

> [!question]- Explain in your own words why layers 1–3 are called "chained" and layers 4–7 "end-to-end". What would break if routers also had to run a transport layer protocol for every connection passing through them?
> In layers 1–3, every protocol runs between *neighbors*: host ↔ router, router ↔ router. A packet is processed hop by hop. From layer 4 up, the protocol runs only between the *two end-systems*; routers do not take part. If routers ran transport protocols for every passing connection, they would have to keep per-connection state (sequence numbers, windows, retransmission buffers). That would not scale to millions of connections, and a router failure would break all connections through it, which contradicts the Internet's goal of surviving the loss of subnet hardware.

---

## Flashcards
#flashcards/cnds

What are the three general components of a network?::End-systems (hosts), intermediate systems (routers, bridges, switches), and links.

What is the OSI term vs. the IETF term for an end device?::OSI: end-system; IETF: host.

What is the OSI term vs. the IETF term for a device inside the network?::OSI: intermediate system; IETF: router.

Define a computer network (slide definition).
?
A set of autonomous computers exchanging information, where each machine operates on a dedicated memory, processor, and operating system.

Define a distributed system (slide definition).
?
A set of geographically distributed, autonomous, and interconnected computers, which offer a service based on cooperation.

What is the major difference between a network and a distributed system?::Transparency of distribution: visible in a network, invisible in a distributed system.

Define a distributed application.
?
An application running on multiple, cooperating, geographically distributed computers and delivering a specific service to a user.

What is the difference between data and information?
?
Data are given facts in a formalized representation; information is data that is processed, interpreted, structured and organized in a context so that it becomes useful (involves human rules and activities).

What is a signal?::A physical representation of data by well-defined space- or time-based changes of physical parameters.

What is a message (in the slides' terminology)?::Data in digital representation used for transmission; its structure and exchange rules are defined in communication protocols.

What is data (tele-)communication?::The exchange of data using intangible carriers (flows of energy, current, waves).

What is attenuation?::The loss of signal strength while a signal travels through a medium.

Which medium has the lowest attenuation at high frequencies: UTP, coax, multimode fiber or monomode fiber?::Monomode fiber.

Order the network types by scale from smallest to largest.::PAN, LAN, MAN, WAN, GAN.

Which network type covers a city?::MAN (Metropolitan Area Network), ~10 km.

Which network type typically covers a campus (~1 km)?::LAN (an interconnected LAN).

What does SAN stand for?::Storage Area Network.

What is unicasting (book)?::Point-to-point transmission with exactly one sender and exactly one receiver.

What is the difference between multicast and broadcast (slides)?::Multicast addresses multiple known hosts; broadcast addresses many, usually unknown hosts.

What is anycast?::Delivery of a packet to the nearest member of a group (all members share one address), e.g. used for DNS.

Name the four characteristics of communication.::Communication partners, transmission schemes, directions of use, quality of communications.

Serial vs. parallel transmission?::Serial: 1 bit per interval over 1 line; parallel: e.g. 8 bits per interval over 8 lines.

Simplex, duplex, half duplex: define each.
?
Simplex: one direction only (fire alarm, pager). Duplex: both directions simultaneously (telephone). Half duplex: both directions but only one at a time; sending rights are handed over (intercom).

What does MOS stand for?::Mean Opinion Score (subjective rating of communication quality).

Name the five groups of technical quality requirements.::Performance, reliability, security, safety, costs.

What is throughput (capacity)?::Number of bits transmitted per second (bit/s).

What do standards define, and what don't they define?::They define what is needed for interoperability, not how (and why) things work.

De facto vs. de jure standard?::De facto: informal convention or dominant use (e.g. HTTP, Bluetooth initially). De jure: specified by a formal standardization body.

What does ITU-T standardize, and when was its predecessor founded?::Telecommunications / the phone network; 1865 (International Telegraph Convention).

Which body standardizes LANs and MANs?::IEEE-SA (IEEE 802 committee).

IEEE 802.3?::Ethernet.

IEEE 802.11?::Wireless LANs (WiFi).

IEEE 802.15?::Wireless personal area networks (Bluetooth, ZigBee).

IEEE 802.16?::Wireless metropolitan area networks (WiMAX).

IEEE 802.5?::Token ring.

What is an RFC?::Request for Comments: a published Internet document that may define a standard, a best current practice, or be informational.

RFC 791?::Internet Protocol (IP), 1981.

RFC 793?::Transmission Control Protocol (TCP), 1981.

RFC 768?::User Datagram Protocol (UDP), 1980.

What are the stages of the IETF standards track?::Proposed Standard → Draft Standard → Full Standard.

What is required already for an IETF Draft Standard?::Two independent and interoperable implementations.

Which group leads discussions in the IETF standardization process?::IESG (Internet Engineering Steering Group).

What is the "apocalypse of two elephants"?::Standards must be written in the gap between the research activity peak and the billion-dollar investment peak; too early → poorly understood, too late → ignored.

Which ISO standard defines the OSI Basic Reference Model?::ISO/IEC IS 7498 (1984), also ITU-T X.200.

List the 7 OSI layers from bottom to top.::Physical, Data Link, Network, Transport, Session, Presentation, Application.

German name of OSI layer 2?::Sicherungsschicht.

German name of OSI layer 3?::Vermittlungsschicht.

German name of OSI layer 5?::Kommunikationssteuerungsschicht.

What is an (N)-entity?::The implementation of an (N)-service in an end-system.

What are peer entities?::Entities in the same layer on different systems that deliver a service's functions by exchanging data.

What is an (N)-SAP?::Service Access Point: where an (N)-entity offers its (N)-service to (N+1)-entities.

What is an (N)-CEP?::Connection End Point: the end point of an (N)-connection within an (N)-SAP.

In the Internet, what corresponds to a SAP and to a CEP (slides)?::SAP ↔ IP address; CEP ↔ port number.

(N)-PDU = ?::(N)-PCI + (N)-SDU; it equals the (N−1)-SDU.

(N)-IDU = ?::(N)-ICI + (N)-SDU, exchanged at the (N)-SAP between the (N+1)- and (N)-entity.

What is PCI?::Protocol Control Information: control data exchanged between (N)-peer entities (e.g. sequence numbers), i.e. the header.

What is ICI?::Interface Control Information: parameters between the (N+1)- and (N)-layer to manage service functions (e.g. addresses); not sent to the peer.

Segmenting vs. blocking?::Segmenting: one (N)-SDU → several (N)-PDUs. Blocking: several (N)-SDUs → one (N)-PDU.

What is concatenation?::Several (N)-PDUs combined into one (N−1)-SDU (reverse: separation).

Which layer adds both a header and a trailer during encapsulation?::The data link layer (DLH and DLT).

What is a service (vs. protocol)?::A service is the set of functions/primitives a layer offers to the layer above at the interface; a protocol is the set of rules and formats for messages between peer entities within a layer.

Name the four service primitive types.::Request, Indication, Response, Confirmation.

What does T-Con.Req(Addresses) mean?::A connection request at the interface to the transport service.

Name the four service types (slides).::Unacknowledged, acknowledged, connection-oriented, connectionless.

Example of an unacknowledged and an acknowledged service (slides)?::Unacknowledged: postal letter. Acknowledged: booking.

Name the three phases of a connection-oriented service.::Connection setup, data exchange, connection tear-down.

What happens during connection setup?::Generation of context in network and hosts, resource allocation (and possibly negotiation of partners, QoS, route).

Name the five properties of a connectionless (datagram) service (slides).
?
No relation between transmissions; no sequence of delivery; no negotiation; unacknowledged; no stored context about previous datagrams.

Where is the destination address in connectionless vs. connection-oriented services?::Connectionless: in every service request. Connection-oriented: in the context established at setup.

Name the four layers of the Internet architecture (slides).::Application, Transport, Network (Internet), Net-to-Host (host-to-network).

Which OSI layers are merged into the Internet application layer?::Session (5) and Presentation (6) into Application (7).

Which OSI layers are merged into the Internet host access layer?::Physical (1) and Data Link (2).

At which Internet layer do ARP and PPP operate (slides)?::Data link layer.

At which layer do OSPF, BGP, RIP and ICMP operate (slides)?::Network layer.

Which layer is the first true end-to-end layer?::The transport layer (L4).

Main functions of the network layer (slides)?::Routing, forwarding, congestion control.

Main functions of the data link layer (slides)?::Framing, error detection/handling, acknowledgements, time and sequence control, retransmission, flow control, reset.

Which notation is used at the presentation layer to define data syntax?::ASN.1 (Abstract Syntax Notation One).

What was an IMP?::Interface Message Processor: an ARPANET packet-switching node.

Why was the PSTN considered vulnerable?::Its hierarchical structure (switching offices → few toll offices) means destroying a few key nodes fragments the network.

What is a POP (book)?::Point of Presence: the location where customer packets enter an ISP's network.

What is an IXP (book)?::Internet eXchange Point: a place (room of routers on a LAN) where ISPs connect and exchange traffic (peering).

What is a Tier 1 ISP (book)?::An ISP at the top of the hierarchy that does not pay for transit; tier 1 ISPs form the Internet backbone.

What do DSLAM and CMTS stand for?::Digital Subscriber Line Access Multiplexer; Cable Modem Termination System.
