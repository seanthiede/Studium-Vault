---
course: CNDS
week: 2
sources:
  - "[[M03-1up.pdf]]"
  - "Book, Sec. 2.1, 2.2, 2.5, 2.6.1, 2.6.3–2.6.5, 2.8"
tags: [cnds]
---

# L02 – Basic Concepts: Links, Multiplexing, Physical Media and Modulation

## Overview
Week 2 (module M03, "Basic Concepts") goes down to the bottom of the layer model from [[L01 - Networks, Architectures, Services, and Protocols]] and asks how bits actually get from one node to the next. It starts with the simplest building block, a **point-to-point link** between two nodes. It then shows how such links form **topologies** and how one link or a whole network can be **shared** by many users (**multiplexing** in space, frequency, time and code; **circuit vs. packet switching**). The second half covers the **physical layer**: the formulas for delay, baud rate, data rate, bit length and path capacity; the physical limits of media (bandwidth, attenuation, Nyquist/Shannon); typical media and their properties; the PSTN and the classic DTE/DCE interfaces; and **modulation** (amplitude, frequency and phase, QPSK/QAM), with modems, ADSL and cable networks as examples. This matters because every protocol in later weeks runs on top of these physical limits, and most calculation tasks in the exercises use the formulas introduced here.

---

## Key Concepts

### 1. Basic network building blocks

**Nodes** are PCs, routers, switches or embedded systems. **Links** consist of a *medium* plus *modulation/encoding*.

| Element | Role |
|---|---|
| **Node (end-system)** | **Source** (sends data) or **sink** (receives data) |
| **Intermediate system** | Both **source and sink**: it receives data and forwards it |
| **Link** | Abstracted as a **channel** |

**Channel properties** (slide M03-3):
- Depend on the physical medium and the mode of usage.
- **Point-to-point vs. broadcast.**
- **Propagation delay.**
- **Capacity**, which depends on the bandwidth and the modulation/coding used.
- **Transmission errors**: single **bit errors** and **error bursts** (many consecutive bits wrong).
- **All parameters may be time-variant**: a wireless channel, for example, changes when people move or the weather changes.

#### Point-to-point vs. broadcast links
- **Point-to-point** (German *Teilstreckennetz*): one link connects exactly two nodes.
- **Broadcast / shared medium** (German *Diffusionsnetz*): all nodes are attached to the same medium (e.g. a bus), and everything one node sends reaches all the others.

#### Recursive definition of a network
A network is:
1. **nodes interconnected by links**, or
2. **networks interconnected by nodes**. The nodes that interconnect networks are **intermediate systems**.

Because the definition is recursive, the Internet is simply "networks of networks of networks …" connected by routers (see the internetwork definition in [[L01 - Networks, Architectures, Services, and Protocols]]).

### 2. Topologies
Slide M03-6 shows six basic topologies:

```mermaid
flowchart LR
    subgraph Bus
      b1[N1] --- bb((shared cable))
      b2[N2] --- bb
      b3[N3] --- bb
      b4[N4] --- bb
    end
    subgraph Ring
      r1[N1] --- r2[N2] --- r3[N3] --- r4[N4] --- r1
    end
    subgraph Star
      s0[Center] --- s1[N1]
      s0 --- s2[N2]
      s0 --- s3[N3]
      s0 --- s4[N4]
    end
```

```mermaid
flowchart TB
    subgraph Tree
      t0[Root] --- t1[N1]
      t0 --- t2[N2]
      t1 --- t3[N3]
      t1 --- t4[N4]
      t2 --- t5[N5]
    end
    subgraph FullMesh[Full mesh]
      m1[N1] --- m2[N2]
      m1 --- m3[N3]
      m1 --- m4[N4]
      m2 --- m3
      m2 --- m4
      m3 --- m4
    end
    subgraph Mesh[Partial mesh]
      p1[N1] --- p2[N2]
      p2 --- p3[N3]
      p1 --- p3
      p3 --- p4[N4]
    end
```

The slide adds a note to the (partial) mesh: **triangles are built so that if one link fails, there is still another path.**

> [!note] Additional explanation (not from slides or book)
> The slides only show the topologies as pictures. A typical way to compare them:
>
> | Topology | Structure | Advantages | Disadvantages | Example |
> |---|---|---|---|---|
> | **Bus** | All nodes on one shared cable | Cheap, little cabling, easy to add nodes | Shared medium (only one sender at a time, collisions); one cable break or missing terminator takes down the whole segment | Original Ethernet 10Base-2/10Base-5 |
> | **Ring** | Each node connected to exactly two neighbors, closed loop | Deterministic access possible (token passing), no collisions | One broken link or node can break the ring (unless a double ring is used); delay grows with the number of nodes | Token Ring, FDDI (double ring) |
> | **Star** | All nodes connected to one central node | Simple, one failing end node does not affect others, easy to manage | Central node is a **single point of failure** and a possible bottleneck | Switched Ethernet |
> | **Tree** | Hierarchy of stars | Scales well, structures the network (e.g. per department) | Failure of an inner node cuts off the whole subtree; root is critical | Campus networks, cable TV (HFC) |
> | **Full mesh** | Every node linked to every other node | Maximum redundancy, shortest paths, no transit | Number of links grows quadratically: $\frac{n(n-1)}{2}$ links | Small core networks |
> | **(Partial) mesh** | Some redundant links | Redundancy where needed at reasonable cost | Routing needed to choose among paths | Internet backbone |

### 3. Important aspects of networks
Slide M03-7 lists the problems that every network must solve. Each will reappear in later weeks:
- **Resource sharing**
- **Inter-process communication**
- **Data transmission on a link**
- **Resilience against failures**
- **Error handling**
- **Co-ordination of access to shared resources**
- **Naming and addressing** (identification of objects)
- **Routing**
- **Fairness**
- **Charging and accounting**

**Non-technical resilience aspects** (slide M03-8): a newspaper article (Tages-Anzeiger, 6 March 2024) reports that the *Asia-Africa-Europe-1* submarine cable in the Red Sea, which connects 19 countries, was cut, possibly by an anchor of a ship damaged in a Houthi attack. The point: resilience is not just a technical design question. Physical infrastructure is exposed to geopolitical risks, accidents and sabotage.

### 4. Resource sharing and multiplexing
**Multiplexing** means transmitting more than one signal over one path. One **shared link** is divided into several logical **channels** (slide example: a "red", a "blue" and a "black" channel).

The book's motivation: installing and maintaining a high-bandwidth line costs about the same as a low-bandwidth line, because the cost is in digging the trench, not in the cable. So it is economical to build one big line and share it *(Book, Sec. 2.5.3, p. 132)*.

The four multiplexing techniques (slide M03-10):

| Technique | What is divided | Idea | Example (slides/book) |
|---|---|---|---|
| **Space-division (SDM)** | Physical paths | More than one physical path is grouped together | Bundle of wires; coupling matrix |
| **Frequency-division (FDM)** | Frequency | Each channel uses a certain **range of frequencies** | FM radio |
| **Time-division (TDM)** | Time | Each channel uses the path for a certain **time period**, e.g. 10 ms | T1/E1 telephone trunks *(book)* |
| **Code-division (CDM)** | Code | Data of all channels is encoded with **non-interfering (orthogonal) codes** and transmitted **at the same time, overlapping** | CDMA in 3G mobile networks *(book)* |

The slide describes FDM and TDM as "splitting a physical path and occupying the two-dimensional continuum of frequency and time". FDM cuts the frequency axis, TDM cuts the time axis. CDM is different: every sender uses the *whole* frequency band *all* the time.

#### 4.1 Space-division multiplexing
- **Closing a coupler establishes a connection** between an input and an output.
- In general there are **m input links** and **n output links** arranged as a **coupling matrix** (crossbar). Slide example: input 1 connected to output 2.
- **Analog transmissions are supported only by space-division multiplexing in coupling matrices.** An analog signal cannot be cut into time slots without digitizing it first, but it can be switched through a physical connection.

```mermaid
flowchart LR
    I1[Input 1] -->|coupler closed| O2[Output 2]
    I2[Input 2] -.-> O1[Output 1]
    Im[Input m] -.-> On[Output n]
```

#### 4.2 Time-division multiplexing
- An input is connected to an output **for a period of time**.
- During a defined **sampling interval**, a bus provides connectivity.
- A **connection storage** (context) keeps the assignment of input link to output link for each sampling interval. A rotating selector picks one input per interval, and the connection storage says which output gets that interval.

The book adds *(Book, Sec. 2.5.4, p. 135)*:
- Users take turns in **round-robin** fashion. Each periodically gets the **entire bandwidth** for a short burst of time.
- The output stream runs at the **sum** of the individual rates, and the streams must be **synchronized in time**. Small **guard times** absorb timing variations (analogous to guard bands in FDM).
- **STDM (Statistical TDM)** is different: streams contribute according to their *demand*, not on a fixed schedule. "STDM is packet switching by another name."

TDM in the telephone network *(Book, Sec. 2.6.4, pp. 153–155)*:
- Voice is digitized by a **codec** using **PCM (Pulse Code Modulation)**: **8000 samples/s** (125 µs per sample), because by Nyquist this is enough for a 4-kHz voice channel. Each sample is 8 bits, so **one voice channel = 64 kbit/s**.
- **T1 carrier** (North America, Japan): 24 channels × 8 bits + 1 framing bit = **193 bits per 125 µs = 1.544 Mbit/s**.
- **E1 carrier** (Europe, rest of world): 32 × 8-bit samples per 125 µs = **2.048 Mbit/s** (30 for data, up to 2 for signaling).

$$
\text{T1: } \frac{24 \cdot 8 + 1\ \text{bit}}{125\ \mu\text{s}} = \frac{193\ \text{bit}}{125 \cdot 10^{-6}\ \text{s}} = 1.544\ \text{Mbit/s}
\qquad
\text{E1: } \frac{32 \cdot 8\ \text{bit}}{125\ \mu\text{s}} = 2.048\ \text{Mbit/s}
$$

#### 4.3 Frequency-division multiplexing (book)
*(Book, Sec. 2.5.3, pp. 132–135)*
- The spectrum is divided into **frequency bands**, and each user exclusively owns one band.
- Example: telephone voice channels are filtered to ~3100 Hz, but **4000 Hz** is allocated per channel when multiplexing. The excess is a **guard band** that keeps channels apart, because real filters do not have sharp edges.
- **OFDM (Orthogonal FDM):** for digital data, the band is split into many tightly packed **subcarriers** whose frequency responses are zero at the centers of their neighbors. No guard bands are needed. Used in 802.11, cable networks, power-line networking and ADSL (where it is called DMT).

#### 4.4 Code-division multiplexing (book)
*(Book, Sec. 2.5.5, pp. 135–138)*
- CDM is a form of **spread spectrum**: a narrowband signal is spread over a wide band. Mostly used to let many users share one band, hence **CDMA (Code Division Multiple Access)**.
- Airport-lounge analogy: TDM = pairs of people take turns speaking; FDM = pairs speak at different pitches; **CDMA = everyone speaks at once, but each pair in a different language**.
- Each bit time is divided into *m* **chips**. Each station has a unique *m*-chip **chip sequence**, written bipolar as ±1. To send a **1**, a station sends its chip sequence S. To send a **0**, it sends the negation $\bar S$. Silence is possible too.
- All chip sequences are pairwise **orthogonal**: the normalized inner product of two different sequences is 0, and of a sequence with itself it is 1:

$$
S \bullet T = \frac{1}{m}\sum_{i=1}^{m} S_i T_i = 0 \ (S \neq T), \qquad S \bullet S = 1, \qquad S \bullet \bar S = -1
$$

- Simultaneous transmissions **add linearly** on the channel. The receiver recovers station X's bit by computing $\text{received} \bullet X$: the result is +1 (bit 1), −1 (bit 0) or 0 (silent).

**Worked example** (chip sequences from *Book, Fig. 2-28, p. 137*, m = 8):

| Station | Chip sequence |
|---|---|
| A | (−1 −1 −1 +1 +1 −1 +1 +1) |
| B | (−1 −1 +1 −1 +1 +1 +1 −1) |
| C | (−1 +1 −1 +1 +1 +1 −1 −1) |
| D | (−1 +1 −1 −1 −1 −1 +1 −1) |

Suppose A sends 1, B sends 0, C sends 1, D is silent. Then the channel carries $S = A + \bar B + C$:

$$
\begin{aligned}
A &= (-1,-1,-1,+1,+1,-1,+1,+1)\\
\bar B &= (+1,+1,-1,+1,-1,-1,-1,+1)\\
C &= (-1,+1,-1,+1,+1,+1,-1,-1)\\
\hline
S &= (-1,+1,-3,+3,+1,-1,-1,+1)
\end{aligned}
$$

Decoding at the receiver:
- $S \bullet C = \frac{1}{8}(1+1+3+3+1-1+1-1) = \frac{8}{8} = 1$ → C sent **1** ✓
- $S \bullet B = \frac{1}{8}(1-1-3-3+1-1-1-1) = \frac{-8}{8} = -1$ → B sent **0** ✓
- $S \bullet D = \frac{1}{8}(1+1+3-3-1+1-1-1) = 0$ → D was **silent** ✓

Why it works: $S \bullet C = A\bullet C + \bar B \bullet C + C \bullet C = 0 + 0 + 1$. The orthogonality makes all other stations' contributions vanish.

Cost: each station sends *m* chips per bit, so CDMA needs *m* times more bandwidth than a single station without spreading. The book's example: a 1-MHz band for 100 stations gives each station 10 kHz with FDM, while with CDMA each uses the full 1 MHz at 100 chips per bit *(Book, Sec. 2.5.5, p. 136)*.

> [!note] Additional explanation (not from slides or book)
> Compared with FDM/TDM, CDMA has no hard limit on the number of users. Each extra user just adds a little "noise" for the others (in the real, non-ideal case). That is why it was attractive for cellular networks, where the number of active users changes all the time.

### 5. Switching: network-wide resource sharing
Multiplexing shares a single link. **Switching** shares the resources of a whole network (slide M03-13):

| Technique | What is managed |
|---|---|
| **Circuit switching** | **End-to-end circuits with fixed resources** |
| **Packet switching** | **Packets**, either as independent **"datagrams"** or along **virtual circuits** |
| **Message switching** | **Whole messages** |

The slide picture shows several flows (black, blue, red) sharing the same links between switching nodes.

The book explains circuit and packet switching in detail *(Book, Sec. 2.6.5, pp. 161–164)*:

**Circuit switching**
- When a call is placed, the switching equipment **searches for a physical path all the way to the receiver** and reserves it. The path exists until the call ends.
- An **end-to-end path must be set up before any data is sent**. Setup can take ~10 s, because the call request must propagate to the destination and be acknowledged.
- After setup, the only delay is the **propagation delay** (~5 ms per 1000 km), and there is **no congestion** any more. A busy signal can only happen *during setup*.
- Reserved bandwidth that is not used is **wasted**.

**Packet switching**
- Packets are sent **as soon as they are available**, with no setup. Routers use **store-and-forward**: each packet is received completely, then forwarded on its own.
- Different packets may follow **different paths** and can arrive **out of order**.
- Packet size has a **tight upper limit**, so no user can monopolize a line for long, and the first packet of a long message can be forwarded before the second has arrived.
- No bandwidth is reserved: packets may wait (**queuing delay**) and congestion is possible **on every packet**. On the other hand, there is no busy signal and no wasted bandwidth.
- It is more **fault tolerant**: packets can be routed around a dead switch. That is why it was invented (see ARPANET in [[L01 - Networks, Architectures, Services, and Protocols]]).

**Comparison** *(Book, Fig. 2-44, p. 165)*:

| Item | Circuit switched | Packet switched |
|---|---|---|
| Call setup | Required | Not needed |
| Dedicated physical path | Yes | No |
| Each packet follows the same route | Yes | No |
| Packets arrive in order | Yes | No |
| Is a switch crash fatal | Yes | No |
| Bandwidth available | Fixed | Dynamic |
| Time of possible congestion | At setup time | On every packet |
| Potentially wasted bandwidth | Yes | No |
| Store-and-forward transmission | No | Yes |
| Charging | Per minute | Per packet |

The fundamental trade-off, in the book's words: "guaranteed service and wasting resources versus not guaranteeing service and not wasting resources" *(Book, Sec. 2.6.5, p. 164)*.

Timing comparison (structure after *Book, Fig. 2-43, p. 163*):

```mermaid
sequenceDiagram
    participant A
    participant B
    participant C
    participant D
    Note over A,D: Circuit switching
    A->>B: call request
    B->>C: call request (hunting for trunk)
    C->>D: call request
    D-->>A: call accept (back along the path)
    A->>D: data flows continuously over reserved path
    Note over A,D: Packet switching
    A->>B: Pkt 1
    B->>C: Pkt 1 (store-and-forward)
    A->>B: Pkt 2
    C->>D: Pkt 1
    B->>C: Pkt 2 (queuing delay possible)
    C->>D: Pkt 2
```

> [!note] Additional explanation (not from slides or book)
> **Message switching** is store-and-forward with *whole messages* instead of size-limited packets, e.g. the old telegraph network or e-mail between mail servers. Its drawback is that an intermediate node must store the entire message before forwarding it. One long message can block a link for a long time, and the delay per hop grows with message size. Packet switching fixes this by cutting messages into small packets that can be pipelined across several hops.
>
> A **virtual circuit** combines both ideas. A path is set up first (like circuit switching), but no bandwidth is reserved, and packets along that path still share links with other traffic (like packet switching).

**Example: packet switching on the IP layer** (slide M03-14). Two hosts each run FTP/HTTP over TCP over IP. In between, IP routers connect *Net-1* and *Net-2*. The routers only implement the IP layer and the network-specific lower layers. Every IP packet is switched independently: a **datagram service**.

### 6. Physical media and the key formulas

#### 6.1 Media choices
Physical-layer (layer 1) technology choices (slide M03-15):
- **(Unshielded) twisted pair (UTP)** cables
- **Coaxial (coax)** cables
- **Optical carrier (OC)**, i.e. fiber
- **Wireless transmission**, radio links

**Electromagnetic waves** carry the information. Their **propagation speed v**:

| Medium | v |
|---|---|
| Speed of light (vacuum) | $\approx 3 \cdot 10^8$ m/s |
| Copper cables | $\approx 2.3 \cdot 10^8$ m/s |
| Fiber optical carriers | $\approx 2 \cdot 10^8$ m/s |

> [!warning] "Signal propagation delay v"
> Slide M03-15 labels *v* as "signal propagation delay", but *v* (in m/s) is the **propagation speed**. The delay is $D = d/v$ (next slide). Read *v* as speed.

#### 6.2 The formulas
| Quantity | Symbol / unit | Formula | Meaning |
|---|---|---|---|
| **Delay** | $D$ [s] | $D = \dfrac{d}{v}$ | Time a signal needs from sender S to receiver R over distance *d* [m] |
| **Signal step** | $T$ [s] | | Duration of one signal value (symbol) |
| **Signal rate / baud rate** | $B_S$ [baud] | $B_S = \dfrac{1}{T}$ | Number of signal value changes per second |
| **Data rate** | $r$ [bit/s] | $r = B_S \cdot \operatorname{ld}(n)$ | *n* = number of different signal values; ld = $\log_2$ |
| **Bit duration** | $T_B$ [s] | $T_B = \dfrac{1}{r}$ | Time needed to send one bit |
| **Bit length** | $L_B$ [m] | $L_B = T_B \cdot v = \dfrac{v}{r}$ | Length of medium occupied by one bit |
| **Throughput / capacity** | $C$ [bit/s] | | Determined by the usable physical medium |
| **Path capacity** | $P_C$ [bit] | $P_C = \dfrac{d}{L_B}$ | Number of bits "in flight" on the medium at one time |

- Note on the data rate: **only for binary signals ($n = 2$) is $B_S = r$.** With *n* signal values, each symbol carries $\operatorname{ld}(n)$ bits.
- **Encoding of information must be adapted to the medium, and this is only a physical-layer issue.** Higher layers do not see how bits are represented.

The book confirms the terminology: the rate at which the signal changes is the **symbol rate**, and the older name (for telephone modems) is the **baud rate**. "The bit rate is the symbol rate multiplied by the number of bits per symbol." The book also warns that bit rate and baud rate "are often used incorrectly" *(Book, Sec. 2.5.1, pp. 126–127)*.

> [!note] Additional explanation (not from slides or book)
> Combining the formulas: $P_C = \frac{d}{L_B} = \frac{d \cdot r}{v} = D \cdot r$. **The path capacity is the delay times the data rate**, i.e. the number of bits the sender has already pushed into the medium when the first bit arrives. This is the "bandwidth-delay product", which will become very important for sliding-window protocols and TCP.

**Worked example 1: propagation, bit length, path capacity** (own example)
A 1-km copper link runs at $r = 100$ Mbit/s with $v = 2.3 \cdot 10^8$ m/s.
1. Delay: $D = \frac{1000\ \text{m}}{2.3 \cdot 10^8\ \text{m/s}} \approx 4.35\ \mu\text{s}$
2. Bit duration: $T_B = \frac{1}{10^8\ \text{bit/s}} = 10\ \text{ns}$
3. Bit length: $L_B = \frac{v}{r} = \frac{2.3 \cdot 10^8}{10^8} = 2.3\ \text{m}$. Each bit occupies 2.3 m of cable.
4. Path capacity: $P_C = \frac{d}{L_B} = \frac{1000}{2.3} \approx 435\ \text{bit}$. Check: $D \cdot r = 4.35 \cdot 10^{-6} \cdot 10^8 \approx 435$ ✓

So roughly 54 bytes are "on the wire" at any moment.

**Worked example 2: baud rate vs. data rate** *(numbers from Book, Sec. 2.6.3, p. 146)*
A telephone modem sends at $B_S = 2400$ baud.
- With 2 signal values (binary): $r = 2400 \cdot \operatorname{ld}(2) = 2400$ bit/s.
- With QPSK (4 phases): $r = 2400 \cdot \operatorname{ld}(4) = 4800$ bit/s.
- With QAM-16: $r = 2400 \cdot 4 = 9600$ bit/s.

#### 6.3 Key principle: bandwidth trade-offs
For every physical medium, frequency and length restrictions apply (slide M03-18):

$$
\text{Time} \cdot \text{Bandwidth} = \text{const} \qquad \text{Length} \cdot \text{Bandwidth} = \text{const}
$$

Example: a **gradient-index fiber with a characteristic of 400 MHz·km** supports **400 MHz over 1 km or 1 GHz over 400 m**. You trade distance against bandwidth: you cannot have both at the maximum.

> [!note] Additional explanation (not from slides or book)
> Why is length × bandwidth constant? The longer the medium, the more a pulse spreads out (dispersion) and the more high frequencies are attenuated. To keep pulses distinguishable over a longer distance, they must be wider, i.e. use less bandwidth. With 400 MHz·km, a 2.5-km link gives $400/2.5 = 160$ MHz. "Time × bandwidth = const" is the same idea in time: a shorter pulse needs a wider frequency band.

#### 6.4 Bandwidth effects on digital signals
Slide M03-19 shows the bit sequence **0100001000** sent at **2000 baud**. The signal repeats with period $\frac{1}{400}$ s. The slide shows what arrives when the channel passes only limited bandwidth:

| Channel bandwidth | Harmonics passed | Result |
|---|---|---|
| ∞ | all | Ideal square wave (requires *infinite* bandwidth) |
| 500 Hz | 1st only | Smooth sine; the two 1-bits barely recognizable |
| 900 Hz | 1st + 2nd | Better |
| 1300 Hz | 1st–3rd | |
| 1700 Hz | 1st–4th | |
| 2100 Hz | 1st–5th | Close to the original shape |

Conclusions on the slide: there is a **minimum bandwidth required for a bit sequence of a given signal rate**, and its exact determination is done by the **Shannon/Nyquist theorem**.

> [!note] Additional explanation (not from slides or book)
> Where the numbers come from: in 0100001000 the 1-bits are 5 bit positions apart, so the pattern repeats every 5 bits. At 2000 baud that is $5/2000\ \text{s} = 1/400\ \text{s}$, a **fundamental frequency of 400 Hz**. The *n*-th harmonic lies at $400n$ Hz: 400, 800, 1200, 1600, 2000 Hz. A 500-Hz channel passes only 400 Hz (1st harmonic), a 900-Hz channel 400 and 800 Hz, and so on. That is exactly the table above.

The book explains the theory behind this figure *(Book, Sec. 2.1.1–2.1.2, pp. 90–93)*:
- **Fourier:** any reasonably behaved periodic function $g(t)$ with period $T$ can be written as a sum of sines and cosines (a **Fourier series**):
  $$g(t) = \frac{1}{2}c + \sum_{n=1}^{\infty} a_n \sin(2\pi n f t) + \sum_{n=1}^{\infty} b_n \cos(2\pi n f t), \qquad f = \frac{1}{T}$$
  where $f$ is the **fundamental frequency** and $a_n, b_n$ the amplitudes of the *n*-th **harmonics**. A finite data signal is treated as if it repeated forever.
- Real channels attenuate different frequencies differently, which causes **distortion**. A wire passes frequencies from 0 up to a **cutoff frequency** $f_c$ mostly undiminished. **Bandwidth** is the width of the frequency range transmitted without strong attenuation. It is a physical property of the medium (construction, thickness, length).
- **Baseband** signals run from 0 up to a maximum frequency. **Passband** signals are shifted to a higher range (all wireless). Only the *width* of the band matters for information capacity.
- Book example: the ASCII character "b" (01100010) at *b* bit/s has its first harmonic at *b*/8 Hz. A voice-grade line with cutoff ~3000 Hz passes about $24000/b$ harmonics. At 9600 bit/s only 2 harmonics get through, and above 38.4 kbit/s "there is no hope at all for binary signals, even if the transmission facility is completely noiseless".
- **Analog vs. digital bandwidth:** electrical engineers measure bandwidth in **Hz**, computer scientists mean the maximum data rate in **bit/s**. The two are related through Nyquist and Shannon.

#### 6.5 Nyquist and Shannon (book)
*(Book, Sec. 2.1.3, pp. 94–95)*

**Nyquist (1924), noiseless channel:** a signal passed through a low-pass filter of bandwidth *B* can be completely reconstructed from **2B samples per second**. With *V* discrete signal levels:

$$
\text{maximum data rate} = 2B \log_2 V \quad \text{bit/s}
$$

Example: a noiseless 3-kHz channel cannot transmit binary signals faster than $2 \cdot 3000 \cdot 1 = 6000$ bit/s.

**Shannon (1948), noisy channel:** with thermal noise, the **SNR (signal-to-noise ratio)** $S/N$ matters. It is usually given in decibels: $10 \log_{10}(S/N)$, so $S/N = 10$ is 10 dB, 100 is 20 dB, 1000 is 30 dB.

$$
\text{maximum number of bits/s} = B \log_2\left(1 + \frac{S}{N}\right)
$$

This holds **no matter how many signal levels are used or how often samples are taken**. Book example: ADSL with $B \approx 1$ MHz and SNR 40 dB ($S/N = 10^4$):

$$
C = 10^6 \cdot \log_2(1 + 10^4) \approx 10^6 \cdot 13.3 \approx 13\ \text{Mbit/s}
$$

In practice ADSL is specified up to 12 Mbit/s. To go faster, one must improve the SNR or use more bandwidth (ADSL2+).

> [!note] Additional explanation (not from slides or book)
> How the slides' formula relates to Nyquist: the slides' $r = B_S \cdot \operatorname{ld}(n)$ is the *actual* data rate for a given symbol rate. Nyquist says the symbol rate cannot usefully exceed $B_S = 2B$, so $r_{\max} = 2B \cdot \operatorname{ld}(n)$. Nyquist alone suggests you could increase *n* forever. Shannon shows that noise makes neighboring levels indistinguishable, which caps the useful *n*. Both limits apply; the lower one wins.

#### 6.6 Frequencies: the telephone channel
- **Limited-spectrum signals**: continuous signals have *natural* limitations, and *artificial* limitations are added on purpose.
- Human voice covers a continuous range up to ~10 kHz and more. The **ITU standard analog phone channel** only passes **300 Hz to 3400 Hz**, a bandwidth of **3100 Hz**.

The book: at the end office, the local loop passes through a filter that attenuates frequencies below 300 Hz and above 3400 Hz. These are the 3-dB points, so the channel is usually quoted as 4000 Hz including guard bands, even though the usable width is 3100 Hz *(Book, Sec. 2.6.3, p. 147)*.

### 7. Fiber optics

**Transmission of light through fiber** (slide M03-21): the attenuation of glass (dB/km) depends on the wavelength. Three **low-attenuation bands** are used, at **0.85 µm, 1.30 µm and 1.55 µm**. "Wavelengths are high enough to enable high data rates and low enough to require relatively low power for long distance transmission."

The book explains the bands *(Book, Sec. 2.2.5, p. 102)*:
- All three bands are 25,000–30,000 GHz wide.
- **0.85 µm** was used first. It has higher attenuation, so it is used for shorter distances, but lasers and electronics can be made from the same material (gallium arsenide).
- **1.30 µm and 1.55 µm** have good attenuation properties (less than 5 % loss per km). 1.55 µm is widely used with erbium-doped amplifiers that work directly in the optical domain.

Slide M03-22 (IEEE Spectrum, Sept. 2024): a new **record of 402 Tbit/s** in optical fiber was set by using a wide range of wavelength bands, most of them not used in commercial fiber: O-band (1260–1360 nm), E-band (1360–1460 nm), S-band (1460–1530 nm), L-band (1565–1625 nm) and U-band (1625–1675 nm).

How fiber works *(Book, Sec. 2.2.5, pp. 100–104)*:
- An optical system has three components: **light source** (LED or semiconductor laser), **transmission medium** (ultra-thin glass fiber), and **detector** (photodiode). Conventionally a light pulse is a 1 and no light is a 0.
- Light stays inside the fiber by **total internal reflection**: rays that hit the core/cladding boundary above the *critical angle* are reflected back.
- **Multimode fiber:** many rays (modes) bounce at different angles. Core ~50 µm.
- **Single-mode (monomode) fiber:** core of only a few wavelengths (8–10 µm), so light propagates in a straight line. More expensive, used for long distances (100 Gbit/s over 100 km without amplification).
- **Chromatic dispersion:** light pulses spread out as they travel, which limits the signaling rate.
- The core is surrounded by a **cladding** with a lower refractive index, then a plastic jacket.

**Fiber vs. copper** *(Book, Sec. 2.2.5, pp. 104–105)*:

| | Fiber | Copper |
|---|---|---|
| Bandwidth | Much higher | Lower |
| Repeater spacing on long lines | ~50 km | ~5 km |
| Electromagnetic interference, power surges | Not affected | Affected |
| Weight | 2 fibers ≈ 100 kg/km | 1000 twisted pairs ≈ 8000 kg/km |
| Tapping | Hard (does not leak light) | Easier |
| Direction | Inherently unidirectional: two fibers or two bands for two-way | Bidirectional |
| Handling | Breaks if bent too much; needs special skills | Familiar, robust |
| Interface cost | Higher | Lower |

### 8. Properties of typical physical media

Slide M03-23 (distances are **without a repeater**):

| Medium | Transmission rate | Distance |
|---|---|---|
| Cat 5/6/7 twisted pair | 100–1,000 Mbit/s | 100 m |
| Coaxial cable | 10–1,000 Mbit/s | 200–1000 m |
| Multi-mode fiber | 100–10,000 Mbit/s | < 2 km |
| Single-mode fiber | 0.1–10 Gbit/s | 10–100 km |
| DWDM | > 128 × 10 Gbit/s | 10–80 km |
| Wireless 2.4 GHz (multi-access) | 11 … 600 Mbit/s | 50–200 m |
| Wireless 5.2 GHz (multi-access) | 11 … 600 Mbit/s | < 100 m |
| Wireless point-to-point | Various capacities | Various distances |

**Gigabit Ethernet media** (slide M03-24):

| Type | Cabling | Wavelength | Distance | Plug |
|---|---|---|---|---|
| 1000BASE-SX | 62.5 µm multimode fiber | 830 nm | 2–260 m | Duplex SC |
| 1000BASE-SX | 50.0 µm multimode fiber | 830 nm | 2–550 m | Duplex SC |
| 1000BASE-LX | 62.5 µm multimode fiber | 1270 nm | 2–550 m | Duplex SC |
| 1000BASE-LX | 50.0 µm multimode fiber | 1270 nm | 2–550 m | Duplex SC |
| 1000BASE-LX | 10.0 µm **monomode** fiber | 1270 nm | 2–3000 m | Duplex SC |
| 1000BASE-CX | STP, Twinax | – | 25 m | DB9 (Style 1) |
| 1000BASE-CX | IEC 61076, Twinax | – | 25 m | IEC (Style 2) |
| 1000BASE-T | UTP, Cat 5 | – | 100 m | RJ45 |

Patterns to notice: **SX** = short wavelength, multimode, short distances. **LX** = long wavelength, reaches 3 km with monomode fiber. **CX** = short copper (twinax) inside racks. **T** = twisted pair up to 100 m. Thinner cores and longer wavelengths reach further, which matches the fiber attenuation curve.

**Cabling and plug examples** (slides M03-25 to M03-27): UTP Cat3 and Cat5 copper cables, fiber-optic cables, coaxial cable. Fiber plugs: **ST**, **SC**, **MT-RJ**, plus SMA, LSA, PKI, Galaxy, Mini-MT and others.

The book on the individual copper media *(Book, Sec. 2.2.2–2.2.4, pp. 96–99)*:
- **Twisted pair:** two insulated copper wires (~1 mm) twisted together. Twisting cancels the radiation of the wire pair. The signal is the **voltage difference** between the two wires, so external noise that hits both wires cancels out. **Cat 5** has more twists per meter than Cat 3, giving less crosstalk. Up to Cat 6, the cables are **UTP (Unshielded Twisted Pair)**. **Cat 7** has shielding on each pair and around the whole cable. 100-Mbit/s Ethernet uses 2 of the 4 pairs (one per direction). 1-Gbit/s Ethernet uses all 4 pairs in both directions simultaneously.
- **Coaxial cable:** a copper core, insulation, a braided outer conductor and a plastic sheath. Better shielding and higher bandwidth than UTP (up to a few GHz). 50-Ω cable is used for digital transmission, 75-Ω cable for analog/cable TV.
- **Power lines:** data signals superimposed on the 50–60 Hz power signal. Household wiring attenuates MHz signals, causes reflections and noise, and acts as an antenna, but at least 100 Mbit/s is practical with robust schemes.
- **Magnetic media:** "Never underestimate the bandwidth of a station wagon full of tapes hurtling down the highway." A box of 1000 tapes (800 TB) shipped in 24 h is more than 70 Gbit/s, but the delay is hours *(Book, Sec. 2.2.1, pp. 95–96)*.

### 9. The PSTN (Public Switched Telephone Network)

#### 9.1 Structure
Traditional PSTN set-up (slide M03-28): Telephone –(**local loop**, *a/b interface*)– **End office** –(**toll connecting trunk**)– **Toll office** –(**very high bandwidth intertoll trunks**)– **Intermediate switching office(s)** – Toll office – End office – Telephone.

Today's standard **local loop includes data access**. A computer connects via a **modem** over the analog local loop (twisted pair) to the end office. There a **codec** digitizes the signal, and it continues over medium/high-bandwidth digital fiber trunks between toll offices. ISPs attach via digital lines (ISP 2) or modem banks (ISP 1).

```mermaid
flowchart LR
    T1[Telephone] -- "local loop<br/>(a/b interface)" --> E1((End office))
    E1 -- "toll connecting trunk" --> TO1{{Toll office}}
    TO1 -- "very high bandwidth<br/>intertoll trunks" --> IS[Intermediate<br/>switching office]
    IS --> TO2{{Toll office}}
    TO2 -- "toll connecting trunk" --> E2((End office))
    E2 -- "local loop<br/>(a/b interface)" --> T2[Telephone]
```

The book's history and terminology *(Book, Sec. 2.6.1, pp. 139–142)*:
- First phones were sold in pairs with a wire between them, i.e. a **full mesh** of wires, which quickly became unmanageable. Bell then introduced **switching offices** (1878), first one central switch (star), then a **hierarchy** of offices (tree, eventually five levels).
- The **local loop** is the two-wire connection between each subscriber and the nearest **end office** (typically 1–10 km).
- End offices connect to **toll offices** via **toll connecting trunks**. Toll offices connect via high-bandwidth **intertoll trunks**.
- Today all trunks and switches are **digital**. The local loop is the last analog part. Digital transmission is preferred because the receiver only needs to distinguish 0 from 1 rather than reproduce a waveform exactly after many amplifiers.
- The three major components: **local loops** (analog twisted pairs), **trunks** (digital fiber), **switching offices**.

#### 9.2 The a/b interface
- The name **a/b** identifies the **two wires** for access to the phone network on the local subscriber loop.
- **Power supply of the phone:**
  - When the receiver is picked up, direct current flows from a battery (faded out in CH).
  - Traditional analog phones get their current from the local exchange.
  - ISDN requires a local power supply (faded out in CH).
- **Signaling:**
  - Dialing information (phone numbers).
  - Automated by acoustic signals.
  - Pulse code signaling.
  - **In-band**: in the same channel as the voice data.

#### 9.3 Pulse code signaling (old) vs. multi-tone dialing (today)
**Pulse code signaling** (slide M03-30): after the receiver is picked up, a mechanical rotary phone dials a digit by interrupting the loop current. Dialing the number **5** produces **5 pulses of 100 ms each**, followed by a return time.

**Multi-tone dialing** (DTMF, slide M03-31):
- Standard for digital dialing on 12-key phones (here extended to 16 keys).
- **Each key is coded by two frequencies** (redundancy: a single tone in speech cannot accidentally trigger a key).
- Keys can be used for signaling and for data exchange.

| | 1209 Hz | 1336 Hz | 1447 Hz* | 1633 Hz |
|---|---|---|---|---|
| **697 Hz** | 1 | 2 | 3 | A |
| **770 Hz** | 4 | 5 | 6 | B |
| **852 Hz** | 7 | 8 | 9 | C |
| **941 Hz** | * | 0 | # | D |

Example: key **5** sends 770 Hz + 1336 Hz simultaneously.

> [!warning] Third DTMF column frequency
> The slide gives **1447 Hz** for the third column. The standard DTMF frequency is usually given as **1477 Hz** (own knowledge, not from slides or book). This is probably a typo on the slide. The table above follows the slide.

### 10. Interfaces for digital data: DTE and DCE
- A **DCE (Data Circuit-Terminating Equipment**, German *Datenübertragungseinrichtung, DÜE*) sits between the **DTE (Data Terminal Equipment**, German *Datenendeinrichtung, DEE*) and the network.
- The **DCE adapts the signal to the access link**, e.g. a **modem (modulator/demodulator)**.
- The **DTE/DCE interface** lets the user attach many different end-systems to the network.
- Between the DCEs the network uses **serialized transmission** over a medium (e.g. the a/b interface). Between DTE and DCE there are separate **data transmission and control lines**.
- Today used only for **field measurements and maintenance**.

```mermaid
flowchart LR
    DTE1["DTE<br/>(computer)"] -- "data + control lines<br/>(V.24 / RS-232C)" --> DCE1["DCE<br/>(modem)"]
    DCE1 -- "serialized transmission<br/>e.g. a/b interface" --> DCE2["DCE<br/>(modem)"]
    DCE2 -- "data + control lines" --> DTE2["DTE<br/>(computer)"]
```

**Mechanical DTE/DCE interfaces** (slide M03-33):
- **ITU-T V and X interfaces** offer different numbers of lines. Standardization is mainly by ISO, adapted by ITU-T.
- Plugs with up to 37 pins. The **plug with pins and cable is attached to the DTE**, the **sleeve (socket) to the DCE**.
- Examples: **9-pin V interface**, **25-pin V interface**, **15-pin X interface**. Today "on the fading edge".

**Example: V.24 / RS-232C** (slide M03-34): a calling DTE talks via RS-232C/V.24 to its modem (DCE). The modems connect over a switched or leased line, and the called modem talks to the called DTE. The 25-way D connector assigns one function per pin (DIN/ITU circuit numbers in brackets):

| Pin | Signal | ITU circuit | Direction / meaning |
|---|---|---|---|
| 1 | Shield ground (SHG) | 101 | |
| 2 | Transmit Data (TxD) | 103 | DTE → DCE |
| 3 | Receive Data (RxD) | 104 | DCE → DTE |
| 4 | Request To Send (RTS) | 105 | DTE wants to send |
| 5 | Clear To Send (CTS) | 106 | DCE ready to accept data |
| 6 | Data Set Ready (DSR) | 107 | Modem is ready |
| 7 | Signal Ground (SIG) | 102 | Common reference |
| 8 | Carrier Detect (CD) | 109 | Modem detects remote carrier |
| 15 | Transmit data timing (DCE source) | 114 | Clock |
| 17 | Receive data timing | 115 | Clock |
| 20 | Data Terminal Ready (DTR) | 108 | Computer is ready |
| 22 | Ring Indication (RI) | 125 | Incoming call |

**V vs. X interfaces** (slide M03-35):

| | "V" philosophy | "X" philosophy |
|---|---|---|
| Principle | **Function by wire**: each function has its own pin/line | **Function by code**: functions are encoded in data on few lines |
| Control/switching | In the DTE, signaled via many lines | Moved into the **DCE or the network** |
| Lines | Many (25-pin V.24) | Only **2 data, 2 control/message, 3 clock ("stroke"), 3 ground lines** |
| Coding | | Directed coding: **control** (*Steuerung*) DTE → DCE, **message** (*Meldung*) DCE → DTE |
| Example | V.24 / RS-232C | **X.20** (DTE-DCE interface for start/stop transmission in public networks) |
| Today | Fading out | **The "X" philosophy is used for all Internet communications** |

Terminology on the slide (ITU / DIN): **G** = signal ground or common return (*Betriebserde*), **Ga** = DTE common return (*DEE-Rückleiter*), **Gb** = DCE common return (*DÜE-Rückleiter*), **T** = transmit (*Senden*), **R** = receive (*Empfangen*).

> [!note] Additional explanation (not from slides or book)
> "Function by code" is the principle behind all modern protocols. Instead of a dedicated wire for "I want to send", a header field or a control message encodes this information. This scales, because new functions only need new codes, not new wires. It also matches the layering idea from [[L01 - Networks, Architectures, Services, and Protocols]]: control information becomes PCI.

### 11. Modulation

#### 11.1 Definition and types
**Modulation:** the transformation of a source signal into a different signal representation (slide M03-36).

| Data | Transformation | Signal | Example |
|---|---|---|---|
| analog | **Modulation** | analog | **FDM** (e.g. radio) |
| analog | **A/D transformation** | digital | **PCM** (Pulse Code Modulation, digital telephony) |
| digital | **D/A transformation** | analog | **Modem** |
| digital | **Recoding** | digital | Adaptation to other channels (line codes) |

This builds directly on the data-vs.-signal distinction from [[L01 - Networks, Architectures, Services, and Protocols]]: modulation chooses *which signal represents which data*.

#### 11.2 Carrier modulation
- The **carrier** is a sine oscillation (wave).
- The modulated signal may change one of the three signal parameters: **amplitude**, **frequency**, **phase**.

Slide M03-38 shows the same binary signal 0 1 0 1 1 0 0 1 0 0 1 0 0 modulated in three ways:
- **(b) Amplitude modulation:** carrier present for 1, absent (or smaller) for 0.
- **(c) Frequency modulation:** a higher frequency for 1, a lower one for 0.
- **(d) Phase modulation:** the phase of the carrier jumps (by 180°) at certain bit boundaries ("phase changes").

The book uses the digital names *(Book, Sec. 2.5.2, pp. 130–131)*:
- **ASK (Amplitude Shift Keying):** two (or more) amplitudes represent 0 and 1.
- **FSK (Frequency Shift Keying):** two or more tones.
- **PSK (Phase Shift Keying):** in its simplest form **BPSK** (Binary PSK), the carrier is shifted by 0° or 180° per symbol. "Binary" refers to two symbols, not two bits.
- **QPSK (Quadrature PSK):** four phase shifts (45°, 135°, 225°, 315°), so **2 bits per symbol**.
- Frequency and phase cannot both be modulated independently, because frequency is the rate of change of phase. In practice, **amplitude and phase are combined**.

#### 11.3 Constellation diagrams: QPSK and QAM
Slide M03-39 shows **constellation diagrams**. Each dot is a legal combination of amplitude (distance from the origin) and phase (angle to the positive x-axis):

| Scheme | Points *n* | Bits/symbol $\operatorname{ld}(n)$ |
|---|---|---|
| (a) **QPSK** (Quadrature Phase Shift Keying) | 4 | 2 |
| (b) **QAM-16** (Quadrature Amplitude Modulation) | 16 | 4 |
| (c) **QAM-64** | 64 | 6 |
| (d) **V.32** modem, 9,600 bit/s | 32 | 5 (4 data + 1 check, see below) |
| (e) **V.32 bis** modem, 14,400 bit/s | 128 | 7 (6 data + 1 check) |

**Today**, adaptive **OFDM (Orthogonal Frequency Division Multiplexing)** is used often, together with **QAM-256** with **8 bit/symbol**.

The book adds two important details:
- QAM constellations are square grids because it is easier to build electronics that combine values on the two axes (I and Q) than to combine amplitudes and phases directly. To reduce bit errors, bits are assigned with a **Gray code**: neighboring points differ in only one bit, so a small noise error usually costs only 1 bit *(Book, Sec. 2.5.2, pp. 132–133)*.
- **V.32** uses 32 constellation points to send **4 data bits + 1 check bit** per symbol at **2400 baud**, so 9600 bit/s. **V.32 bis** sends **6 data bits + 1 check bit** at 2400 baud, so 14,400 bit/s. The extra bit is used for error correction by **TCM (Trellis Coded Modulation)**. Later V.34 reached 28,800 bit/s, and V.34 bis 33,600 bit/s. Standard modems stop there because the **Shannon limit of the telephone line is about 35 kbit/s** *(Book, Sec. 2.6.3, p. 146)*.

> [!warning] $r = B_S \cdot \operatorname{ld}(n)$ and error-correcting symbols
> For V.32, $B_S \cdot \operatorname{ld}(n) = 2400 \cdot \operatorname{ld}(32) = 12{,}000$ bit/s, but the *user* data rate is only 9600 bit/s, because 1 of the 5 bits per symbol is a check bit *(Book, Sec. 2.6.3, p. 146)*. The slides' formula gives the **gross** bit rate on the line. When part of each symbol is used for error protection, the net data rate is lower. Check which one a task asks for.

**Worked example: QAM-64 on a 6-MHz cable channel** *(numbers from Book, Sec. 2.8.4, p. 184)*
A 6-MHz downstream cable channel uses QAM-64 (6 bits/symbol) and gives about 36 Mbit/s. That corresponds to roughly $36 \cdot 10^6 / 6 = 6 \cdot 10^6$ symbols/s. After overhead, the net payload is about 27 Mbit/s. With QAM-256 (8 bits/symbol), the net payload is about 39 Mbit/s.

#### 11.4 Baseband line codes (book)
The slides only mention "recoding" (digital → digital). The book explains the common **line codes** *(Book, Sec. 2.5.1, pp. 125–130)*:

| Code | Rule | Purpose / property |
|---|---|---|
| **NRZ** (Non-Return-to-Zero) | +V = 1, −V = 0 | Simplest. Long runs of equal bits → no transitions → receiver loses clock |
| **NRZI** (NRZ Inverted) | 1 = transition, 0 = no transition | Long runs of 1s are fine, runs of 0s still a problem (used by USB) |
| **Manchester** | Clock XOR data: transition in every bit | Self-clocking, but needs **twice the bandwidth** (used in classic Ethernet) |
| **Bipolar / AMI** | 0 = 0 V, 1 = alternately +V/−V | **Balanced** (no DC component) |
| **4B/5B** | 4 data bits → 5-bit code, never more than 3 zeros in a row | 25 % overhead, guarantees transitions |
| **8B/10B** | 8 → 10 bits, controls disparity | Balanced + transitions, 80 % efficient |
| **Scrambling** | XOR with pseudorandom sequence | No overhead, but no guarantee |

Three engineering goals drive these codes: **bandwidth efficiency**, **clock recovery** (enough transitions), and **DC balance** (no DC component, because coax and transformers block DC).

### 12. Modem technologies
Slide M03-40:

| Technology | Medium | Key numbers |
|---|---|---|
| **Cable modems** | Broadband (coax) cables | Frequencies on the cable extended up to **860 MHz**; data rates (theoretically) up to **2 Gbit/s on a shared medium** |
| **Powerline communications** | Power network | High-frequency carrier coupled into power lines (**16–148 kHz** and **1–30 MHz**); (theoretically) up to **2 Gbit/s on a shared medium** |
| **xDSL modems** | Traditional phone cables | Typically **6–8 Mbit/s** up to **< 100 Mbit/s** |

The book on the general role of modems: a **modem** converts between a stream of digital bits and an analog signal. It sits logically between the digital computer and the analog telephone system. At the end office a **codec** converts the analog signal to digital for the trunks *(Book, Sec. 2.6.3, p. 145)*.

#### 12.1 ADSL (Asymmetric Digital Subscriber Line)
Slide M03-41: **today used in many residential households by using traditional PSTN installations (twisted-pair cabling) additionally for data communication.**

Components (slide figure and *Book, Sec. 2.6.3, pp. 149–150*):
- At the customer: **NID (Network Interface Device)** marks the end of the telephone company's property. A **splitter** (analog filter) separates the 0–4000 Hz voice band (to the telephone) from the data band (to the **ADSL modem**, which connects to the computer via Ethernet).
- At the end office: another splitter sends voice to the **voice switch** (via a codec) and the signal above 26 kHz to the **DSLAM (Digital Subscriber Line Access Multiplexer)**, which recovers the bits, forms packets and sends them to the ISP.

```mermaid
flowchart LR
    subgraph Home[Customer premises]
      PC[Computer] -- Ethernet --> M[ADSL modem]
      Tel[Telephone] --> SP1[Splitter]
      M --> SP1
      SP1 --> NID[NID]
    end
    NID -- "telephone line<br/>(twisted pair)" --> SP2[Splitter]
    subgraph EO[Telephone company end office]
      SP2 -- "voice 0–4 kHz" --> C[Codec] --> VS[Voice switch]
      SP2 -- "data > 26 kHz" --> D[DSLAM] --> ISP[To ISP]
    end
```

How ADSL gets more than a voice modem *(Book, Sec. 2.6.3, pp. 147–149)*:
- The trick is to connect the line to a switch **without** the 300–3400 Hz filter. Then the full ~**1.1 MHz** of the local loop is usable, and the limit becomes the physics of the wire. Capacity drops quickly with distance from the end office.
- The 1.1 MHz is split into **256 channels of 4312.5 Hz** using **OFDM**, called **DMT (Discrete MultiTone)** in ADSL. Channel 0 = POTS (voice), channels 1–5 unused (guard), one upstream and one downstream control channel, the rest for data.
- Each channel uses **QAM at about 4000 symbols/s**. The constellation is adapted per channel to its SNR (up to 15 bits/symbol on good channels).
- **Asymmetric**: typically 80–90 % of channels are used downstream because users download more than they upload. ADSL (G.dmt, 1999): up to 8 Mbit/s down / 1 Mbit/s up; ADSL2: 12 Mbit/s; ADSL2+ (2.2 MHz): 24 Mbit/s.

> [!note] Additional explanation (not from slides or book)
> ADSL combines almost everything from this week: **FDM** separates voice from data on the same pair; **OFDM** splits the data band into subcarriers; **QAM** modulates each subcarrier; and **Shannon** explains why the achievable rate depends on the distance (SNR) to the end office.

#### 12.2 Traditional broadband cable network
Slide M03-42:
- A **coax-cable-based tree network**.
- All participants are served from the **head-end** in a **point-to-multipoint** manner.
- Bandwidth: **606 MHz or 450 MHz**.
- **Frequency Division Multiplexing**: every fixed service (TV channel) gets a dedicated frequency.
- **Only unidirectional data flow**, determined by the amplifiers used.
- Today used for TV/radio distribution networks, typically based on coaxial cabling.

> [!warning] Cable bandwidth value
> The slide gives "606 MHz or 450 MHz" for the traditional cable network. The book describes cable TV channels in North America as occupying 54–550 MHz, with modern cables going up to 750 MHz or more *(Book, Sec. 2.8.3, p. 182)*, and slide M03-40 says cable modems extend frequencies to 860 MHz. "606" may be a typo for 600. Follow the slide for the exam.

#### 12.3 Modern "TV cable" networks
Slide M03-43: the broadband cable network now connects the **head-end** to the **Internet**. At the home, a **cable modem** separates TV input from data.

The book explains the changes *(Book, Sec. 2.8.2–2.8.5, pp. 180–186)*:
- **HFC (Hybrid Fiber Coax):** fiber for long runs from the headend to **fiber nodes**, coax from there to the houses.
- All **one-way amplifiers had to be replaced by two-way amplifiers** for upstream traffic.
- The headend became a **CMTS (Cable Modem Termination System)**.
- **Spectrum allocation (FDM):** upstream data in **5–42 MHz**, TV from 54 MHz up, downstream data at the high end (up to 550/750 MHz). This gives a natural asymmetry.
- The cable is **shared**: one cable segment serves 500–2000 houses. One user's large download can reduce the bandwidth of others. The fix is to split cables and add more fiber nodes.
- The cable modem standard is **DOCSIS** and uses all three multiplexing techniques: **FDM** (6/8-MHz channels), **TDM** (upstream minislots, with **ranging** to measure the distance to the headend), and optionally **CDMA** to share minislots.

**ADSL vs. cable** *(Book, Sec. 2.8.5, pp. 185–186)*:

| | ADSL | Cable |
|---|---|---|
| Last-mile medium | Twisted pair (dedicated per house) | Coax (shared per segment) |
| Theoretical capacity | Lower | Hundreds of times higher, but much is used for TV |
| Effect of more users | Little effect (dedicated line) | Performance drops for all on the segment |
| Predictability | Fairly stable | Depends on neighbors' activity |
| Availability | Only close enough to the end office | Anywhere with cable, distance not an issue |
| Security | Point-to-point, inherently more secure | Everyone receives all packets → encryption needed |
| Reliability | Telephone system has backup power | One failed amplifier cuts off all downstream users |

### 13. Networks' capacity update (2025/26)
Slide M03-44 (TeleGeography research):
- **Global Internet bandwidth rose by 23 % in 2023**, a return to "normal" after the COVID-driven surge of 34 %.
- Global Internet bandwidth reached **1,835 Tbit/s in 2025**.
- By region, **Africa** grew fastest (**CAGR 44 %** between 2017 and 2023), **Asia** second (**32 %** CAGR). CAGR = Compound Annual Growth Rate.

---

## Connections
- **Builds on** [[L01 - Networks, Architectures, Services, and Protocols]]:
  - The **physical layer** (L1) from the OSI model is what this whole week is about. Its responsibilities ("unstructured bit sequences", "mapping of data to signals", plugs and pins) are now filled with concrete content: media, formulas, connectors and modulation.
  - The **data vs. signal** distinction becomes modulation and line coding.
  - The **network classification and topologies** (bus, ring, star from M01-30) are generalized.
  - The **PSTN vs. ARPANET** comparison leads to circuit vs. packet switching.
  - **Connection-oriented vs. connectionless** services correspond to circuit switching / virtual circuits vs. datagrams.
- **Prepares for:**
  - *Reliable service over unreliable channels* (next week): channel properties like **bit errors and error bursts** motivate error detection and correction. The **path capacity** ($P_C = D \cdot r$) is the key to understanding why stop-and-wait is slow and sliding windows are needed (book Ch. 3).
  - *Shared direct links / LANs*: the **bus/broadcast medium** and the cable upstream problem lead to **medium access control** (ALOHA, CSMA/CD, Ethernet; book Ch. 4). The cable-modem minislots are "slotted ALOHA with binary exponential backoff" *(Book, Sec. 2.8.4, p. 184)*.
  - *Network layer*: packet switching, datagrams vs. virtual circuits, routing around failures (book Ch. 5).
- Book chapters and pages: [[CNDS - Book Index]].

---

## Check Your Understanding

> [!question]- A company connects its six branch offices with a ring topology. Explain one advantage and one inherent disadvantage, and suggest a small change that removes the disadvantage.
> **Advantage:** each node only needs two links, and access can be deterministic (e.g. token passing), so there are no collisions and a known worst-case delay. **Disadvantage:** a single broken link or failed node interrupts the ring for everyone (a single point of failure per link), and the delay grows with the number of hops. **Fix:** add a second ring in the opposite direction (double ring, as in FDDI) or a few cross links (turning it into a partial mesh with "triangles"). If one link fails, traffic can then take the other direction.

> [!question]- A sensor sends 20 bytes once per hour; a video conference sends a constant 4 Mbit/s for 2 hours. For each, would circuit switching or packet switching use network resources more efficiently? Justify with the properties of both.
> **Sensor: packet switching.** A circuit would reserve bandwidth for the whole hour, though data is sent only for a fraction of a millisecond. Almost all of it would be wasted, and the setup delay would be large compared to the transfer. With packets, the 20 bytes are sent immediately and the links are free for others the rest of the time.
> **Video conference:** the traffic is constant and long-lived, so a reserved circuit would rarely be idle. Circuit switching gives guaranteed bandwidth, in-order delivery and only propagation delay (no queuing jitter), which suits real-time media. Packet switching also works but gives no guarantee, and congestion can happen on every packet. This is the trade-off "guaranteed service and wasting resources vs. no guarantee and no waste" *(Book, Sec. 2.6.5, p. 164)*.

> [!question]- A 4-km single-mode fiber link carries 10 Gbit/s; light travels at $2 \cdot 10^8$ m/s in fiber. Compute the propagation delay, the bit length and the path capacity. What does the result mean for a sender that waits for an acknowledgement after every 1500-byte frame?
> - $D = \frac{4000}{2 \cdot 10^8} = 20\ \mu\text{s}$
> - $L_B = \frac{v}{r} = \frac{2 \cdot 10^8}{10^{10}} = 0.02\ \text{m} = 2\ \text{cm}$
> - $P_C = \frac{d}{L_B} = \frac{4000}{0.02} = 200{,}000\ \text{bit} = 25{,}000$ bytes (check: $D \cdot r = 20 \cdot 10^{-6} \cdot 10^{10} = 2 \cdot 10^5$ ✓)
>
> A 1500-byte frame (12,000 bits) takes only 1.2 µs to send, but it takes 20 µs to arrive and another 20 µs for the acknowledgement to return. The sender is idle for about 40 of every 41.2 µs, i.e. it uses less than 3 % of the link. To fill the "pipe" of 25,000 bytes, many frames must be in flight at once. This is the motivation for sliding-window protocols.

> [!question]- Why does the V.32 modem, with a 32-point constellation at 2400 baud, deliver only 9600 bit/s of user data although $B_S \cdot \operatorname{ld}(n)$ gives 12,000 bit/s?
> $\operatorname{ld}(32) = 5$ bits per symbol, so the gross line rate is $2400 \cdot 5 = 12{,}000$ bit/s. V.32 uses 4 of the 5 bits for data and 1 as a check bit for **Trellis Coded Modulation** (error correction). The denser constellation makes the receiver more likely to confuse neighboring points under noise, so redundancy is needed to keep the error rate low. The net rate is $2400 \cdot 4 = 9600$ bit/s *(Book, Sec. 2.6.3, p. 146)*. The formula $r = B_S \cdot \operatorname{ld}(n)$ is the gross rate.

> [!question]- A telephone line has 3100 Hz bandwidth and an SNR of 30 dB. (a) What is the Shannon limit? (b) According to Nyquist, how many signal levels would be needed to reach that rate at the maximum useful symbol rate? (c) Why can't you simply use 1000 levels to go much faster?
> (a) 30 dB means $S/N = 1000$. $C = 3100 \cdot \log_2(1001) \approx 3100 \cdot 9.97 \approx 30.9$ kbit/s.
> (b) The maximum useful symbol rate is $2B = 6200$ baud. To reach 30.9 kbit/s: $\log_2 V = 30{,}900 / 6200 \approx 5$, so about $V = 32$ levels.
> (c) Nyquist alone has no upper bound on *V*, but with noise, neighboring levels become indistinguishable. Shannon's limit holds "no matter how many or how few signal levels are used" *(Book, Sec. 2.1.3, p. 94)*. More levels only produce more errors, not more information. (The book quotes about 35 kbit/s as the practical Shannon limit of real local loops, p. 146.)

> [!question]- Using the chip sequences A, B, C, D from the CDMA section, a receiver gets $S = (-2, -2, 0, -2, 0, -2, +4, 0)$. Decode what each station sent.
> Compute the normalized inner product with each chip sequence:
> - $S \bullet A = \frac{1}{8}(2+2+0-2+0+2+4+0) = \frac{8}{8} = 1$ → A sent **1**
> - $S \bullet B = \frac{1}{8}(2+2+0+2+0-2+4+0) = \frac{8}{8} = 1$ → B sent **1**
> - $S \bullet C = \frac{1}{8}(2-2+0-2+0-2-4+0) = \frac{-8}{8} = -1$ → C sent **0**
> - $S \bullet D = \frac{1}{8}(2-2+0+2+0+2+4+0) = \frac{8}{8} = 1$ → D sent **1**
>
> So $S = A + B + \bar C + D$, which matches example $S_6$ in *Book, Fig. 2-28, p. 137*.

> [!question]- A gradient-index fiber has a characteristic of 400 MHz·km. A campus needs a link of 2.5 km. Which bandwidth is available, and why can a shorter link offer more?
> Length × bandwidth is constant: $400\ \text{MHz·km} / 2.5\ \text{km} = 160$ MHz. The longer the fiber, the more each light pulse spreads out (dispersion) and the more the high-frequency components are lost. To keep pulses distinguishable, they must be wider, which means less bandwidth. On a shorter link the pulses spread less, so narrower pulses (more bandwidth) are possible, e.g. 1 GHz at 400 m.

> [!question]- Compare ADSL and cable Internet with respect to what happens when your neighbors start streaming 4K video. Explain using the multiplexing technique each uses on the last mile.
> **ADSL:** each house has its own twisted pair (point-to-point, effectively *space-division* in the local loop) to the DSLAM. Your neighbors' traffic does not reduce your line rate; at most the shared backhaul behind the DSLAM becomes a bottleneck. **Cable:** many houses share one coax segment, divided by **FDM** into channels, with **TDM** minislots (and possibly CDMA) for upstream. Neighbors on the same segment compete for the same channels, so your rate drops when they are busy. The operator's fix is to split segments and add fiber nodes *(Book, Sec. 2.8.2 and 2.8.5)*.

---

## Flashcards
#flashcards/cnds

What are the two roles of an end node in the slides?::Source and sink.

What role does an intermediate system play?::Both source and sink: it receives data and forwards it.

What is the abstraction of a link called?::A channel.

Name five channel properties from the slides.::Point-to-point vs. broadcast, propagation delay, capacity, transmission errors (bit errors, error bursts), and all parameters may be time-variant.

German term for a point-to-point network?::Teilstreckennetz.

German term for a broadcast / shared-medium network?::Diffusionsnetz.

Give the recursive definition of a network.::Nodes interconnected by links, or networks interconnected by nodes (intermediate systems).

Name the six topologies on the slides.::Bus, ring, star, tree, full mesh, mesh.

How many links does a full mesh of n nodes need?::n(n−1)/2.

Why are triangles built into a mesh topology?::So that there is still an alternative path if one link fails.

What is multiplexing?::Transmitting more than one signal over one path (sharing one link among several channels).

Name the four multiplexing techniques.::Space-division, frequency-division, time-division, code-division multiplexing.

What is space-division multiplexing?::More than one physical path grouped together; connections established by closing couplers in a coupling matrix.

Which multiplexing technique is the only one that supports analog transmission in coupling matrices?::Space-division multiplexing.

What is frequency-division multiplexing? Give the slide example.::Each channel uses a certain frequency range of the shared path; example: FM radio.

What is time-division multiplexing?::Each channel gets the whole path for a certain time period (e.g. 10 ms), in turn.

What does the connection storage in TDM hold?::The assignment of input link to output link for each sampling interval (the context).

What is code-division multiplexing?::Data of all channels is encoded with non-interfering (orthogonal) codes and sent at the same time in an overlapping fashion.

What is a guard band?::Unused spectrum between FDM channels that keeps them separated (e.g. 4000 Hz allocated for a 3100 Hz voice channel).

What is a CDMA chip sequence?::A unique m-chip ±1 code per station; it is sent for a 1 bit, its negation for a 0 bit.

How does a CDMA receiver decode station X's bit?::It computes the normalized inner product of the received signal with X's chip sequence: +1 = bit 1, −1 = bit 0, 0 = silent.

What property must CDMA chip sequences have?::Pairwise orthogonality: normalized inner product of different sequences is 0.

What is STDM (book)?::Statistical TDM: streams contribute according to demand, not a fixed schedule; "packet switching by another name".

Name the three switching techniques on the slides.::Circuit switching, packet switching (datagrams or virtual circuits), message switching.

What does circuit switching manage?::End-to-end circuits with fixed resources.

When can congestion occur in circuit vs. packet switching?::Circuit: at setup time. Packet: on every packet.

Is a switch crash fatal in circuit switching? In packet switching?::Circuit: yes (all circuits through it break). Packet: no (packets are rerouted).

How is charging typically done for circuit vs. packet switching?::Circuit: per minute (time/distance). Packet: per packet (volume).

What is store-and-forward transmission?::An intermediate node receives a whole packet before forwarding it.

Name the four physical media choices on the slides.::(Unshielded) twisted pair, coaxial cable, optical carrier (fiber), wireless/radio links.

Signal propagation speed in vacuum, copper, fiber?::≈ 3·10⁸ m/s, ≈ 2.3·10⁸ m/s, ≈ 2·10⁸ m/s.

Formula for the delay D?::D = d / v.

Formula for the baud rate B_S?::B_S = 1/T (signal value changes per second).

Formula for the data rate r?::r = B_S · ld(n), n = number of different signal values.

When is the baud rate equal to the data rate?::Only for binary signals (n = 2).

Formula for the bit duration T_B?::T_B = 1/r.

Formula for the bit length L_B?::L_B = T_B · v = v/r.

Formula for the path capacity P_C?::P_C = d / L_B (= delay × data rate).

Which layer is responsible for adapting the encoding of information to the medium?::Only the physical layer.

State the two key bandwidth principles.::Time · Bandwidth = const; Length · Bandwidth = const.

A 400 MHz·km fiber offers how much bandwidth at 400 m?::1 GHz.

What determines the minimum bandwidth for a bit sequence of a given signal rate?::The Shannon/Nyquist theorem.

Nyquist's maximum data rate for a noiseless channel?::2B log₂ V bit/s (B = bandwidth, V = number of levels).

Shannon's maximum data rate for a noisy channel?::B log₂(1 + S/N) bit/s.

How many dB is an S/N ratio of 1000?::30 dB.

What is the frequency range of the ITU standard phone channel?::300–3400 Hz (bandwidth 3100 Hz).

Which three wavelength bands are used in fiber optics?::0.85 µm, 1.30 µm, 1.55 µm.

Multimode vs. single-mode fiber?::Multimode: larger core (~50 µm), many rays at different angles, shorter distances. Single-mode: core of a few wavelengths (8–10 µm), light travels straight, long distances.

What keeps light inside an optical fiber?::Total internal reflection at the core/cladding boundary.

Typical max distance of Cat 5/6/7 twisted pair without repeater?::100 m.

Typical distance of multi-mode fiber (slides)?::< 2 km.

Typical distance of single-mode fiber (slides)?::10–100 km.

Transmission rate of DWDM (slides)?::> 128 × 10 Gbit/s.

1000BASE-T uses which cable, distance and plug?::UTP Cat 5, 100 m, RJ45.

1000BASE-LX over monomode fiber reaches how far?::Up to 3000 m (10 µm fiber, 1270 nm).

Why is twisted pair twisted?::Twisting cancels radiation and makes external noise affect both wires equally, so the differential signal is unaffected.

What does the a/b interface identify?::The two wires for access to the phone network on the local subscriber loop.

Is classic phone signaling in-band or out-of-band?::In-band (same channel as voice).

How is the digit 5 dialed with pulse code signaling?::5 pulses of 100 ms each.

How is each key coded in multi-tone dialing?::By two frequencies (one row, one column), for redundancy.

Which frequencies represent key 5 in DTMF?::770 Hz and 1336 Hz.

What is a DTE? What is a DCE?::DTE: Data Terminal Equipment (Datenendeinrichtung, e.g. computer). DCE: Data Circuit-Terminating Equipment (Datenübertragungseinrichtung, e.g. modem) between DTE and network.

What does a DCE do?::Adapts the signal to the access link (e.g. modulation in a modem).

Which side of a DTE/DCE connection has the plug with pins?::The DTE; the DCE has the sleeve (socket).

What does RTS/CTS mean on V.24?::Request To Send (DTE wants to send) / Clear To Send (DCE ready).

"V" vs. "X" interface philosophy?::V: function by wire. X: function by code.

Which interface philosophy is used for all Internet communications today?::The "X" philosophy (function by code).

Define modulation (slides).::Transformation of a source signal into a different signal representation.

analog data → digital signal: name and example.::A/D transformation; PCM.

digital data → analog signal: name and example.::D/A transformation; modem.

Which three carrier parameters can be modulated?::Amplitude, frequency, phase.

How many bits per symbol does QPSK carry?::2 (4 phases).

How many bits per symbol does QAM-16 carry?::4.

How many bits per symbol does QAM-64 carry?::6.

How many bits per symbol does QAM-256 carry?::8.

V.32 and V.32 bis data rates?::9,600 bit/s and 14,400 bit/s.

What is a constellation diagram?::A plot of the legal amplitude/phase combinations (symbols) of a modulation scheme.

What is a Gray code in QAM (book)?::A bit-to-symbol mapping where adjacent symbols differ in only one bit.

What is PCM (book)?::Pulse Code Modulation: 8000 samples/s, 8 bits each → 64 kbit/s per voice channel.

Data rate of a T1 and an E1 carrier (book)?::T1: 1.544 Mbit/s (24 channels). E1: 2.048 Mbit/s (32 slots).

Which modulation scheme is often used today with QAM-256?::Adaptive OFDM (Orthogonal Frequency Division Multiplexing).

Cable modem frequency range and theoretical rate (slides)?::Up to 860 MHz; up to 2 Gbit/s on a shared medium.

Powerline communication frequency bands (slides)?::16–148 kHz and 1–30 MHz.

Typical xDSL data rates (slides)?::6–8 Mbit/s up to < 100 Mbit/s.

What does DSLAM stand for and do?::Digital Subscriber Line Access Multiplexer: at the end office, recovers bits from DSL signals and forwards packets to the ISP.

What is a NID?::Network Interface Device: marks the end of the telephone company's property at the customer.

What does the splitter do in ADSL?::Separates the 0–4 kHz voice band (POTS) from the data band.

Why is ADSL "asymmetric"?::More channels are allocated downstream than upstream because users download more.

Name three properties of the traditional broadband cable network.::Coax tree network, point-to-multipoint from head-end, FDM (dedicated frequency per service), unidirectional.

What is HFC (book)?::Hybrid Fiber Coax: fiber from headend to fiber nodes, coax to the houses.

Why does cable Internet performance depend on neighbors?::The coax segment is a shared medium; all users on it compete for the same bandwidth.

Global Internet bandwidth in 2025 (slides)?::1,835 Tbit/s.

Which region had the fastest international bandwidth growth 2017–2023?::Africa (CAGR 44 %).
