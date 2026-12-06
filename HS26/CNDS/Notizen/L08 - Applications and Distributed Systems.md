---
course: CNDS
week: 8
sources:
  - "[[M08-1up (1).pdf]]"
  - "[[M09-1up (1).pdf]]"
  - "[[HS26_CNDS_Exercise_8.pdf]]"
  - "[[HS26_CNDS_Exercise_07.pdf]]"
  - "Book, Sec. 6.4.2 (p. 543–544), 7.1.1–7.1.3, 7.2.1, 7.2.3–7.2.5, 7.3 intro, 7.3.1, 7.3.2 (HTML), 7.3.4, 7.5.2, 7.5.4 (intro)"
tags: [cnds]
---

# L08 – Applications and Distributed Systems

## Overview
Week 8 contains two modules. **M08, "Applications and Mechanisms"**, finally reaches **Layer 7**. It shows that a network is only worth something because of the distributed applications on top of it. It covers three examples in depth: **electronic mail** (SMTP for transfer, POP3/IMAP for final delivery, MIME for non-ASCII content), the **Domain Name System** (hierarchical name space, zones, name servers, recursive and iterative resolution, message format, DNSSEC) and the **World Wide Web** (URLs, HTTP, HTTPS, HTML). **M09, "Distributed Systems"**, opens Part II of the course. It defines a distributed system as *independent computers that appear to their users as a single coherent system*. It then discusses the six key challenges (transparency, heterogeneity, failure handling, openness, scalability, security), hardware architectures (multiprocessors vs. multicomputers), software concepts (distributed OS, network OS, **middleware**) and network interaction types (client/server, proxies, peer-to-peer). The two modules fit together well: DNS, e-mail and the Web are themselves large distributed systems, and they illustrate almost every M09 challenge (DNS for scalability through distribution and caching, the Web for location transparency).

> [!info] How the exercise sheets shaped this note
> - **E8 – "Basic Concepts of Distributed Systems"** (in `Week08/`) focuses on: the definition and examples of distributed systems, the key challenges, request–response in client/server, intranet vs. Internet, types of failures, cloud computing, middleware, openness, network interaction types, the eight kinds of transparency, and a practical socket client/server exercise (messaging pattern). These topics get extra depth in Part B.
> - **E7 – "Applications and Mechanisms"** (in `Week07/`) matches **M08** (see the warning in [[L07 - End-to-end Protocols]]). It focuses on application protocols and their use cases, MIME, forging the e-mail sender, DNS facts (DNSSEC, zones, name servers, message contents, transport), recursive vs. iterative lookups, the structure of an HTTP response, HTML vs. styling, URL syntax and special characters in URLs, why HTTP became so popular, and DNS records/TTL (with `dig`). These topics get extra depth in Part A.
> - Neither sheet is solved here.

> [!warning] Parts of the exercise sheet not covered by these slides
> The second half of E8 ("E8 – Naming": flat, hierarchical and attribute-based naming, locating mobile entities with broadcasting/forwarding pointers, and a practical exercise on the **Chord DHT** with finger tables) is **not covered by M08 or M09**. Only DNS, as an example of hierarchical naming, appears here. These topics probably belong to a later module. They are left out of this note instead of being guessed.

> [!warning] Textbook coverage
> The course textbook (Tanenbaum/Wetherall, *Computer Networks*) covers M08 well (Ch. 7). It does **not** have a chapter on distributed-systems concepts (transparency, failure classes, DOS/NOS/middleware, multiprocessors). Some M09 slides cite figure numbers like "1.6", which point to a separate distributed-systems textbook that is not in the vault. For Part B, the book is used only where it touches the topic: RPC as middleware (Sec. 6.4.2), server farms and Web proxies (Sec. 7.5.2) and peer-to-peer networks (Sec. 7.5.4).

> [!warning] Slides with figures
> Several slides are mainly figures whose content could not be extracted: M08-12 (MIME example in Outlook), M08-26 (root server map), M08-28 (DNS vulnerabilities, only the labels were readable), M09-4/5 (scale), M09-8 to M09-12 (examples), M09-22 (scalability chart, CAGR), M09-26 to M09-28, M09-30 to M09-33 and M09-37/38. The tables on M09-20 and M09-40 were extracted out of order and are reconstructed below; see the warnings there.

---

## Key Concepts

**PART A – M08: Applications and Mechanisms**

### A1. Objectives and topics (M08-2)
- Communication networks only bring a benefit **if the distributed applications on top of them provide measurable benefits**.
- Three examples: one used **billions of times per day for message exchange** (e-mail), one that makes the Internet **human-readable through names** (DNS), one that offers a **distributed information platform** (WWW, leading on to distributed systems).
- A **reliable and stable Internet is key**.

The book explains why DNS comes first *(Book, Ch. 7 intro, p. 611)*: even the application layer needs **support protocols** so that the actual applications work. DNS, which handles naming, is the most important of them.

| Application | Purpose | Application protocol(s) | Transport | Well-known port(s) |
|---|---|---|---|---|
| E-mail transfer | Move mail between servers, submit mail | SMTP | TCP | 25 (submission: 587) |
| E-mail final delivery | Fetch/manage mail from the mailbox | POP3, IMAP | TCP | 110, 143 |
| Naming | Map names to IP addresses and other data | DNS | UDP (mainly) | 53 |
| Web | Fetch hypertext documents | HTTP, HTTPS | TCP | 80, 443 |

Ports and transport protocols are taken from [[L07 - End-to-end Protocols]] and *(Book, Sec. 6.5.2, p. 554; Sec. 7.2.4–7.2.5, pp. 638–644)*.

---

### A2. Electronic mail

#### A2.1 Architecture (M08-3)
```mermaid
flowchart LR
    UA1["Sender<br/>User Agent<br/>(Elm, Messenger, Outlook, ...)"] -- SMTP --> MTA1["Message<br/>Transfer Agent"]
    MTA1 -- "SMTP<br/>(TCP connections)" --> MTA2["Mail Server<br/>Message Transfer Agent<br/>+ Mailbox"]
    MTA2 --- POPS["POP Server"]
    POPS -- POP --> POPC["POP Client<br/>Receiver User Agent"]
```
- **User Agent (UA):** the program a person uses to write and read mail.
- **Message Transfer Agent (MTA):** moves mail through the system. **Multiple mail gateways may exist** between sender and mail server.
- **Mailbox:** stores incoming mail on the mail server.
- **SMTP** (Simple Mail Transfer Protocol) transfers mail. **POP** (Post Office Protocol) fetches it from the mailbox. All of them use **TCP connections**.

The book splits the journey into three steps *(Book, Sec. 7.2.1, pp. 624–625, Fig. 7-7)*: **(1) mail submission** (UA → MTA), **(2) message transfer** (MTA → MTA via SMTP) and **(3) final delivery** (mailbox → receiving UA). User agents run only when the user wants them. MTAs are **system processes on servers that are always available**. MTAs also implement **mailing lists**: an identical copy goes to everyone on a list. Because mailboxes live on the server, one user can use several UAs on several computers to access the same mailbox.

#### A2.2 Goal and characteristics (M08-4)
- **Goal:** international exchange of electronic messages between **humans**.
- **Major characteristics:**
  - **asynchronous** sender and receiver: the receiver does not need to be online when the mail is sent;
  - **store-and-forward switching**: each MTA stores the whole message and then forwards it (like message switching in [[L05 - Packet Switching and Internetworking]]).
- **Basic functions:** writing e-mails; transfer to the destination; indicating success, errors and received messages; storing messages.
- **Protocols:** **SMTP** (Internet) and **X.400** (OSI).

#### A2.3 SMTP (M08-5)
**Purpose:** transfer mail between mail servers (and submit mail from UA to server). **Layer:** 7, over TCP port 25.

- **Direct TCP connections between mail servers.**
  - **Several messages** can be sent within one TCP connection.
  - The TCP connection can also be used in the **backward direction**.
- **Messages:**
  - contain **ASCII text only**;
  - the maximum message size may be limited, e.g. to **64 kByte**;
  - message formats: **text (RFC 822)** and **MIME** (Multipurpose Internet Mail Extensions).
- **Commands between client and server:**

| Command | Meaning |
|---|---|
| `HELO` | Introduction (client identifies itself) |
| `MAIL FROM:` | Information about the sender |
| `RCPT TO:` | Information about the receiver |
| `DATA` | Sending the message |
| `QUIT` | Finalization |
| `VRFY` | Verification of a user name |
| `EXPN` | Expand: information about (mailing) lists |

- The **receiver acknowledges every message.**

**Message sequence** (based on the book's example, *Book, Sec. 7.2.4, pp. 639–640, Fig. 7-15*):
```mermaid
sequenceDiagram
    participant C as Client (sending MTA)
    participant S as Server (receiving MTA, port 25)
    Note over C,S: TCP connection established
    S->>C: 220 ee.uwa.edu.au SMTP service ready
    C->>S: HELO abcd.com
    S->>C: 250 ... says hello ...
    C->>S: MAIL FROM: <alice@cs.washington.edu>
    S->>C: 250 sender ok
    C->>S: RCPT TO: <bob@ee.uwa.edu.au>
    S->>C: 250 recipient ok
    C->>S: DATA
    S->>C: 354 Send mail; end with "." on a line by itself
    C->>S: header lines, blank line, body, then "."
    S->>C: 250 message accepted
    C->>S: QUIT
    S->>C: 221 ... closing connection
```
Details from the book *(Book, Sec. 7.2.4, pp. 638–643)*:
- The **server speaks first** (220 greeting). If it is not ready, the client tries again later.
- Each `RCPT` is accepted or rejected **individually**, so a message can still reach the valid recipients.
- Only the **three-digit reply code** matters. The text after it is free.
- **No checksums** are needed, because TCP already gives a reliable byte stream.
- SMTP is a **simple ASCII protocol on purpose**: easy to develop, test and debug by hand (`telnet mail.isp.com 25`). Most Internet application protocols work this way, HTTP included.
- **Limitations of basic SMTP:** (1) **no authentication**, so the `MAIL FROM` address can be anything, which helps spammers; (2) **ASCII only**, so binary data needs base64 and wastes bandwidth; (3) **no encryption**, mail travels in the clear.
- These are fixed by **ESMTP** (Extended SMTP). The client sends **`EHLO`** instead of `HELO`, and the server lists its extensions, e.g. `AUTH`, `BINARYMIME`, `CHUNKING`, `SIZE`, `STARTTLS`, `UTF8SMTP` (Fig. 7-16).
- **Mail submission** from a UA normally uses SMTP with **AUTH** on port **587**. A server that relays mail for anyone (**open mail relay**) attracts spammers.
- **Finding the receiving server:** the sending MTA asks DNS for the **MX records** of the recipient's domain and opens a TCP connection to port 25 there. Transfer then happens **in a single hop** from the initial to the final MTA (mailing lists and forwarding create several separate deliveries).
- **Anti-forgery checks:** the receiving MTA can check in DNS whether the IP address of the connecting MTA matches its name, and whether the sending domain publishes a **mail sending policy** in **SPF/TXT records** (e.g., "mail from cs.washington.edu always comes from june.cs.washington.edu"). These checks do not prove the mail is not spam. They only make it harder to fake where it comes from.

#### A2.4 Envelope, header and body (M08-6)
- **Envelope:** contains the information needed to **transport the message to the receiver**. Addressing is **based on DNS** (e.g., `stiller@acm.org`). It is interpreted by the **MTA**.
- **Header:** additional fields such as `To:`, `CC:`, `From:`, `Subject:`, `Date:` ... It is interpreted by the **User Agent**. **SMTP integrates the envelope fields into the header.**
- **Body:** the message itself.

The book compares this to paper mail *(Book, Sec. 7.2.1, p. 625, Fig. 7-8)*: the envelope carries what the post office needs (destination, priority, security level). The header carries control information for the user agents. The body is "entirely for the human recipient". Because RFC 822 did not clearly separate envelope and header fields, the MTA usually **builds the envelope from some of the header fields**, "a somewhat old-fashioned mixing of message and envelope" *(Book, Sec. 7.2.3, p. 630)*.

Header fields related to transport *(Book, Sec. 7.2.3, pp. 631–632, Fig. 7-10/7-11)*:

| Header | Meaning |
|---|---|
| `To:` | Address(es) of primary recipient(s) |
| `Cc:` | Address(es) of secondary recipient(s). No technical difference to To: |
| `Bcc:` | Blind carbon copy: this line is deleted from the copies the other recipients get |
| `From:` | Person(s) who created the message (required) |
| `Sender:` | Address of the actual sender (may differ from From:, e.g. an assistant) |
| `Received:` | Added by **each transfer agent** along the route (identity, date/time) |
| `Return-Path:` | Added by the final MTA; meant as the path back to the sender |
| `Date:`, `Reply-To:`, `Message-Id:`, `In-Reply-To:`, `Subject:` | Used by the user agents and humans |
| `X-...` | Private headers; official headers will never start with X- |

The current standards are **RFC 5321** (SMTP, originally RFC 821) and **RFC 5322** (message format, originally RFC 822) *(Book, Sec. 7.2.1, p. 625)*.

> [!note] Additional explanation (not from slides or book)
> Why the visible sender of an e-mail can be faked: the `From:` header is just **text inside the message body that SMTP transfers** (after `DATA`). The receiving MTA does not check it against anything, and even the envelope address in `MAIL FROM:` is unauthenticated in basic SMTP. A UA shows whatever `From:` text it received. The countermeasures live outside basic SMTP: **authentication at submission** (SMTP AUTH), **DNS-based sender policies** (SPF, mentioned in the book; also DKIM and DMARC in practice), and **end-to-end signatures** of the message itself (S/MIME, PGP; see the security part of the course).

#### A2.5 Client operation (M08-7)
- **Problem:** e-mail servers must **always** be able to receive messages, but PCs and laptops are **connected only temporarily**.
- **Solution:** mail is stored on a server and transferred **from the server to the client** with a **client protocol**, and stored there.
- **Client protocols:**
  - **POP3** (Post Office Protocol Version 3);
  - **IMAP** (slide M08-7: "Interactive Mail Access Protocol");
  - **HTTP-based (webmail):** no dedicated software, a simple web browser does the job. Disadvantage on the slide: **slow processing of scripts**.

The book explains why SMTP cannot do final delivery *(Book, Sec. 7.2.5, p. 644)*: SMTP is a **push-based** protocol. It connects to a remote server and pushes the message. Final delivery works the other way round: the mailbox must stay on the server, and the UA may be offline whenever SMTP would try to push. So the UA must **pull**.

#### A2.6 IMAP (M08-8, M08-9)
- **Support of nomadic users** (users who access mail from different places).
- **Mail folders are defined on the server**, with **commands for remote folder manipulation**.
- E-mails **may stay stored on the server side**.
- **Partial download** of e-mails is possible, e.g. the header only.

**IMAP server states** (M08-8):
- **Non-authenticated:** authentication is required.
- **Authenticated:** a directory/folder must be selected.
- **Selected:** e-mails can be manipulated and downloaded.
- **Logout:** the session is closed down.

**State transitions** (M08-9, numbered as on the slide):
```mermaid
stateDiagram-v2
    [*] --> NotAuthenticated: 1. regular "OK" greeting
    [*] --> Authenticated: 2. "PREAUTH" greeting (authentication performed externally)
    [*] --> Logout: 3. set-up rejection
    NotAuthenticated --> Authenticated: 4. successful authentication
    Authenticated --> Selected: 5. successful selection of mailbox
    Selected --> Authenticated: 6. closing of mailbox
    NotAuthenticated --> Logout: 7. logout / connection closing
    Authenticated --> Logout: 7.
    Selected --> Logout: 7.
    Logout --> [*]
```

> [!warning] Unclear transition numbers
> The slide's diagram could only be extracted as text, so the arrows had to be reconstructed. The numbering above follows the order of the labels on the slide (1. OK greeting, 2. PREAUTH greeting, 3. rejection, 4. authentication, 5. mailbox selection, 6. closing of mailbox, 7. logout). It matches the IMAP standard (RFC 3501), but check it against the original figure.

From the book *(Book, Sec. 7.2.5, pp. 644–645)*:
- IMAP version 4 is defined in **RFC 3501**. The server listens on **port 143**.
- The client typically starts a secure transport first (`STARTTLS`), then logs in (`LOGIN`/`AUTHENTICATE`). After that it can list folders (`LIST`), select one (`SELECT`, read-only: `EXAMINE`), fetch messages or parts of them (`FETCH`), search on the server (`SEARCH`), set flags (`STORE`), copy (`COPY`), delete flagged messages (`EXPUNGE`), `CLOSE` and `LOGOUT` (Fig. 7-17).
- Messages can be addressed **by attributes** ("the first message from Alice"), and **searches run on the server**, so only matching messages are transferred.

**POP3 vs. IMAP** *(Book, Sec. 7.2.5, p. 644)*:

| | POP3 (RFC 1939) | IMAP (RFC 3501) |
|---|---|---|
| Where mail stays | Usually **downloaded** to the UA's computer | **Stays on the server** |
| Folders | No server-side folders | Server-side folders, remote manipulation |
| Several devices | Hard (mail is on one computer) | Easy (nomadic users) |
| Partial fetch / server search | No | Yes (e.g., headers only) |
| Risk | Mail lost if the client computer breaks | Server must store everything |
| Complexity | Simple | Many more features |
| Port | 110 | 143 |

**Webmail** *(Book, Sec. 7.2.5, pp. 645–646)*: the provider still receives mail with SMTP on port 25. But the user agent is a **set of web pages**, built on the fly from the mailbox after login and made responsive with JavaScript. Submission works by **posting data to a URL**. The web server then injects the message into the normal mail system.

#### A2.7 MIME (M08-10, M08-11)
**Problems of RFC 822-based standards** (M08-10):
- **no transmission of binary data** or executables;
- **ASCII only**;
- **no country-specific characters** (umlauts, accents, ...);
- mail servers with **limited message size** processing capabilities.

**MIME (Multipurpose Internet Mail Extensions)** adds:
- **additional header information**: **content type** (text, multipart, message, application, image, audio, ...) and **MIME version**;
- a definition of the **content transfer encoding**: mechanisms to **code binary data as ASCII characters**. Transfer syntaxes: **Base64, Quoted Printable, 7-bit ASCII, 8-bit ASCII**.

**MIME transfer encodings** (M08-11):

| Encoding | Content | Coding? |
|---|---|---|
| **7 bit** | ASCII characters, **short rows** | No coding |
| **8 bit** | ASCII and non-ASCII characters, short rows | No coding |
| **Binary** | ASCII and non-ASCII characters, **long rows** | No coding |
| **Quoted printable** | ASCII characters plus **hex codes**, e.g. form feed (decimal 12) → `=0C`. **Still readable.** | Yes |
| **Base64** | Maps 8-bit binary values onto ASCII: **24 bits (3 bytes) → 4 × 6 bits → 4 ASCII characters** (values restricted to 0 ... 63) | Yes |

The book explains the background *(Book, Sec. 7.2.3, pp. 632–637)*:
- **Key idea of MIME:** keep using the RFC 822 format, but **add structure to the body** and define **encoding rules** for non-ASCII content. So MIME mail could pass through the **existing MTAs unchanged**. Only the sending and receiving programs had to be updated.
- Why encoding is needed: SMTP expected **7-bit ASCII with lines of at most 1000 characters**. Binary data uses all 8 bits and has no line structure. "Short rows" on the slide means this line-length limit.
- **Five MIME headers:** `MIME-Version:`, `Content-Description:`, `Content-Id:`, `Content-Transfer-Encoding:`, `Content-Type:` (Fig. 7-12). A message without `MIME-Version:` is treated as plain English ASCII text.
- **Base64 alphabet:** `A`–`Z` = 0–25, `a`–`z` = 26–51, `0`–`9` = 52–61, `+` = 62, `/` = 63. `==` or `=` at the end mark that the last group had only 8 or 16 bits. Line breaks are ignored, so lines can be kept short.
- **Quoted-printable** is used for text that is almost entirely ASCII. Every character above 127 (and some control characters, trailing spaces, etc.) becomes `=` plus two hex digits. For such text, base64 would be wasteful and unreadable.
- **Content types** have the form `type/subtype` (registered at IANA):

| Type | Example subtypes | Description |
|---|---|---|
| text | plain, html, xml, css | Text in various formats |
| image | gif, jpeg, tiff | Pictures |
| audio | basic, mpeg, mp4 | Sounds |
| video | mpeg, mp4, quicktime | Movies |
| model | vrml | 3D model |
| application | octet-stream, pdf, javascript, zip | Data produced by applications |
| message | http, rfc822 | Encapsulated message (e.g., forwarding) |
| multipart | mixed, alternative, parallel, digest | Combination of multiple types |

- **multipart/mixed** is used for attachments (each part has its own type). **multipart/alternative** sends the same content in several forms (plain text, HTML, PDF), ordered from simplest to richest; the UA shows the best it can. The parts are separated by `--` plus a **boundary string** given in the header.
- MIME types matter **far beyond e-mail**: web servers label every response with a MIME type so the browser knows how to display it (Sec. A4.4).
- Security note: types like `application/...` are executed or interpreted. Running programs or even "document" formats like PDF from mail is a **security hazard**.

> [!note] Additional explanation (not from slides or book)
> **Worked Base64 example:** encode the 3 ASCII bytes `M a n`.
> 1. ASCII codes: M = 77, a = 97, n = 110 → bits `01001101 01100001 01101110` (24 bits).
> 2. Split into four 6-bit groups: `010011 | 010110 | 000101 | 101110` = 19, 22, 5, 46.
> 3. Look up: 19 → `T`, 22 → `W`, 5 → `F`, 46 → `u`. Result: **`TWFu`**.
>
> Cost: every 3 bytes become 4 characters, so base64 makes data about **33 % larger** (plus line breaks). This is the "inefficient bandwidth use" the book mentions as a limitation of SMTP for large attachments.

#### A2.8 MIME-based e-mail example (M08-12)
The slide shows a MIME e-mail in MS Outlook: **text, a Word attachment, an image, and a text attachment**. Technically this is a `multipart/mixed` message with four parts, each with its own `Content-Type` and transfer encoding (e.g., the image and the Word file in base64).

---

### A3. Domain Name System (DNS)

#### A3.1 Motivation: DNS in the e-mail system (M08-13)
The slide connects e-mail and DNS. When a user sends mail to `user@ifi.uzh.ch`:
1. The mail program has the address `user@ifi.uzh.ch`.
2. It (or its SMTP server) asks a **DNS server** for the mail server of the domain **`ifi.uzh.ch`** (a mail exchange request).
3. DNS answers with the **IP address** of the mail server (on the slide `130.60.155.4`; the client's own address is `130.60.155.152`).

Then SMTP can open a TCP connection to that address. The receiver later fetches the mail via POP from its POP server.

#### A3.2 Names vs. addresses (M08-14)
- **Recursion is very important:** no single box can maintain all naming information of the world in one place.
- **Addresses:**
  - **fixed length**;
  - **tied to routing**, easy for computers to process;
  - **often changed** (e.g., when the server machine changes, or an address is reused for a client);
  - transport addresses are a **2-tuple (port, IP address)**.
- **Names:**
  - **variable length**;
  - **mnemonic**, easy for humans to remember (hosts or mailboxes).
- **Name space:** defines the set of possible names.
- DNS **hides addresses from Internet applications.**
- Standards: **RFC 1034 and RFC 1035 (November 1987).**

The book gives the history *(Book, Sec. 7.1, pp. 611–612)*: in the ARPANET there was simply one file, **`hosts.txt`**, with all names and addresses, fetched by every host every night. With millions of hosts this fails twice: the file becomes too large, and **name conflicts** would need **central management**, which is unthinkable for a worldwide network because of load and latency. **DNS was invented in 1983.** Its essence: a **hierarchical, domain-based naming scheme** plus a **distributed database** implementing it. Names also **decouple** a service from its machine: if a company moves its web server to another IP address, the name stays the same.

How it is used *(Book, Sec. 7.1, p. 612)*: an application calls a library procedure, the **resolver** (e.g., `gethostbyname`). The resolver sends a query to the **local DNS server**, gets the answer, and returns the IP address to the program. Queries and responses are **UDP packets**. With the address, the program can then open a TCP connection or send UDP packets.

#### A3.3 Flat vs. hierarchical name spaces (M08-15)
A name space consists of a set of **name-to-value bindings**.

| Flat name space | Hierarchical name space |
|---|---|
| Needs **centralized co-ordination** to avoid overlaps | Hierarchical names give a **structured** name space |
| **Not scalable** for many hosts (limited alphabet, maximum length) | **Locating objects** is simpler |
| Requests to a **centralized directory** are not practicable | **Control (name assignment) can be distributed** |
| **World-wide consistency of copies** is hard to achieve | **Names are maintained in a distributed way** |

The book's analogy *(Book, Sec. 7.1.1, p. 612)*: the postal system names people hierarchically (country, state, city, street, name). So the "Marvin Anderson on Main St." in White Plains, N.Y. cannot be confused with the one in Austin, Texas. Each level only has to keep names unique among its own children.

#### A3.4 Domain names and top-level domains (M08-16 to M08-18)
- DNS defines the **syntax**, the rules for **delegating a name authority**, and the implementation of a **distributed system that maps names onto addresses**.
- DNS-conforming names: **"Subdomain. … .Subdomain.Domain"**, e.g. `ifi.uzh.ch`.
- **Top-level domains (TLDs):**
  - **ccTLD:** two-letter **country code** from **ISO 3166** (e.g., `CH` Switzerland, `DE` Germany, `UK` Great Britain).
  - **uTLD** (unsponsored) and **sTLD** (sponsored): generic ones.

**Unsponsored TLDs** (M08-17):

| TLD | Meaning | Intended for |
|---|---|---|
| .arpa | ARPANET | Address and Routing Parameter Area |
| .biz | business | Companies, open to all |
| .com | commercial | US companies, open to all |
| .info | information | Information providers, open to all |
| .int | international | International organizations |
| .name | names | Private persons |
| .net | network | Network organizations, open to all |
| .org | organization | Non-commercial organizations, open to all |
| .pro | professionals | Lawyers, tax accountants, doctors, engineers (only USA, Canada, Germany, UK) |

**Sponsored TLDs** (M08-18): `.aero` (aeronautics, SITA only), `.asia` (ICANN region Asia/Australia/Pacific), `.cat` (Catalan language and culture), `.coop` (cooperatives), `.edu` (accredited US post-secondary education), `.gov` (US government only), `.jobs` (companies with job offers), `.mil` (US military only), `.mobi` (services for mobile devices), `.museum` (museums, members only), `.tel` (simplified calling of persons/companies), `.travel` (travel organizations), `.post` (postal and logistics companies, planned).

From the book *(Book, Sec. 7.1.1, pp. 612–616)*:
- The top of the hierarchy is managed by **ICANN** (Internet Corporation for Assigned Names and Numbers, founded 1998). TLDs are run by **registrars** appointed by ICANN. There are **over 250 TLDs**.
- Each domain is named by the **path upward to the (unnamed) root**, with dots between components: `eng.cisco.com.`. An **absolute** name ends with a dot. A **relative** name does not and must be interpreted in some context.
- Names are **case-insensitive**. A component can be at most **63 characters**, a full name at most **255 characters**.
- **Delegation:** to create `vlsi.cs.washington.edu`, you need permission from whoever manages `cs.washington.edu`. Once created, a domain can create its own subdomains **without asking anyone higher up**. This is how conflicts are avoided without central control.
- **Naming follows organizational boundaries, not physical networks.** Two departments on the same LAN can have different domains. One department split over two buildings normally has one domain.

#### A3.5 The DNS name space (M08-19)
- The **hierarchical name space separates domains.**
- A **zone** represents a **sub-tree of the name tree**.

```mermaid
flowchart TD
    root(("root"))
    root --- de & ch & arpa & net & org & gov & mil & edu & com & us
    ch --- uzh
    uzh --- ifi
    ifi --- dots["..."]
    org --- ieee
    edu --- yale
    yale --- eng
    com --- csg & gemini
    csg --- xyz
    xyz --- what["what-so-ever"]
```
The left part of the tree is organized by **country** (`de`, `ch`, `us`), the right part by **function** (`arpa`, `net`, `org`, `gov`, `mil`, `edu`, `com`, mainly US-centric).

> [!warning] Exact placement in the tree
> The tree on M08-19 is a figure. The parent–child links above (e.g., `csg` and `gemini` under `com`, `xyz` under `csg`) are reconstructed from the extracted text order and may not exactly match the figure. What matters is the principle: countries vs. functions at the top, organizations below, then departments and hosts.

The book stresses that the **choice of zone boundaries is up to each zone's administrator** *(Book, Sec. 7.1.3, pp. 619–620, Fig. 7-5)*. Example: `washington.edu` is one zone that also contains `eng.washington.edu` (the English department does not want its own name server), while `cs.washington.edu` is a **separate zone** with its own name servers. So a **domain** (a node and everything under it) is not the same as a **zone** (the part of the tree one set of name servers is responsible for).

#### A3.6 Resource records *(Book, Sec. 7.1.2, pp. 616–619)*
The slides mention record types A, MX, NS and PTR in passing (M08-25, M08-27). The book explains them. Every domain has a set of **resource records (RRs)**; together they form the DNS database. **The primary function of DNS is to map domain names onto resource records.** An RR is a **five-tuple**:

$$\text{Domain name} \quad \text{Time to live} \quad \text{Class} \quad \text{Type} \quad \text{Value}$$

- **Domain name:** the domain the record belongs to; the primary search key.
- **Time to live (TTL):** how stable the record is, i.e. **how long others may cache it**. For example 86400 (one day) for stable data, 60 (one minute) for volatile data.
- **Class:** for Internet information always **IN**.
- **Type:** see the table.
- **Value:** a number, a domain name or an ASCII string, depending on the type.

| Type | Meaning | Value |
|---|---|---|
| SOA | Start of authority | Parameters for this zone (primary source, admin e-mail, serial number, timers) |
| A | IPv4 address of a host | 32-bit integer |
| AAAA | IPv6 address of a host ("quad A") | 128-bit integer |
| MX | Mail exchange | Priority, domain willing to accept e-mail |
| NS | Name server | Name of a server for this domain |
| CNAME | Canonical name | Domain name (an **alias**) |
| PTR | Pointer | Alias for an IP address (used for **reverse lookups**: IP → name) |
| SPF | Sender policy framework | Text encoding of the mail sending policy |
| SRV | Service | Host that provides a given service |
| TXT | Text | Descriptive ASCII text (today often SPF data) |

Example records *(Book, Fig. 7-4, p. 618)*:
```
cs.vu.nl.   86400  IN  MX     1 zephyr
cs.vu.nl.   86400  IN  MX     2 top
cs.vu.nl.   86400  IN  NS     star
zephyr      86400  IN  A      130.37.20.10
www         86400  IN  CNAME  star.cs.vu.nl
```
Mail for `person@cs.vu.nl` goes first to `zephyr` (priority 1), then to `top` (priority 2). `www` is an alias, so the department can move its web server to another machine without changing the address people use.

#### A3.7 Name servers (M08-20)
**Every zone maintains:**
- a **zone file**: the subset of its domain that the zone is responsible for;
- **one primary name server (NS)**;
- **at least two secondary name servers.**

**Operation:**
- Every NS knows **a sub-part of the name space**.
- Every NS knows the **IP addresses of all name servers in the directly attached sub-domains** (this is what makes delegation work).
- Every NS **caches** addresses it already knows.
- **Secondary name servers** get **periodic updates** of their local database (**zone transfer**), driven by the **primary NS**.

The book adds *(Book, Sec. 7.1.3, pp. 619–620)*: a single name server for the whole database would be **overloaded and a single point of failure** ("if it ever went down, the entire Internet would be crippled"). So the name space is split into **non-overlapping zones**. The primary server reads its data from a **file on disk**. The secondaries copy it from the primary. Some name servers may be located **outside the zone** to improve reliability. An answer from a name server responsible for the zone is **authoritative** ("always correct"). An answer from a cache may be **out of date**.

#### A3.8 Name resolution: recursive vs. iterative (M08-21, M08-22)
- **Name resolution starts at the tree root** (unless something useful is cached).
- It is initiated by the **DNS resolver** inside the application.
- **Requests** are either
  - **non-recursive:** addressed to a **dedicated NS**, which answers only with what it knows (possibly just a referral);
  - **recursive:** the NS **recursively addresses the full DNS** on behalf of the requester and returns the final answer.

**DNS request with caches** (M08-22): the host first checks its **own cache**. If needed it sends a request to a **DNS server**, which checks its **cache** and its **database**, asks **additional DNS servers** if necessary, and returns the reply. Both the host and the server cache the answer.

The book's complete example *(Book, Sec. 7.1.3, pp. 620–622, Fig. 7-6)*: `flits.cs.vu.nl` wants the IP address of `robot.cs.washington.edu`, and nothing is cached.

```mermaid
sequenceDiagram
    participant H as Originator (flits.cs.vu.nl)
    participant L as Local name server (cs.vu.nl)
    participant R as Root name server
    participant E as edu name server
    participant U as UW name server (washington.edu)
    participant C as UW CS name server (cs.washington.edu)
    H->>L: 1. query robot.cs.washington.edu (type A, class IN)
    Note over H,L: recursive query
    L->>R: 2. query
    R->>L: 3. referral: edu name server
    L->>E: 4. query
    E->>L: 5. referral: washington.edu name server
    L->>U: 6. query
    U->>L: 7. referral: cs.washington.edu name server
    L->>C: 8. query
    C->>L: 9. authoritative answer: robot's A record
    Note over L,C: iterative queries (steps 2–9)
    L->>H: 10. answer
```

Three points from the book:
1. **Two query mechanisms in one resolution.** Host → local name server is **recursive**: the local server keeps working until it has the full answer and returns no partial answers. Local server → root, edu, UW, UW CS is **iterative**: each server returns only a **partial answer (referral)**, and the local server must continue itself. Busy servers, **especially the root servers, do not handle recursive queries**. The local server offers recursion as a service to its own hosts, so they do not need to run a full name server.
2. **Caching:** **all answers, including partial ones, are cached.** A second query for `robot.cs.washington.edu` is answered immediately. A query for `galah.cs.washington.edu` can go **directly** to the UW CS name server. The 10-step scenario is the **worst case**. Cached answers are **not authoritative**, so they must not live too long. This is exactly what the **TTL** field is for.
3. **Transport: UDP.** If no answer arrives quickly, the client retries and, after a few attempts, tries **another server for the domain**. A **16-bit identifier** is copied from the query into the response so that several outstanding queries can be matched.

You can explore this with **`dig`**, e.g. `dig @a.edu-servers.net robot.cs.washington.edu` shows the referral of step 4–5 *(Book, Sec. 7.1.3, p. 621)*.

> [!note] Additional explanation (not from slides or book)
> **Why the TTL is a trade-off.** A long TTL (e.g., one day) means fewer queries, less load on authoritative servers and faster lookups for everyone. But after a change, clients may use the **old** address for up to a day. A short TTL (e.g., 60 s) lets an operator switch a service to another machine almost immediately (useful for load balancing and CDNs, see the book's Sec. 7.5.3), at the price of many more queries. Operators often lower the TTL a day *before* a planned move, then raise it again afterwards.

#### A3.9 Format of DNS messages (M08-23 to M08-25)
**Queries and responses use a similar format** (M08-23):

| Field | Size |
|---|---|
| Identification · Parameter (flags) | 16 + 16 bit |
| Number of queries · Number of responses | 16 + 16 bit |
| Number of name authorities · Number of additional data | 16 + 16 bit |
| Query block | variable |
| Reply block | variable |
| Authority block | variable |
| Additional data block | variable |

The first three rows form the **12-byte DNS header**. The four counters tell how many entries follow in each of the four blocks. So **one message can carry several queries** and several answers.

**Entries** (M08-24):
- **DNS query:** queried DNS name (variable) · query type (16 bit) · query class (16 bit).
- **DNS response:** DNS name · type · class · **cache validity** (TTL) · **length of data** · **resource record** data.

**DNS packet format** (M08-25):

```
| IP | UDP | DNS header (12 byte) | Requests | Reply RRs | Authority RRs | Additional RRs |
```
- **DNS uses UDP:** efficient; no connection setup and no reliability are needed (a lost query is simply repeated).
- **DNS header:** contains the number of requests, the number of fields, and control information.
- **Requests:** contain DNS names (e.g., `www.amazon.de`) and the type of request (e.g., **A, MX, PTR**).
- **Reply / authority / additional RRs:** one or more resource records with the requested information. **Authority RRs** give the name(s) of the **name server(s) responsible** for this request. Additional RRs typically carry the A records of those name servers, so the client does not need another lookup.

> [!note] Additional explanation (not from slides or book)
> DNS is not limited to UDP. If an answer is too large for a UDP datagram (the original limit is 512 bytes), the server sets a "truncated" flag and the client repeats the query over **TCP** (also port 53). **Zone transfers** between primary and secondary name servers always use TCP. More recently, DNS can also be carried over encrypted channels (DNS over TLS, DNS over HTTPS). The slides' statement "DNS utilizes UDP" describes the normal case for ordinary lookups.

#### A3.10 Root servers and a resolution example (M08-26, M08-27)
- Locations of the DNS root servers: http://www.root-servers.org. **World-wide there are 13 root servers** (status 1.2.98 on the slide).
- **Root servers maintain the TLDs only:** they know the name servers of each TLD, nothing below.

The book adds *(Book, Sec. 7.1.3, p. 621)*: the 13 root servers are named `a.root-servers.net` to `m.root-servers.net`. Each is logically one server, but physically **heavily replicated** at many locations and reached via **anycast** (a packet goes to the nearest instance of the address). Every name server knows the root servers from a **configuration file** loaded into its cache at startup.

**Example** (M08-27): DNS maps names onto information, e.g. `www.ieee.org → 199.172.136.14`. The query `nslookup -q=mx ieee.org` returns:
- **MX record:** `ieee.org preference = 0, mail exchanger = gemini.ieee.org`;
- **NS records:** `ieee.org nameserver = auth01.ieee.org`, `dns.ieee.org`, `ns.uu.net`, `krypton.ieee.org`, `deepthought.ieee.org`;
- **A records** (as additional data): `gemini.ieee.org internet address = 199.172.136.14`, `auth01.ieee.org = 199.172.136.2`, `dns.ieee.org = 199.172.136.6`, `ns.uu.net = 137.39.1.3`, ...

Note that one name server (`ns.uu.net`) lies **outside** the `ieee.org` domain, which is exactly the book's reliability recommendation.

#### A3.11 DNS vulnerabilities and DNSSEC (M08-28, M08-29)
**Selected DNS vulnerabilities** (M08-28, from the figure labels):
- **unauthorized updates** of the database;
- **zone files with corrupted data**;
- **impersonating the DNS master** (a fake primary server);
- **altered zone data** on the secondary (slave) servers, e.g. during zone transfer;
- **impersonating a cache**;
- **cache pollution by data spoofing**: forged answers are put into a server's cache and then handed out to everyone who asks.

**DNSSEC** (M08-29):
- DNS is a **plain-text-based solution**: simple UDP, no sessions; a tree structure with delegations; each entity is responsible for a limited part. So **trust is needed**.
- **DNS Security Extensions (DNSSEC)** add layers on top of DNS that make it **verifiable between server and resolver**.
- **Data authenticity and integrity** by **signing resource record sets** with a **private DNSKEY**. **Children sign their zones with their private key** (and the parent vouches for the child's key, building a chain of trust).
- It adds **new record types** and adds a **PKI**.
- It addresses the vulnerabilities **cache pollution by data spoofing**, **altered zone data** and (impersonating cache).
- Standard: **RFC 4033 (March 2005).**

The book stresses why this matters *(Book, Sec. 7.1.3, p. 623)*: the ability to change the name-to-address mapping maliciously "can have devastating consequences". The details of DNSSEC are in the book's security chapter (Ch. 8, not part of this week's reading).

> [!note] Additional explanation (not from slides or book)
> **What DNSSEC does *not* do:** it provides **authenticity and integrity** (you can verify that an answer really comes from the zone owner and was not changed), but **no confidentiality**. Queries and answers are still sent in plain text, so anyone on the path can still see which names you look up. Hiding the queries is the job of different mechanisms, such as DNS over TLS or DNS over HTTPS. Keep the two security goals apart: signing ≠ encrypting.

---

### A4. World Wide Web

#### A4.1 History (M08-30)
- **Goal:** simple, world-wide exchange of documents.
- **Proposal by Tim Berners-Lee (UK) at CERN, Switzerland.**
- **Implementation:** first prototype **1990**, a graphical version (NeXTStep) and a command-line version.
- **User interface:** the WWW client **Mosaic** by Marc Andreessen and Eric Bina (University of Illinois), for X-Windows systems. The **source code was publicly available**, which led to **fast distribution**.
- Marc Andreessen founded **Netscape in 1995**.

The book dates the beginning to **1989** at CERN (the proposal) and says the text-based prototype ran 18 months later. Mosaic was released in **February 1993**. In **1994** CERN and MIT founded the **W3C** (World Wide Web Consortium) with Berners-Lee as director *(Book, Sec. 7.3, pp. 646–647)*.

> [!warning] Netscape founding date
> The slide says Netscape was founded in **1995**. The book says Andreessen left "a year later" after Mosaic's release in 1993, i.e. **1994** *(Book, Sec. 7.3, p. 647)*. Netscape Communications was in fact founded in 1994 (it went public in 1995). Following the course rule, the slide's statement is listed above.

#### A4.2 Client/server-based architecture (M08-31)
- The Web is a **client/server-based architecture**: a **web browser** displays **hypertext documents / hypermedia objects**, and **hyperlinks** enable navigation.
- Three **solutions are required** for:
  1. **addressing** a web page uniquely → **URL**;
  2. **transferring** a web page → **HTTP**;
  3. **describing** the web page content, especially hyperlinks → **HTML**.

The book phrases the three questions as: *What is the page called? Where is it located? How can it be accessed?* A unique ID alone (like a social security number) would not solve "where" and "how". The URL solves all three at once *(Book, Sec. 7.3.1, p. 650)*.

**What happens when you click a link** *(Book, Sec. 7.3.1, pp. 650–651)*:
1. The browser determines the URL.
2. It asks **DNS** for the IP address of the server (e.g., `www.cs.washington.edu`).
3. DNS replies (e.g., `128.208.3.88`).
4. The browser makes a **TCP connection** to that address on **port 80**.
5. It sends an **HTTP request** for the page (e.g., `/index.html`).
6. The server sends the page as an **HTTP response**.
7. If the page contains further URLs needed for display (images, videos, scripts), the browser fetches them **the same way**, possibly from other servers.
8. The browser displays the page.
9. The TCP connections are released if no further requests follow for a short time.

This is the whole stack of the course at work: DNS over UDP, TCP with its handshake and slow start, IP routing, and HTTP on top.

#### A4.3 URLs (M08-32, M08-33)
- A **resource description** identifies an object to be accessed within a server: for WWW the selected web page, for FTP the file to transfer, for mail the receiver of the message.
- **Uniform Resource Locator (URL):** determines the resource's **location as a name**, the **protocol** to access it, and the **name of the resource**. Example: `http://www.ifi.uzh.ch/` = **protocol** (`http`) + **host name (DNS)** (`www.ifi.uzh.ch`) + **resource name** (`/`).

General syntax (M08-33): `<scheme>:<scheme-specific-part>`

| Scheme | Syntax (as on slide) |
|---|---|
| ftp | `ftp://<user>:<password>@<host>:<cwd1>/.../<cwdN>/<name>;type=<typecode>` |
| http | `http://<host>:<port>/<path>?<searchpart>` |
| mailto | `mailto:<rfc822-addr-spec>` |
| nntp | `nntp://<host>:<port>/<newsgroup-name>/<article-number>` |
| telnet | `telnet://<user>:<password>@<host>:<port>` |
| file | `file://<host>/path` |

**Web browsers support a large number of protocols.** The book adds `https`, `rtsp` (streaming), `sip` (multimedia calls) and `about` (browser information), and notes that this integrates almost all Internet access into one program, the browser *(Book, Sec. 7.3.1, pp. 651–652, Fig. 7-19)*.

**URL vs. URI vs. URN** *(Book, Sec. 7.3.1, p. 652)*: a URL always points to **one specific host**. There is no way to say "I want page xyz, but I do not care where you get it" (useful for replicated popular pages). So URLs were generalized to **URIs (Uniform Resource Identifiers, RFC 3986)**. URIs that tell **where** a resource is are URLs. URIs that only give a **name** without location are **URNs (Uniform Resource Names)**.

> [!note] Additional explanation (not from slides or book)
> **Anatomy of a full HTTP URL** (RFC 3986 terms), using a made-up example `http://alice:secret@shop.example.org:8080/catalog/item?id=42&lang=de#reviews`:
>
> | Part | Example | Meaning |
> |---|---|---|
> | scheme | `http` | Protocol to use |
> | userinfo | `alice:secret` | Optional credentials (sent in clear, strongly discouraged) |
> | host | `shop.example.org` | DNS name (or IP address) of the server |
> | port | `8080` | TCP port; if omitted, the scheme's default (80 for http, 443 for https) |
> | path | `/catalog/item` | Resource on the server; interpreted by the server |
> | query | `id=42&lang=de` | The slide's `<searchpart>`: parameters as `name=value` pairs |
> | fragment | `reviews` | A position *inside* the document; handled by the browser and **never sent to the server** |
>
> **Why some characters must be encoded:** a URL may only contain a limited set of ASCII characters, and some characters have a **structural meaning** (`/`, `?`, `#`, `&`, `=`, `:`, `@`). Other characters, such as spaces or umlauts, are not allowed at all. Such characters are written as **percent-encoding**: `%` followed by the two hex digits of the byte value (UTF-8 bytes for non-ASCII characters). This is the same idea as MIME quoted-printable (`=0C`), only with `%` instead of `=`.

#### A4.4 HTTP (M08-34 to M08-36)
**Purpose:** transfer web pages (and today almost any content) between client and server. **Layer:** 7, over TCP.

**Hypertext Transfer Protocol (HTTP)** (M08-34):
- Versions: **V0.9/1.0 RFC 1945**, since **January 1997 V1.1 RFC 2068**. Mainly used for the **transfer of web pages**.
- **Characteristics:**
  - **ASCII-based application protocol (layer 7)**;
  - uses a **reliable TCP connection** on default **port 80**;
  - **short-lived connection**: the HTTP server closes the connection after it has sent the reply to a client's request.
- **Sample commands (methods):** **GET** (request a document), **HEAD** (request only the header information of the document), **POST** (attach data to an existing document), **PUT** (generate a document).

> [!warning] Slides vs. book
> - The slide expands HTTP as "Hyper**text Transport** Protocol". The standard name (and the book's) is **HyperText Transfer Protocol**.
> - "Short-lived connection" describes **HTTP/1.0**. The book explains that **HTTP/1.1 uses persistent connections** by default (see below) *(Book, Sec. 7.3.4, p. 684)*.
> - The book cites **RFC 2616** for HTTP/1.1 (the revision of RFC 2068 on the slide).

**Connections** *(Book, Sec. 7.3.4, pp. 684–686, Fig. 7-36)*:
- Using TCP means that neither browser nor server need to deal with long messages, reliability or congestion control.
- **HTTP/1.0:** one request and one response per TCP connection, then release. That was fine when pages were plain HTML. But a page with dozens of embedded images needed dozens of connections.
- **HTTP/1.1: persistent connections (connection reuse).** Several requests and responses run over **one** TCP connection. This is faster for two reasons: (1) no extra **connection setup** (at least one RTT each, see the three-way handshake in [[L07 - End-to-end Protocols]]); (2) **TCP slow start** only happens once. Many short connections spend most of their time in slow start, so they are disproportionately slow.
- **Pipelining:** send request 2 before response 1 has arrived. This reduces the server's idle time further.
- **Parallel connections** (many TCP connections to the same server) hide latency too, but **compete with each other** under TCP's per-connection congestion control and are more aggressive on the network. So persistent connections are preferred.
- Persistent connections are usually closed after an **idle time** (e.g., 60 s).

**Methods** *(Book, Sec. 7.3.4, pp. 686–687, Fig. 7-37)*:

| Method | Description |
|---|---|
| GET | Read a web page |
| HEAD | Read a web page's header (e.g., to test a URL or for indexing) |
| POST | Append to a web page (submit forms, upload data) |
| PUT | Store a web page |
| DELETE | Remove the web page |
| TRACE | Echo the incoming request (debugging) |
| CONNECT | Connect through a proxy |
| OPTIONS | Query options for a page |

Method names are **case-sensitive** (`GET`, not `get`). HTTP was deliberately made more general than needed for browsing. This generality made it possible to use HTTP for many other things (see A4.7).

**HTTP messages** (M08-35): a message consists of the

**Request line** or **status line** → **general header** → **request header** or **response header** → **entity header** → (blank line) → **entity body**.

| Part | Contents |
|---|---|
| **Request line** | Message type (method), requested resource, (version) |
| **Status line** | State information: HTTP version, status code/error message |
| **General header** | Applies to both directions: cache control, proxy information, ... |
| **Request header** | Request and client information, e.g. acceptable media types and encodings |
| **Response header** | Response information: location, server software, retry information, ... |
| **Entity header** | Information about the resource and the body: compression, date of modification, language, length |
| **Entity body** | The message body (e.g., the HTML page) |

**Example** (M08-36). The TCP connection is already established. The client requests a non-cached, current version:
```http
GET /index.html HTTP/1.1
Host: www.ifi.uzh.ch
Pragma: no-cache
```
Reply from the server:
```http
HTTP/1.1 200 OK
Date: Fri, 24 Sep 1999 09:45:51 GMT
Server: Apache/1.3.6 (Unix)
Transfer-Encoding: chunked
Content-Type: text/html

<HTML>
  ... structured document (HTML-based) ...
</HTML>
```
The reply contains the **reply line** (`HTTP/1.1 200 OK`), the **date**, the **server** software, **encoding information** (`Transfer-Encoding: chunked`) and the **content type** (`text/html`, a MIME type), followed by the HTML document.

**Status codes** *(Book, Sec. 7.3.4, pp. 687–688, Fig. 7-38)*: the first digit gives the group.

| Code | Meaning | Examples |
|---|---|---|
| 1xx | Information | 100 = server agrees to handle the client's request |
| 2xx | Success | 200 = request succeeded; 204 = no content |
| 3xx | Redirection | 301 = page moved; 304 = cached page still valid |
| 4xx | Client error | 403 = forbidden page; 404 = page not found |
| 5xx | Server error | 500 = internal server error; 503 = try again later |

**Important headers** *(Book, Sec. 7.3.4, pp. 688–690, Fig. 7-39)*:
- Request: `User-Agent` (browser), `Accept`, `Accept-Charset`, `Accept-Encoding`, `Accept-Language` (what the client can handle), `If-Modified-Since`, `If-None-Match` (caching), **`Host` (mandatory in HTTP/1.1: one IP address may serve many DNS names, so the server must know which site is meant)**, `Authorization`, `Referer` (sic, the previous page), `Cookie`.
- Response: `Set-Cookie`, `Server`, `Content-Encoding`, `Content-Language`, `Content-Length`, `Content-Type`, `Last-Modified`, `Expires`, `Location` (redirect).
- Both: `Date`, `Cache-Control`, `ETag`, `Upgrade`.

**Caching** *(Book, Sec. 7.3.4, pp. 690–692, Fig. 7-40)*: the hard question is whether a cached copy is still the same as the current page.
1. **Page validation:** if the copy is known to be fresh (e.g., from the `Expires` header), use it **without contacting the server**.
2. **Conditional GET:** otherwise ask the server with `If-Modified-Since` (time from `Last-Modified`) or `If-None-Match` (the `ETag`). The server replies **304 Not Modified** (short) or sends the full new page.

`Cache-Control: no-cache` overrides both. Caches also exist outside the browser as **proxy caches** (see B10).

**Cookies** *(Book, Sec. 7.3.1, pp. 658–662)*: HTTP itself is **stateless**: after a response the server forgets the client. IP addresses cannot identify users (shared computers, NAT, changing DHCP addresses). So the server sends a **cookie** (`Set-Cookie`), a small named string of at most **4 KB** with the fields Domain, Path, Content (`name=value`), Expires and Secure. The browser sends it back (`Cookie`) with every later request to the same domain. Uses: login sessions, shopping carts, personalization, and (controversially) **tracking across sites** with **third-party cookies**.

#### A4.5 HTTPS (M08-37)
- An **extension of HTTP** for **secure communication** over TCP/IP and the Internet.
- Uses the **Transport Layer Security (TLS)** protocol, or formerly the **Secure Sockets Layer (SSL)** protocol: **HTTP over TLS or HTTP over SSL == HTTPS**.
- Achieves **authentication of the web site** accessed and **protection of the privacy and integrity** of the exchanged data.
- Protects against **man-in-the-middle attacks**, provides **bidirectional block cipher encryption** of the communication between client and server, and protects against **eavesdropping and tampering** (details in Part III of the course). It uses **server-side digital certificates**.
- **Since 2018** it is the standard for page authenticity, secure accounts, and keeping user communications, identity and web browsing private.

HTTPS uses port **443** *(Book, Sec. 6.5.2, p. 554)*. HTTP itself is unchanged: TLS is inserted **between HTTP and TCP**.

#### A4.6 HTML (M08-38, M08-39)
**Hypertext Markup Language (HTML)** (M08-38):
- HTML documents describe **structured text documents**.
- **HTML tags** describe the **representation** of document parts. The tags are contained **as clear text** in the document, e.g. `<b> Bold Font </b>`.
- Documents are split into a **header** (general characteristics of the document) and a **body** (the "real" content: title, subtitle, paragraphs, tables, items, lists).
- Text elements and further documents are linked by **hyperlinks**. Non-text parts (graphs, figures, video) are **inter-linked**.
- **Advantage:** the **representation is decided locally by the client** (browser).
- **Standardization** of **version 4.0**. **Integration** of scripting languages and **Cascading Style Sheets (CSS)**.

**Example and tags** (M08-39):
```html
<html>
  <head>
    <title>Document Title</title>
  </head>
  <body>
    <p>This is a HTML document.</p>
  </body>
</html>
```
- Tags: start `<...>`, end `</...>`.
- Structural information: paragraph `<p>`, new line `<br>`, header level n `<hn>`.
- Text options: italic `<i>`, bold `<b>`, emphasized `<em>`, strong `<strong>`.
- Character set **ISO 8859-2**, 8 bit, with ASCII as a subset.

The book explains the idea behind markup *(Book, Sec. 7.3.2, pp. 663–666)*:
- The key advantage of a markup language is that it **separates content from how it is presented**. A page made on a large high-resolution screen must also display on a small phone. The browser reformats it.
- Tags are **case-insensitive**. **White space and line breaks are ignored**, so paragraphs need explicit tags.
- Tags can have **attributes**, e.g. `<img src="..." alt="...">` or `<a href="URL">text</a>` for a **hyperlink** (anchor). Headings go from `<h1>` (most important) to `<h6>`.
- Special characters use **escape sequences**: `&lt;`, `&gt;`, `&amp;`, `&eacute;` ...
- HTML 3.0 added tables, HTML 4.0 added accessibility, object embedding and **scripting**. HTML 5 consolidated rich content.

> [!warning] Character set: slide vs. book
> The slide names **ISO 8859-2**. The book says HTML documents are technically written in **ISO 8859-1 (Latin-1)** *(Book, Sec. 7.3.2, p. 664)*. ISO 8859-1 is the Western European set; ISO 8859-2 is the Central European one. Following the course rule, the slide's statement is listed. Today, HTML is almost always written in **UTF-8**.

> [!note] Additional explanation (not from slides or book)
> **Why CSS exists.** Tags like `<b>` or `<i>` mix **presentation** into the document. Changing the look of a whole site would mean editing every page. **Cascading Style Sheets** move presentation into separate rules (e.g., "all warnings are bold and red"), while the HTML only says what an element *is* (`<strong>`, `<h2>`, `<p class="warning">`). One stylesheet can restyle thousands of pages, different stylesheets can be used for screen, print or phones, and the HTML stays readable for search engines and screen readers. This continues the markup idea ("separate content from presentation") one step further.

#### A4.7 Putting it together: "Surfin' the Net" (M08-40)
The slide shows how fetching `http://www.ieee.org` uses the **transport service primitives** from [[L01 - Networks, Architectures, Services, and Protocols]]:

```mermaid
sequenceDiagram
    participant U as User (browser)
    participant HC as HTTP entity (client)
    participant T as Transport service
    participant HS as HTTP entity (server)
    participant W as Web server
    U->>HC: input of destination http://www.ieee.org
    HC->>T: T-Con.Req
    T->>HS: T-Con.Ind
    HS->>T: T-Con.Rsp (accept transport connection)
    T->>HC: T-Con.Cnf
    Note over HC,HS: Transport layer connection set up
    HC->>T: T-Dat.Req (URL of the requested page)
    T->>HS: T-Dat.Ind
    HS->>W: forward URL: request page index.html
    W->>HS: hand-over of page content
    HS->>T: T-Dat.Req (content of the page)
    T->>HC: T-Dat.Ind
    HC->>U: presentation of page
```
Roles: **service user** (browser and web server), **protocol entities** (HTTP), **transport service** (provider: TCP).

> [!note] Additional explanation (not from slides or book)
> **Why HTTP became so dominant.** Several properties from the slides and the book add up:
> 1. It is **simple and text-based**, like SMTP: easy to implement, test and debug.
> 2. Content is labeled with **MIME types**, so HTTP can carry *any* kind of data, not just HTML.
> 3. It is **extensible**: new methods and headers can be added, and unknown headers are ignored.
> 4. It runs on **TCP port 80/443**, which practically every firewall and NAT lets through. New protocols on other ports are often blocked (the same "hard to replace TCP/UDP" problem as in L07).
> 5. A huge **infrastructure** already exists for it: caches, proxies, CDNs, load balancers, libraries, browsers.
>
> The book observes that HTTP is "becoming more like a transport protocol" that lets *any* processes exchange content across network boundaries: media players, software updates, machine-to-machine calls such as SOAP *(Book, Sec. 7.3.4, p. 684)*. Video streaming is a natural fit: video is cut into small files fetched with ordinary GET requests, which can be cached by the existing web infrastructure.

---

**PART B – M09: Distributed Systems**

### B1. Objectives and topics (M09-2)
- Develop an understanding of **what a distributed system is**.
- Present the **key challenges** in distributed systems.
- Give an overview of the **main concepts and approaches**.

Topics: evolution of communication networks and scale · definition · examples · challenges and examples for them · hardware architectures · software concepts · middleware · network interaction types.

### B2. Evolution and scale (M09-3 to M09-5)
- In early times, computers were **standalone devices**.
- In the **late 1980s / early 1990s**, computer networks started. The **Internet** brought a revolution to the way of life on the planet.
- Today networking is **essential to everyday life**. Even low-budget laptops (One Laptop Per Child, OLPC; Lehrplan 21) are designed to be networked.
- A **shift** from standalone computers to the paradigm of computers **communicating, interacting and collaborating** with each other.
- It is **challenging to manage distributed systems at a large and complex scale.**

**The scale** (M09-4, M09-5):
- An increasing number of computers: devices added for the **Internet of Things (IoT)**: **20+ billion**.
- An increasing number of Internet users and of distributed applications.
- All needs are increasingly **complex**, **larger in scale** and **application-specific**.
- "The real scale is larger": embedded systems, **Internet of Things / Industry 4.0** (figures only).

### B3. Definition (M09-6)
Distributed systems come in many flavors: computers **connected by a network** and **spatially separated by any distance**.

> **Definition:** A distributed system is a **collection of independent computers that appears to its users as a single coherent system.**

- **Hardware:** all machines are **fully autonomous**.
- **Software:** users **think they deal with a single system**.

**Consequences:**
- **Concurrency:** many components work at the same time and share resources.
- **No global clock:** each computer has its own clock. There is no exact shared notion of "now", so the order of events on different machines is not trivially known.
- **Independent failures:** each component can fail on its own while the others keep running.

> [!note] Additional explanation (not from slides or book)
> The definition has two halves that pull against each other. The **hardware** half says: the machines are really separate. They can crash separately, have separate clocks and communicate only by messages that take time and can get lost (everything from L01–L07). The **software** half says: the user should *not notice* this. Almost every challenge in this module is a consequence of that gap. Transparency is the goal of hiding it. Failure handling, scalability and heterogeneity are the reasons hiding it is hard.

### B4. Examples of distributed systems (M09-7 to M09-12)
The slide lists: **client/server communications, intranet, Internet, automation networks, personal networks, peer-to-peer systems, cloud computing**, leading to **distributed systems' middleware**.

| Example | Characteristics (from the slides) |
|---|---|
| **Client/server communication** (M09-8) | A **client** process sends an **invocation** to a **server** process and gets back a **result**. A server can itself be a client of another server. |
| **Intranet** (M09-8) | Desktop computers, print server, web server, e-mail server, file server in one **local area network (LAN)**, connected to the rest of the Internet through a **router/firewall**. |
| **Internet** (M09-8) | Many intranets and ISPs (Internet Service Providers) connected together. |
| **Automation network** (M09-9) | **3 layers**, connected to the Internet at the top. **Focus on reliability** (redundancy). A **real-time (control) network**: messages **must be delivered in time**. **Special hardware** (controllers). |
| **Personal network** (M09-10) | **Portable and handheld devices** in a distributed system. |
| **Peer-to-peer system** (M09-10) | **Distributed resource sharing based on interests.** |
| **Cloud computing** (M09-11) | "**Distributed computing became a utility!**" |
| **Middleware** (M09-12) | Provides **similar interfaces to all participants**, irrespective of the OS on the machines and of the networks and communication used (see B8). |

**Peer-to-peer** in the book *(Book, Sec. 7.5.4, pp. 748–750)*: many computers (often ordinary home computers) **pool their resources**. Each one is a **peer**: it alternately acts as a **client** (fetching content from others) and a **server** (providing content to others). There is **no dedicated infrastructure** and often **no central point of control**. P2P networks are **self-scaling**: N users with 1 Mbit/s upload each give N Mbit/s of total upload capacity, so capacity grows with demand. A web site's capacity is fixed and either too large or too small. Example: **BitTorrent** (torrent file → tracker → swarm of peers exchanging chunks).

> [!note] Additional explanation (not from slides or book)
> **Intranet vs. Internet.** An intranet is a network **owned and administered by one organization** (a company, a university). It is often **built with the same Internet technology** (IP, TCP, HTTP, DNS, e-mail), but access is **restricted to members** of the organization, and it is protected by a **firewall** at the border to the Internet. The Internet is the global **public** network of networks, with **no single owner**, many administrative domains (ASes, see L05) and access for anyone. So the differences are in ownership/administration, access control, scale and trust, not in the protocols.
>
> **Cloud computing** means renting computing resources (servers, storage, platforms, software) **on demand over the network** from a provider, paying per use, instead of owning them ("utility" like electricity). Common service levels: **IaaS** (virtual machines, e.g. Amazon EC2), **PaaS** (a managed platform for running your code) and **SaaS** (complete applications, e.g. web-based e-mail or office software).

### B5. Key challenges (M09-13)

| # | Challenge | Aspects |
|---|---|---|
| 1 | **Transparency** | Single view of the system; hide numerous details |
| 2 | **Heterogeneity** | Networks, computers (hardware), operating systems, programming languages, developers |
| 3 | **Failure handling** | Detecting, masking, tolerating, recovery, redundancy |
| 4 | **Openness** | Extensibility; publication of interfaces |
| 5 | **Scalability** | Controlling the cost of resources; controlling the performance; preventing resources from running out; avoiding performance bottlenecks |
| 6 | **Security** | Secrecy, authentication, authorization, non-repudiation |

### B6. Challenge 1: Transparency (M09-14 to M09-17)
Recall the definition: *a collection of independent computers that appears to its users as a single coherent system*. So **transparency** means:
- a set of computers **appears as a single computer** to all applications and users;
- **abstractions** are needed to make application development easier;
- **all details are hidden** and dealt with transparently.

Transparency comes in **eight flavors**:

| Transparency | Enables / allows ... |
|---|---|
| **Access** | local and remote resources to be accessed using **identical operations** |
| **Location** | resources to be accessed **without knowledge of their physical or network location** (e.g., which building or IP address) |
| **Concurrency** | several processes to operate **concurrently using shared resources without interference** |
| **Replication** | **multiple instances** of resources to be used to increase reliability and performance **without users or programmers knowing about the replicas** |
| **Failure** | **concealment of faults**, so users and programs can complete their tasks despite failures of hardware or software components |
| **Mobility** | **movement of resources and clients** within a system without affecting users or programs |
| **Performance** | the system to be **reconfigured to improve performance as loads vary** |
| **Scaling** | the system and applications to **expand in scale without change to the system structure or the application algorithms** |

**Sample cases and problems** (M09-17):
- **Access transparency** must hide **different data representations**. For example, the bit string "100" means **4** in decimal in **big endian** (reading from left to right, e.g. Sun SPARC) but **1** in **little endian** (reading from right to left, e.g. Intel). It must also hide **different conventions**: the Linux file system is case-sensitive, Windows' is not.
- **Location / migration / relocation transparency:** accessing a web page **without knowing its IP address or physical location**. A **transparent handover** when changing wireless access points.
- **Replication transparency:** Gmail, Facebook and banks keep their data **transparently replicated** for higher availability and faster access.

> [!note] Additional explanation (not from slides or book)
> **About the endianness example.** Endianness really concerns the order of **bytes** in a multi-byte number, not of individual bits. The 32-bit integer 1 is stored as bytes `00 00 00 01` on a big-endian machine and as `01 00 00 00` on a little-endian machine. If one machine sends the raw bytes and the other reads them in its own order, 1 becomes 16,777,216. The slide's "100" example shows the same idea in miniature. The fix is an agreed **network byte order** (big endian for Internet protocol headers) and **marshaling** in middleware, which converts data into a standard format before sending (the book's RPC section calls packing parameters into a message *marshaling*, *Book, Sec. 6.4.2, p. 544*).
>
> **Examples of the transparencies in this week's own material:**
> - DNS names give **location** transparency: `www.ifi.uzh.ch` hides the IP address, and the CNAME `www` lets the server move (**mobility/relocation**).
> - Several name servers per zone and the replicated root servers give **replication** and **failure** transparency: if one name server does not answer, the resolver silently asks another.
> - IMAP gives **access** transparency: the same mailbox looks the same from every device.

### B7. Challenges 2–6

#### B7.1 Heterogeneity (M09-18)
- **Access transparency** deals with one part of heterogeneity: it **hides many technological differences**.
- Heterogeneity also covers differences in **performance**, **capabilities** and **network connectivity**.
- Example: in a **Personal Area Network (PAN)**, desktop, laptop, watch and mobile phone are connected transparently. **Intensive tasks should not be assigned to the mobile phone or the watch.**

#### B7.2 Failure handling (M09-19, M09-20)
Another definition of a distributed system, by **Leslie Lamport**:
> "You know you have one when the crash of a computer you've never heard of stops you from getting any work done."

- Fundamental points: **reliability** and **high availability**.
- Distributed systems should be **failure-transparent**: a failure of "some" components should **not be fatal** (ideally not even detectable) for the applications. Example: a failure in a bank server should not prevent you from withdrawing money.
- Strategies (M09-13): **detecting**, **masking** (hiding, e.g. by retransmission or a replica), **tolerating**, **recovery**, **redundancy**.

**Types of failures** (M09-20):

| Class of failure | Affects | Description |
|---|---|---|
| **Fail-stop** | Process | Process halts and remains halted. **Other processes may detect this state.** |
| **Crash** | Process | Process halts and remains halted. **Other processes may not be able to detect this state.** |
| **Omission** | Channel | A message inserted in an outgoing message buffer **never arrives** at the other end's incoming message buffer. |
| **Send-omission** | Process | A process completes a send, but the message is **not put in its outgoing message buffer**. |
| **Receive-omission** | Process | A message is put in a process's incoming message buffer, but **that process does not receive it**. |
| **Arbitrary (Byzantine)** | Process or channel | Process/channel exhibits **arbitrary behavior**: it may send/transmit arbitrary messages at arbitrary times, commit omissions; a process may stop or take an incorrect step. |

> [!warning] Reconstructed table
> The text of this slide was extracted out of order (the descriptions were shifted against the failure classes). The assignment above follows the order of the extracted lines. It matches the standard failure classification in the distributed-systems literature (Coulouris et al.). Check it against the original slide.

> [!note] Additional explanation (not from slides or book)
> **How to read the failure classes.** They are ordered from "benign" to "worst":
> - **Fail-stop vs. crash** differ only in **detectability**. With fail-stop, others reliably learn that the process is dead (e.g., it announces it). With a crash, a silent process could be dead or just slow. In an asynchronous network a timeout cannot tell the two apart, which is the same problem TCP has with choosing a retransmission timeout.
> - **Omission failures** lose messages, either **in the channel** (the network drops a packet, as IP may), or **in the sender's or receiver's own buffers** (e.g., buffer overflow in the OS). From the outside, all three look the same: a message is missing. TCP's retransmissions **mask** omission failures for the application.
> - **Byzantine failures** are the hardest: a component may do *anything*, including sending wrong or contradictory messages (bugs, corrupted memory, attackers). Tolerating them needs special protocols and many replicas. The name comes from the "Byzantine generals" problem, a relative of the two-army problem in L07.

#### B7.3 Openness (M09-21)
- **Well-defined interfaces**, e.g. Application Programming Interfaces (APIs): **well designed**, **clearly described (publicly)**, **standardized**.
- Use of an open **Interface Definition Language (IDL)**:
  - boosts **interoperability, portability and extensibility**;
  - boosts **modularity**: **upgrading one module should not affect the rest**.

The Internet protocols are the classic example of openness: all of them (SMTP, DNS, HTTP, TCP) are **public RFCs**, so anyone can build a compatible mail server, resolver or browser. MIME shows extensibility: new content types are registered at IANA without changing SMTP *(Book, Sec. 7.2.3, pp. 633–635)*.

#### B7.4 Scalability (M09-22 to M09-28)
M09-22 is a chart of the growth of the Internet since 1997, with **CAGR** (Compound Annual Growth Rate).

**Scalability comes in different flavors** (M09-23):
- with respect to **size**: more computers, users or devices;
- with respect to **geography**: applicable to different languages, regions, communities;
- with respect to **administration**: more active users, more failures, more connections;
- with respect to **load**: add or remove resources depending on load.

**Effect:** most systems **suffer from performance loss when scaling**.

**Scalability limitations** (M09-24): the problematic dimensions are **server performance** and **network bandwidth**. **Storing data in a distributed manner** might reduce the overall data volume communicated. Typical centralized bottlenecks:

| Concept | Example |
|---|---|
| **Centralized services** | A single server for all users |
| **Centralized data** | A single on-line telephone book |
| **Centralized algorithms** | Doing routing based on complete information |

**Techniques to address scalability** (M09-25 to M09-28):
1. **Distribution of responsibilities:** partition computation, split data over several computers. **Example: DNS** (M09-26). The name space is divided into **zones** that are handled by **different servers**. For example, the `cs.yale.edu` zone is handled by its own server, which maps names in it to IP addresses.
2. **Hiding communication latencies:** avoid waiting for responses; do something else meanwhile. **Example** (M09-27): the difference between letting **the server** or **the client** check forms while they are being filled in.
3. **Replication techniques:** copy data onto several servers. A **typical example is caching** (M09-28). The **challenge** of replication is **maintaining consistency for updates**.

> [!note] Additional explanation (not from slides or book)
> **The three techniques in this week's systems:**
> - **Distribution:** DNS is the textbook case. No server knows all names; each zone's servers know only their part plus the servers of their sub-zones. The `hosts.txt` file it replaced was a **centralized data** bottleneck *(Book, Sec. 7.1, p. 612)*. The "centralized algorithm" row is the problem of link-state routing over the whole Internet, which is why the Internet splits routing into ASes and BGP (L05).
> - **Hiding latency:** the form example works like this. If the server checks a web form, each mistake costs a full round trip to the server. If JavaScript in the browser checks the fields while the user types, the user gets feedback immediately and only a correct form is sent. HTTP pipelining (A4.4) and asynchronous loading of page parts hide latency the same way.
> - **Replication/caching:** DNS caches with TTL, browser caches, proxy caches and CDNs. All of them face the consistency problem: a cached DNS record or web page may be **out of date**. DNS limits the damage with the TTL; HTTP with `Expires` and conditional GETs. They accept **temporary inconsistency** in exchange for scalability.

#### B7.5 Security (M09-29)
- Sensitive information passing through many systems is **complex to secure**: passwords, credit card data, medical records.
- Systems must be secured against attacks such as **viruses, worms, (Distributed) Denial-of-Service (DDoS)**, and "cybercrime" in general.
- **Countermeasures** (very short): **authentication, authorization, encryption, non-repudiation**.
- Security follows the **"weakest link" principle**: the system is only as secure as its weakest component. Security measures are defined by a **risk assessment**.

E-mail and DNS from Part A show the weakest-link principle well: both were designed without security (no sender authentication in SMTP, unsigned answers in DNS), and security had to be added on top later (SMTP AUTH, SPF, STARTTLS; DNSSEC; HTTPS for the Web).

### B8. Hardware architectures (M09-30 to M09-33)

#### B8.1 Layers (M09-30)
```mermaid
flowchart TB
    A["Applications, services"] --> M["Middleware"]
    M --> O["Operating system"]
    O --> H["Computer and network hardware"]
    subgraph Platform
        O
        H
    end
```
Operating system plus computer and network hardware form the **platform**. Middleware sits between the platform and the applications.

Distributed computer systems can have **different basic organizations of processors and memories**:
- **Multiprocessors:** several processors **share one memory** (one address space).
- **Multicomputers:** each processor has its **own private memory**. They communicate only by **messages over a network**.

Both can be **bus-based** or **switch-based**.

#### B8.2 Bus-based multiprocessors (M09-31)
- **All processors share the same bus** to access memory.
- **Advantage:** simpler and cheaper construction.
- **Drawback:** **not scalable**. With more than a few processors, **the bus is saturated**.
- **Caches** are introduced to prevent bus saturation. But they create **consistency problems**: **other caches must be invalidated after every write**.

#### B8.3 Switch-based multiprocessors (M09-32)
- **Concurrent memory access by multiple processors** (although not all combinations are useful).
- **Advantage:** **increased concurrency gives speed**.
- **Drawback:** **delay** due to many switches, **expensive** linkage and fast crosspoint switches.

#### B8.4 Switch-based multicomputers (M09-33)
- Different **interconnection topologies**: **grid** and **hypercube** (rings are also grids).
- Questions the slide raises: routing needs **more hops**? The structure becomes **more complex**?

> [!note] Additional explanation (not from slides or book)
> - A **crossbar switch** connects n CPUs to n memory modules with n² crosspoints. Any CPU can reach any memory module at the same time as the others (as long as they use different modules), which is the "increased concurrency". The cost grows with n², which is the "expensive linkage".
> - In a **grid** (2D mesh) of n nodes, a message may need about $2\sqrt{n}$ hops between far corners. In a **hypercube** of dimension d there are $n = 2^d$ nodes, each with d neighbors, and any two nodes are at most d = $\log_2 n$ hops apart. So the hypercube has much shorter paths but more links per node: it trades wiring complexity for fewer hops. This is the same cost-vs.-path-length trade-off as the network topologies in [[L02 - Basic Concepts - Links, Multiplexing, Physical Media and Modulation]].
> - The bus cache problem is the same consistency problem as DNS or web caching, only inside one machine and on a nanosecond timescale.

### B9. Software concepts (M09-34 to M09-40)

#### B9.1 Overview (M09-34)

| System | Description | Main goal |
|---|---|---|
| **Distributed Operating System (DOS)** | **Tightly-coupled** OS for multiprocessors and **homogeneous** multicomputers | **Hide and manage hardware resources** |
| **Network OS (NOS)** | **Loosely-coupled** OS for **heterogeneous** multicomputers (LAN and WAN) | **Offer local services to remote clients** |
| **Middleware** | **Additional layer on top of a NOS** implementing general-purpose services | **Provide distribution transparency** |

#### B9.2 Distributed operating system (M09-35)
- **Tightly coupled** and detailed control:
  - **transparent task allocation** to a processor;
  - **transparent memory access** (**Distributed Shared Memory**);
  - **transparent storage**.
- Provides **complete transparency** and a **single view of the system**.
- **Requires** multiprocessors or **homogeneous** multicomputers.

#### B9.3 Network operating system (M09-36, M09-37)
- **Loosely coupled** and less control.
- Provides services such as **rlogin** (remote login), **ftp** (file transfer protocol), **scp** (secure copy), **NFS** (network file system).
- **Not transparent:** **no single view** of the system. The user must know which machine to log into or copy from.
- **Very flexible** with respect to **heterogeneity and participation**: each computer keeps its own OS and can join or leave easily.
- **Instances** (M09-37): a **client/server architecture**. Example: two clients and a server. **Different clients may mount servers in different places** in their file tree (one client sees the server's files under `/work`, another under `/home/shared`). The same file has different names on different machines, so there is **no transparency!**

#### B9.4 Comparing DOS and NOS (M09-38)

| Distributed OS | Network OS |
|---|---|
| **Transparent** | **Not transparent** |
| **Non-autonomous computers** | **Autonomous computers** |

Middleware tries to achieve the **combination of the advantages while omitting the drawbacks**: the transparency of a DOS on top of the autonomous, heterogeneous computers of a NOS.

#### B9.5 Middleware (M09-12, M09-39)
- Middleware provides **similar interfaces to all participants**,
  - **irrespective of the types of OS** across multiple machines,
  - **irrespective of the types of networks** and communication used.
- In an **open system**, the **same protocols are used by each middleware layer**, and they offer the **same interfaces to applications**.
- Goals: **openness, transparency, (scalability)**.

The book gives an important concrete example of middleware: **RPC (Remote Procedure Call)** *(Book, Sec. 6.4.2, pp. 543–544)*. The idea (Birrell and Nelson, 1984) is to let a program **call a procedure on a remote host as if it were local**. The client program is linked with a **client stub** that has the same name as the remote procedure. The stub **marshals** the parameters into a message and sends it (often over UDP). On the server, a **server stub** unpacks them and calls the real procedure. The result travels back the same way. "No message passing is visible to the application programmer." This is **access and location transparency** created by a software layer between application and network.

> [!note] Additional explanation (not from slides or book)
> **Why two applications need middleware to talk.** Without it, every application must solve the same problems itself, again and again, on top of raw sockets (L07): agree on a message format, convert data representations (byte order, character sets, data types of different programming languages), find the other side (naming, addressing), handle lost messages and failed servers, and secure the connection. Middleware solves these problems **once**, in a common layer with a common interface (e.g., RPC/RMI, message queues, publish/subscribe systems, web services over HTTP). The applications then only see a high-level operation like "call `getBalance(account)`" or "publish this event". Because the middleware uses the **same protocols on every node**, applications on different operating systems, written in different languages, can interoperate. This is openness and heterogeneity handled in one place.

#### B9.6 Comparing all three alternatives (M09-40)

| Item | Distributed OS (multiprocessor) | Distributed OS (multicomputer) | Network OS | Middleware-based OS |
|---|---|---|---|---|
| Degree of transparency | Very high | High | Low | High |
| Same OS on all nodes | Yes | Yes | No | No |
| Number of copies of OS | 1 | N | N | N |
| Basis for communication | Shared memory | Messages | Files | Model specific |
| Resource management | Global, central | Global, distributed | Per node | Per node |
| Scalability | No | Moderately | Yes | Varies |
| Openness | Closed | Closed | Open | Open |

> [!warning] Reconstructed table
> The table on M09-40 was extracted out of order. The values above are assigned in the order they were extracted. They match the standard comparison table from Tanenbaum & van Steen, *Distributed Systems*, which the slide is evidently based on. Check it against the original slide.

How to read the table: the **DOS on a multiprocessor** has **one** OS copy using **shared memory**, so it is very transparent but **cannot scale** and is closed. The **NOS** is the opposite: every node runs its own OS, communication is via **files** (e.g., NFS), it scales and is open, but gives little transparency. **Middleware** keeps the NOS's per-node OSes, scalability and openness but adds **high transparency** through its own communication model ("model specific": RPC, objects, messages, documents ...).

### B10. Network interaction types (M09-41, M09-42)

| Interaction type | How it works |
|---|---|
| **Client/server** | A client sends an **invocation** (request) to a server, which replies with a **result**. The client initiates; the server waits passively. |
| **3-tier network application** | Client → application server → data server. The middle tier holds the application logic. It is itself a client of the data tier. |
| **Multi-tiered architectures** | The same idea with more tiers (e.g., web server, application server, database). |
| **Cluster of servers** | A **service** is provided by **several servers** together. The client sees one service; the servers share the load and may replicate data. |
| **Web proxy server** | Clients send requests to a **proxy**, which forwards them to the real web servers and **caches** the responses for all its clients. |
| **Code mobility** | **Code** is moved to where it runs: e.g., an applet or JavaScript downloaded from a server and executed in the client's browser. |
| **Thin clients** | The client only handles display and input; **the application runs on a server**. |
| **Overlay networks** | A **logical network built on top of another network** (e.g., P2P networks on top of the Internet), with its own addressing and routing among the participating nodes. |

> [!warning] Short slide content
> M09-41/42 list these types mainly as keywords with figures. Only client/server, the proxy server and the cluster are shown in the extracted figure text. The "How it works" descriptions for 3-tier, multi-tier, code mobility, thin clients and overlay networks are short standard explanations, not taken from the slides. The book's material on proxies and server clusters follows.

From the book *(Book, Sec. 7.5.2, pp. 738–743)*:
- **Server farm (cluster of servers):** a cluster of computers acts as **one logical web site**. Each server holds a copy of the site (or uses a shared back-end database). Requests are spread either by **DNS** (returning a rotating list of IP addresses) or by a **front end** that distributes them with a **load-balancing policy** (e.g., round-robin). The front end must send all packets of one TCP connection to the same server and must stop sending to failed servers. A front end that inspects TCP or HTTP headers is a **middlebox**: useful, but it violates strict layering.
- **Web proxy:** an organization (company or ISP) runs one proxy cache for all its users. Each browser is configured to send its requests to the proxy. If the proxy has the page, it returns it at once; if not, it fetches it, caches it and returns it. It is a **second level of caching** after the browser cache. Shared caching helps most until about the size of a small company (~100 users); beyond that, the **long tail** of rarely requested pages limits the benefit. Proxies are also used for **content filtering** and **anonymity**.

> [!note] Additional explanation (not from slides or book)
> **The request–response pattern in client/server**, step by step:
> 1. The server creates an endpoint at a **well-known address** (e.g., `bind` to a port) and **waits** (`listen`/`accept` or `recvfrom`).
> 2. The client sends a **request** message that says what it wants (e.g., `GET /index.html`, a DNS query for an A record, `RCPT TO:`).
> 3. The server processes the request and sends back a **response** (the page, the resource records, `250 ok`).
> 4. The client is typically **blocked** until the reply arrives (synchronous). A timeout and retry handle lost messages (as in DNS over UDP).
>
> Both sides must use a **common protocol**: the same message formats, the same meaning for each command and code, and the same rules for who sends what when. Without this, the bytes one side sends are meaningless to the other. This is why application protocols such as SMTP, DNS and HTTP are standardized in public RFCs (openness), and why the socket exercise in L07 had to define its own simple rule ("end" ends the conversation).

---

## Connections
- **Builds on:**
  - [[L01 - Networks, Architectures, Services, and Protocols]]: the application layer (Layer 7), service primitives (`T-Con.Req/Ind/Rsp/Cnf`, used on M08-40), the client/server model, standardization (RFCs).
  - [[L05 - Packet Switching and Internetworking]]: IP addresses that DNS maps names onto; store-and-forward switching (e-mail is message switching); NAT and DHCP (why servers cannot identify users by IP address, hence cookies); anycast (root servers); ASes and policy-based routing as an example of avoiding a "centralized algorithm".
  - [[L07 - End-to-end Protocols]]: ports (25, 53, 80, 110, 143, 443); UDP for DNS (short request–reply without setup); TCP for SMTP, IMAP and HTTP; the three-way handshake and **slow start**, which explain why HTTP/1.1 persistent connections are faster; sockets as the basis of every client/server program; the two-army problem as a relative of Byzantine failures; the end-to-end argument ("recovery must be done by the layer above").
- **Prepares for:** the rest of **Part II (Distributed Systems)**: naming (flat, hierarchical, attribute-based naming; DHTs such as Chord, already on the E8 sheet), communication and middleware (RPC, messaging), consistency and replication (caches), fault tolerance; and **Part III (Security)**: TLS/HTTPS, digital certificates, DNSSEC's PKI, e-mail authentication, DDoS.

---

## Check Your Understanding

> [!question]- Why can SMTP not be used for final delivery to a laptop, and what does IMAP offer that POP3 does not?
> SMTP is **push-based**: the sending side opens a connection to the receiver and pushes the message. That requires the receiver to be **always online and reachable**, which is true for mail servers but not for laptops or phones (they are offline, behind NAT, change addresses). So mail is pushed to an always-on **mailbox** on a server, and the user agent **pulls** it from there when it is online.
> POP3 usually downloads the mail to one computer and removes it from the server, so reading on several devices is awkward and a broken laptop loses the mail. IMAP keeps mail and **folders on the server**, allows **partial downloads** (e.g., only headers) and **server-side search**, so it supports **nomadic users** with several devices. The cost is that the server must store and manage everything.

> [!question]- Explain in your own words why MIME was designed as an extension of RFC 822 instead of a new mail format, and when you would choose quoted-printable over base64.
> Millions of MTAs already spoke SMTP and expected RFC 822 messages with 7-bit ASCII and short lines. A new format would have needed every mail server in the world to be upgraded at once. MIME keeps the old structure and **only adds headers** and **encodings that turn arbitrary data into short-lined 7-bit ASCII**. Old MTAs pass MIME mail through unchanged; only the sending and receiving user agents need to understand it. This is a deployment argument, the same reason Jacobson's TCP congestion control did not change any message formats.
> Quoted-printable suits text that is **mostly ASCII with a few special characters** (e.g., German text with umlauts): ASCII stays readable and only the few special bytes grow to three characters (`=XX`). Base64 suits **binary data** (images, executables): every byte is equally likely to be "special", so quoted-printable would almost triple the size, while base64 adds a fixed 33 %.

> [!question]- A host asks for the IP address of `www.example.ch`, and nothing is cached anywhere. Describe the resolution, saying which queries are recursive and which are iterative. What changes if, five minutes later, another host on the same network asks for `mail.example.ch`?
> The resolver on the host sends a **recursive** query to its local name server. The local name server then works **iteratively**: it asks a root server (configured at startup), which replies with a referral to the `ch` name servers. The `ch` server refers it to the name servers of `example.ch`. Those are authoritative and return the A record. The local name server caches every answer (the referrals too, each for its TTL) and returns the final answer to the host.
> Five minutes later, the local server already has the NS records for `example.ch` in its cache (if their TTL has not expired). It can send the query for `mail.example.ch` **directly to the `example.ch` name server**, skipping root and `ch`. Only one external round trip is needed instead of three. If the record itself were cached, no external query would be needed at all. This is replication via caching as a scalability technique.

> [!question]- What would happen to the Internet if all DNS servers used a TTL of 0 for every record? And what if they used a TTL of one month?
> **TTL 0:** nothing could be cached. Every single lookup would go through the full resolution, starting at the root servers. The root and TLD servers would receive the query volume of the whole Internet, every lookup would take several round trips, and web browsing would become much slower. The scalability that DNS gets from caching would disappear. In effect, it would behave like a centralized service.
> **TTL one month:** very little load, but **changes would take up to a month to be seen**. A company moving its web server, a service failing over to a backup machine, or an operator fixing a wrong record would leave many clients using stale addresses for weeks. Load balancing and CDN redirection with DNS would become impossible. The TTL is the knob between **consistency** and **scalability**.

> [!question]- Compare fetching a web page with 10 embedded images using (a) HTTP/1.0 with one connection per object and (b) HTTP/1.1 with one persistent, pipelined connection. Use what you know about TCP from L07.
> (a) 11 objects → 11 TCP connections. Each costs at least **one RTT for the three-way handshake** before the request can be sent, and each starts with a **small congestion window** (slow start), so every short transfer runs at low speed. Each connection also ends with a FIN exchange and leaves TIME_WAIT state behind on one side. With sequential requests, the page needs roughly 2 RTTs per object plus transfer time.
> (b) One handshake for everything. The congestion window keeps growing across the objects instead of restarting each time, so later images are transferred at full speed. With **pipelining**, the 10 image requests are sent right after the HTML is parsed, without waiting for each response, so the server is never idle. The page loads much faster and the network sees fewer packets (no repeated SYN/FIN). Opening 11 *parallel* connections would also hide latency, but the connections would compete with each other under TCP congestion control and be unfair to other users.

> [!question]- For each scenario, name the transparency that is (or is not) achieved: (a) an NFS user on one client finds a file under `/work/report.txt`, on another client under `/home/share/report.txt`; (b) a bank's database is copied to three data centers, and customers never notice which one answers; (c) your phone keeps its video call while moving from one Wi-Fi access point to another.
> (a) **Location transparency is missing** (also access transparency is incomplete): the name of the file depends on where the client mounted the server. This is exactly the NOS example on M09-37, "no transparency".
> (b) **Replication transparency** (and, if one data center fails and another takes over silently, **failure transparency**).
> (c) **Mobility transparency** (the slide's "transparent handover when changing wireless access points" under location/migration/relocation transparency).

> [!question]- Why is it much harder to tolerate a Byzantine failure than a crash failure? Give an example from this week's protocols where an arbitrary (wrong) answer is more dangerous than no answer.
> A crashed process just stops. The worst consequence is that others must **wait and decide by timeout** whether it is gone, and then use a replica. A Byzantine process keeps **participating** but sends **wrong or contradictory** messages. Other components cannot simply ignore it, because they cannot easily tell its messages from correct ones. Tolerating it requires comparing answers from several replicas (a majority of correct ones) or **cryptographic verification**.
> Example: a DNS server that **crashes** only causes resolvers to ask the next name server of the zone (failure transparency through replication). A DNS server or cache that returns a **forged A record** (cache pollution) silently sends every user to an attacker's machine, which can then impersonate a bank. That is why DNSSEC adds **signatures**: it turns an undetectable arbitrary failure into a detectable one.

> [!question]- Explain the difference between a network operating system and middleware using the comparison table (M09-40). Why does middleware not need the same OS on all nodes, while still providing high transparency?
> A NOS gives each node its own, independent OS and only offers **remote services** (rlogin, ftp, NFS). Users must know which machine provides what, so transparency is **low**. Communication is mostly via **shared files**. It is open and scales well because every node stays autonomous.
> Middleware **keeps this NOS base** (N independent OS copies, per-node resource management, openness, scalability) and adds a **common layer above it** that offers the **same interface and protocols on every node**. The middleware itself handles data conversion (marshaling), locating remote services (naming), retries and failures. To the application, a remote call looks like a local one (e.g., RPC stubs), so transparency is **high**, even though the underlying OSes, hardware and networks differ. Transparency is created in software at the communication layer, not by a single OS controlling all hardware as in a DOS.

---

## Flashcards
#flashcards/cnds

What are the three example applications in M08?::Electronic mail, the Domain Name System (DNS), and the World Wide Web (WWW).

What is the difference between a User Agent and a Message Transfer Agent?::The UA is the program a person uses to compose and read mail; the MTA is a background server process that moves mail through the system (with SMTP).

Name the two major characteristics of e-mail (M08-4).::Asynchronous sender and receiver behavior, and store-and-forward switching.

Which two e-mail standards does M08-4 name?::SMTP (Internet) and X.400 (OSI).

Which transport protocol and port does SMTP use?::TCP, port 25 (mail submission usually port 587).

List the main SMTP commands.::HELO, MAIL FROM:, RCPT TO:, DATA, QUIT, VRFY, EXPN.

What does the SMTP command EXPN do?::Expand: returns information about (members of) a mailing list.

What does the SMTP command VRFY do?::Verifies a user name.

How does a client start an Extended SMTP (ESMTP) session?::By sending EHLO instead of HELO; the server replies with the extensions it supports.

Name three limitations of basic SMTP.::No authentication (sender address can be forged), ASCII only, no encryption.

What does the e-mail envelope contain, and who interprets it?::The information to transport the message to the receiver (DNS-based address); interpreted by the MTA.

What does the e-mail header contain, and who interprets it?::Additional fields such as To, CC, From, Subject, Date; interpreted by the User Agent.

What is the difference between Cc: and Bcc:?::Bcc: recipients are removed from the copies sent to other recipients, so they are hidden; Cc: recipients are visible.

What does the Received: header record?::Each MTA along the route adds a line with its identity and the date/time it received the message.

Why can SMTP not be used for final delivery?::It is push-based, but user agents are often offline; the mailbox must stay on an always-on server and the UA must pull mail.

Name three client protocols for fetching e-mail (M08-7).::POP3, IMAP, and HTTP-based webmail.

What does POP stand for, and what is its port?::Post Office Protocol (version 3); port 110.

What does IMAP stand for (book), and what is its port?::Internet Message Access Protocol (version 4, RFC 3501); port 143.

Name the four IMAP server states.::Non-authenticated, Authenticated, Selected, Logout.

What is a PREAUTH greeting in IMAP?::The server greets a client that was already authenticated externally, so the session starts directly in the Authenticated state.

Name four IMAP features that support nomadic users.::Mail folders on the server, remote folder manipulation, mail kept on the server, partial download (e.g., headers only).

Name the four problems of RFC 822 that MIME solves.::No binary data/executables, ASCII only, no country-specific characters, limited message size handling of mail servers.

Name the five MIME headers.::MIME-Version, Content-Description, Content-Id, Content-Transfer-Encoding, Content-Type.

Name the MIME transfer encodings.::7 bit, 8 bit, binary, quoted-printable, base64.

How does base64 encode data?::24 bits (3 bytes) are split into 4 groups of 6 bits, each mapped to one of 64 ASCII characters (A–Z, a–z, 0–9, +, /).

How much larger does base64 make data?::About 33 % (3 bytes become 4 characters).

How is a form feed (decimal 12) encoded in quoted-printable?::=0C

When is quoted-printable better than base64?::For text that is mostly ASCII with a few non-ASCII characters; it stays readable and grows little.

Which MIME type is used for e-mail attachments?::multipart/mixed

What does multipart/alternative mean?::The same content in several formats (e.g., plain text and HTML); the UA displays the best one it supports.

Which RFCs defined DNS and when?::RFC 1034 and RFC 1035, November 1987.

What did the Internet use before DNS?::A single file hosts.txt with all host names and addresses, fetched by every host nightly.

Name two properties of addresses vs. names (M08-14).::Addresses: fixed length, tied to routing, easy for computers, often changed. Names: variable length, mnemonic, easy for humans.

Why is a flat name space not scalable?::It needs centralized co-ordination to avoid overlaps, a central directory, and worldwide consistency of copies.

What is a ccTLD?::A country-code top-level domain: a two-letter ISO 3166 code such as .ch or .de.

What is the difference between uTLD and sTLD?::uTLD = unsponsored TLD (e.g., .com, .org, .net, often open to all); sTLD = sponsored TLD (e.g., .edu, .gov, .museum, mostly restricted to a specific community).

Which organization manages the top of the DNS hierarchy?::ICANN (Internet Corporation for Assigned Names and Numbers).

Maximum length of a DNS label and of a full domain name?::63 characters per label, 255 characters in total.

Are DNS names case-sensitive?::No.

What is a DNS zone?::A sub-tree of the name tree (the part one set of name servers is responsible for).

What does every DNS zone maintain (M08-20)?::A zone file, one primary name server, and at least two secondary name servers.

What is a zone transfer?::The periodic update of a secondary name server's database from the primary name server.

What does every name server know about its sub-domains?::The IP addresses of the name servers of all directly attached sub-domains.

What is the difference between an authoritative and a cached DNS answer?::An authoritative answer comes from a name server responsible for the zone and is always correct; a cached answer may be out of date.

What is a recursive DNS query?::The queried server resolves the name completely on behalf of the requester and returns the final answer.

What is an iterative (non-recursive) DNS query?::The queried server returns only what it knows (often a referral to another server); the requester continues the resolution itself.

Why do root servers not answer recursive queries?::They would be overloaded; iterative queries put the work on the requester.

What is a DNS resolver?::A library procedure in the application (e.g., gethostbyname) that sends queries to the local name server.

Name the five fields of a DNS resource record.::Domain name, time to live, class, type, value.

What does the TTL of a DNS record control?::How long other servers and hosts may cache the record.

What is the DNS class for Internet data?::IN

What does a DNS A record contain?::A 32-bit IPv4 address of a host.

What does a DNS AAAA record contain?::A 128-bit IPv6 address of a host.

What does a DNS MX record contain?::A priority and the name of a host willing to accept e-mail for the domain.

What does a DNS NS record contain?::The name of a name server for the domain.

What is a CNAME record?::An alias: it maps a name onto its canonical name.

What is a PTR record used for?::Reverse lookups: mapping an IP address back to a name.

What does an SOA record contain?::Start of authority: parameters of the zone (primary source, admin e-mail, serial number, timers).

Which transport protocol does DNS normally use, and why?::UDP (port 53): efficient, no connection setup or reliability needed; lost queries are simply repeated.

How large is the DNS header?::12 bytes.

Name the four sections of a DNS message after the header.::Requests (queries), reply RRs, authority RRs, additional RRs.

What do the authority RRs in a DNS response contain?::The name(s) of the name server(s) responsible for the request.

Why does every DNS query carry a 16-bit identifier?::So responses can be matched to queries when several are outstanding.

How many root servers does DNS have?::13 (logically; each is heavily replicated and reached by anycast).

What information do the root servers maintain?::Only the top-level domains (their name servers).

Name three DNS vulnerabilities from M08-28.::Cache pollution by data spoofing, altered zone data, impersonating the DNS master (also unauthorized updates, corrupted zone files, impersonating a cache).

What does DNSSEC provide?::Data authenticity and integrity, by signing resource record sets with private DNSKEYs (adds new record types and a PKI).

Does DNSSEC encrypt DNS queries?::No, it only signs data (authenticity/integrity), it provides no confidentiality.

Which RFC defines DNSSEC (slides)?::RFC 4033, March 2005.

Who proposed the WWW and where?::Tim Berners-Lee at CERN, Switzerland.

What was Mosaic?::The first popular graphical web browser, by Marc Andreessen and Eric Bina at the University of Illinois.

Which three solutions does the web architecture need (M08-31)?::Addressing a page uniquely (URL), transferring it (HTTP), describing its content and hyperlinks (HTML).

What are the three parts of a URL like http://www.ifi.uzh.ch/?::Protocol (scheme), host name (DNS), resource name (path).

What is the general syntax of a URL?::<scheme>:<scheme-specific-part>

Syntax of an HTTP URL (slides)?::http://<host>:<port>/<path>?<searchpart>

What is the difference between a URL and a URN?::A URL tells where a resource is located; a URN only names it, without a location. Both are URIs.

HTTP versions and their RFCs on the slides?::V0.9/1.0 RFC 1945; V1.1 since January 1997, RFC 2068.

Which transport protocol and port does HTTP use?::TCP, port 80 (HTTPS: 443).

What is a persistent HTTP connection?::One TCP connection reused for several requests and responses (HTTP/1.1).

What is HTTP pipelining?::Sending the next request before the response to the previous one has arrived.

Why are persistent connections faster than one connection per object?::No extra handshakes (one RTT each), and TCP slow start happens only once.

What does the HTTP GET method do?::Requests (reads) a document.

What does the HTTP HEAD method do?::Requests only the header information of a document.

What does the HTTP POST method do?::Appends/uploads data to a resource (e.g., form submission).

What does the HTTP PUT method do?::Stores (generates) a document on the server.

Name the parts of an HTTP message.::Request line or status line, general header, request or response header, entity header, entity body.

What does the HTTP status line contain?::The HTTP version, a three-digit status code and a reason phrase (e.g., HTTP/1.1 200 OK).

What do the HTTP status code groups 1xx–5xx mean?::1xx information, 2xx success, 3xx redirection, 4xx client error, 5xx server error.

What does HTTP status 404 mean?::Page not found (client error).

What does HTTP status 304 mean?::Not modified: the cached copy is still valid.

Why is the Host header mandatory in HTTP/1.1?::One IP address may serve many DNS names; the server needs to know which site is meant.

What is a conditional GET?::A GET with If-Modified-Since or If-None-Match; the server replies 304 if the cached copy is still valid, otherwise sends the page.

Why are cookies needed?::HTTP is stateless and IP addresses cannot identify users (NAT, DHCP, shared computers).

What is HTTPS?::HTTP over TLS (formerly SSL): authenticated server, confidential and integrity-protected communication.

What does HTTPS use to authenticate the web site?::Server-side digital certificates.

What does HTML describe?::Structured text documents, with tags that describe the representation of document parts.

What are the two parts of an HTML document?::The header (head: general characteristics, e.g. title) and the body (the real content).

Which HTML tag creates a hyperlink?::<a href="URL">text</a> (anchor).

What is the advantage of HTML that M08-38 names?::The representation is decided locally by the client (browser).

What does CSS stand for and what is it for?::Cascading Style Sheets; separates the presentation (style) of a page from its HTML content.

Definition of a distributed system (M09-6).::A collection of independent computers that appears to its users as a single coherent system.

Name the three consequences of the distributed system definition.::Concurrency, no global clock, independent failures.

Name seven examples of distributed systems from M09-7.::Client/server communication, intranet, Internet, automation networks, personal networks, peer-to-peer systems, cloud computing.

What are the key properties of an automation network?::Focus on reliability (redundancy), real-time delivery of messages, special hardware (controllers).

How does M09-11 characterize cloud computing?::Distributed computing became a utility.

What is a peer in a P2P network?::A computer that acts both as a client (fetching content) and as a server (providing content) to other peers.

Why are P2P networks called self-scaling?::Every new user adds upload capacity, so total capacity grows with demand.

Name the six key challenges of distributed systems.::Transparency, heterogeneity, failure handling, openness, scalability, security.

Name the eight kinds of transparency.::Access, location, concurrency, replication, failure, mobility, performance, scaling.

What is access transparency?::Local and remote resources are accessed with identical operations.

What is location transparency?::Resources are accessed without knowing their physical or network location.

What is replication transparency?::Several instances of a resource are used without users or programmers knowing about the replicas.

What is failure transparency?::Faults are concealed so users and programs can complete their tasks despite failures.

What is scaling transparency?::The system can grow without changing its structure or the application algorithms.

What is concurrency transparency?::Several processes can use shared resources concurrently without interference.

Give the endianness example from M09-17.::The bits "100" mean 4 in big endian (read left to right, e.g. Sun SPARC) and 1 in little endian (read right to left, e.g. Intel).

What is Lamport's definition of a distributed system?::One in which the crash of a computer you've never heard of stops you from getting any work done.

Name the five strategies for failure handling (M09-13).::Detecting, masking, tolerating, recovery, redundancy.

What is the difference between a fail-stop and a crash failure?::Both halt permanently; a fail-stop can be detected by other processes, a crash may not be detectable.

What is an omission failure?::A message put into the outgoing buffer never arrives in the other end's incoming buffer (channel failure).

What is a send-omission failure?::A process completes a send, but the message is never put into its outgoing buffer.

What is a receive-omission failure?::A message arrives in the incoming buffer, but the process never receives it.

What is a Byzantine (arbitrary) failure?::A process or channel behaves arbitrarily: wrong messages at arbitrary times, omissions, incorrect steps.

What does openness require (M09-21)?::Well-designed, publicly described, standardized interfaces (APIs), e.g. via an open Interface Definition Language.

What does IDL stand for?::Interface Definition Language.

Name the four flavors of scalability.::Size, geography, administration, load.

Name three centralized scalability bottlenecks.::Centralized services (one server for all), centralized data (one online telephone book), centralized algorithms (routing with complete information).

Name three techniques to address scalability.::Distribution of responsibilities, hiding communication latencies, replication (e.g., caching).

What is the main challenge of replication?::Maintaining consistency for updates.

Which system is the slides' example for distribution of responsibilities?::DNS, divided into zones handled by different servers.

Name four security countermeasures (M09-29).::Authentication, authorization, encryption, non-repudiation.

What is the weakest-link principle?::A system is only as secure as its weakest component.

What is the difference between a multiprocessor and a multicomputer?::Multiprocessors share memory; multicomputers have private memory and communicate by messages.

Advantage and drawback of bus-based multiprocessors?::Simple and cheap, but not scalable: the bus saturates with more than a few processors.

What problem do caches cause in bus-based multiprocessors?::Consistency: other caches must be invalidated after every write.

Advantage and drawback of switch-based multiprocessors?::Increased concurrency gives speed; but delay through many switches and expensive crosspoint switches.

Name two topologies of switch-based multicomputers.::Grid and hypercube.

What is the main goal of a distributed OS?::To hide and manage hardware resources (complete transparency, single system view).

What does a distributed OS require?::Multiprocessors or homogeneous multicomputers.

What is the main goal of a network OS?::To offer local services to remote clients.

Name four typical network OS services.::rlogin, ftp, scp, NFS.

Why is a network OS not transparent?::There is no single view; e.g., different clients may mount servers in different places.

What is the main goal of middleware?::To provide distribution transparency on top of a network OS.

What does middleware provide to participants (M09-12)?::Similar interfaces to all participants, irrespective of OS and network types.

What is the basis for communication in a DOS on a multiprocessor, a DOS on a multicomputer, a NOS and middleware?::Shared memory; messages; files; model specific.

Which of DOS, NOS and middleware are open?::NOS and middleware (DOS is closed).

What is RPC?::Remote Procedure Call: calling a procedure on a remote host as if it were local; stubs marshal parameters into messages.

What is marshaling?::Packing procedure parameters into a message (in a standard format) for transmission.

Name eight network interaction types (M09-41/42).::Client/server, 3-tier, multi-tiered, cluster of servers, web proxy server, code mobility, thin clients, overlay networks.

What does a web proxy do?::It fetches web pages on behalf of its clients and caches them in a shared cache.

What is a server farm?::A cluster of servers acting as one logical web site, with load balancing by DNS or a front end.
