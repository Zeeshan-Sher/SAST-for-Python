source: CWE-327: Use of a Broken or Risky Cryptographic Algorithm
url: https://cwe.mitre.org/data/definitions/327.html
licence: CWE Terms of Use. Copyright © 2006–2026, The MITRE Corporation.
topic: weak-cryptography
language: all
---

# CWE-327: Use of a Broken or Risky Cryptographic Algorithm

## Description

The product uses a broken or risky cryptographic algorithm or protocol.

## Common Consequences

### Read Application Data

Scope: Confidentiality

The confidentiality of sensitive data may be compromised by the use of a broken or risky cryptographic algorithm.

### Modify Application Data

Scope: Integrity

The integrity of sensitive data may be compromised by the use of a broken or risky cryptographic algorithm.

### Hide Activities

Scope: Accountability, Non-Repudiation

If the cryptographic algorithm is used to ensure the identity of the source of the data (such as digital signatures), then a broken algorithm will compromise this scheme and the source of the data cannot be proven.

## Potential Mitigations

### Use Strong, Vetted Algorithms (Architecture and Design)

When there is a need to store or transmit sensitive data, use strong, up-to-date cryptographic algorithms to encrypt that data. Select a well-vetted algorithm that is currently considered to be strong by experts in the field, and use well-tested implementations. As with all cryptographic mechanisms, the source code should be available for analysis.

For example, US government systems require FIPS 140-2 certification [REF-1192].

Do not develop custom or private cryptographic algorithms. They will likely be exposed to attacks that are well-understood by cryptographers. Reverse engineering techniques are mature. If the algorithm can be compromised if attackers find out how it works, then it is especially weak.

Periodically ensure that the cryptography has not become obsolete. Some older algorithms, once thought to require a billion years of computing time, can now be broken in days or hours. This includes MD4, MD5, SHA1, DES, and other algorithms that were once regarded as strong. [REF-267]

### Allow Algorithm Replacement (Architecture and Design)

Ensure that the design allows one cryptographic algorithm to be replaced with another in the next generation or version. Where possible, use wrappers to make the interfaces uniform. This will make it easier to upgrade to stronger algorithms. With hardware, design the product at the Intellectual Property (IP) level so that one cryptographic algorithm can be replaced with another in the next generation of the hardware product.

Effectiveness: Defense in Depth

### Protect Cryptographic Keys (Architecture and Design)

Carefully manage and protect cryptographic keys (see CWE-320). If the keys can be guessed or stolen, then the strength of the cryptography itself is irrelevant.

### Libraries or Frameworks (Architecture and Design)

Use a vetted library or framework that does not allow this weakness to occur or provides constructs that make this weakness easier to avoid [REF-1482].

Industry-standard implementations will save development time and may be more likely to avoid errors that can occur during implementation of cryptographic algorithms. Consider the ESAPI Encryption feature.

### Use Approved Techniques Correctly (Implementation; Architecture and Design)

When using industry-approved techniques, use them correctly. Don't cut corners by skipping resource-intensive steps (CWE-325). These steps are often essential for preventing common attacks.