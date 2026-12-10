source: CWE-489: Active Debug Code
url: https://cwe.mitre.org/data/definitions/489.html
licence: CWE Terms of Use. Copyright © 2006–2026, The MITRE Corporation.
topic: insecure-configuration
language: all
---

# CWE-489: Active Debug Code

## Description

The product is released with debugging code still enabled or active.

## Common Consequences

### Bypass Protection Mechanism; Read Application Data; Gain Privileges or Assume Identity; Varies by Context

Scope: Confidentiality, Integrity, Availability, Access Control, Other

Active debug code can create unintended entry points or expose sensitive information. The severity of the exposed debug code will depend on the particular instance. At the least, it will give an attacker sensitive information about the settings and mechanics of web applications on the server. At worst, as is often the case, the debug code will allow an attacker complete control over the web application and server, as well as confidential information that is accessed by either of these.

## Potential Mitigations

### Remove Debug Code Before Deploying (Build and Compilation; Distribution)

Remove debug code before deploying the application.