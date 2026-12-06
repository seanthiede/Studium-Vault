---
course: CNDS
week: 3
sources:
  - "[[M04-1up.pdf]]"
  - "Book, Sec. 2.5.1, 3.1, 3.2, 3.3, 3.4, 3.5.1, 6.2.4"
tags: [cnds]
---

# L03 – Basic Reliability Concepts

## Overview
Week 3 (module M04, "Basic Reliability Concepts") asks how communication can be made **reliable** even though every physical medium makes errors. The physical layer from [[L02 - Basic Concepts - Links, Multiplexing, Physical Media and Modulation]] only delivers a raw, error-prone bit stream. This week builds the tools that turn it into a dependable service, working upward from layer 1 to layer 4: **link encoding** (how bits become signals so the receiver can recover the clock), **framing** (how the receiver finds where a frame starts and ends, including bit and character stuffing), **flow control** (how a fast sender is kept from overrunning a slow receiver: XON/XOFF, stop-and-wait, sliding windows, credits, rate-based pacing) and **error control** (sequence numbers, acknowledgements, retransmission strategies, parity, CRC and forward error correction). These mechanisms come back in almost every protocol later in the course (Ethernet's CRC, TCP's sliding window and window field), so understanding *why* they are designed this way pays off many times.

> [!info] No exercise sheet this week
> There was no exercise sheet for Week 03. I used the lecture objectives instead to decide where to go deeper ("reliable … especially with a guarantee", "options on layers 1 and 2", "flow and error control on layers 2 to 4"). Calculation-heavy topics (CRC, window sizing, link utilization, FEC decoding) get extra worked examples.

> [!warning] Figure-only slides
> Several slides are mostly drawings (M04-5 line-code waveforms, M04-9 character stuffing, M04-13 IRQ timeline, M04-15 to 18 sliding-window timelines, M04-19/20 jumping window). I could only read their text, not the figures themselves. Where I reconstructed what a figure shows, this is marked. Please compare those parts with the slides.

---

## Key Concepts

### 1. Objectives and the big picture

The lecture names three objectives (M04-2):
- Make communication **reliable**: no lost data, errors detected, ideally *with a guarantee*.
- Understand the basic options on **layers 1 and 2**.
- Get an overview of **flow and error control on layers 2 to 4**.

Topics: reliable transmission, link encoding, framing, flow control, error control.

The data link layer has three main jobs: give the network layer a well-defined service interface, deal with transmission errors, and regulate the data flow so slow receivers are not swamped by fast senders. To do this it wraps each network-layer **packet** into a **frame** (header + payload + trailer) *(Book, Sec. 3.1, p. 194)*.

#### Which service can the link layer offer? *(Book, Sec. 3.1.1, pp. 195–196)*

| Service | What happens | When it makes sense | Example |
|---|---|---|---|
| **Unacknowledged connectionless** | Frames are sent independently. No ACKs, no recovery of lost frames | Very low error rate (recovery left to higher layers); real-time traffic where late data is worse than bad data | Ethernet |
| **Acknowledged connectionless** | No connection, but every frame is acknowledged individually; resend on timeout | Unreliable channels | 802.11 (WiFi) |
| **Acknowledged connection-oriented** | Connection setup → numbered frames → release. Every frame arrives **exactly once and in order** ("reliable bit stream") | Long, unreliable links (satellite, long-distance circuits) | HDLC |

The book stresses that ACKs at the link layer are **an optimization, never a requirement**: the network or transport layer could always retransmit end to end. But a big packet split into 10 frames, of which 2 get lost on average, would almost never get through if only the whole packet could be repeated. Repeating single frames on the link fixes errors faster *(Book, Sec. 3.1.1, p. 196)*.

---

### 2. Link encoding (Layer 1)

#### 2.1 What a link encoding must take into account (M04-3)
- **Physical characteristics:** digital transmission capacity, energy level, noise level, error resilience (single bit errors vs. burst errors).
- **Timing characteristics:** can the receiver **recover the clock** from the signal?
- **Transparency:** will *every* bit pattern arrive correctly? Problem cases are long runs of consecutive 1s or 0s, and **baseline wander** (drift of the signal reference).

**Baseline wander** explained by the book: a receiver often uses the *average* of the received signal as its decision threshold between 0 and 1. If the signal is unbalanced (e.g., many 1s in a row), this average drifts away from the true decision level, so more symbols are decoded wrongly *(Book, Sec. 2.5.1, p. 129)*.

#### 2.2 The encoding chain (M04-4)

```mermaid
flowchart LR
    S[Source] --> AD[A/D converter] --> SC[Source coding] --> CC[Channel coding] --> LC[Cable / link coding] --> M[Medium]
```

| Stage | Purpose | Examples |
|---|---|---|
| **Source coding** | Remove redundancy (lossless or lossy) | Entropy coding (run length, Huffman); source coding (prediction, transformation with FFT/DCT); hybrid (JPEG, MPEG, H.263) |
| **Channel coding** | *Add* controlled redundancy to detect and correct errors | Parity, CRC, FEC (Section 5 of this note) |
| **Cable/link coding** | Assign bits to physical signals | NRZ, NRZI, Manchester, … |

FFT = Fast Fourier Transformation, DCT = Discrete Cosine Transformation, JPEG/MPEG = Joint Photographic / Motion Picture Experts Group.

> [!note] Additional explanation (not from slides or book)
> Source coding and channel coding pull in opposite directions: source coding removes redundancy to make the data small, channel coding adds redundancy back so errors can be found. This is not a contradiction. Natural redundancy (e.g., in text or images) is unstructured and useless for error detection. Channel-coding redundancy is *structured*, so the receiver knows exactly which patterns are legal.

#### 2.3 Baseband line codes (M04-5)
The slide shows link encoding methods in baseband (layer 1); the footnote names NRZ and NRZI. Since the waveforms are a figure, the following comes from the book, which describes the same family of codes (see also the short table in [[L02 - Basic Concepts - Links, Multiplexing, Physical Media and Modulation]], Sec. 11.4).

**Line code** = a scheme that maps bits to signal levels so that the result meets engineering goals: bandwidth efficiency, clock recovery and DC balance *(Book, Sec. 2.5.1, p. 126)*.

| Code | Rule | Clock recovery | Bandwidth / overhead | Used in |
|---|---|---|---|---|
| **NRZ** (Non-Return-to-Zero) | 1 = high level, 0 = low level ("the signal follows the data") | Bad: long runs of 0s *or* 1s give no transitions ("15 zeros look much like 16 zeros") | Needs at least $B/2$ Hz for $B$ bit/s (Nyquist) | Basis for others |
| **NRZI** (NRZ Inverted) | 1 = transition, 0 = no transition | Long runs of 1s are fine, long runs of 0s still a problem | Same as NRZ | USB |
| **Manchester** | Clock XOR data: a transition in the **middle of every bit**. 0 = low→high, 1 = high→low | Excellent: self-clocking | **Twice** the bandwidth of NRZ (100 % overhead) | Classic Ethernet |
| **Bipolar / AMI** (Alternate Mark Inversion) | 0 = 0 V; 1 = alternately +V and −V | Runs of 1s fine | Balanced (no DC), adds a third level | Telephone networks |
| **4B/5B** | Every 4 data bits → 5-bit codeword, never more than 3 zeros in a row | Good (combined with NRZI) | 25 % overhead | Fast Ethernet etc. |
| **8B/10B** | 8 bits → 10 bits, chosen to keep the signal balanced (disparity ≤ 2) | ≤ 5 equal bits in a row | 25 % overhead (80 % efficient) | Gigabit Ethernet |
| **Scrambling** | XOR data with a pseudorandom sequence, receiver XORs again | Very likely (not guaranteed) many transitions | No overhead | SONET |

*(Book, Sec. 2.5.1, pp. 125–130)*

Key points from the book:
- **Why Manchester works:** the clock signal makes a transition in every bit time. XORing the clock with the data level gives low→high for 0 and high→low for 1, so no separate clock line is needed. The cost is double bandwidth *(Book, Sec. 2.5.1, p. 127)*.
- **4B/5B bonus:** 16 of the 32 five-bit patterns are unused. Some of them serve as control signals, e.g., `11111` = idle line, `11000` = start of frame *(Book, Sec. 2.5.1, p. 128)*. This is the basis for framing by "coding violations" (Section 3.2).
- **Scrambling risk:** scrambling does not *guarantee* transitions. If the data equal the pseudorandom sequence, the result is all 0s. Early IP-over-SONET standards had this flaw: users could send "killer packets" that caused long runs of 0s and made links fail *(Book, Sec. 2.5.1, p. 129)*.
- **Balanced signals** have no DC component. This matters because coax cables, transformers and capacitive coupling block DC, so energy in the DC component is wasted *(Book, Sec. 2.5.1, p. 129)*.

> [!note] Additional explanation (not from slides or book): worked example
> Bit stream `1 0 1 1 0 0 0 1`, H = high, L = low, NRZI starting low, Manchester as in the book (0 = L→H, 1 = H→L):
>
> | Bit | 1 | 0 | 1 | 1 | 0 | 0 | 0 | 1 |
> |---|---|---|---|---|---|---|---|---|
> | NRZ | H | L | H | H | L | L | L | H |
> | NRZI | H | H | L | H | H | H | H | L |
> | Manchester | H→L | L→H | H→L | H→L | L→H | L→H | L→H | H→L |
> | AMI | + | 0 | − | + | 0 | 0 | 0 | − |
>
> In NRZ and NRZI, the run `0 0 0` has no transition (NRZI: 0 = "no change"), so the receiver must rely on its own clock there. Manchester has a transition in every bit. Note that the Manchester convention differs between sources (IEEE 802.3 uses the opposite assignment), so always check which convention a task uses.

---

### 3. Framing (Layer 2)

#### 3.1 Why frames? (M04-6)
**Frame** = the unit of processing on a link between sender and receiver. Frames simplify storage management and operations on the bit stream. In general a frame is the same idea as a packet (the slide writes "Frame ≈ packet"), just on layer 2. The receiver sees only a continuous bit/byte stream and has to find the frame boundaries itself.

The book explains why framing is the basis of error control: the physical layer does not guarantee an error-free bit stream. Bits may be flipped, and the number of received bits may even be smaller or larger than the number sent. The link layer therefore splits the stream into frames and computes a **checksum** per frame. Only for a delimited frame can the receiver recompute the checksum and decide "correct or not" *(Book, Sec. 3.1.2, p. 197)*.

#### 3.2 Framing approaches (M04-7)

| Approach (slides) | Idea | Notes |
|---|---|---|
| **Sentinel-based** | A special bit or character pattern marks the start/end of a frame | Needs **stuffing** so that data never looks like the sentinel (3.3, 3.4) |
| **Counter-based** | The header contains the payload length | Fragile: if the count is damaged, the receiver loses synchronization |
| **Clock-based** | Each frame has a fixed duration of **125 µs** | Used in telephony: PDH (Plesiochronous Digital Hierarchy), SONET (Synchronous Optical Network), SDH (Synchronous Digital Hierarchy) |

In all cases, a **Frame Check Sequence (FCS)** catches frames that were recognized incorrectly.

The 125 µs come from the telephone network: voice is sampled 8000 times per second, so one frame per sample period (see T1/E1 in [[L02 - Basic Concepts - Links, Multiplexing, Physical Media and Modulation]]).

**The book's four framing methods** *(Book, Sec. 3.1.2, pp. 197–200)*:
1. **Byte count** (= counter-based). Problem: if a single bit error changes the count of frame 2 from 5 to 7, the receiver gets out of sync and cannot find the start of the next frame. Even a retransmission request does not help, because the receiver does not know how many bytes to skip. Therefore it is rarely used alone.
2. **Flag bytes with byte stuffing** (= sentinel-based, character level).
3. **Flag bits with bit stuffing** (= sentinel-based, bit level).
4. **Physical layer coding violations:** use signals that never occur in regular data, e.g., the reserved 4B/5B codewords. No stuffing needed.

In practice, protocols combine methods. Ethernet and 802.11 start a frame with a long **preamble** (typically 72 bits in 802.11) and then a **length field** in the header *(Book, Sec. 3.1.2, p. 200)*.

> [!note] Additional explanation (not from slides or book)
> Clock-based framing does not appear in the book's list of four methods. It only works if the link delivers a continuous stream at a fixed rate (as in SONET/SDH), so that "every 125 µs a new frame starts" is a reliable rule. On links where frames arrive irregularly (LANs), there is no such clock and one of the other methods is needed. The book covers how packets are carried *inside* the fixed SONET frames in Sec. 3.5.1 (see 3.5 below).

#### 3.3 Transparency with bit stuffing (M04-8)
Sentinel-based schemes must avoid that data are mistaken for the start/end pattern. **HDLC** (High-Level Data Link Control) uses the **flag `01111110`** (8 bits) at the start and the end of each frame.

**Rule:**
- **Sender:** after **five consecutive 1s** in the data, insert a **0**.
- **Receiver:** after five consecutive 1s followed by a 0, **delete** the 0.

So inside the data there can never be six 1s in a row, and `01111110` can only be a flag.

**Example from the slide** (frame contents between the flags: Address, Control, Data, FCS):

```
Original:   0 1 0 1 1 1 1 1 1 0 1 0 0 1 1 1 1 1 1 0 1 1 0 1 0 0 1 1 1
On the line: 0 1 0 1 1 1 1 1 0 1 0 1 0 0 1 1 1 1 1 0 1 0 1 1 0 1 0 0 1 1 1
                         ↑ stuffed               ↑ stuffed
```

The original contains `01111110` twice (that would look like a flag). After stuffing, each run of six 1s is broken up. The receiver removes the two stuffed 0s and gets the original back.

> [!warning] Check against the slide
> I reconstructed the stuffed line from the slide text ("01011111 01010011111 010110100111"). The decoded line on the slide came out of the text extraction one bit shorter than the original, which is most likely an extraction artifact. Please check the bit strings on slide M04-8.

The book adds *(Book, Sec. 3.1.2, pp. 199–200)*:
- Bit stuffing is not tied to 8-bit bytes. A frame can contain any number of bits.
- It also guarantees a **minimum density of transitions**, which helps the physical layer stay synchronized. USB uses bit stuffing for this reason.
- If the receiver loses track, it simply scans for the flag: it can only occur at frame boundaries.
- Side effect: the frame length now depends on the data. With data that consist only of flag patterns, bit stuffing adds about 12.5 % (1 bit per byte).

Book example (Fig. 3-5): `011011111111111111110010` becomes `011011111011111011111010010` on the line *(Book, Sec. 3.1.2, p. 200)*.

#### 3.4 Character (byte) stuffing (M04-9)
Here the unit is an **8-bit character**. Control characters (from the ASCII/ISO 7-bit alphabet) delimit the frame:
- **STX** (Start of Text) begins the frame, **ETX** (End of Text) ends it.
- If ETX occurs *in the data*, the sender puts **DLE** (Data Link Escape) in front of it: `DLE ETX` means "this ETX is data".
- If DLE itself occurs in the data, it is doubled: `DLE DLE`.

The slide distinguishes **control characters** (STX, ETX, DLE as frame markers) from **data characters**, and marks the inserted DLE as the "stuffed character".

> [!warning] Reconstructed from the figure text
> Slide M04-9 is a drawing. From its text I read the sequence "STX … ETX", then "STX DLE ETX … ETX", then "STX DLE DLE ETX … ETX". The interpretation above (DLE escapes ETX and DLE in the data) is the standard one and matches the book's mechanism, but please check the exact figure.

The book describes the same idea with a generic **FLAG** byte and **ESC** byte *(Book, Sec. 3.1.2, pp. 198–199)*:

| Original bytes | After stuffing |
|---|---|
| A FLAG B | A ESC FLAG B |
| A ESC B | A ESC ESC B |
| A ESC FLAG B | A ESC ESC ESC FLAG B |
| A ESC ESC B | A ESC ESC ESC ESC B |

The receiver removes the first ESC of each pair and keeps the following byte. Worst case: a payload of only flag bytes doubles in size (100 → about 200 bytes).

#### 3.5 Real-world example: PPP over SONET *(Book, Sec. 3.5.1, pp. 245–247)*
SONET delivers a continuous bit stream organized in fixed payloads that recur every **125 µs**, whether or not there is data. To carry occasional IP packets in it, routers use **PPP** (Point-to-Point Protocol), whose framing resembles HDLC:

| Field | Flag | Address | Control | Protocol | Payload | Checksum | Flag |
|---|---|---|---|---|---|---|---|
| Bytes | 1 | 1 | 1 | 1 or 2 | variable (default max 1500) | 2 or 4 | 1 |
| Value | `0x7E` = `01111110` | `11111111` (all stations) | `00000011` (unnumbered) | e.g., IPv4, IPv6, LCP | — | CRC (CRC-32 over SONET) | `0x7E` |

- **PPP is byte-oriented** and uses byte stuffing: a `0x7E` in the payload is sent as escape byte `0x7D` followed by the original byte **XOR `0x20`**, so `0x7E` → `0x7D 0x5E`.
- **HDLC is bit-oriented** and uses bit stuffing, so HDLC frames can have a non-integer number of bytes (e.g., 30.25 bytes).
- HDLC provides reliable transmission with sliding windows. PPP in the Internet almost always runs in **unnumbered mode** (connectionless, unacknowledged).
- Over SONET, the PPP payload is **scrambled** so a user cannot cause long runs of 0s that break SONET's synchronization. This connects framing back to the link-encoding issue from Section 2.

---

### 4. Reliable transmission on unreliable links (M04-10)

**The problem:** physical media make errors.
**The goal:** guarantee a reliable transmission service.

| Mechanism | Tasks |
|---|---|
| **Error control** | Detect and fix single bit errors · detect and fix burst errors · detect lost frames and retransmit them · detect and eliminate duplicate frames · detect and fix wrong frame order |
| **Flow control** | Adapt the sending rate to the receiver's capabilities to avoid overflow |
| **General concerns** | Error control and flow control are sometimes **coupled** · keep the data in transit under the control of some entity |

The book defines the two terms crisply: **error control** ensures data are delivered with the desired reliability (usually: all data, no errors); **flow control** keeps a fast transmitter from overrunning a slow receiver *(Book, Sec. 6.2.4, p. 522)*. Its typical example is a powerful web server that "turns on the fire hose" towards a smartphone *(Book, Sec. 3.1.4, pp. 201–202)*.

> [!note] Additional explanation (not from slides or book)
> Do not confuse **flow control** with **congestion control** (later in the course). Flow control protects the *receiver* (its buffers, its processing speed). Congestion control protects the *network* between sender and receiver. The book's Sec. 6.2.4 shows at the end that one sliding window can do both if its size is adapted to the network's capacity (see 6.6 below).

---

### 5. Flow control

#### 5.1 Overview of schemes (M04-11)
Goals of flow control: a **continuous** flow of data, no **bursty** sending, no **buffer overflows** at the receiver.

**Credit- or window-based schemes:**
- The sender gets an **initial credit of N data units**.
- **ACK i:** all data units up to number i are acknowledged.
- **CREDIT j:** the sender may now send up to number **i + j**.
- **N = 1:** Stop-and-Go, also called **Idle Repeat Request (IRQ)**.
- **N > 1:** window-based, including **sliding windows**.

**Rate-based schemes:**
- **Data unit pacing:** a minimal time between two send operations.
- Implemented with a timer or counter.

The book splits flow control into **feedback-based** (the receiver tells the sender it may send more) and **rate-based** (a built-in limit on the sending rate, without feedback) *(Book, Sec. 3.1.4, p. 202)*.

> [!warning] Terminology: slides vs. book
> The slides call the N = 1 case "Stop-and-Go" or "Idle Repeat Request (IRQ)". The book calls it **stop-and-wait**, and the error-control variant with timer and 1-bit sequence number **ARQ** (Automatic Repeat reQuest) or **PAR** (Positive Acknowledgement with Retransmission) *(Book, Sec. 3.3.2–3.3.3, pp. 222–225)*. Same idea, different names. Use the slide terms in the exam, but recognize the book's terms.

#### 5.2 Simple flow control: XON/XOFF (M04-12)
The simplest method: besides data, sender and receiver exchange two **control messages**:
- **Stop:** the receiver cannot cope with more incoming data.
- **Continue:** the receiver can accept more data again.

Example: the **XON/XOFF** protocol, using the ISO 7-bit alphabet: **XON = DC1** (Device Control 1), **XOFF = DC3** (Device Control 3). It is suitable **only for full-duplex** transmission.

```mermaid
sequenceDiagram
    participant S as Sender
    participant R as Receiver
    S->>R: data
    S->>R: data
    S->>R: data
    Note over R: buffer almost full
    R->>S: XOFF (DC3)
    Note over S: stops sending
    Note over R: processes buffer
    R->>S: XON (DC1)
    S->>R: data
```

> [!note] Additional explanation (not from slides or book)
> **Why full-duplex only?** The receiver must be able to send XOFF *while* the sender is still transmitting. On a half-duplex line the receiver would have to wait until the sender stops, which is exactly what it cannot control. Also note that some data still arrives after XOFF (whatever is already on the line), so the receiver must send XOFF *before* its buffer is completely full. In ASCII, DC1 = `0x11` and DC3 = `0x13`; this is why Ctrl-S / Ctrl-Q freeze and unfreeze old terminals.

#### 5.3 Idle Repeat Request (IRQ) / stop-and-wait (M04-13)
The sender sends **one** data frame and waits for its acknowledgement before sending the next one.

Building blocks listed on the slide:
- **Frame delineation and transparency** (Section 3).
- **Frame types:** data **D**, acknowledgement **ACK**, negative acknowledgement **NACK**.
- **Timeout T:** at the sender, at the receiver, or both.
- **Sequence numbers** in data *and* acknowledgement frames are required.

Reconstruction of the slide timeline: D(1) is accepted and acknowledged. D(2) is accepted, but ACK(2) does not arrive before the sender's timeout T, so the sender retransmits D(2). The receiver **ignores the duplicate** D(2) (it recognizes it by its sequence number) but acknowledges again. At the sender, the acknowledgement is "assigned correctly", and the extra ACK is ignored. Then D(3) follows.

```mermaid
sequenceDiagram
    participant S as Sender
    participant R as Receiver
    S->>R: D(1)
    Note right of R: D(1) accepted
    R->>S: ACK(1)
    S->>R: D(2)
    Note right of R: D(2) accepted
    R-xS: ACK(2) (late / lost)
    Note left of S: timeout T expires
    S->>R: D(2) (retransmission)
    Note right of R: duplicate D(2) ignored
    R->>S: ACK(2)
    Note left of S: ACK assigned to D(2)
    S->>R: D(3)
```

> [!warning] Reconstructed from the figure text
> The slide's timeline is a drawing. The diagram above is my reading of its labels ("D(2) accepted", "D(2) ignored", "Acknowledgement assigned correctly and ignored", "D(3) to be retransmitted"). The last label suggests that D(3) is also lost in the figure and has to be retransmitted. Please check the exact sequence on slide M04-13.

**Why are sequence numbers needed? The book's argument** *(Book, Sec. 3.3.3, pp. 223–225)*:
Without sequence numbers, this goes wrong:
1. A sends frame with packet 1. B receives it and sends an ACK.
2. The ACK gets lost.
3. A times out and (wrongly) assumes its frame was lost, so it sends packet 1 again.
4. B receives it intact and passes it to the network layer a **second time**. A file transfer would now contain a duplicated part, and nobody notices.

**How many bits are needed?** Only **1 bit** (0/1) for stop-and-wait. The only ambiguity is between frame $m$ and its direct successor $m+1$: the sender only sends $m+1$ after the ACK for $m$, and it only started $m$ after $m-1$ was acknowledged. So a frame can never be confused with one two steps away. The receiver accepts the frame with the expected number, then flips the expected bit. A frame with the wrong number is a duplicate: it is discarded, but the **last ACK is repeated** so the sender can move on.

**Timeout choice:** the interval must cover the frame's transmission and propagation, the receiver's worst-case processing, and the ACK's way back. If it is too short, the sender sends unnecessary duplicates. That does not break correctness, but it hurts performance *(Book, Sec. 3.3.3, p. 225)*.

#### 5.4 Implicit flow control (M04-14)
**Operation:** the receiver **withholds the acknowledgement** (ACK or NACK). This slows the sender down, because it cannot send new data. It requires an error detection mechanism at the same time.

**Problem:** the sender cannot tell these two cases apart:
- (a) the packet it sent was **lost**,
- (b) the acknowledgement is **withheld** because the receiver is overloaded.

In both cases the sender sees only silence. If it assumes (a), it retransmits, which adds even more load to an already overloaded receiver.

#### 5.5 Sliding windows (M04-15 to M04-17)
**Idea:** allow **multiple packets "in flight"** at the same time.

- **Cumulative ACK:** the receiver acknowledges the **highest consecutive** frame received. Example: **ACK[5]** means frames 0 through 5 have been received.
- **Packet loss (M04-16):** several ACKs with the **same** sequence number mean a frame was lost. The sender then retransmits starting from the **first unacknowledged frame**.
- **ACK loss (M04-17):** if an earlier ACK is lost, a later one covers it. **ACK[2]** says frames 0 through 2 arrived correctly, so **no retransmission** is needed.

```mermaid
sequenceDiagram
    participant S as Sender
    participant R as Receiver
    S->>R: Frame 0
    S->>R: Frame 1
    S-xR: Frame 2 (lost)
    S->>R: Frame 3
    S->>R: Frame 4
    R->>S: ACK[0]
    R->>S: ACK[1]
    R->>S: ACK[1] (frame 3 out of order)
    R->>S: ACK[1] (frame 4 out of order)
    Note left of S: repeated ACK[1] → frame 2 lost
    S->>R: Frame 2 (retransmit from first unACKed)
    S->>R: Frame 3
    S->>R: Frame 4
    R->>S: ACK[4]
```

> [!note] Additional explanation (not from slides or book)
> Why does a lost ACK not matter with cumulative ACKs? Because each ACK carries the *complete* state "everything up to i is fine". A later ACK contains all information of the earlier ones. With individual ("selective") ACKs, a lost ACK would make the sender think the frame was lost and cause a needless retransmission.

**The book's view of sliding windows** *(Book, Sec. 3.4, pp. 228–229)*:
- Every frame has a sequence number from 0 to a maximum, usually $2^n - 1$ for an $n$-bit field.
- The **sending window** = sequence numbers of frames that have been sent (or may be sent) but are not yet acknowledged. A new packet gets the next number and moves the **upper edge**; an ACK moves the **lower edge**.
- The sender must keep every frame in its window in a **buffer**, because it may need to retransmit it. Window size $n$ → $n$ buffers. If the window is full, the network layer is shut off.
- The **receiving window** = frames the receiver may accept. Window size 1 means the receiver only accepts frames in order.
- Despite all this freedom, the network layer at the receiver always gets packets **in the original order**.

**Piggybacking** *(Book, Sec. 3.4, pp. 226–228)*: in bidirectional traffic, the receiver does not send a separate ACK frame. Instead it attaches the ACK to its next outgoing **data** frame (the `ack` field in the header). This costs only a few header bits instead of a whole frame (header + ACK + checksum). The catch: how long should the receiver wait for outgoing data? If it waits longer than the sender's timeout, the sender retransmits needlessly. Solution: wait a fixed short time, then send a separate ACK (the "ack timer", which must be clearly shorter than the retransmission timer) *(Book, Sec. 3.4.3, p. 243)*.

#### 5.6 Example: sliding window with state variables (M04-18)
The slide shows sender and receiver each with a circle of sequence numbers 0–7 and these variables:
- **S:** sequence number of the latest packet sent.
- **C:** counter.
- **E:** expected next sequence number = acknowledgement of everything up to E − 1.
- **W:** upper window edge (maximum possible sequence number), **4** in the example.

**Drawback named on the slide: flow control and error control are coupled.** The same ACK that confirms correct reception also opens the window for new data. The receiver cannot say "I got it, but don't send more yet".

> [!warning] Figure not readable
> The step-by-step pointer positions on slide M04-18 are only in the figure. Also, the slide text says "Acknowledgement up to number R-1", which most likely should be E − 1 (there is no R in the legend). Please check the slide.

> [!note] Additional explanation (not from slides or book)
> The coupling problem is exactly what the credit scheme from M04-11 solves: ACK i and CREDIT j are *separate* values. The receiver can say "ACK 4, CREDIT 0" ("got everything up to 4, but stop"). The book's Sec. 6.2.4 example (Section 5.10 below) shows this, and TCP does exactly this with its separate Acknowledgement and Window fields.

#### 5.7 Flow control with a jumping window (M04-19)
Example with window size **N = 100** that equals the **path capacity** (the number of frames that fit "into the pipe"):
1. The sender sends S1, S2, …, S100.
2. **S30 is lost.**
3. A1 arrives → the sender may send S101; A2 → S102; … ; A29 → S129.
4. Now the sender has to **wait for A30**. It retransmits S30 and again waits for A30.
5. When A30 arrives, it continues with S130, S131, S132, …

#### 5.8 Problems with jumping windows (M04-20)
- **Selective retransmission** upon frame loss: retransmit only S30, **not** the other frames already "in flight".
- This leads to **out-of-order delivery** of frames: S31 … S129 arrive before the repeated S30, so the receiver must buffer them.

> [!note] Additional explanation (not from slides or book)
> My reading of why this is called "jumping": while the sender waits for A30, the pipe drains and nothing is sent (wasted capacity). When the ACK for 30 finally arrives, the receiver already holds 31–129, so the window jumps forward by a large amount at once. The sender may then send a big **burst** (S130, S131, …), which is exactly the "bursty" behavior flow control tries to avoid (M04-11). The slide's figure has extra numbers (100, 75, 25, …) which probably show how full the path is at each moment; I could not read them.

#### 5.9 Window-based flow control problems (M04-21)
- **When should a new credit be offered?** Trade-off between **protocol overhead** (many small credit messages) and **smooth sending** (few, large credits lead to bursts).
- **Long RTT** (round-trip time), **high path capacity** and **small credits** make traffic **bursty**. A protocol must support a high **bandwidth-delay product** / path capacity.
- The amount of **data in transit** is large, and data already sent **cannot be influenced** anymore.
- **Solution offered: rate-based schemes.** They avoid bursts by controlling burstiness directly: continuous sending with a regulated rate.

**How large must a window be? The book's calculation** *(Book, Sec. 3.4.2, pp. 232–233)*:

Let $BD$ be the bandwidth-delay product (bandwidth × one-way delay) expressed **in frames**. To keep the sender busy all the time, the window must be

$$w = 2BD + 1$$

$2BD$ is the number of frames sent during one round trip; the $+1$ is because the ACK is only sent after a frame has been received completely. For a smaller window, the **link utilization** is at most

$$\text{link utilization} \le \frac{w}{1 + 2BD}$$

(an upper bound: it ignores processing time and treats the ACK as having length 0).

**Worked example (book):** satellite link, 50 kbit/s, one-way delay 250 ms, frames of 1000 bits.
1. Transmission time of one frame: $1000 \text{ bit} / 50\,000 \text{ bit/s} = 20 \text{ ms}$.
2. Stop-and-wait: sending starts at $t=0$, the frame is fully sent at 20 ms, fully received at 270 ms, and the ACK is back at 520 ms. Utilization $= 20/520 \approx 4\,\%$. The sender is blocked 96 % of the time.
3. $BD = 50\,000 \text{ bit/s} \cdot 0.25 \text{ s} = 12\,500 \text{ bit} = 12.5$ frames.
4. $w = 2 \cdot 12.5 + 1 = 26$ frames. After sending 26 frames (at $t = 520$ ms) the ACK for frame 0 arrives just in time, and from then on one ACK arrives every 20 ms.
5. Check with the formula for stop-and-wait: $w/(1+2BD) = 1/26 \approx 3.8\,\%$ ✓.

Conclusion from the book: "the combination of a long transit time, high bandwidth, and short frame length is disastrous" for stop-and-wait. Even with only one frame's worth of propagation delay, stop-and-wait drops below 50 %. Example: a 1 Gbit/s link with 1 ms delay already holds 1 Mbit in transit.

#### 5.10 Rate-based flow control (M04-22)
**Data unit pacing:**
- Limits the **maximum send rate** by a **minimal inter-sending time** $T_{min}$.
- For every data unit sent, a timer is started. The next data unit may be sent at the earliest when the timer expires.
- **Advantage:** continuous flow of data units (no bursts).
- **Drawback:** needs a **high-resolution timer**.

```mermaid
sequenceDiagram
    participant S as Sender
    participant R as Receiver
    S->>R: Data unit 0
    Note left of S: wait T_min
    S->>R: Data unit 1
    Note left of S: wait T_min
    S->>R: Data unit 2
```

> [!note] Additional explanation (not from slides or book)
> With data units of $L$ bits, the maximum rate is $L / T_{min}$. Example: 1500-byte units at 1 Gbit/s need $T_{min} = 12\,000 \text{ bit} / 10^9 \text{ bit/s} = 12\ \mu s$. An operating system timer typically ticks every 1–10 ms, about a thousand times too coarse. This is why the slide stresses the high-resolution timer as the main drawback.

#### 5.11 Credits at the transport layer: decoupling ACK and buffer allocation *(Book, Sec. 6.2.4, pp. 524–526)*
The book shows the credit scheme from M04-11 in action at layer 4. The receiver piggybacks **two separate values**: an acknowledgement and a **buffer allocation** (credit). TCP carries the allocation in its **Window size** header field. Simplified excerpt from the book's example (4-bit sequence numbers, A sends to B):

| # | Direction | Message | Meaning |
|---|---|---|---|
| 1 | A → B | request 8 buffers | A wants 8 buffers |
| 2 | B → A | ack = 15, buf = 4 | B grants only 4 (messages 0–3) |
| 3–5 | A → B | seq 0, 1, 2 | segment 2 is lost |
| 6 | B → A | ack = 1, buf = 3 | 0 and 1 acknowledged; A may send 2, 3, 4 |
| 7–8 | A → B | seq 3, 4 | A's credit is used up; A blocks |
| 9 | A → B | seq 2 (retransmission) | timeouts may happen while blocked (buffer already allocated) |
| 10 | B → A | ack = 4, buf = 0 | **everything acknowledged, but A must not continue** |
| 11 | B → A | ack = 4, buf = 1 | B found a buffer; A may send 5 |

Line 10 is impossible with the fixed windows of Section 5.5: there, an ACK automatically opens the window.

**Deadlock danger:** if a credit-granting control segment is lost (the book's line 16), A waits forever for permission and B waits forever for data. Remedy: each host **periodically** sends control segments with the current ACK and buffer status *(Book, Sec. 6.2.4, p. 526)*.

**Beyond the receiver:** once receivers have enough memory, the bottleneck becomes the **network's carrying capacity**. If the network can carry $c$ segments/s and the round-trip time is $r$, the sender's window should be $c \cdot r$. A dynamically adjusted window can thus implement **flow control and congestion control** at the same time; TCP does something similar *(Book, Sec. 6.2.4, pp. 526–527)*.

---

### 6. Error control

#### 6.1 Building blocks (M04-23)
Error control = **error detection** + **error correction**.

General protocol functions for reliability:
- Sequence numbering
- Acknowledgement
- Retransmission
- Forward error correction
- Checksum calculation

#### 6.2 Sequence numbering (M04-24 to M04-27)
**Goal:** solve the problems of packet loss, duplicate detection, sequencing and flow control.
**Solution:** every communication partner $P$ numbers its messages $M$ **sequentially, per connection**.

Message format:

$$M = \{\, ij,\ typ,\ snn,\ sna,\ \dots \}$$

| Field | Meaning |
|---|---|
| $ij$ | connection and direction identifier (from $P_i$ to $P_j$) |
| $typ$ | type: **NM** (normal message), **ACK** (positive ACK), **NAK** (negative ACK), **SYN** (connection set-up request), **CLS** (connection release request), … |
| $snn$ | sequence number of this message |
| $sna$ | number of the next message (expected by the sender of $M$) |

Status variables (each partner keeps one per direction):

| At $P_i$ | At $P_j$ | Meaning |
|---|---|---|
| $sns(ij)$ | $snr(ij)$ | number of the next message to be **sent** from $i$ to $j$ / to be **received** from $i$ |
| $snr(ji)$ | $sns(ji)$ | number of the next message to be **received** from $j$ / to be **sent** from $j$ to $i$ |

**Receiver algorithm: a message $M$ of $P_j$ arrives at $P_i$ (M04-26):**

- **Case A: $snn = snr(ji)$** — no message is missing.
  1. $snr(ji) := snr(ji) + 1$
  2. Send an ACK to $P_j$ with $sna = snr(ji)$ (i.e., "next I expect this number")
  3. Process the message
- **Case B: $snn > snr(ji)$** — messages are missing.
  1. Send a NACK to $P_j$ with $sna = snr(ji)$ (i.e., "I am still waiting for this number")
  2. Delete the message

Notes on the slide: the sender must **store all messages until their ACK arrives**, and **not all error cases are considered**.

> [!note] Additional explanation (not from slides or book)
> The missing case is **$snn < snr(ji)$**: the message has a number the receiver has already accepted, so it is a **duplicate** (e.g., the ACK was lost and the sender retransmitted). The usual handling: discard it and **re-send the ACK**, otherwise the sender keeps retransmitting forever. Compare with the book's stop-and-wait rule "duplicates are rejected, but the last valid ACK is repeated" *(Book, Sec. 3.3.3, p. 225)*. This gap is exactly what M04-27 means by "duplicates not detected".

**Remaining problems (M04-27): duplicates not detected, some losses not detected.**

| Case | What is lost | Consequence / remedy |
|---|---|---|
| a) | The **first message** | The receiver cannot notice a gap (nothing came before). Remedy: known sending behavior (the destination complains when an expected message does not come) or a **retransmission timer** at the sender |
| b) | A **positive ACK** | Retransmission of all (unacknowledged) messages, and positive ACKs for all correct messages |
| c) | A **negative ACK** | Retransmission still required (via the sender's timer) |

**Important consequence: ACKs are always required, NACKs may be omitted.** A NACK only speeds things up. If the sender never gets a NACK, its timer will still trigger the retransmission. Without positive ACKs, the sender could never free its buffers or know that data arrived.

#### 6.3 Types of acknowledgements (M04-28)

| Type | Meaning |
|---|---|
| **Sender-dependent** | The sender requests ACKs from the receiver |
| **Sender-independent** | The receiver sends ACKs periodically or event-driven |
| **Positive** | Correct reception is acknowledged |
| **Negative** | Incorrectly received data are identified |
| **Selective** | Names one single, explicit PDU or segment |
| **Cumulative** | Acknowledges one or many sequences of PDUs or segments at once |

The book adds that with a cumulative ACK for frame $n$, frames $n-1$, $n-2$, … are automatically acknowledged. This is especially valuable when earlier ACK-carrying frames were lost *(Book, Sec. 3.4.2, p. 238)*.

#### 6.4 Types of retransmissions (M04-29)

| Type | Meaning |
|---|---|
| **Selective** | Only the incorrect data are retransmitted |
| **Go-Back-N** | After an incorrectly received data unit, **everything from that unit on** is retransmitted |
| **Receiver-driven** | **ARQ** (Automatic Repeat Request): an *explicit* request from the receiver |
| **Sender-driven** | Timer-based: the ACK is missing, so the sender retransmits |

In all cases, the **sender stores the data** for possible retransmission. For high-speed multimedia flows, the buffer and memory requirements can be **huge**.

> [!warning] "ARQ" means different things in slides and book
> The slides use ARQ for the **receiver-driven**, explicit request. The book uses ARQ as the general name for "sequence number + ACK + retransmission on timeout", which the slides would call **sender-driven** *(Book, Sec. 3.3.3, p. 225; Sec. 6.2.4, p. 522)*. Follow the slides in the exam, but be aware of the book's broader usage.

#### 6.5 Go-Back-N vs. Selective Repeat in detail *(Book, Sec. 3.4.2–3.4.3, pp. 233–243)*
When frames are pipelined and one in the middle is lost, many correct frames arrive *after* it before the sender learns about the error. What should the receiver do with them?

**Go-Back-N** (receiver window = 1): the receiver **discards** all frames after the missing one and sends no ACKs for them. The sender eventually times out and resends all unacknowledged frames, starting with the lost one.

```mermaid
sequenceDiagram
    participant S as Sender
    participant R as Receiver
    S->>R: 0
    R->>S: ACK 0
    S->>R: 1
    R->>S: ACK 1
    S-xR: 2 (error)
    S->>R: 3
    Note right of R: discarded
    S->>R: 4
    Note right of R: discarded
    S->>R: 5
    Note right of R: discarded
    Note left of S: timeout for 2
    S->>R: 2
    R->>S: ACK 2
    S->>R: 3
    R->>S: ACK 3
    S->>R: 4
    R->>S: ACK 4
```

**Selective Repeat** (receiver window > 1): the receiver **buffers** correct frames after the gap and sends a **NAK** for the missing one. The sender retransmits only that frame. Then the receiver delivers all buffered frames in order and acknowledges them cumulatively.

```mermaid
sequenceDiagram
    participant S as Sender
    participant R as Receiver
    S->>R: 0
    R->>S: ACK 0
    S->>R: 1
    R->>S: ACK 1
    S-xR: 2 (error)
    S->>R: 3
    Note right of R: gap detected, buffer 3
    R->>S: NAK 2
    S->>R: 4
    Note right of R: buffer 4
    S->>R: 5
    Note right of R: buffer 5
    S->>R: 2 (retransmitted after NAK)
    Note right of R: deliver 2,3,4,5 in order
    R->>S: ACK 5
```

If the NAK gets lost, the sender's timer eventually retransmits frame 2 anyway, just later *(Book, Sec. 3.4.2, p. 235)*. This is the book's version of "ACKs required, NACKs optional".

**Maximum window size vs. sequence number space.** With $n$-bit sequence numbers, $\text{MAX\_SEQ} = 2^n - 1$:

| Protocol | Max. outstanding frames | With 3 bits |
|---|---|---|
| Go-Back-N | $\text{MAX\_SEQ} = 2^n - 1$ | 7 |
| Selective Repeat | $(\text{MAX\_SEQ}+1)/2 = 2^{n-1}$ | 4 |

**Why Go-Back-N cannot use all $2^n$ numbers** (book, MAX_SEQ = 7): the sender sends frames 0–7, gets an ACK for 7, sends 0–7 again, and again gets an ACK for 7. Did the second batch arrive completely, or was it lost completely (and the ACK 7 is the old one, repeated)? Both cases look the same, so at most 7 frames may be outstanding *(Book, Sec. 3.4.2, pp. 235–238)*.

**Why Selective Repeat needs half:** with window 7 and 3-bit numbers, the receiver accepts 0–6 and moves its window to 7, 0, 1, …, 5. If *all* ACKs are lost, the sender retransmits the old frame 0. It falls into the new window, so the receiver accepts it as a **new** frame 0, and later delivers it to the network layer as new data. The protocol fails. The cause: the new window overlaps the old one. With at most half the sequence space, old and new windows never overlap (e.g., 0–3 vs. 4–7) *(Book, Sec. 3.4.3, pp. 239–242)*. The receiver needs only as many **buffers and timers as the window size**, not as many as there are sequence numbers.

#### 6.6 Discussion: error and flow control (M04-38)

| | **Go-Back-N** | **Selective scheme** |
|---|---|---|
| Algorithm | Simple, efficient implementation | Complex, high management effort |
| Bandwidth | In high-speed networks, the error-indicating ACK arrives **one RTT later** at the sender → loss of bandwidth **as high as twice the RTT** | Only incorrect data are retransmitted → reduced (minimal) loss of bandwidth |
| Receiver buffers | **None necessary** | In high-speed networks **huge buffers**, because sequenced delivery requires holding everything that arrives during **twice the RTT** (the delay of the incorrect data) |

The book summarizes the trade-off as **bandwidth vs. buffer space**: depending on which resource is scarcer, one or the other is chosen. Go-Back-N works well if errors are rare; on poor lines it wastes a lot of bandwidth *(Book, Sec. 3.4.2–3.4.3, pp. 235, 239)*.

> [!note] Additional explanation (not from slides or book)
> Where does "twice the RTT" come from? The sender only learns about the error about one RTT after it sent the bad frame; during that time it kept sending. Then the retransmission needs another half RTT to reach the receiver, and the resulting ACK another half RTT to come back. With Go-Back-N, everything sent in this period is thrown away and sent again; with Selective Repeat, everything that arrives in this period must be buffered at the receiver. Either way, the amount of data at stake grows with bandwidth × RTT, which is why both problems get worse on fast, long links.

#### 6.7 Overview: the book's six protocols *(Book, Sec. 3.3–3.4, pp. 220–243)*
The book builds reliability step by step, which is a good way to see *why* each mechanism is needed:

| # | Protocol | Assumption removed | New mechanism |
|---|---|---|---|
| 1 | Utopia (simplex) | — (error-free, infinite buffers, receiver infinitely fast) | none |
| 2 | Stop-and-wait, error-free channel | receiver is finitely fast | ACK as "permission to send" (flow control); half-duplex suffices |
| 3 | Stop-and-wait, noisy channel (PAR/ARQ) | channel can damage/lose frames | timer, 1-bit sequence number |
| 4 | One-bit sliding window | traffic only one way | bidirectional, piggybacked ACKs |
| 5 | Go-Back-N | RTT negligible | pipelining, cumulative ACK, window $\le$ MAX_SEQ |
| 6 | Selective Repeat | — (efficient on bad lines) | receiver buffers, NAKs, ack timer, window $\le$ (MAX_SEQ+1)/2 |

Protocol 4 shows how subtle protocols are: if both sides start sending at the same moment, half of all frames become duplicates, even without any transmission errors (still correct, but wasteful) *(Book, Sec. 3.4.1, p. 231)*.

---

### 7. Error detection and correction codes

#### 7.1 Fundamentals: Hamming distance *(Book, Sec. 3.2, pp. 202–206)*
Two strategies, both based on **redundancy**:
- **Error-detecting codes:** enough redundancy to notice *that* an error occurred → retransmission.
- **Error-correcting codes:** enough redundancy to work out *what* was sent → **FEC (Forward Error Correction)**.

Which is better depends on the channel. On reliable channels (fiber) detection + occasional retransmission is cheaper. On noisy channels (wireless) FEC is better, because a retransmission is just as likely to be damaged as the original.

**Error models:** isolated single-bit errors (thermal noise) vs. **burst errors** (deep fades, electrical interference). Bursts have an upside: with 1000-bit blocks and a bit error rate of $10^{-3}$, independent errors hit almost every block, but bursts of 100 errors hit only about 1 block in 100. The downside: bursts are much harder to correct. A third model is the **erasure channel**: the *position* of a lost bit is known, which makes correction easier.

**Definitions:**
- A frame has $m$ data bits and $r$ check bits, $n = m + r$: an **$(n, m)$ code**, an $n$-bit **codeword**. **Code rate** $= m/n$.
- **Hamming distance** of two codewords = number of positions in which they differ (XOR, count the 1s). Example: $10001001 \oplus 10110001 = 00111000$ → distance 3.
- **Hamming distance of a code** = the smallest distance between any two legal codewords.

**The two key rules:**

$$\text{detect } d \text{ errors} \iff \text{distance} \ge d+1 \qquad\qquad \text{correct } d \text{ errors} \iff \text{distance} \ge 2d+1$$

*Why:* with distance $d+1$, no $d$ bit flips can turn one legal codeword into another, so the receiver always sees an illegal word. With $2d+1$, even after $d$ flips the original is still *closer* than any other legal codeword.

Example: code $\{0000000000, 0000011111, 1111100000, 1111111111\}$ has distance 5. It can correct 2 errors **or** detect 4, but not both at once. Received `0000000111` → corrected to `0000011111` (if at most 2 errors are assumed).

**Lower bound for single-error correction:** each of the $2^m$ messages needs its codeword plus the $n$ words at distance 1, so $(n+1)\,2^m \le 2^n$, i.e.

$$(m + r + 1) \le 2^r$$

For $m = 1000$: $r = 10$ ($1011 \le 1024$).

#### 7.2 Parity check (M04-30, M04-31)
**Assumption:** the message is a sequence of $n$ characters with $m$ bits each. Each character $z_i$ gets a parity bit, and at the end a **Block Check Character (BCC)** with the parity of each column is sent:

$$
\begin{array}{lcl}
z_1 &=& b_{11}\ b_{12}\ \dots\ b_{1m} \ \mid\ b_{1,m+1} \\
z_2 &=& b_{21}\ b_{22}\ \dots\ b_{2m} \ \mid\ b_{2,m+1} \\
&\vdots& \\
z_n &=& b_{n1}\ b_{n2}\ \dots\ b_{nm} \ \mid\ b_{n,m+1} \\
\hline
\text{BCC} = z_{n+1} &=& b_{n+1,1}\ \dots\ b_{n+1,m} \ \mid\ b_{n+1,m+1}
\end{array}
$$

The slide labels the parity per character "Parity (long)" and the BCC row "Parity (cross)".

> [!warning] Small inconsistency on slide M04-30
> The slide writes the parity bit of $z_2$ as "$b_{2\,m+2}$". By the pattern of the other rows it should be $b_{2,m+1}$. I used $b_{2,m+1}$ above.

**Rule (M04-31):** parity = XOR of the bits. Sum 0 = even parity, odd otherwise.

**Example with ASCII (7-bit code):**

| To transfer | Even parity | Odd parity |
|---|---|---|
| `0000000` | `00000000` | `00000001` |
| `1111111` | `11111111` | `11111110` |

**Properties of the 2D (row + column) parity:**
- **Single and double errors are detectable.**
- **Single errors are correctable.**
- Additional errors are detectable in some cases.

> [!note] Additional explanation (not from slides or book): why 2D parity can correct
> Data (even parity, 3 characters × 4 bits):
> ```
>        b1 b2 b3 b4 | p
>  z1:   1  0  1  1  | 1
>  z2:   0  1  1  0  | 0
>  z3:   1  1  0  0  | 0
>  ------------------+---
>  BCC:  0  0  0  1  | 1
> ```
> Now bit $b_{23}$ flips (z2 becomes `0100`). Row z2 now has an odd number of 1s → **row 2 fails**. Column 3 now has `1,0,0` → **column 3 fails**. The error must be at the intersection, so the receiver flips $b_{23}$ back. With **two** errors in the same row, the row check passes but two columns fail: detected, but the position is ambiguous → not correctable. Four errors at the corners of a rectangle pass *all* checks: undetected.

The book adds three refinements *(Book, Sec. 3.2.2, pp. 210–211)*:
- A single parity bit has distance 2 and detects any single error. On a badly garbled block it catches an error only with probability 0.5.
- **Detection is much cheaper than correction** at low error rates. Bit error rate $10^{-6}$, 1000-bit blocks: Hamming correction needs 10 check bits per block = **10 000 bits per Mbit**. Parity + retransmission needs 1 bit per block (1000 bits) plus about one retransmitted block of 1001 bits = **2001 bits per Mbit**.
- **Interleaving:** compute parity over the **columns** but transmit **row by row**. A burst of length $\le n$ (row width) then hits each column at most once and is always detected. A badly garbled block gets through with probability $2^{-n}$.

**Checksums** *(Book, Sec. 3.2.2, pp. 211–212)*: the 16-bit **Internet checksum** (used in IP) adds the message as 16-bit words in **one's complement** arithmetic (overflow is added back into the low bits). It catches errors that parity misses (e.g., the lowest bit flipping in two different words), but it is weak against reordering, inserted zeros and splices. **Fletcher's checksum** adds a positional component.

#### 7.3 Cyclic Redundancy Check (CRC) (M04-32 to M04-35)

**Idea (M04-32):** add **k redundant bits** to an **n-bit message**.
- Represent the $n$-bit message as a polynomial of degree $n-1$. Example: $M = 10011010$ corresponds to $M(x) = x^7 + x^4 + x^3 + x^1$.
- Let $k$ be the degree of a **divisor (generator) polynomial** $C(x)$, e.g., $C(x) = x^3 + x^2 + 1$ (bits `1101`).
- Transmit a polynomial $P(x)$ that is **evenly divisible** by $C(x)$. The receiver gets $P(x) + E(x)$; $E(x) = 0$ means no error.
- The receiver divides $(P(x) + E(x))$ by $C(x)$. The remainder is zero in only two cases:
  - $E(x) = 0$ (no error), or
  - $E(x)$ is exactly divisible by $C(x)$.
- Choose $C(x)$ so that the second case is **extremely rare**.

**Arithmetic modulo 2** *(Book, Sec. 3.2.2, p. 212)*: no carries and no borrows. Addition and subtraction are both **XOR**. So $P(x) + E(x)$ simply means "flip the bits where $E$ has a 1". Long division works as usual, except that each subtraction is an XOR; the divisor "goes into" a number if that number has as many bits as the divisor (i.e., the leading bit is 1).

**Algorithm (book's formulation)** *(Book, Sec. 3.2.2, p. 213)*:
1. Let $r$ be the degree of $G(x)$ (slides: $k$, $C(x)$). Append $r$ zero bits → $x^r M(x)$.
2. Divide $x^r M(x)$ by $G(x)$ modulo 2.
3. Subtract (XOR) the remainder from $x^r M(x)$. The result $T(x)$ is the frame to transmit.

$T(x)$ is divisible by $G(x)$ for the same reason as in decimal: if you reduce a dividend by its remainder, the rest is divisible (book: $210\,278 - 2399 = 207\,879$ is divisible by $10\,941$). Requirement: the highest and lowest bits of $G(x)$ must be 1.

**Worked example from the slide (M04-33):** $M = 10011010$, $C(x) = x^3 + x^2 + 1 = 1101$, $k = 3$.

*Step 1:* multiply by $x^3$, i.e., append three zeros: $x^{10} + x^7 + x^6 + x^4$ = `10011010000`.

*Step 2:* divide by `1101` (each step: if the leading bit is 1, XOR with `1101`; otherwise XOR with `0000`; then bring down the next bit):

```
          11111001          ← quotient (not of interest for CRC)
       ____________
 1101 ) 10011010000
        1101
        ----
         1001               ← 100 + next bit 1
         1101
         ----
          1000              ← 100 + next bit 0
          1101
          ----
           1011             ← 101 + next bit 1
           1101
           ----
            1100            ← 110 + next bit 0
            1101
            ----
             0010           ← 001 + next bit 0 (leading 0 → XOR 0000)
             0000
             ----
              0100          ← 010 + next bit 0 (leading 0 → XOR 0000)
              0000
              ----
               1000         ← 100 + last bit 0
               1101
               ----
                101         ← remainder (k = 3 bits)
```

*Step 3:* subtract the remainder (= XOR into the last 3 bits): `10011010000` − `101` = **`10011010101`**. This is sent, and it is exactly divisible by $C(x)$.

*Receiver check:* dividing `10011010101` by `1101` gives remainder `000` → accepted.

> [!note] Additional explanation (not from slides or book)
> Note that the transmitted frame is simply **message + remainder**: `10011010` followed by `101`. Because the last $k$ bits of $x^k M(x)$ are zeros, "subtracting" the remainder just writes it into those positions. This is why CRC is a *systematic* code: the data bits are sent unchanged and the check bits are appended (the book uses this term in Sec. 3.2.1, p. 204).

The book's own example: frame `1101011111`, $G(x) = x^4 + x + 1$ (`10011`), remainder `0010`, transmitted frame `11010111110010` *(Book, Sec. 3.2.2, p. 214, Fig. 3-9)*.

**What a CRC detects (M04-34):**
- **All single-bit errors**, as long as the $x^k$ and $x^0$ terms of $C(x)$ have non-zero coefficients.
- **All double-bit errors**, as long as $C(x)$ has a factor with at least three terms.
- **Any odd number of errors**, as long as $C(x)$ contains the factor $(x+1)$.
- **Any burst error** shorter than $k$ bits.
- **Most** burst errors longer than $k$ bits.

**Why these properties hold — the book's proof ideas** *(Book, Sec. 3.2.2, pp. 213–215)*:

The receiver computes $[T(x) + E(x)] / G(x)$. Since $T(x)/G(x)$ has remainder 0, only $E(x)/G(x)$ matters. **An error goes unnoticed exactly when $G(x)$ divides $E(x)$.**

1. *Single-bit error:* $E(x) = x^i$. If $G(x)$ has two or more terms, it cannot divide $x^i$ (a multiple of a polynomial with two terms always has at least two terms). → detected.
2. *Two errors:* $E(x) = x^i + x^j = x^j(x^{i-j} + 1)$ with $i > j$. If $G(x)$ is not divisible by $x$, a sufficient condition is that $G(x)$ does not divide $x^k + 1$ for any $k$ up to the maximum frame length. Example: $x^{15} + x^{14} + 1$ divides no $x^k + 1$ for $k < 32\,768$.
3. *Odd number of errors:* $E(x)$ then has an odd number of terms. No polynomial with an odd number of terms has $(x+1)$ as a factor modulo 2. So if $(x+1)$ is a factor of $G(x)$, $G$ cannot divide such an $E$. → detected.
4. *Burst of length $\le r$:* $E(x) = x^i (x^{b-1} + \dots + 1)$ with $b \le r$. $G(x)$ has an $x^0$ term, so it does not share the factor $x^i$, and the bracket has a smaller degree than $G(x)$, so $G$ cannot divide it. → detected.
5. *Longer bursts:* a burst of length $r+1$ slips through only if it is identical to $G(x)$. Probability $(1/2)^{r-1}$. Longer bursts or several bursts slip through with probability $(1/2)^r$.

> [!warning] Slides and book state the burst condition slightly differently
> The slides say bursts "less than $k$ bits" are detected; the book says all bursts of length **$\le r$** ($r$ = degree, same as the slides' $k$) *(Book, Sec. 3.2.2, p. 214)*. The book's statement is the stronger one (it includes length exactly $r$). For double-bit errors the slides give the condition "a factor with at least three terms", the book gives "$G(x)$ does not divide $x^k+1$ for $k$ up to the frame length". Follow the slides in the exam, but be aware of the difference.

**Common polynomials (M04-35):**

| CRC | $C(x)$ |
|---|---|
| CRC-8 | $x^8 + x^2 + x + 1$ |
| CRC-10 | $x^{10} + x^9 + x^5 + x^4 + x + 1$ |
| CRC-12 | $x^{12} + x^{11} + x^3 + x^2 + x + 1$ |
| CRC-16 | $x^{16} + x^{15} + x^2 + 1$ |
| CRC-CCITT | $x^{16} + x^{12} + x^5 + 1$ |
| CRC-32 | $x^{32} + x^{26} + x^{23} + x^{22} + x^{16} + x^{12} + x^{11} + x^{10} + x^8 + x^7 + x^5 + x^4 + x^2 + x + 1$ |

The 16-bit CRCs detect: all single and double errors, all errors with an odd number of bits, **all burst errors $\le$ 16 bits**, and **99.998 %** of bursts of 18 bits or longer.

> [!warning] Unclear table columns
> The slide's table has two extra columns "Bit char" and "Bit CRC" with values like 6/6, 8/8, 8/16\*. These seem to give the character size and CRC size for some rows, but the assignment to rows was lost in the text extraction. Please check slide M04-35.

The CRC-32 above is the one used in **IEEE 802** (Ethernet) and in PPP over SONET. It detects all bursts up to 32 bits and all errors affecting an odd number of bits. Exhaustive searches later found better 32-bit CRCs with Hamming distance 6 for typical message sizes, vs. only 4 for the IEEE CRC-32. In practice, CRCs are computed in **hardware with simple shift registers** *(Book, Sec. 3.2.2, p. 215)*.

#### 7.4 Forward Error Correction (FEC) (M04-36, M04-37)
FEC = **error detection and correction at the same time**:
- From $h$ original data units, generate $h + k$ data units with a dedicated coding scheme.
- Transmit all $h + k$.
- **Any $h$ received units** are enough to decode the original content.
- **Advantage:** reduced delay in the error case (no round trip for a retransmission).
- **Drawback:** additional bandwidth for the redundant units, but only a small drawback if $h \gg k$.

Slide figure: $h = 3$ units A, B, C are coded into 5 units. Units 2 and 4 are lost; the receiver gets 1, 3, 5 and the FEC decoder still reconstructs A, B, C.

**Worked example (M04-37):** two data units A and B, 2 bits each. Redundant units:

$$C = A + B \qquad D = A + 10 \cdot B$$

The arithmetic uses these tables from the slide (2-bit values):

| + | 00 | 01 | 10 | 11 |
|---|---|---|---|---|
| **00** | 00 | 01 | 10 | 11 |
| **01** | 01 | 00 | 11 | 10 |
| **10** | 10 | 11 | 00 | 01 |
| **11** | 11 | 10 | 01 | 00 |

| * | 00 | 01 | 10 | 11 |
|---|---|---|---|---|
| **00** | 00 | 00 | 00 | 00 |
| **01** | 00 | 01 | 10 | 11 |
| **10** | 00 | 10 | 11 | 01 |
| **11** | 00 | 11 | 01 | 10 |

"+" is plain XOR. "*" is a special multiplication (note $10 \cdot 10 = 11$, not $00$).

**Which two units are enough? (slide table)**

| Arrived | A = | B = |
|---|---|---|
| A, B | — | — |
| A, C | — | $A + C$ |
| A, D | — | $11 \cdot (A + D)$ |
| B, C | $B + C$ | — |
| B, D | $D + 10 \cdot B$ | — |
| C, D | $11 \cdot C + 10 \cdot D$ | $10 \cdot (C + D)$ |

**Step by step with A = 10, B = 00:**
1. Encode: $C = 10 + 00 = 10$; $D = 10 + 10 \cdot 00 = 10 + 00 = 10$.
2. Suppose only **B and C** arrive: $A = B + C = 00 + 10 = 10$ ✓.
3. Suppose only **C and D** arrive: $B = 10 \cdot (C + D) = 10 \cdot (10 + 10) = 10 \cdot 00 = 00$ ✓; $A = 11 \cdot 10 + 10 \cdot 10 = 01 + 11 = 10$ ✓.
4. Suppose only **A and D** arrive: $B = 11 \cdot (A + D) = 11 \cdot 00 = 00$ ✓.

> [!note] Additional explanation (not from slides or book): why the funny multiplication?
> The tables are the arithmetic of the **finite field with 4 elements**, GF(4). Write $\alpha = 10$; then $11 = \alpha^2 = \alpha + 1$ and $\alpha^3 = 1$. Every non-zero element has an inverse ($10 \cdot 11 = 01$), so we can "divide", which is needed to solve for unknowns.
>
> Derivation for the (A, D) row: $D = A + \alpha B \Rightarrow \alpha B = A + D$ (in XOR arithmetic, minus = plus) $\Rightarrow B = \alpha^{-1}(A + D) = \alpha^2 (A+D) = 11 \cdot (A + D)$.
>
> Why not simply $D = A + B$ again? Then C and D would be identical and receiving only C and D would give one equation for two unknowns. The factor $10$ makes the two equations **independent**, so *any* two of the four units determine A and B. This is the same principle as the Reed–Solomon codes in the book ("a line is determined by two points; extra points on the same line are redundant", Sec. 3.2.1, p. 208). Losing a whole unit whose position is known is the book's **erasure** case.

**FEC codes used in practice** *(Book, Sec. 3.2.1, pp. 204–209)*:

| Code | Idea | Strength | Used in |
|---|---|---|---|
| **Hamming** | Check bits at positions 1, 2, 4, 8, …; each checks the positions whose binary expansion contains it. The failing checks (the **syndrome**) give the position of the error | Distance 3: corrects 1 error, reaches the bound $(m+r+1) \le 2^r$ | ECC memory |
| **Binary convolutional** | Not a block code: output depends on current and previous input bits (memory, **constraint length** $k$). Decoded with the **Viterbi** algorithm; supports **soft-decision** decoding | Good for isolated errors | GSM, satellite, 802.11 (NASA code, rate 1/2, $k = 7$) |
| **Reed–Solomon** | Polynomials over finite fields, works on $m$-bit **symbols**. $2t$ redundant symbols correct $t$ symbol errors (or $2t$ erasures) | Very good for bursts: (255, 233) corrects 16 byte errors = bursts up to 128 bits | DSL, cable, satellite, CDs, DVDs, Blu-ray |
| **LDPC** (Low-Density Parity Check) | Each output bit depends on few input bits (sparse matrix), iterative decoding | Best in practice for large blocks | DVB, 10 Gbit/s Ethernet, newer 802.11 |

**Hamming (11,7) example from the book** for ASCII "A" = `1000001` (even parity) *(Book, Sec. 3.2.1, pp. 206–207)*:
- Data bits go to positions 3, 5, 6, 7, 9, 10, 11; check bits to 1, 2, 4, 8.
- $p_1$ checks 1, 3, 5, 7, 9, 11 → 0; $p_2$ checks 2, 3, 6, 7, 10, 11 → 0; $p_4$ checks 4–7 → 0; $p_8$ checks 8–11 → 1.
- Sent codeword: `00100001001`. Bit 5 flips on the channel → received `00101001001`.
- Check results (for 8, 4, 2, 1): 0, 1, 0, 1 → syndrome `0101` = **5** → flip bit 5 → message "A" recovered.

#### 7.5 Where do the checks belong? The end-to-end argument *(Book, Sec. 6.2.4, pp. 522–523)*
The same mechanisms (error-detecting code, sequence numbers + ACK + retransmission, window limit, sliding window) appear at the link **and** the transport layer. They are not redundant, because they differ in **function** and **degree**:

- **Function:** a link checksum protects a frame on **one link**; a transport checksum protects a segment along the **whole path**. Saltzer et al. describe packets that were corrupted *inside a router*. Every link check passed, but the data were wrong. **End-to-end argument:** the end-to-end check is *essential for correctness*; link checks are *not essential*, but valuable for performance (a corrupted packet is not carried along the whole path).
- **Degree:** most wireless links have such a small bandwidth-delay product that not even one frame fits "in the link", so **802.11 uses stop-and-wait**. Fiber and switched Ethernet have so few errors that link retransmissions are often omitted entirely. TCP connections, in contrast, often have bandwidth-delay products much larger than one segment, so they need **large sliding windows**. Stop-and-wait would limit them to one segment per round trip, no matter how fast the network is.

> [!warning] Inconsistent numbers in the book
> The book's example (1 Mbit/s across the U.S., RTT 100 ms) says that 200 kbit are "stored at the receiver" per send-and-ACK cycle and that stop-and-wait gives "one segment every 200 msec" *(Book, Sec. 6.2.4, p. 523)*. With an RTT of 100 ms, 1 Mbit/s × 100 ms = 100 kbit and one segment per 100 ms would be expected. The 200 values only fit an RTT of 200 ms. The point of the example (stop-and-wait cripples long paths) is unaffected.

---

### 8. Summary table: who does what

| Problem | Mechanism | Layer (typical) |
|---|---|---|
| Receiver loses bit timing | Line code with transitions (Manchester, 4B/5B, scrambling, bit stuffing) | 1 (bit stuffing: 2) |
| Where does a frame start/end? | Flags + bit/byte stuffing, byte count, clock (125 µs), coding violations | 2 |
| Bits flipped | Parity, checksum, CRC (detect) / FEC (correct) | 1, 2, 3, 4 |
| Frame lost | Timer + retransmission, NACK, sequence numbers | 2, 4 |
| Duplicate frame | Sequence numbers | 2, 4 |
| Wrong order | Sequence numbers + receiver buffer | 2, 4 |
| Receiver overloaded | XON/XOFF, stop-and-wait, sliding window, credits, rate-based pacing | 2, 4 |

---

## Connections
- **Builds on [[L01 - Networks, Architectures, Services, and Protocols]]:** the service types (connectionless vs. connection-oriented, acknowledged vs. unacknowledged) are now implemented with concrete mechanisms. The terms PDU/SDU and the idea that each layer adds a header (frame = header + packet + trailer) are used throughout. The book's protocol model (network layer never sees the frame header) is the layer-independence principle from L01 in action.
- **Builds on [[L02 - Basic Concepts - Links, Multiplexing, Physical Media and Modulation]]:** the line codes (NRZ, NRZI, Manchester, 4B/5B) and baud vs. bit rate; the 125 µs telephone frame (T1/E1) behind clock-based framing; propagation delay, transmission time and path capacity, which become the **bandwidth-delay product** that decides the window size here.
- **Prepares for:**
  - the **MAC sublayer and Ethernet** (book Ch. 4): preamble + length framing, CRC-32 as Ethernet's FCS, unacknowledged connectionless service; 802.11 as stop-and-wait with ACKs;
  - the **transport layer and TCP** (book Ch. 6): sliding window with cumulative ACKs, the separate *Window size* field (credit scheme), retransmission timers, and the extension of flow control to **congestion control**;
  - the end-to-end argument, which explains why TCP repeats checks that links already do.

---

## Check Your Understanding

> [!question]- 1. A protocol uses byte-count framing and a CRC. A single bit error hits the count field of one frame. Why is detecting this error with the CRC not enough to recover?
> The CRC will (most likely) tell the receiver that the frame is bad. But the receiver also used the wrong count to decide where the frame *ends*, so it now reads the start of the next frame from the wrong position, and every following "frame" is garbage. Asking for a retransmission does not help either: the receiver does not know how many bytes to skip to reach the start of the retransmitted frame. Detecting an error is not the same as resynchronizing. Flag-based framing solves this, because the receiver can always scan for the next flag. That is why the byte count is usually combined with something else (preamble in Ethernet) *(Book, Sec. 3.1.2, p. 197)*.

> [!question]- 2. Apply HDLC bit stuffing to the payload `0111111011111000`. What is sent, and what would go wrong without stuffing?
> Insert a 0 after every five consecutive 1s, and restart counting after each inserted 0:
> `0` · `11111` → insert `0` · `1` · `0` · `11111` → insert `0` · `000`
> Sent: `011111010111110000` (16 + 2 = 18 bits).
> Without stuffing, the first 8 payload bits are `01111110`, which is exactly the flag. The receiver would think the frame ends after the first byte and would misread everything after it.
> Note the second stuffed 0: the data after the five 1s is a 0 anyway, but the sender must still insert one, because the receiver *always* deletes the 0 that follows five 1s. Otherwise it would delete a real data bit.

> [!question]- 3. Explain in your own words why stop-and-wait needs only a 1-bit sequence number, but Go-Back-N with a window of 7 needs at least 3 bits — and Selective Repeat with a window of 7 needs at least 4 bits.
> Stop-and-wait: at any time only frame $m$ is in flight, and the receiver can only be confused between $m$ and $m+1$ (a duplicate of the last frame vs. the new one). Two values suffice.
> Go-Back-N: the sender may have up to $w$ frames outstanding; the receiver window is 1. The sender must be able to tell "all $w$ arrived" from "all $w$ were lost" when it sees the same ACK twice. This requires $w \le 2^n - 1$, so for $w = 7$: $n \ge 3$.
> Selective Repeat: the receiver accepts *any* frame in its window, so the window it moves to must not overlap the old one. Otherwise an old retransmitted frame is accepted as new. This requires $w \le 2^{n-1}$, so for $w = 7$: $2^{n-1} \ge 7 \Rightarrow n \ge 4$.

> [!question]- 4. A 10 Mbit/s link has a one-way propagation delay of 5 ms. Frames are 1250 bytes. (a) What utilization does stop-and-wait reach? (b) What window size is needed for full utilization?
> Frame = 10 000 bits → transmission time $= 10\,000 / 10^7 = 1$ ms.
> $BD = 10^7 \cdot 0.005 = 50\,000$ bits $= 5$ frames.
> (a) Stop-and-wait: $w/(1 + 2BD) = 1/11 \approx 9\,\%$. (Check: 1 ms sending, then 10 ms until the ACK is back → 1 of 11 ms busy.)
> (b) $w = 2BD + 1 = 11$ frames.
> Note the sensitivity: with 10× the bandwidth (100 Mbit/s), $BD$ becomes 50 frames and stop-and-wait drops to about 1 %.

> [!question]- 5. The slides say "ACKs always required, NACK may be omitted". Why is it not the other way around (only NACKs, no ACKs)?
> A NACK can only be sent if the receiver *notices* a problem. If a frame (or the last frame of a burst) is lost completely, the receiver may not notice anything, so no NACK is ever sent, and a NACK can itself be lost. A sender relying only on NACKs would then never retransmit and would also never know when it can **free its buffers** (it must store data until it is sure they arrived). Positive ACKs plus a timer cover all cases: if the ACK does not come, retransmit. NACKs are just a speed-up that triggers the retransmission before the timer expires.

> [!question]- 6. Compute the CRC for the message `1101` with generator $C(x) = x^3 + x + 1$. Then show that the receiver detects a flipped leftmost bit.
> $C = 1011$, $k = 3$. Append three zeros: `1101000`.
> - `1101` XOR `1011` = `0110` → keep `110`, bring down `0` → `1100`
> - `1100` XOR `1011` = `0111` → keep `111`, bring down `0` → `1110`
> - `1110` XOR `1011` = `0101` → keep `101`, bring down `0` → `1010`
> - `1010` XOR `1011` = `0001` → remainder **`001`**
>
> Transmitted: `1101` + `001` = **`1101001`**. (Check: `1101001` ÷ `1011` leaves `000`.)
> Receiver gets `0101001` (first bit flipped):
> - `0101` → leading 0, XOR `0000` → `101`, bring down `0` → `1010`
> - `1010` XOR `1011` = `0001` → `001`, bring down `0` → `0010` → leading 0 → `010`, bring down `1` → `0101` → leading 0 → remainder **`101`** ≠ 0 → error detected.
>
> In polynomial terms, $E(x) = x^6$. $C(x)$ has more than one term, so it can never divide a single power of $x$: every single-bit error is caught.

> [!question]- 7. Compare Go-Back-N and Selective Repeat on (a) a satellite link with rare errors and (b) a high-speed long-distance link with frequent errors. What resource decides?
> The trade-off is **bandwidth vs. receiver buffer space** (and complexity).
> (a) Rare errors: Go-Back-N's waste only occurs at the rare error events, and it needs no receiver buffers and a simpler implementation. It is usually fine.
> (b) Frequent errors on a link with a large bandwidth-delay product: each error makes Go-Back-N resend about one RTT (up to twice the RTT, per the slides) worth of data, which wastes a lot of capacity. Selective Repeat only resends the bad frame, but the receiver must buffer everything that arrives during about two RTTs to deliver it in order, which can be large at high speed. If memory is available, Selective Repeat wins; if buffer space is the scarce resource, Go-Back-N.

> [!question]- 8. In the FEC example, A and B are lost and only C = 01 and D = 11 arrive. Recover A and B, and explain why the code would fail if D were defined as A + B.
> $C + D = 01 + 11 = 10$. $B = 10 \cdot (C + D) = 10 \cdot 10 = 11$.
> $A = 11 \cdot C + 10 \cdot D = 11 \cdot 01 + 10 \cdot 11 = 11 + 01 = 10$.
> Check: $C = A + B = 10 + 11 = 01$ ✓; $D = A + 10 \cdot B = 10 + 10 \cdot 11 = 10 + 01 = 11$ ✓.
> If $D = A + B$, then C and D would carry the same information. Receiving only C and D would give a single equation $A + B = C$ with two unknowns, so A and B could not be determined. The redundant units must be **independent** combinations of the data.

---

## Flashcards
#flashcards/cnds

What are the three objectives of the lecture "Basic Reliability Concepts"?::Make communication reliable (no lost data, errors detected, ideally guaranteed); understand the basic options on layers 1 and 2; overview of flow and error control on layers 2–4.

What does source coding do?::It reduces redundancy (lossless or lossy), e.g., Huffman, run length, DCT/FFT-based transformation, JPEG/MPEG.

What does channel coding do?::It adds structured redundancy to detect and correct errors.

What does cable/link coding do?::It assigns bits to physical signals.

What is baseline wander?
?
The drift of the signal's reference (average) level when a signal is unbalanced, e.g., long runs of equal bits. Receivers that use the average as decision threshold then decode more bits wrongly.

What is the main disadvantage of Manchester encoding?::It needs twice the bandwidth of NRZ (a transition in every bit).

Which line code did classic Ethernet use?::Manchester encoding.

How does NRZI encode bits?::1 = transition, 0 = no transition.

What is the overhead of 4B/5B?::25 % (4 data bits → 5 code bits).

What does 4B/5B guarantee?::Never more than three consecutive 0s.

Name the three framing approaches on the slides.::Sentinel-based, counter-based, clock-based.

How long is a frame in clock-based framing (telephony)?::125 µs.

In which networks is clock-based framing used?::PDH, SONET, SDH (plesiochronous/synchronous transmission networks).

What does FCS stand for, and what is it for?::Frame Check Sequence; it catches frames that were received or recognized incorrectly.

What is the HDLC flag?::01111110 (0x7E).

What is the rule of HDLC bit stuffing?::After five consecutive 1s in the data, the sender inserts a 0; the receiver removes a 0 that follows five 1s.

What do STX, ETX and DLE stand for?::Start of Text, End of Text, Data Link Escape.

How is a DLE in the data handled in character stuffing?::It is doubled (DLE DLE).

What is the escape byte in PPP, and how is the following byte changed?::0x7D; the following byte is XORed with 0x20 (e.g., 0x7E → 0x7D 0x5E).

Is PPP bit- or byte-oriented?::Byte-oriented (byte stuffing); HDLC is bit-oriented (bit stuffing).

What is the difference between error control and flow control?
?
Error control makes sure data arrive correctly and completely (detect/fix bit errors, losses, duplicates, wrong order). Flow control adapts the sending rate to the receiver so its buffers do not overflow.

Which ASCII control characters are XON and XOFF?::XON = DC1, XOFF = DC3.

Why is XON/XOFF suitable for full-duplex only?::The receiver must be able to send XOFF while the sender is still transmitting.

What does "CREDIT j" mean after "ACK i" in a credit-based scheme?::The sender may send up to data unit number i + j.

What is the flow control scheme with credit N = 1 called on the slides?::Stop-and-Go / Idle Repeat Request (IRQ); in the book: stop-and-wait.

Which three frame types does IRQ use?::Data (D), acknowledgement (ACK), negative acknowledgement (NACK).

What is implicit flow control?::The receiver slows the sender down by withholding acknowledgements.

What is the main problem of implicit flow control?::The sender cannot tell whether its packet was lost or the ACK is withheld due to overload.

What does a cumulative ACK[5] mean?::All frames 0 through 5 have been received.

How does a sliding-window sender detect a lost frame from the ACKs?::It receives multiple ACKs with the same sequence number.

Why does the loss of an ACK not require a retransmission with cumulative ACKs?::A later ACK (e.g., ACK[2]) also confirms all earlier frames.

What drawback of the basic sliding window does the slide name?::Flow control and error control are coupled.

Name two problems of window-based flow control.::When to offer new credit (overhead vs. smooth sending); bursty traffic with long RTT, high path capacity and small credits (data in transit cannot be influenced).

How does data unit pacing work?::After each data unit, a timer with minimal inter-sending time T_min is started; the next unit may be sent only after it expires.

Advantage and drawback of rate-based flow control?::Advantage: continuous flow of data units. Drawback: needs a high-resolution timer.

Which window size keeps a link fully utilized (book)?::w = 2BD + 1, where BD is the bandwidth-delay product in frames.

What is the upper bound on link utilization with window w?::w / (1 + 2BD).

What is piggybacking?::Attaching an acknowledgement to the next outgoing data frame instead of sending a separate ACK frame.

Name the five general protocol functions for reliability.::Sequence numbering, acknowledgement, retransmission, forward error correction, checksum calculation.

In M = {ij, typ, snn, sna, …}, what are snn and sna?::snn = sequence number of the message; sna = number of the next message expected.

What does the receiver do if snn = snr(ji)?::Increment snr(ji), send ACK with sna = snr(ji), process the message.

What does the receiver do if snn > snr(ji)?::Send NACK with sna = snr(ji) and delete the message (messages are missing).

Which are always required: ACKs or NACKs?::ACKs are always required; NACKs may be omitted.

What is the difference between selective and cumulative ACKs?::A selective ACK names one explicit PDU; a cumulative ACK confirms one or many sequences of PDUs at once.

What is the difference between sender-dependent and sender-independent ACKs?::Sender-dependent: the sender requests ACKs. Sender-independent: the receiver sends them periodically or event-driven.

What is Go-Back-N retransmission?::After an incorrectly received data unit, everything from that unit on is retransmitted.

What does ARQ stand for (slides)?::Automatic Repeat Request – a receiver-driven, explicit retransmission request.

Maximum window size for Go-Back-N with n-bit sequence numbers?::2^n − 1.

Maximum window size for Selective Repeat with n-bit sequence numbers?::2^(n−1) (half the sequence space).

Why does Go-Back-N need no receiver buffers?::The receiver accepts only the next in-order frame and discards all others.

Why does Selective Repeat need large buffers in high-speed networks?::Frames arriving during about twice the RTT after an error must be stored until the missing frame arrives, for in-order delivery.

How much bandwidth can Go-Back-N lose per error in high-speed networks (slides)?::Up to twice the RTT.

What is the Hamming distance of two codewords?::The number of bit positions in which they differ.

Which code distance is needed to detect d errors?::d + 1.

Which code distance is needed to correct d errors?::2d + 1.

What can a 2D parity check (character parity + BCC) do?::Detect single and double errors; correct single errors.

What does BCC stand for?::Block Check Character.

Even parity of the 7-bit word 1111111?::11111111 (parity bit 1).

Odd parity of the 7-bit word 0000000?::00000001.

What does the transmitted CRC frame P(x) have to satisfy?::It must be evenly divisible by the generator C(x).

In which two cases is the CRC remainder at the receiver zero?::E(x) = 0 (no error), or E(x) is exactly divisible by C(x).

How are addition and subtraction done in CRC (modulo-2) arithmetic?::Both are XOR (no carries, no borrows).

Which factor in C(x) makes a CRC detect all odd numbers of bit errors?::(x + 1).

Which burst errors does a CRC with generator degree k detect (slides)?::All bursts shorter than k bits (book: length ≤ k), and most longer ones.

What is the CRC-CCITT polynomial?::x^16 + x^12 + x^5 + 1.

What is the CRC-16 polynomial?::x^16 + x^15 + x^2 + 1.

Which CRC does IEEE 802 (Ethernet) use?::CRC-32.

What is the main idea of FEC?::Code h data units into h + k units; any h received units are enough to reconstruct the original.

Advantage and drawback of FEC?::Advantage: lower delay in the error case (no retransmission). Drawback: extra bandwidth for redundant units (small if h ≫ k).

What is the end-to-end argument?
?
The end-to-end (transport) check is essential for correctness, because errors can also happen inside routers. Link-layer checks are not essential, but they improve performance.

Which flow control scheme does 802.11 use at the link layer?::Stop-and-wait (each frame acknowledged before the next).

Which TCP header field carries the credit (buffer allocation)?::Window size.
