source: CWE-798: Use of Hard-coded Credentials
url: https://cwe.mitre.org/data/definitions/798.html
licence: CWE Terms of Use. Copyright © 2006–2026, The MITRE Corporation.
topic: hardcoded-secrets
language: all
---

# CWE-798: Use of Hard-coded Credentials

## Description

The product contains hard-coded credentials, such as a password or cryptographic key.

## Common Consequences

### Bypass Protection Mechanism

Scope: Access Control

If hard-coded passwords are used, it is almost certain that malicious users will gain access to the account in question.

Any user of the product that hard-codes passwords may be able to extract the password. Client-side systems with hard-coded passwords pose even more of a threat, since the extraction of a password from a binary is usually very simple.

### Read Application Data; Gain Privileges or Assume Identity; Execute Unauthorized Code or Commands; Other

Scope: Integrity, Confidentiality, Availability, Access Control, Other

This weakness can lead to the exposure of resources or functionality to unintended actors, possibly providing attackers with sensitive information or even execute arbitrary code.

If the password is ever discovered or published (a common occurrence on the Internet), then anybody with knowledge of this password can access the product. Finally, since all installations of the product will have the same password, even across different organizations, this enables massive attacks such as worms to take place.

## Potential Mitigations

### Store Outbound Credentials Outside the Code (Architecture and Design)

For outbound authentication: store passwords, keys, and other credentials outside of the code in a strongly-protected, encrypted configuration file or database that is protected from access by all outsiders, including other local users on the same system. Properly protect the key (CWE-320). If you cannot use encryption to protect the file, then make sure that the permissions are as restrictive as possible [REF-7].

In Windows environments, the Encrypted File System (EFS) may provide some protection.

### First Login Mode for Inbound Authentication (Architecture and Design)

For inbound authentication: Rather than hard-code a default username and password, key, or other authentication credentials for first time logins, utilize a "first login" mode that requires the user to enter a unique strong password or key.

### Limit Access to Unavoidable Hard-coded Credentials (Architecture and Design)

If the product must contain hard-coded credentials or they cannot be removed, perform access control checks and limit which entities can access the feature that requires the hard-coded credentials. For example, a feature might only be enabled through the system console instead of through a network connection.

### Hash Inbound Passwords with Salts (Architecture and Design)

For inbound authentication using passwords: apply strong one-way hashes to passwords and store those hashes in a configuration file or database with appropriate access control. That way, theft of the file/database still requires the attacker to try to crack the password. When handling an incoming password during authentication, take the hash of the password and compare it to the saved hash.

Use randomly assigned salts for each separate hash that is generated. This increases the amount of computation that an attacker needs to conduct a brute-force attack, possibly limiting the effectiveness of the rainbow table method.

### Front-end to Back-end Connections (Architecture and Design)

For front-end to back-end connections: Three solutions are possible, although none are complete.

- The first suggestion involves the use of generated passwords or keys that are changed automatically and must be entered at given time intervals by a system administrator. These passwords will be held in memory and only be valid for the time intervals.
- Next, the passwords or keys should be limited at the back end to only performing actions valid for the front end, as opposed to having full access.
- Finally, the messages sent should be tagged and checksummed with time sensitive values so as to prevent replay-style attacks.
