source: CWE-1021: Improper Restriction of Rendered UI Layers or Frames
url: https://cwe.mitre.org/data/definitions/1021.html
licence: CWE Terms of Use. Copyright © 2006–2026, The MITRE Corporation.
topic: clickjacking
language: all
---

# CWE-1021: Improper Restriction of Rendered UI Layers or Frames

## Description

The web application does not restrict or incorrectly restricts frame objects or UI layers that belong to another application or domain.

## Common Consequences

### Gain Privileges or Assume Identity; Bypass Protection Mechanism; Read Application Data; Modify Application Data

Scope: Access Control

An attacker can trick a user into performing actions that are masked and hidden from the user's view. The impact varies widely, depending on the functionality of the underlying application. For example, in a social media application, clickjacking could be used to trick the user into changing privacy settings.

## Potential Mitigations

### CSP frame-ancestors (Implementation)

Use the "frame-ancestors" directive in the Content Security Policy, which is intended to define restrictions when it comes to allowing embedded content [REF-1544].

Effectiveness: High

Note: While this option had not been standardized in early years after the discovery of clickjacking, it was standardized by W3C in late 2016 [REF-1546] and reached widespread browser use afterward.

### X-Frame-Options (Implementation)

The use of X-Frame-Options (now partially obsolete as of September 2026 [REF-1545]) allows developers of web content to restrict the usage of their application within the form of overlays, frames, or iFrames. The developer can indicate from which domains can frame the content.

The concept of X-Frame-Options is well documented, but implementation of this protection mechanism is in development to cover gaps; often, there is a need for allowing frames from multiple domains.

Note: As previously noted, X-Frame-Options is partially obsolete as of September 2026 [REF-1545].

### Frame-Breaker Script (Implementation)

Use a "frame-breaker" script in each page that should not be framed. This is very helpful for legacy browsers that do not support the X-Frame-Options security feature previously mentioned (which is now partially obsolete).

Note:This tactic can be circumvented or bypassed. Improper usage of frames can persist in the web application through nested frames. The "frame-breaking" script does not intuitively account for multiple nested frames that can be presented to the user.

### Restrict Object, Embed and Applet Rendering (Implementation)

In addition to frames or iframes as previously mentioned, the web application is expected to place restrictions on whether it is allowed to be rendered within objects, embed, or applet elements.