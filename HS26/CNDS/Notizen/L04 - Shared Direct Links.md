---
course: CNDS
week: 4
sources:
  - "[[M05-1up (1).pdf]]"
  - "[[HS26_CNDS_Exercise_04.pdf]]"
  - "Book, Sec. 4.1, 4.2.1–4.2.3, 4.3"
tags: [cnds]
---

# L04 – Shared Direct Links

## Overview
Week 4 (module M05, "Shared Direct Links") deals with links that are not point-to-point but **shared** by many stations, such as a radio channel, a coax cable or a hub. When several independent senders use one medium, their transmissions can overlap and destroy each other (**collisions**), so the stations need a **medium access control (MAC)** rule that decides who may send when. The lecture develops these rules step by step: **ALOHA** (send whenever you want), **slotted ALOHA**, **CSMA** (listen before sending, in three variants) and **CSMA/CD** (also listen while sending and stop on a collision). It then shows how this became **Ethernet** (frame format, MAC addresses, minimum frame length, binary exponential backoff) and how Ethernet evolved up to 100 Gbit/s, eventually giving up CSMA/CD entirely. Finally it covers the collision-free alternative: **token ring** and **FDDI** with its timed-token rule. This matters because Ethernet is the dominant LAN technology, and the trade-offs here (random access vs. reservation, propagation delay vs. frame length) explain many design decisions in later protocols.

> [!info] How the exercise sheet shaped this note
> The sheet focuses on: the operation of ALOHA, slotted ALOHA and CSMA; what CSMA/CD requires from the physical layer and how it differs from CSMA; Ethernet MAC addresses and which frames an adapter accepts; the difference between Gigabit and 10-Gigabit Ethernet; token ring operation; cable length limits; and looking up MAC address information. These topics get extra depth below. The exercises themselves are not solved here.

---

## Key Concepts

### 1. The problem of shared media access

#### 1.1 Objectives and topics (M05-2)
- Develop approaches to provide access to a link between **"competing"** communication parties.
- Present the most important LAN solution for this case (Ethernet).
- Learn how other options work and what they can or cannot achieve.

Topics: shared media access, local area networks, and the examples **ALOHA** (wireless), **Ethernet** (LAN) and **Token Ring** ("vanished").

The book calls this the **channel allocation problem**: how to allocate a single broadcast channel among competing users. The channel can be part of the radio spectrum or a single wire/fiber shared by many nodes; in both cases every user who uses the channel interferes with all others who want to use it. The protocols that solve this form the **MAC (Medium Access Control) sublayer**, the bottom part of the data link layer *(Book, Ch. 4 intro and Sec. 4.1, pp. 257–258)*.

#### 1.2 Solution alternatives (M05-3)
**Question:** how to coordinate multiple independent senders and receivers that use a shared medium for data exchange?

| Design dimension | Options | Example |
|---|---|---|
| **Who coordinates?** | Distributed or centralized | — |
| **When is the medium assigned?** | **Pre-allocation** to each sender | Synchronous **TDMA** (Time Division Multiple Access) |
| | **Allocation on demand** | see below |
| **Frame length** | **Constant** frame lengths | Cell-based, e.g., **ATM** (Asynchronous Transfer Mode) |
| | **Variable** frame lengths, random access / contention-based | **Ethernet** |
| | **Variable** frame lengths, reservation-based | **Token Ring** |

#### 1.3 Why not just divide the channel statically? *(Book, Sec. 4.1.1, pp. 258–259)*
Static allocation (FDM, TDM, see [[L02 - Basic Concepts - Links, Multiplexing, Physical Media and Modulation]]) gives each of $N$ users a fixed $1/N$ share. This works for a small, constant number of users with steady traffic (e.g., FM radio stations). It fails for computer traffic because data traffic is **bursty**, with peak-to-mean ratios of up to 1000:1. When a user is quiet, its share is simply lost: nobody else may use it.

The book quantifies this with queueing theory. For a channel of capacity $C$ bit/s, frames arriving randomly at rate $\lambda$ frames/s with mean length $1/\mu$ bits, the mean delay (M/M/1 queue) is

$$T = \frac{1}{\mu C - \lambda}$$

Splitting the channel into $N$ subchannels with capacity $C/N$ and arrival rate $\lambda/N$ each gives

$$T_N = \frac{1}{\mu(C/N) - (\lambda/N)} = \frac{N}{\mu C - \lambda} = N \cdot T$$

**Worked example (book):** $C = 100$ Mbit/s, $1/\mu = 10\,000$ bits, $\lambda = 5000$ frames/s.
1. $\mu C = 100 \cdot 10^6 / 10^4 = 10\,000$ frames/s.
2. $T = 1/(10\,000 - 5000) = 1/5000\ \text{s} = 200\ \mu\text{s}$ (not just the 100 µs transmission time, because frames also wait in the queue).
3. Split into 10 networks of 10 Mbit/s: $T_{10} = 10 \cdot 200\ \mu s = 2$ ms.

The divided channel is $N$ times worse. The book's analogy: one queue feeding all ATMs in a bank lobby is better than a separate queue in front of each machine. Therefore dynamic (on-demand) methods are needed.

#### 1.4 Modeling assumptions for dynamic allocation *(Book, Sec. 4.1.2, pp. 260–261)*
1. **Independent traffic:** $N$ independent stations; frames arrive at rate $\lambda$ (Poisson model). A station is blocked until its frame is sent.
2. **Single channel:** one channel for all communication; there is no other way to coordinate ("stations cannot raise their hands").
3. **Observable collisions:** overlapping frames are garbled; all stations can detect this; collided frames must be resent.
4. **Continuous or slotted time:** frames may start at any time, or only at slot boundaries (needs synchronization).
5. **Carrier sense or not:** stations can (or cannot) tell whether the channel is in use before sending.

The book stresses that **no multiple access protocol guarantees reliable delivery**; reliability comes from other parts of the link layer or higher layers (see [[L03 - Basic Reliability Concepts]]).

---

### 2. LANs and contention-based access

#### 2.1 Typical LAN properties (M05-4)
**Media access in LAN technology:** distributed, on-demand, variable frame length.

| Aspect | Typical values |
|---|---|
| Span | A room or a building (10 m to 2.5 km) |
| Stations | About 10–150 computers per LAN |
| Raw transmission rate (channel encoding) | 10–1000 Mbit/s |
| Costs | Cheap adapters (a few CHF and up) |
| Operation | Build and operate yourself; new computers are connected easily |
| Standards | Standardized equipment, compatible products from different vendors (**IEEE 802.x**) |

#### 2.2 Contention-based access methods (M05-5)
- Frames are transmitted in a **time-based multiplexing** scheme on one physical medium.
- At time $t$ only **a single station** may send. If a **collision** occurs, it must be **detected**.
- Coordination of the **passive medium** happens **without any centralized control**.
- **Media states:** free, busy, contended. A **collision (contention)** is an interference during the sending operation.
- A station chooses its sending time based on **local information only**.
- **Local observations cannot determine the true media state**, because electromagnetic waves travel with **limited speed**.

> [!note] Additional explanation (not from slides or book)
> The last point is the root of all difficulties in this lecture. Suppose station A starts sending. For the next few microseconds, station B at the other end of the cable still "sees" an idle medium, because A's signal has not arrived yet. If B starts sending in this window, a collision happens even though both stations "checked". No purely local rule can avoid this, which is why every contention protocol needs a way to deal with collisions (random retry, backoff) rather than only avoid them.

---

### 3. ALOHA

#### 3.1 Pure ALOHA (M05-6, M05-7)
**The simplest case:** the state of the medium is **not considered**, and there is **no coordination**.
- Every frame carries a **checksum** (error correction possible).
- The **receiver acknowledges** correct frames and **ignores erroneous** ones (e.g., destroyed by a collision).
- The **sender retransmits** if no ACK shows up within time $t$ (with $t > \text{RTT}$).
- **AlohaNet:** experimental and productive radio network of the University of Hawaii, 1970. The medium is a "radio link".

Slide M05-7 shows five stations A–E sending frames at arbitrary times; wherever frames overlap on the medium, they collide.

In the original system, the central computer rebroadcast every received frame, so a sender could tell from the rebroadcast whether its frame got through. The book explains why the waiting time before a retry **must be random**: otherwise the same two frames would collide again and again "in lockstep". It also notes that a frame whose first bit overlaps with the last bit of another frame is just as dead as a fully overlapped one: "Bad is bad." *(Book, Sec. 4.2.1, p. 262)*

**Access algorithm (M05-9):**
```
/* send one frame */
repeat
    send(data)
    r = receive()
    if r <> ack then
        wait_random_time
    end
until r = ack
```

#### 3.2 State machine of an ALOHA station (M05-10)
Legend: **G** = attempts per packet time, **S** = throughput per packet time, **perf** = successful transmission, **m** = frame length.

```mermaid
stateDiagram-v2
    [*] --> Idle
    Idle --> Sending: new frame (probability q_a)
    Sending --> Idle: successful (S = G · P_perf)
    Sending --> Collision: frame collided
    Collision --> Backlogged
    Backlogged --> Sending: send collided frame (probability q_r)
```

> [!warning] Reconstructed from a garbled figure
> Slide M05-10 overlays German and English labels ("Senden eines kollidierten Pakets (mit Wahrsch. q_r)" = "send a collided frame with probability q_r", "erfolgreich gesendet" = "successfully sent", "backlogged", "Kollision" = "collision"). The diagram above is my reconstruction of the states and transitions. Please check the exact arrows on the slide.

> [!note] Additional explanation (not from slides or book)
> "Backlogged" means the station has a frame that already collided and is waiting for its random retry. $q_a$ is the probability that an idle station gets a new frame in a slot; $q_r$ is the probability that a backlogged station retries in a slot. A small $q_r$ spreads the retries out (fewer repeated collisions) but makes the delay longer.

#### 3.3 Vulnerability interval (M05-11)
Consider an observed frame of length $m$ that starts at $t_0$. It collides with **every frame that starts between $t_0 - m$ and $t_0 + m$**:
- a frame started in $[t_0 - m, t_0)$ is still on the medium when ours starts (its end hits our beginning);
- a frame started in $(t_0, t_0 + m]$ begins before ours is finished (its beginning hits our end).

So the **vulnerability interval is $2m$** (two frame times).

```
        collides with start      collides with end
        of observed frame        of observed frame
      |<------- m ------->|<------- m ------->|
   t0 - m                t0                 t0 + m
                          [== observed frame ==]
      |<--------- vulnerability interval 2m -------->|
```

#### 3.4 Throughput of pure ALOHA *(Book, Sec. 4.2.1, pp. 263–264)*
The book derives the throughput formula (slide M05-19 shows the resulting curves only as a figure).

*Setup:* "frame time" = time to send one fixed-length frame. New frames plus retransmissions are modeled as Poisson with mean **$G$ frames per frame time** (offered load). The throughput is

$$S = G \cdot P_0$$

where $P_0$ is the probability that a frame does not collide.

*Step 1:* the Poisson probability of $k$ frames in one frame time is

$$\Pr[k] = \frac{G^k e^{-G}}{k!}, \qquad \Pr[0] = e^{-G}$$

*Step 2:* the vulnerable period is **two** frame times, with a mean of $2G$ frames, so $P_0 = e^{-2G}$.

*Step 3:*

$$\boxed{S_{\text{pure}} = G\,e^{-2G}}$$

*Step 4 (maximum):* $\frac{dS}{dG} = e^{-2G}(1 - 2G) = 0 \Rightarrow G = 0.5$, so $S_{\max} = 0.5 \cdot e^{-1} = \frac{1}{2e} \approx 0.184$.

**Pure ALOHA can use at most about 18 % of the channel.**

#### 3.5 Slotted ALOHA (M05-8)
Same access scheme as pure ALOHA, but **sending is only allowed at the start of a slot**. A slot is one frame time long.

**Why it helps:** frames now either overlap completely or not at all. A frame only collides with frames that start in the **same** slot, so the vulnerability interval is halved from $2m$ to $m$.

*(Book, Sec. 4.2.1, pp. 264–266)*:
- $P_0 = e^{-G}$, so

$$\boxed{S_{\text{slotted}} = G\,e^{-G}}$$

- Maximum at $G = 1$: $S_{\max} = 1/e \approx 0.368$, **twice** pure ALOHA.
- At $G = 1$: 37 % of slots empty, 37 % successes, 26 % collisions.
- The cost: stations must agree on slot boundaries, e.g., by one station emitting a "pip" at the start of every slot.
- The expected number of transmissions per frame is $E = e^{G}$. Because this grows **exponentially**, small load increases drastically reduce performance.
- Slotted ALOHA came back decades later for cable-modem Internet access and for RFID tags talking to one reader.

> [!note] Additional explanation (not from slides or book): derivation of $E = e^G$
> A transmission succeeds with probability $p = e^{-G}$, independently each time. The number of attempts until the first success is geometrically distributed with mean $1/p = e^{G}$. At $G = 1$, a frame needs on average $e \approx 2.7$ attempts; at $G = 2$ already $e^2 \approx 7.4$.

| | Pure ALOHA | Slotted ALOHA |
|---|---|---|
| Sending allowed | Any time | Only at slot start |
| Vulnerability interval | $2m$ | $m$ |
| Throughput | $S = Ge^{-2G}$ | $S = Ge^{-G}$ |
| Optimum load | $G = 0.5$ | $G = 1$ |
| Maximum throughput | $1/(2e) \approx 18.4\,\%$ | $1/e \approx 36.8\,\%$ |
| Needs synchronization | No | Yes (global slot clock) |

#### 3.6 Features of access algorithms (M05-9)
- **Performance** is a function $f$(number of stations, traffic load, traffic characteristics, parameters of the medium).
- **Fairness**: average and maximum time to access the medium; depends on configuration and traffic.

---

### 4. CSMA: Carrier Sense Multiple Access

#### 4.1 Idea and algorithm (M05-12)
**Problem to solve:** colliding medium accesses. **Solution:** check whether the medium is available **before** sending: **CSMA**.

```
/* send one frame */
repeat
    wait_channel_available()
    send(data)
    r = receive()
    if r <> ack then
        wait_random_time
    end
until r = ack
```

#### 4.2 State machine (M05-13)
Compared with ALOHA, there is an extra **"check" state**: before sending a new or collided frame, the station senses the channel. Only if the channel is **free** does it go to "sending"; if the channel is **occupied**, it goes to "backlogged". **The "check" state is what makes up the "CS" of CSMA.**

```mermaid
stateDiagram-v2
    [*] --> Idle
    Idle --> Check: new frame (probability q_a)
    Backlogged --> Check: retry collided frame (probability q_r)
    Check --> Sending: channel free
    Check --> Backlogged: channel occupied
    Sending --> Idle: successfully sent
    Sending --> Backlogged: collision
```

> [!warning] Reconstructed from a garbled figure
> As with M05-10, slide M05-13 overlays German and English labels ("Kanal prüfen" = "check channel", "Kanal besetzt" = "channel occupied", "frei" = "free"). Please compare the transitions with the slide.

#### 4.3 Variants of CSMA (M05-14)
All variants **monitor the medium before accessing it**. If a transmission is unsuccessful (collision), they **repeat after a random wait**. They differ in what they do depending on the channel state. $p$ = probability of sending upon finding the channel idle.

| Variant | Channel **free** | Channel **occupied** |
|---|---|---|
| **1-persistent CSMA** | Send (probability 1) | Wait until free, then send |
| **Non-persistent CSMA** | Send | Wait a random time, then re-test the medium; send if free |
| **p-persistent CSMA** | Send with probability $p$ | Wait until free, then send with probability $p$ |

**The book's analysis of the variants** *(Book, Sec. 4.2.2, pp. 266–268)*:
- **1-persistent** is greedy. If two stations become ready during a third station's transmission, both wait politely and then **both start at exactly the same moment** when the channel becomes idle: a guaranteed collision.
- **Propagation delay** also causes collisions: just after station A starts, station B may still sense an idle channel. The probability grows with the **bandwidth-delay product** (how much of a frame "fits" on the channel). In most LANs only a tiny fraction of a frame fits, so this is rare.
- **Non-persistent** is less greedy: better channel utilization, but longer delays.
- **p-persistent** applies to **slotted** channels. If idle: send with probability $p$, defer to the next slot with $q = 1 - p$; repeat until sent or another station starts (then act as if there had been a collision). 802.11 uses a refinement of it.
- All CSMA variants beat ALOHA, because stations never interrupt a frame that is already in progress (and that they can hear).

Book Fig. 4-4 compares the throughput: pure ALOHA peaks at ~0.18, slotted ALOHA at ~0.37, 1-persistent CSMA at roughly 0.5, and non-persistent and 0.01-persistent CSMA approach 0.9–1.0 at high load *(Book, Sec. 4.2.2, p. 268)*.

> [!note] Additional explanation (not from slides or book)
> A good way to think about $p$: a small $p$ means "polite" (collisions after a busy period become unlikely, but the channel sometimes stays idle although someone wants to send), a large $p$ means "eager" (low delay at light load, many collisions at heavy load). 1-persistent is simply $p = 1$. The book's limited-contention analysis shows that with $k$ ready stations the best choice is $p = 1/k$ *(Book, Sec. 4.2.4, p. 274)*, so the right $p$ depends on how many stations compete.

---

### 5. CSMA/CD: CSMA with Collision Detection

#### 5.1 Principle (M05-15)
CSMA still lets collided frames be sent to the end, which wastes the channel. **CSMA/CD** adds: **listen while sending** and abort as soon as a collision is detected.

- Stations can detect collisions **reliably only if a frame has a minimum length**.
- A **jamming signal** makes sure that every station knows that the channel is in a collision state.
- The **random wait time increases exponentially** with repeated collisions: **binary exponential backoff**.

Sequence on the slide: A and B start sending almost at the same time; their signals meet at a point x. B detects the collision first and sends a jam signal; A detects the collision and also sends a jam signal. All stations know about the collision. A and B back off for a randomized period; A repeats its frame after its random wait, and B, when its own timer expires, recognizes a busy medium and waits.

```mermaid
sequenceDiagram
    participant A as Station A
    participant B as Station B
    A->>B: A's frame (starts at t0)
    Note over B: just before A's signal arrives, B senses idle and starts
    B->>A: B's frame
    Note over B: B detects collision
    B->>A: jam signal
    Note over A: A detects collision (up to 2τ after t0)
    A->>B: jam signal
    Note over A,B: all stations know about the collision, both back off randomly
    A->>B: A repeats frame after random wait
    Note over B: B recognizes busy medium and waits
```

**Collision detection is an analog process** *(Book, Sec. 4.2.2, p. 268)*: the hardware compares the signal it reads back from the medium with the signal it puts out. This requires that the received signal is not tiny compared to the transmitted one (hard for wireless, where received signals may be a million times weaker) and that the modulation makes collisions visible (two colliding 0 V signals may be undetectable).

#### 5.2 Why a minimum frame length? *(Book, Sec. 4.2.2, p. 269 and Sec. 4.3.2, pp. 284–285)*
Let $\tau$ be the propagation time between the two **farthest** stations. Worst case:
1. At $t_0$, station A starts transmitting.
2. At $t_0 + \tau - \varepsilon$, an instant before A's signal arrives, the farthest station B senses an idle medium and starts sending.
3. B detects the collision almost immediately and sends a short noise burst (jam).
4. The noise burst needs another $\tau$ to get back. A notices the collision only at $t_0 + 2\tau - \varepsilon$.

**So a station can only be sure it has "seized" the channel after transmitting for $2\tau$ without hearing a collision.** If A's frame is shorter than $2\tau$, A finishes before the collision news arrives and wrongly concludes that its frame was sent successfully. Therefore every frame must take **at least $2\tau$ to transmit**:

$$t_{\text{frame}} = \frac{L_{\min}}{C} \ge 2\tau \qquad\Longrightarrow\qquad L_{\min} \ge 2\tau \cdot C$$

**Worked example for classic Ethernet (book):** 10 Mbit/s, max. 2500 m, 4 repeaters.
1. Worst-case round-trip time including the repeaters: almost **50 µs**.
2. At 10 Mbit/s, one bit takes $100$ ns.
3. $L_{\min} = 50\ \mu s / 100\ \text{ns} = 500$ bits.
4. Rounded up for safety: **512 bits = 64 bytes**. This is the **slot time** of **51.2 µs**.

The book adds a second, simpler reason for a minimum length: after a collision, truncated frame fragments float around on the cable. A minimum valid length makes it easy to tell real frames from garbage *(Book, Sec. 4.3.2, p. 284)*.

> [!note] Additional explanation (not from slides or book): the trade-off in one formula
> Rearranging gives the maximum network diameter $d$ for a given speed, with signal speed $v \approx 2 \cdot 10^8$ m/s in cable:
> $$d_{\max} \approx \frac{v \cdot L_{\min}}{2C}$$
> With $L_{\min}$ fixed at 512 bits: at 10 Mbit/s, $d \approx 5$ km in theory (repeater delays bring it down to the specified 2.5 km); multiplying $C$ by 10 divides $d_{\max}$ by 10. **Speed, minimum frame length and network size cannot be chosen independently.** This explains the length limits of Fast and Gigabit Ethernet in Section 7.

#### 5.3 CSMA/CD algorithm (M05-16, M05-17)

```
/* send one frame */
t = 1
repeat
    wait_channel_available()
    r = monitor_while_sending(data)
    if r = collision then
        wait_random_time(t)
        t = 2 * t
    end
until r = success
```

**If the line is idle (M05-16):**
- Send immediately.
- Upper bound on message size: **1500 bytes** (payload).
- Must wait **51.2 µs** between back-to-back frames.
- (These numbers are Ethernet's.)

**If the line is busy:** wait until it is idle and transmit immediately. This is **1-persistent** (a special case of p-persistent).

**Handling collisions (M05-17):**
- **Jam for 512 bits**, then stop transmitting the frame.
- **Minimum frame length: 64 bytes** (header plus 46 bytes of data).
- Delay and try again in **slot times** of **51.2 µs** each:
  - 1st collision: uniformly distributed between **0 and 1** slots,
  - 2nd collision: between **0 and 3** slots,
  - 3rd collision: between **0 and 7** slots,
  - give up after several tries (usually a **maximum of 16**).
- This is called **exponential back-off**.

**General rule and rationale** *(Book, Sec. 4.3.2, pp. 285–286)*: after $i$ collisions, choose a random number of slots between $0$ and $2^i - 1$. After **10** collisions, the interval is frozen at **0–1023** slots; after **16** collisions the controller reports failure to the higher layers.
- Why exponential? A fixed small interval (always 0 or 1) would make 100 colliding stations collide "for years" until 99 pick 1 and one picks 0. A fixed large interval (always 0–1023) would make collisions very unlikely, but the average wait would be hundreds of slots, even when only two stations collide.
- Doubling the interval after every collision **adapts** to the unknown number of competing stations: low delay when few stations collide, collisions still resolved in reasonable time when many collide.
- **Ethernet sends no ACKs**: if there was no collision, the sender assumes the frame was delivered. Errors are caught by the CRC and recovered by higher layers. This fits wired media with low error rates; wireless LANs use ACKs (see [[L03 - Basic Reliability Concepts]]).

> [!note] Additional explanation (not from slides or book): two stations after their first collision
> Each picks 0 or 1 slot independently. With probability 1/2 they pick different values: the one that picked 0 sends first, and the other one senses a busy medium and waits. With probability 1/2 they pick the same value and collide again.
> After the second collision each picks from {0, 1, 2, 3}. They collide a third time only if they pick the same number: probability 4 · (1/4 · 1/4) = 1/4. This is the book's "probability 0.25" for a third collision. Seen from the start, a third collision needs both events: $\frac12 \cdot \frac14 = \frac18$.

> [!warning] Slides and book differ in some numbers
> - **Jam length:** the slides say "jam for 512 bits"; the book says the detecting station generates a **48-bit** noise burst *(Book, Sec. 4.3.2, p. 284)*. Follow the slides, but be aware of the difference.
> - **Gap between back-to-back frames:** the slide says 51.2 µs (one slot time). The book does not give a value. As far as I know, the IEEE 802.3 interframe gap is 96 bit times (9.6 µs at 10 Mbit/s), so the slide's value may refer to something else (e.g., one slot). Treat this as unclear and check with the lecturer.
> - **Back-off limits:** the slides only say "give up after usually 16 tries"; the book adds that the interval stops growing after 10 collisions (0–1023 slots).

#### 5.4 Performance of CSMA/CD (M05-18 to M05-20)
**Performance tuning (M05-18):** the maximum throughput of CSMA-based systems is roughly **inversely proportional** to

$$\beta = \frac{\tau}{m} = \frac{\tau \cdot C}{L}$$

with $\tau$ = propagation delay [s], $m$ = frame length [s], $L$ = frame length [bit], $C$ = transmission rate [bit/s]. **For good performance, $\beta \le 0.01$.**

> [!note] Additional explanation (not from slides or book): what β means
> $\beta$ is the propagation delay measured in frame times, i.e., "how much of a frame fits on the medium at once". During the first $\tau$ of a transmission, other stations cannot yet hear it, so this is the window in which collisions can still happen. If $\beta$ is small, this window is a tiny part of the frame and almost all channel time is spent on successful data.
> Example: 10 Mbit/s, 2.5 km, $v = 2 \cdot 10^8$ m/s → $\tau = 12.5\ \mu s$.
> - 1500-byte frame: $m = 12\,000 / 10^7 = 1.2$ ms → $\beta \approx 0.0104$ ✓ (about the slide's limit).
> - 64-byte frame: $m = 51.2\ \mu s$ → $\beta \approx 0.24$, far too large: short frames on long networks perform badly.
> - The same 1500-byte frame at 1 Gbit/s: $m = 12\ \mu s$ → $\beta \approx 1$. This is why shared CSMA/CD does not scale to high speeds.

**Achievable throughput (M05-19, M05-20):** the slides compare the throughput $S$ over the offered load $G$. M05-20 plots CSMA vs. CSMA/CD for $\beta = 0.01$ and $\beta = 0.1$ ($G$ from 0 to 300). With small $\beta$, both approach high throughput; CSMA/CD stays clearly above CSMA, because collisions are aborted early instead of occupying the channel for a whole frame. With larger $\beta$, both curves drop.

> [!warning] Figure-only slide
> M05-19 ("Achievable Throughput") is only a figure, and M05-20 is a plot whose curves I could only partly read from the text. Please look at them on the slides. The ALOHA formulas in Section 3 (from the book) give the curves for pure and slotted ALOHA.

**Ethernet efficiency formula** *(Book, Sec. 4.3.3, pp. 286–287)*: model CSMA/CD as alternating **contention periods** (slots of $2\tau$) and **transmission periods**. With $k$ stations each sending with probability $p$ in a slot, the probability that exactly one station gets the channel is $A = kp(1-p)^{k-1}$, maximized at $p = 1/k$ with $A \to 1/e$. The mean contention interval is $2\tau/A \le 2\tau e$. With mean frame time $P$:

$$\text{Channel efficiency} = \frac{P}{P + 2\tau/A} \;=\; \frac{1}{1 + 2BLe/(cF)}$$

($F$ = frame length, $B$ = bandwidth, $L$ = cable length, $c$ = signal speed, optimal case of $e$ contention slots per frame.)

**Worked example (book):** 10 Mbit/s, slot $2\tau = 51.2\ \mu s$, many stations ($A \approx 1/e$).
- 1024-byte frames: $P = 8192 / 10^7 = 819.2\ \mu s$; contention $= e \cdot 51.2 \approx 139.2\ \mu s$ (≈ 174 bytes); efficiency $= 819.2 / (819.2 + 139.2) \approx$ **85 %**.
- 64-byte frames: $P = 51.2\ \mu s$; efficiency $= 51.2 / (51.2 + 139.2) \approx$ **27 %**.

So Ethernet with long frames is much better than slotted ALOHA (37 %). The formula also shows the bad news: increasing the product **bandwidth × distance** ($BL$) reduces efficiency for a given frame size.

The book warns that most of these analyses assume Poisson traffic, while real traffic is **self-similar** (bursty on all time scales); experiments showed that Ethernet works well in reality even at moderately high load *(Book, Sec. 4.3.3, pp. 287–288)*.

---

### 6. Ethernet

#### 6.1 History (M05-21)
- Principles developed at **Xerox PARC** (Palo Alto Research Center); patent on the CSMA/CD medium access algorithm.
- Industry standard by **DEC, Intel, Xerox (DIX), 1978**.
- Standardized as **IEEE 802.3** and **ISO 8802-3**.
- Many variants: 10, 100, 1000 Mbit/s; thick/thin coax, STP/UTP, fiber; segment lengths 200, 500, 1000 m; baseband or modulated carrier.

The book adds the background: Bob Metcalfe had worked with Abramson on ALOHA; with David Boggs he built the first Ethernet at PARC (1976) on a thick coax cable at 3 Mbit/s, named after the "luminiferous ether". Classic Ethernet used **Manchester encoding**; thick Ethernet segments were up to 500 m (100 machines), thin Ethernet 185 m (30 machines); **repeaters** (physical-layer devices that regenerate signals) connect segments; at most 2.5 km between transceivers and at most 4 repeaters on any path, so that the MAC protocol works correctly *(Book, Sec. 4.3.1, pp. 281–282)*.

#### 6.2 The IEEE 802 family (M05-22)
IEEE defined LAN access schemes depending on the physical medium and topology. Common to all is the **MAC sublayer service interface**:
- **connectionless and unreliable**,
- **unicast, multicast and broadcast** addressing,
- the **FCS is checked**.

> [!warning] Figure-only part
> M05-22 contains a figure of the 802 standards family that I could not read. From the book I know the most important surviving members are **802.3** (Ethernet) and **802.11** (wireless LAN) *(Book, Sec. 4.3, p. 280)*; please check the slide for the full picture.

#### 6.3 CSMA/CD frame format (M05-23)

| Field | Preamble | SFD | DA | SA | Length | Payload | PAD | FCS |
|---|---|---|---|---|---|---|---|---|
| **Bytes** | 7 | 1 | 2/6 | 2/6 | 2 | max. 1500 | max. 46 | 4 |

| Field | Purpose |
|---|---|
| **Preamble** | **Bit** synchronization |
| **SFD** (Start of Frame Delimiter) | **Byte** synchronization |
| **DA** | Destination address |
| **SA** | Source address |
| **Length** | Length of the payload |
| **Payload** | Upper-layer frame |
| **PAD** | Fills up a short frame (padding) to the minimum length |
| **FCS** (Frame Check Sequence) | **32-bit CRC** for error detection |

**Book details** *(Book, Sec. 4.3.2, pp. 282–285)*:
- The preamble consists of bytes `10101010`; in the last byte (the SFD) the final two bits are `11`. Manchester-encoded, this gives a 10 MHz square wave for 6.4 µs, which lets the receiver's clock synchronize. The `11` signals "the frame starts now". (The book counts preamble + SFD together as 8 bytes.)
- **DIX Ethernet** has a **Type** field instead of Length (e.g., `0x0800` = IPv4), telling the OS which network-layer protocol gets the frame. **IEEE 802.3** originally used **Length** and moved the type into an extra **LLC** (Logical Link Control) header. Since 1997 both are allowed: a value **≤ 0x600 (1536)** is a length, a value **> 0x600** is a type.
- The 1500-byte maximum was chosen because transceivers had to buffer a whole frame in then-expensive RAM.
- **64 bytes minimum** counts from the destination address to the checksum, inclusive. With 6-byte addresses: $6 + 6 + 2 + 46 + 4 = 64$, which is why the PAD fills the data up to **46 bytes**.
- The FCS is exactly the CRC-32 polynomial from [[L03 - Basic Reliability Concepts]]. It only detects errors; bad frames are dropped.

> [!note] Additional explanation (not from slides or book)
> The slide's "2/6" for the addresses reflects that early IEEE 802.3 also allowed 2-byte (16-bit) addresses; in practice only 6-byte (48-bit) addresses are used. The maximum frame size from DA to FCS is then $6 + 6 + 2 + 1500 + 4 = 1518$ bytes.

#### 6.4 Ethernet MAC addresses (M05-24)
- **Unique addresses:** a **48-bit unicast address** is assigned to each physical adapter. Example: `8:0:2b:e4:b1:2` (i.e., `08:00:2b:e4:b1:02`).
- **Broadcast address:** **all 1s** (`ff:ff:ff:ff:ff:ff`).
- **Multicast address:** **first bit is 1**.

**Receiving rule:** an adapter always **receives all frames** on the medium, but **"accepts"** (passes to its host) only:
- frames addressed to its **own unicast address**,
- frames addressed to the **broadcast address**,
- frames addressed to **any multicast address it has been programmed to accept**.

**Book details** *(Book, Sec. 4.3.2, pp. 282–283; Sec. 4.3.4, p. 290)*:
- The **first transmitted bit** of the destination address is **0 for ordinary (individual) addresses** and **1 for group (multicast) addresses**. Multicast needs group management (which stations belong to the group); broadcast does not.
- Source addresses are **globally unique**. The **first 3 bytes** form the **OUI (Organizationally Unique Identifier)**, assigned by IEEE to a manufacturer; each manufacturer gets a block of $2^{24}$ addresses and assigns the **last 3 bytes** itself before the adapter is sold.
- Most interfaces have a **promiscuous mode** in which all frames are passed to the host, not just those addressed to it (useful for network monitoring, and for eavesdropping on a hub).

> [!note] Additional explanation (not from slides or book): which bit is the "first bit"?
> This is a classic trap. Ethernet transmits each byte **least significant bit first**. So the "first transmitted bit" of an address is the **lowest bit of the first byte** as written in the usual hex notation, *not* the leftmost bit you see.
>
> The structure of the first byte (bit 0 = least significant):
> | Bit of first byte | Name | 0 means | 1 means |
> |---|---|---|---|
> | bit 0 (sent first) | I/G (Individual/Group) | unicast | multicast/group |
> | bit 1 | U/L (Universal/Local) | globally unique (OUI-based) | locally administered |
>
> How to check: write the first byte in binary and look at the **rightmost** bit.
> - `08:00:2b:…` (the slide's example): `0x08 = 0000 1000` → bit 0 = 0 → **unicast**, bit 1 = 0 → globally unique.
> - `33:33:00:00:00:01` (used for IPv6 multicast): `0x33 = 0011 0011` → bit 0 = 1 → **multicast**.
> - `02:00:5e:…`: `0x02 = 0000 0010` → bit 0 = 0 (unicast), bit 1 = 1 → locally administered.
> - `ff:ff:ff:ff:ff:ff`: all bits 1 → broadcast (a special group address).
>
> And remember the two different questions: whether a frame **arrives** at the interface (on a shared medium: always) and whether the adapter **accepts** it (only if the destination matches one of the three rules). For multicast, the address alone is not enough: it also depends on which groups the adapter has been programmed to accept.

#### 6.5 Ethernet technology development (M05-25)
**Initially a shared medium:**
- Implemented as a **hub with UTP** (Unshielded Twisted Pair).
- For higher bandwidths: point-to-point links, half-duplex traffic.
- **Not more than 4 hubs** between any stations in the network; **network diameter max. 500 m**.

**Today a partially shared medium:**
- **Star topology** with non-shared lines per node.
- Sharing only between the incoming and outgoing communication direction (of one line).

Available bandwidths: (10 Mbit/s), 100 Mbit/s, 1000 Mbit/s, 10 Gbit/s, 40/100 Gbit/s.

**Hubs vs. switches** *(Book, Sec. 4.3.4, pp. 288–290)*:

| | **Hub** | **Switch** |
|---|---|---|
| Inside | Connects all wires electrically ("soldered together") | High-speed backplane; forwards a frame **only to the destination port** |
| Collision domain | All stations share **one** collision domain → CSMA/CD needed | **Each port is its own collision domain**; with full-duplex cables collisions are impossible, CSMA/CD not needed |
| Capacity | Fixed total capacity shared by all (like one long cable) | Several frames in parallel; total throughput often an order of magnitude higher |
| Buffering | None | Needed (two inputs may want the same output port) |
| Security | Every station sees all traffic | Better isolation (still encrypt if security matters) |

The move to twisted pair reduced the maximum cable run from the hub to **100 m** (200 m with high-quality Cat 5) but made adding stations and finding cable faults easy *(Book, Sec. 4.3.4, p. 288)*.

---

### 7. Faster Ethernets

#### 7.1 Fast Ethernet – IEEE 802.3u (M05-26)
- **100 Mbit/s** version of Ethernet, still using the **CSMA/CD** algorithm; a later addition to 802.3.
- **10 times faster** than "normal" Ethernet, but also **10 times smaller**: max. about **200 m** between stations.
- Easy upgrade path: simply replace hubs, adapters and driver software.
- **Auto-sensing** of the physical medium (10/100 Mbit/s).
- Works with several physical media. **Media and access method determine the "two" parameters** to vary for reaching higher speeds.

> [!note] Additional explanation (not from slides or book)
> The "two parameters" follow from $L_{\min} \ge 2\tau C$ (Section 5.2): if $C$ grows by 10, either the minimum frame length $L_{\min}$ must grow by 10 or the propagation delay $\tau$ (i.e., the network diameter) must shrink by 10. Fast Ethernet kept the 64-byte frame for compatibility and shrank the diameter (2500 m → about 250 m, the slide's "app. 200 m").

**Book details** *(Book, Sec. 4.3.5, pp. 290–293)*: approved June 1995 as an addendum to 802.3 (to stress backward compatibility). Idea: keep frame formats, interfaces and rules, but reduce the bit time from 100 ns to 10 ns. Only hubs and switches (twisted pair or fiber), no shared coax.

| Name | Cable | Max. segment | Notes |
|---|---|---|---|
| 100Base-T4 | Twisted pair (Cat 3, 4 pairs) | 100 m | Ternary signals, 25 MHz |
| 100Base-TX | Twisted pair (Cat 5, 2 pairs) | 100 m | **4B/5B** at 125 MHz, full duplex |
| 100Base-FX | Fiber (multimode) | 2000 m | Full duplex; too long for a hub → must use a switch |

**Autonegotiation** lets two ends agree on speed and duplex mode; it can cause **duplex mismatch** if only one end negotiates.

#### 7.2 Gigabit Ethernet – IEEE 802.3z (M05-27 to M05-29)
**Marketing vs. theory (M05-27):**
- Marketing: the term "Ethernet" suggests an easy/cheap upgrade and reliability.
- Theory: historically, **CSMA/CD = Ethernet**. If CSMA/CD were used on a shared medium at 1 Gbit/s, a segment could only be **about 20 m** long, so **shared Gigabit Ethernet is not likely**.
- **If CSMA/CD is not used, is it still an Ethernet?** A Gbit/s LAN need not be CSMA/CD-based to be compatible: **only the frame format counts**. What matters is cost, compatibility with existing cabling, and good drivers for popular operating systems.

**Objectives of the 802.3z working group (M05-28):**
- Half- and full-duplex operation at 1000 Mbit/s.
- Comply with the IEEE 802.3 Ethernet frame format.
- Apply the CSMA/CD access method.
- Allow **one repeater per physical collision domain**.
- Address compatibility with Ethernet and Fast Ethernet.

Timeline on the slide: HSSG (High-Speed Study Group) formed 1995 → PAR (Project Authorization Request) approved 1996 → first draft 1997 → standard approved 1998 → products. (CFI = Call for Interest, WG = Working Group.)

**Physical layer (M05-29):**
- Symbols code the MAC data with **8B/10B** (8 bits user data → 10 bits physical data).
- **Code-inherent clock regeneration**: always min. 4 and max. 7 state changes per symbol.
- **Baud rate 1250 Mbaud, bit rate 1000 Mbit/s** ($1000 \cdot 10/8 = 1250$).
- Special **code-group symbols** (always different from data symbols): Carrier Extension, Idle, Start-of-Packet, End-of-Packet, Configuration Marks, Violations.

> [!note] Additional explanation (not from slides or book)
> The special code groups are the "coding violations" framing method from [[L03 - Basic Reliability Concepts]]: 8B/10B has more 10-bit patterns than needed for the 256 data bytes, and some of the unused ones mark frame start/end or idle without any stuffing.

**Book details** *(Book, Sec. 4.3.6, pp. 293–296)*:
- All Gigabit Ethernet configurations use **point-to-point links**: each cable has exactly two devices.
- **Full-duplex mode** (normal, with a switch): no contention possible, **no CSMA/CD**; the cable length is limited only by **signal strength**, not by collision detection.
- **Half-duplex mode** (with a hub): CSMA/CD is required. A 64-byte frame is sent 100 times faster than in classic Ethernet, so the cable must be 100 times shorter: **25 m** (the slide says about 20 m). Two extensions bring it to **200 m**:
  - **Carrier extension:** the hardware pads every frame to **512 bytes** (removed again at the receiver, invisible to software). Downside: 46 bytes of user data in 512 bytes of channel time = **9 %** line efficiency.
  - **Frame bursting:** send several frames concatenated in one transmission (padded only if the burst is below 512 bytes). Much more efficient.
- **Flow control:** at 1 Gbit/s, a receiver busy for just 1 ms may already have up to 1953 frames waiting. Gigabit Ethernet therefore has **PAUSE frames** (type `0x8808`) telling the other end to stop for some time (units of 512 ns, up to 33.6 ms). This is the XON/XOFF idea from [[L03 - Basic Reliability Concepts]] in modern form.
- **Jumbo frames** (up to about 9 KB) are proprietary but widely supported; they reduce the frame rate and per-frame processing.

| Name | Cable | Max. segment | Notes |
|---|---|---|---|
| 1000Base-SX | Multimode fiber, 0.85 µm | 550 m | Cheaper LEDs |
| 1000Base-LX | Single- or multimode fiber, 1.3 µm | 5000 m | Lasers; campus backbones |
| 1000Base-CX | 2 pairs STP | 25 m | Shielded copper |
| 1000Base-T | 4 pairs Cat 5 UTP | 100 m | All 4 pairs in both directions, 5 levels (2 bits/symbol) at 125 Msymbol/s, scrambling + error correction; most popular |

#### 7.3 10-Gigabit Ethernet – IEEE 802.3ae (M05-30, M05-31)
- Keeps the 802.3/Ethernet **frame format**, including minimal and maximal length.
- Keeps the IEEE 802 functional requirements **except for the Hamming distance**.
- Supports **star topologies** with **point-to-point** connections in **full-duplex** mode (IEEE 802.3x).
- **Full duplex shows that the CSMA/CD access scheme has been omitted → "It is definitively not Ethernet anymore!"**
- Note: Gigabit Ethernet was the sort-of **"last real Ethernet technology"**, although only on a minimal basis.

> [!warning] Figure-only slide
> M05-31 (10-Gigabit Ethernet, part 2) contains only a figure. Please look at it on the slide.

**Book details** *(Book, Sec. 4.3.7, pp. 296–297)*: used in data centers, exchanges and metropolitan networks; all versions are full-duplex only; autonegotiation falls back to the highest common speed. Fiber versions scramble and use **64B/66B** coding (less overhead than 8B/10B).

| Name | Cable | Max. segment |
|---|---|---|
| 10GBase-SR | Multimode fiber (0.85 µm) | up to 300 m |
| 10GBase-LR | Single-mode fiber (1.3 µm) | 10 km |
| 10GBase-ER | Single-mode fiber (1.5 µm) | 40 km |
| 10GBase-CX4 | 4 pairs twinax | 15 m |
| 10GBase-T | 4 pairs Cat 6a UTP | 100 m (2500 Mbit/s per pair, 16 levels, LDPC) |

#### 7.4 40 and 100 Gigabit Ethernet (M05-32)
- Goal: extend IEEE 802.3 to these speeds while maintaining maximum compatibility with the installed base, previous R&D investment and the principles of network operation and management; support the distances required by the intended applications.
- IEEE task forces: **P802.3bj** (100 Gbit/s backplane and copper cable, approved 06/2014), **P802.3bm** (40 and 100 Gbit/s fiber optic, approved 02/2015), **P802.3db** (100 Gbit/s over one pair of multimode fiber, at least 50 m, started 07/2020).

#### 7.5 Summary: how Ethernet changed

| | Classic | Fast | Gigabit | 10 Gigabit and up |
|---|---|---|---|---|
| Standard | 802.3 | 802.3u | 802.3z / 802.3ab | 802.3ae, … |
| Rate | 10 Mbit/s | 100 Mbit/s | 1000 Mbit/s | 10/40/100 Gbit/s |
| Line code | Manchester | 4B/5B (TX) | 8B/10B (SX/LX/CX) | 64B/66B (fiber) |
| Topology | Bus / hub | Hub or switch | Point-to-point (mostly switch) | Point-to-point, switch |
| Duplex | Half | Half or full | Half or full | **Full only** |
| CSMA/CD | Yes | Yes (half duplex) | Only half duplex (rare) | **No** |
| What stays the same | Frame format, 48-bit addresses, min./max. frame size |

**Why Ethernet survived** *(Book, Sec. 4.3.8, pp. 298–299)*: it is simple (→ reliable, cheap, easy to maintain), fits connectionless IP perfectly, and evolved without forcing software changes or immediate rewiring. Faster competitors (ATM, FDDI, Fibre Channel) were incompatible and complex; Ethernet caught up by borrowing their technology (4B/5B from FDDI, 8B/10B from Fibre Channel). The book's lesson: **KISS** (Keep It Simple, Stupid).

---

### 8. Token Ring and FDDI

#### 8.1 Token ring networks (M05-33)
**An alternative sharing concept** (reservation-based instead of contention-based):
- Frames flow in **one direction**: from upstream to downstream.
- A special bit pattern, the **token**, rotates around the ring.
- A host must **capture the token** before it is allowed to transmit.
- A host **releases the token** after it is done transmitting:
  - **immediate release**, or
  - **delayed release**.
- The sender **removes its own frame** when it comes back around the ring.
- Stations get a **round-robin** type of service.

**Examples:** IBM 4 Mbit/s Token Ring; 16 Mbit/s **IEEE 802.5** (Token Ring); 100 Mbit/s **FDDI** (Fiber Distributed Data Interface).

```mermaid
sequenceDiagram
    participant A as Station A
    participant B as Station B
    participant C as Station C
    participant D as Station D
    Note over A: has data, captures token
    A->>B: data frame (dest C)
    B->>C: forwards frame
    Note over C: copies frame (it is the destination)
    C->>D: forwards frame
    D->>A: frame comes back
    Note over A: removes its own frame
    A->>B: releases token
    Note over B: may now capture the token
```

> [!note] Additional explanation (not from slides or book): immediate vs. delayed release
> - **Delayed release:** the sender puts the token back on the ring only after its own frame has come all the way around. Only one frame is ever on the ring; simple, but on a long ring the ring stays partly idle while the frame circulates.
> - **Immediate (early) release:** the sender emits the token right after the last bit of its frame. The next station can already start while the first frame is still travelling, so a large ring can carry several frames at once. FDDI works this way.

**Book view** *(Book, Sec. 4.2.3, pp. 269–272)*: token passing is a **collision-free** protocol. The token represents permission to send. Unlike the **bit-map** reservation protocol (each of $N$ stations announces its wish to send in its own contention slot, then they send in numerical order), all positions in a ring are equivalent, so there is **no bias** for low- or high-numbered stations. A physical ring is not even necessary: **token bus** passes the token along a bus in a predefined order. After sending, a station must wait for all other stations to pass the token and send one frame each. Token rings kept coming back: IEEE 802.5 (1980s), FDDI (1990s, beaten by switched Ethernet), RPR (Resilient Packet Ring, IEEE 802.17, 2000s).

> [!note] Additional explanation (not from slides or book): contention vs. token passing
> | | CSMA/CD (contention) | Token ring (reservation) |
> |---|---|---|
> | Low load | Very low delay: send immediately | Must wait for the token (up to one rotation) |
> | High load | Many collisions, efficiency drops (worse with large β) | No collisions, efficiency approaches 100 % |
> | Worst-case access time | Unbounded (random backoff, may even give up after 16 tries) | **Bounded** (at most one rotation with all others sending) → good for real-time traffic |
> | Robustness | No central state, a broken station does not matter | Lost or duplicated token must be handled (token management) |
> | Complexity | Simple | More complex (token handling, ring maintenance) |
>
> The book makes the same general point: contention is preferable at light load (low delay), collision-free protocols at high load (fixed overhead) *(Book, Sec. 4.2.4, p. 274)*.

#### 8.2 FDDI (M05-34)
**Key physical properties:**
- **Dual rings**; hosts are single or dual attached.
- Each station imposes a **delay** (e.g., 50 ns).
- Maximum of **500 stations**.
- Upper limit of **100 km** (i.e., 200 km of fiber for the two rings).
- Uses **4B/5B** encoding.
- Can also be implemented over copper (**CDDI**).

> [!note] Additional explanation (not from slides or book)
> The dual ring gives fault tolerance: the two rings run in opposite directions. If a cable breaks or a station fails, the neighboring stations connect the two rings into one longer ring that bypasses the fault ("wrapping"). That is why the 100 km ring needs 200 km of fiber.

#### 8.3 FDDI access algorithm: timed token (M05-35)
- **Token Holding Time (THT):** upper limit on how long a station may hold the token.
- **Token Rotation Time (TRT):** how long the token needs to traverse the ring:

$$\text{TRT} \le \text{Active\_Nodes} \cdot \text{THT} + \text{Ring\_Latency}$$

- **Target Token Rotation Time (TTRT):** the agreed-upon upper bound on TRT.
  - Each node **measures TRT** between successive arrivals of the token.
  - If measured **TRT > TTRT**: the token is **late** → don't send data.
  - If measured **TRT < TTRT**: the token is **early** → OK to send data.
- **Worst case: 2 × TTRT** between seeing the token.

> [!note] Additional explanation (not from slides or book): worked example and why 2 × TTRT
> **Example:** 10 active nodes, THT = 1 ms, ring latency = 0.5 ms → $\text{TRT} \le 10 \cdot 1 + 0.5 = 10.5$ ms.
> If TTRT is agreed as 8 ms and a node measures 9 ms since it last saw the token, the token is late: the node passes it on without sending (asynchronous) data, which helps the ring catch up.
> **Why 2 × TTRT in the worst case:** a node decides whether it may send only when the token arrives. Suppose the token arrives early everywhere, so in one rotation every node sends as much as it may; this rotation can then take up to about TTRT *longer* than planned. In the following rotation, the token is late everywhere and nobody sends, so it comes around quickly. Overall a node never waits more than about 2 × TTRT, which gives a **guaranteed upper bound** on the access delay, something CSMA/CD cannot offer.

#### 8.4 Token management (M05-36)
**Cases of lost tokens:**
- no token when the ring is initialized,
- a bit error corrupts the token pattern,
- the node holding the token crashes.

**Generating a new token (and agreeing on TTRT):**
- Executed when a node **joins the ring** or **suspects a failure**.
- Each node sends a special **claim frame** that includes the node's **bid for the TTRT**.
- When a node receives a claim frame, it **updates the bid and forwards** it.
- If a claim frame makes it **all the way around the ring**:
  - this bid was the **lowest**,
  - everyone knows the TTRT,
  - this host **inserts the new token**.

> [!note] Additional explanation (not from slides or book)
> Why the lowest bid? Each node bids the TTRT it needs (a node with real-time traffic needs a short rotation time). Choosing the minimum satisfies the most demanding node. A node that receives a claim frame with a lower bid than its own forwards it (its own bid has lost); a claim frame with a higher bid is replaced by the node's own lower bid. Only the frame with the overall lowest bid survives a full round, so exactly one node, the "winner", creates the token. This is a small distributed election, an idea that comes back in the distributed systems part of the course.

#### 8.5 FDDI frame format (M05-37)

| Field | SoF | Control | DA | SA | Payload | CRC | EoF | Status |
|---|---|---|---|---|---|---|---|---|
| **Bytes** | 1 | 1 | 6 | 6 | N | 4 | 1 | 6 (as on slide) |

- **Control field:**
  - 1st bit: **asynchronous (0)** vs. **synchronous (1)** data,
  - 2nd bit: **16-bit (0)** vs. **48-bit (1)** addresses,
  - last 6 bits: **de-multiplexing key**, including reserved patterns for the **token** and the **claim frame**.
- **Status field** (from the receiver back to the sender, filled in as the frame passes):
  - error in frame,
  - address recognized,
  - frame accepted (flow control).

> [!warning] Check the Status field length
> The text extraction of slide M05-37 shows "6" under the Status field. Other textbook versions of the FDDI frame give 24 bits (3 bytes) for the status. Please check the slide.

> [!note] Additional explanation (not from slides or book)
> The Status field shows a nice property of rings: because the frame comes back to its sender, the receiver can mark "address recognized" and "frame copied" in it on the way. The sender thus gets a kind of acknowledgement for free, without any separate ACK frame. Ethernet has nothing comparable.

---

## Connections
- **Builds on [[L02 - Basic Concepts - Links, Multiplexing, Physical Media and Modulation]]:** TDM/FDM as *static* sharing (shown here to be inefficient for bursty traffic), propagation delay and transmission time (which give $\beta$ and the minimum frame length), twisted pair/coax/fiber as Ethernet media, and the line codes Manchester, 4B/5B and 8B/10B used by the different Ethernet generations.
- **Builds on [[L03 - Basic Reliability Concepts]]:** framing (preamble/SFD, length field, coding violations in 8B/10B), the CRC-32 that is Ethernet's FCS, the decision to have no ACKs on wired Ethernet, and flow control (Gigabit Ethernet's PAUSE frames work like XON/XOFF).
- **Builds on [[L01 - Networks, Architectures, Services, and Protocols]]:** the MAC sublayer offers a connectionless, unreliable service; IEEE 802 as a standardization body; LAN as a network class.
- **Prepares for:** link-layer switching (learning bridges, spanning tree, VLANs), wireless LANs (802.11 and why CSMA/CD does not work over radio), and the network layer, where IP runs on top of exactly this connectionless Ethernet service. The claim-frame election in FDDI is an early example of a distributed agreement problem.

---

## Check Your Understanding

> [!question]- 1. A shared CSMA/CD network runs at 100 Mbit/s over cable with signal speed $2 \cdot 10^8$ m/s. Its maximum distance between two stations is 1 km. What is the minimum frame length, and what would happen if a station sent a shorter frame?
> One-way propagation delay: $\tau = 1000 / (2 \cdot 10^8) = 5\ \mu s$, round trip $2\tau = 10\ \mu s$.
> $L_{\min} = 2\tau \cdot C = 10 \cdot 10^{-6} \cdot 10^8 = 1000$ bits (125 bytes).
> With a shorter frame, the sender could finish transmitting before the news of a collision at the far end reaches it. It would then stop listening and believe the frame was delivered, although it was destroyed. Since Ethernet has no ACKs, the loss would only be noticed (if at all) by a higher layer much later. (Real Fast Ethernet keeps 512 bits and limits the diameter instead.)

> [!question]- 2. Why must the waiting time after a collision be random, and why does Ethernet make the interval grow exponentially instead of using one fixed interval?
> If both colliding stations waited the same fixed time, they would retry at the same moment and collide again, forever ("lockstep"). Randomness breaks the symmetry.
> The size of the interval is a trade-off: a small interval (0–1 slots) gives low delay if only 2 stations collide, but with 100 stations it would take an enormous number of rounds until exactly one picks the smallest value. A large interval (0–1023) separates many stations well but wastes hundreds of slots when only 2 collide. Since a station does not know how many others are competing, it starts small and doubles the interval after each collision: repeated collisions are evidence that many stations compete. This adapts the interval to the actual load.

> [!question]- 3. Compute the throughput of pure and slotted ALOHA at an offered load of $G = 0.5$ and $G = 2$. What do the numbers tell you about operating such a system under high load?
> Pure: $S = Ge^{-2G}$. At $G = 0.5$: $0.5 e^{-1} \approx 0.184$ (its maximum). At $G = 2$: $2e^{-4} \approx 0.037$.
> Slotted: $S = Ge^{-G}$. At $G = 0.5$: $0.5 e^{-0.5} \approx 0.303$. At $G = 2$: $2 e^{-2} \approx 0.271$.
> Beyond the optimum, more attempts produce *less* throughput: collisions cause retransmissions, which raise $G$ further and cause even more collisions. Pure ALOHA collapses particularly fast because of its doubled vulnerability interval. A real system therefore has to keep the retransmission rate under control (e.g., by backing off more when collisions are frequent), otherwise it can get stuck in an overloaded state.

> [!question]- 4. In your own words: why do 1-persistent CSMA stations collide so often right after a busy period, and how do non-persistent and p-persistent CSMA reduce this?
> With 1-persistent CSMA, every station that became ready while the medium was busy waits for the end of the transmission and then sends immediately. If two or more were waiting, they all start at the same instant and collide with certainty. Non-persistent CSMA does not keep watching the busy channel; each waiting station re-checks after its own random time, so their attempts are spread out (at the cost of sometimes leaving the channel idle). p-persistent CSMA lets each waiting station send in a free slot only with probability $p$, so with $k$ waiting stations the expected number that start in the same slot is $kp$ instead of $k$.

> [!question]- 5. An adapter has a unicast address and has been programmed to accept one multicast group. For each of these destination addresses, explain how you would decide whether it accepts the frame: (a) its own address, (b) `ff:ff:ff:ff:ff:ff`, (c) another unicast address, (d) a multicast address of a different group. What extra information do you need in case (d)?
> The adapter sees all frames on a shared medium; the question is only what it passes up.
> (a) Own unicast address → accepted.
> (b) Broadcast (all 1s) → accepted by every station.
> (c) Another unicast address → received at the interface but not accepted (unless in promiscuous mode).
> (d) To recognize it as multicast, check the I/G bit: the least significant bit of the first byte (the first transmitted bit) must be 1. Whether it is accepted depends on the adapter's internal list of programmed multicast groups; the address alone does not decide it. Since this group is not in the list, it is not accepted.

> [!question]- 6. Explain why "speed × distance" is the enemy of CSMA/CD. Use β to argue why Gigabit Ethernet needed carrier extension in half-duplex mode and why full-duplex switched Ethernet escapes the problem completely.
> Collisions can only happen during the first $\tau$ of a transmission, and detection takes up to $2\tau$. Measured in frame times, this is $\beta = \tau C / L$. Higher speed $C$ or a longer cable (larger $\tau$) makes $\beta$ larger: a larger part of each frame is "at risk", and the minimum frame must be longer to guarantee detection. At 1 Gbit/s, a 64-byte frame lasts only 0.512 µs, which limits the network to about 25 m (book). Carrier extension pads frames to 512 bytes in time, restoring a reasonable $2\tau$ budget (about 200 m), but wastes up to 91 % of the line for short frames.
> In full-duplex switched Ethernet, every cable connects exactly two devices and each direction has its own channel. Nobody shares a medium, so there are no collisions, and CSMA/CD (with its $\beta$ problem) is not needed at all. Cable length is then limited only by signal quality.

> [!question]- 7. An FDDI ring has 20 active nodes, a THT of 2 ms and a ring latency of 1 ms. Give the upper bound on the token rotation time. Why does FDDI additionally need the TTRT rule, and what does a node do if it measures a TRT larger than the TTRT?
> $\text{TRT} \le 20 \cdot 2 + 1 = 41$ ms.
> The THT alone only limits each node individually; if all nodes use their full THT, the rotation becomes long and time-critical traffic suffers. The TTRT is an agreed target for the whole ring: each node measures the time since it last saw the token. If the measured TRT is greater than the TTRT, the token is late, so the node does not send (asynchronous) data and passes the token on immediately. This lets the ring catch up, and it guarantees that a node waits at most about 2 × TTRT for the token.

> [!question]- 8. Compare a token ring and CSMA/CD for (a) a few stations sending rarely, (b) many stations with constant heavy traffic, (c) an application that needs a guaranteed maximum access delay.
> (a) CSMA/CD is better: a station can send immediately on an idle medium, while on a token ring it must wait until the token comes around.
> (b) Token ring is better: no collisions, the token overhead is shared over many frames, and efficiency approaches 100 %. CSMA/CD loses capacity to contention periods and repeated collisions.
> (c) Token ring (especially FDDI with TTRT): the maximum waiting time is bounded (about 2 × TTRT). CSMA/CD gives only probabilistic access: in the worst case a station keeps colliding and gives up after 16 attempts.

---

## Flashcards
#flashcards/cnds

What is the channel allocation problem?::How to allocate a single broadcast channel among competing users.

What does MAC stand for, and where is the MAC sublayer?::Medium Access Control; the bottom part of the data link layer.

Why is static channel division (FDM/TDM) inefficient for computer traffic?::Data traffic is bursty; the share of a quiet user is wasted, and the mean delay becomes N times worse (T_N = N·T).

Name an example of pre-allocation of a shared medium.::Synchronous TDMA (Time Division Multiple Access).

Name an example of a cell-based (constant frame length) approach.::ATM (Asynchronous Transfer Mode).

Which LAN uses random access/contention with variable frame lengths?::Ethernet.

Which LAN uses reservation with variable frame lengths?::Token Ring.

How is media access in LANs typically characterized?::Distributed, on-demand, variable frame length.

Which IEEE standards family covers LANs?::IEEE 802.x.

What are the three media states in contention-based access?::Free, busy, contended.

Why can a station not determine the true media state from local observation?::Electromagnetic waves travel with limited speed, so another station's transmission may not have arrived yet.

Where and when was ALOHA developed?::University of Hawaii, 1970 (AlohaNet, radio network).

How does pure ALOHA decide when to send?::It sends whenever it has data, without checking the medium or coordinating.

What does an ALOHA sender do if no ACK arrives within t > RTT?::Wait a random time and retransmit.

Why must the retry delay in ALOHA be random?::Otherwise the same frames would collide again and again in lockstep.

What is the vulnerability interval of pure ALOHA?::2m (two frame times: from t0 − m to t0 + m).

What is the vulnerability interval of slotted ALOHA?::m (one frame time/slot).

Throughput formula of pure ALOHA?::S = G·e^(−2G).

Throughput formula of slotted ALOHA?::S = G·e^(−G).

Maximum throughput of pure ALOHA, and at which G?::1/(2e) ≈ 18.4 % at G = 0.5.

Maximum throughput of slotted ALOHA, and at which G?::1/e ≈ 36.8 % at G = 1.

In the ALOHA formulas, what are G and S?::G = attempts (offered load) per packet time; S = throughput per packet time.

What does slotted ALOHA require that pure ALOHA does not?::Synchronized slot boundaries (a common clock).

What does CSMA stand for?::Carrier Sense Multiple Access.

What is the core idea of CSMA?::Check whether the medium is free before sending.

1-persistent CSMA: what happens if the channel is busy?::Wait until it is free, then send immediately (with probability 1).

Non-persistent CSMA: what happens if the channel is busy?::Wait a random time, then sense again; send if free.

p-persistent CSMA: what happens if the channel is free?::Send with probability p (otherwise defer to the next slot).

Why does 1-persistent CSMA cause collisions after a busy period?::All stations waiting for the end of the transmission start sending at the same moment.

What does CSMA/CD add to CSMA?::Listening while sending; abort and send a jam signal as soon as a collision is detected.

What is the jamming signal for?::It makes sure every station knows that the channel is in a collision state.

Within what time can a sender be sure it has seized a CSMA/CD channel?::2τ (twice the maximum propagation delay).

Formula for the CSMA/CD minimum frame length?::L_min ≥ 2τ · C.

Minimum Ethernet frame length?::64 bytes (512 bits), from destination address to FCS.

Ethernet slot time at 10 Mbit/s?::51.2 µs (512 bit times).

Maximum Ethernet payload?::1500 bytes.

Minimum Ethernet payload (without padding)?::46 bytes.

Which CSMA variant does Ethernet use?::1-persistent CSMA/CD.

How long is the jam in Ethernet according to the slides?::512 bits (the book says a 48-bit noise burst).

Binary exponential backoff: range after the i-th collision?::Random number of slots between 0 and 2^i − 1.

After how many attempts does Ethernet give up?::16.

After how many collisions does the backoff interval stop growing (book)?::10 (frozen at 0–1023 slots).

Does classic Ethernet use acknowledgements?::No; errors are detected by the CRC and recovered by higher layers.

What is β in CSMA performance, and which value is good?::β = τ/m = τ·C/L (propagation delay in frame times); β ≤ 0.01 for good performance.

Who developed Ethernet's principles?::Xerox PARC (Palo Alto Research Center).

What is the DIX standard?::The 1978 Ethernet industry standard by DEC, Intel and Xerox.

Under which standards is Ethernet standardized?::IEEE 802.3 and ISO 8802-3.

What kind of service does the IEEE 802 MAC sublayer provide?::Connectionless, unreliable, with unicast, multicast and broadcast addressing; FCS checked.

List the fields of the CSMA/CD (802.3) frame.::Preamble (7), SFD (1), DA (6), SA (6), Length (2), Payload (≤ 1500), PAD (≤ 46), FCS (4).

What is the purpose of the preamble?::Bit synchronization.

What is the purpose of the SFD?::Byte synchronization (Start of Frame Delimiter).

What is the Ethernet FCS?::A 32-bit CRC (Frame Check Sequence).

How is a Type vs. Length value in the Ethernet header distinguished?::≤ 0x600 (1536) = length, > 0x600 = type (e.g., 0x0800 = IPv4).

How long is an Ethernet MAC address?::48 bits (6 bytes).

What is the Ethernet broadcast address?::All 1s (ff:ff:ff:ff:ff:ff).

How is an Ethernet multicast address recognized?::The first (transmitted) bit is 1, i.e., the least significant bit of the first byte.

Which frames does an Ethernet adapter accept?::Frames to its own unicast address, to the broadcast address, and to multicast addresses it has been programmed to accept.

What is the OUI?::Organizationally Unique Identifier: the first 3 bytes of a MAC address, assigned by IEEE to a manufacturer.

How many addresses does one OUI block contain?::2^24 (about 16.7 million).

What is promiscuous mode?::A mode in which the interface passes all frames to the host, not only those addressed to it.

Max. number of hubs between stations in hub-based Ethernet (slides)?::4 hubs, network diameter max. 500 m.

What is the difference between a hub and a switch regarding collision domains?::A hub forms one shared collision domain; on a switch each port is its own collision domain.

Max. cable length from station to hub/switch over twisted pair?::100 m.

Which standard is Fast Ethernet?::IEEE 802.3u (100 Mbit/s).

Max. distance between stations in Fast Ethernet (slides)?::About 200 m (10 times smaller than classic Ethernet).

Which line code does 100Base-TX use?::4B/5B at 125 MHz.

Which standard is Gigabit Ethernet (slides)?::IEEE 802.3z.

Which line code does Gigabit Ethernet (SX/LX/CX) use?::8B/10B.

Baud rate and bit rate of Gigabit Ethernet (8B/10B)?::1250 Mbaud, 1000 Mbit/s.

Max. size of a shared CSMA/CD Gigabit Ethernet segment?::Roughly 20 m (slides) / 25 m (book).

What is carrier extension?::Hardware padding of short frames to 512 bytes so CSMA/CD works over 200 m in half-duplex Gigabit Ethernet.

What is frame bursting?::Sending several concatenated frames in one transmission (half-duplex Gigabit Ethernet).

What do Gigabit Ethernet PAUSE frames do?::They tell the other end to stop sending for some time (flow control, type 0x8808).

Which standard is 10-Gigabit Ethernet?::IEEE 802.3ae.

Does 10-Gigabit Ethernet use CSMA/CD?::No, full duplex only.

What remains the same across all Ethernet generations?::The frame format (including min./max. frame length) and 48-bit addressing.

Which line code do 10GbE fiber versions use?::64B/66B.

In which direction do frames flow in a token ring?::One direction, from upstream to downstream.

What must a token ring host do before transmitting?::Capture the token.

Who removes a frame from a token ring?::The sender, when the frame comes back.

What two token release variants exist?::Immediate release and delayed release.

What kind of service do token ring stations get?::Round-robin.

Name three token ring examples.::IBM 4 Mbit/s Token Ring, IEEE 802.5 (16 Mbit/s), FDDI (100 Mbit/s).

What does FDDI stand for?::Fiber Distributed Data Interface.

Key physical properties of FDDI?::Dual rings, single/dual attached hosts, max. 500 stations, max. 100 km (200 km fiber), 4B/5B, copper version CDDI.

What is THT?::Token Holding Time: upper limit on how long a station may hold the token.

What is TRT, and what is its upper bound?::Token Rotation Time; TRT ≤ Active_Nodes · THT + Ring_Latency.

What is TTRT?::Target Token Rotation Time: the agreed-upon upper bound on TRT.

What does an FDDI node do if measured TRT > TTRT?::The token is late, so it does not send data.

Worst-case time between seeing the token in FDDI?::2 × TTRT.

Name three causes of a lost token.::No token at ring initialization; bit error corrupts the token; the node holding the token crashes.

How is the TTRT agreed on in FDDI?::Each node sends a claim frame with its TTRT bid; the bid whose claim frame makes it around the ring is the lowest and becomes the TTRT; that host inserts the new token.

What does the first bit of the FDDI control field indicate?::Asynchronous (0) vs. synchronous (1) data.

What information does the FDDI status field carry?::Error in frame, address recognized, frame accepted (flow control).
