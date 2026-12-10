source: CWE-502: Deserialization of Untrusted Data
url: https://cwe.mitre.org/data/definitions/502.html
licence: CWE Terms of Use. Copyright © 2006–2026, The MITRE Corporation.
topic: insecure-deserialization
language: all
---

# CWE-502: Deserialization of Untrusted Data

## Description

The product deserializes untrusted data without sufficiently ensuring that the resulting data will be valid.

## Common Consequences

### Modify Application Data; Unexpected State

Scope: Integrity

Attackers can modify unexpected objects or data that was assumed to be safe from modification. Deserialized data or code could be modified without using the provided accessor functions, or unexpected functions could be invoked.

### DoS: Resource Consumption (CPU)

Scope: Availability

If a function is making an assumption on when to terminate, based on a sentry in a string, it could easily never terminate.

### Varies by Context

Scope: Other

The consequences can vary widely, because it depends on which objects or methods are being deserialized, and how they are used. Making an assumption that the code in the deserialized object is valid is dangerous and can enable exploitation. One example is attackers using gadget chains to perform unauthorized actions, such as generating a shell.

## Potential Mitigations

### Signing and Sealing Data (Architecture and Design; Implementation)

If available, use the signing/sealing features of the programming language to assure that deserialized data has not been tainted. For example, a hash-based message authentication code (HMAC) could be used to ensure that data has not been modified.

### Populate a New Object (Implementation)

When deserializing data, populate a new object rather than just deserializing. The result is that the data flows through safe input validation and that the functions are safe.

### Prevent Deserialization with a Final Object (Implementation)

Explicitly define a final object() to prevent deserialization.

### Transient Fields (Architecture and Design; Implementation)

Make fields transient to protect them from deserialization.

An attempt to serialize and then deserialize a class containing transient fields will result in NULLs where the transient data should be. This is an excellent way to prevent time, environment-based, or sensitive variables from being carried over and used improperly.

### Allowlist Classes and Remove Gadgets (Implementation)

Avoid having unnecessary types or gadgets (a sequence of instances and method invocations that can self-execute during the deserialization process, often found in libraries) available that can be leveraged for malicious ends. This limits the potential for unintended or unauthorized types and gadgets to be leveraged by the attacker. Add only acceptable classes to an allowlist. Note: new gadgets are constantly being discovered, so this alone is not a sufficient mitigation.

### Client-side Cryptography Limits (Architecture and Design; Implementation)

Employ cryptography of the data or code for protection. However, it's important to note that it would still be client-side security. This is risky because if the client is compromised then the security implemented on the client (the cryptography) can be bypassed.

### Application Firewall (Operation)

Use an application firewall that can detect attacks against this weakness. It can be beneficial in cases in which the code cannot be fixed (because it is controlled by a third party), as an emergency prevention measure while more comprehensive software assurance measures are applied, or to provide defense in depth [REF-1481].

Effectiveness: Moderate

Note: An application firewall might not cover all possible input vectors. In addition, attack techniques might be available to bypass the protection mechanism, such as using malformed inputs that can still be processed by the component that receives those inputs. Depending on functionality, an application firewall might inadvertently reject or modify legitimate requests. Finally, some manual effort may be required for customization.