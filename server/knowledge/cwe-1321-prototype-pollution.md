source: CWE-1321: Improperly Controlled Modification of Object Prototype Attributes
url: https://cwe.mitre.org/data/definitions/1321.html
licence: CWE Terms of Use. Copyright © 2006–2026, The MITRE Corporation.
topic: prototype-pollution
language: javascript
---

# CWE-1321: Improperly Controlled Modification of Object Prototype Attributes

## Description

The product receives input from an upstream component that specifies attributes that are to be initialized or updated in an object, but it does not properly control modifications of attributes of the object prototype.

## Common Consequences

### Read Application Data; Modify Application Data

Scope: Confidentiality, Integrity, Availability

Likelihood: High

This weakness is usually exploited by using a special attribute of objects called `__proto__`, `constructor`, or `prototype`. Such attributes give access to the object prototype. An attacker can inject attributes that are used in other components by adding or modifying attributes of an object prototype. This creates attributes that exist on every object, or replace critical attributes with malicious ones. This can be problematic if the product depends on existence or non-existence of certain attributes, or uses pre-defined attributes of the object prototype (such as `hasOwnProperty`, `toString`, or `valueOf`).

### DoS: Crash, Exit, or Restart

Scope: Availability

Likelihood: High

An attacker can override existing attributes with ones that have incompatible type, which may lead to a crash.

## Potential Mitigations

### Freeze the Object Prototype (Implementation)

By freezing the object prototype first (for example, `Object.freeze(Object.prototype)`), modification of the prototype becomes impossible.

Effectiveness: High

Note: While this can mitigate this weakness completely, other methods are recommended when possible, especially in components used by upstream software ("libraries").

### Block Prototype Attributes (Architecture and Design)

By blocking modifications of attributes that resolve to object prototype, such as `__proto__` or `prototype`, this weakness can be mitigated.

Effectiveness: High

### Input Validation with a Schema (Implementation)

When handling untrusted objects, validating using a schema can be used.

Effectiveness: Limited

### Use Objects Without Prototypes (Implementation)

By using an object without prototypes (via `Object.create(null)`), adding object prototype attributes by accessing the prototype via the special attributes becomes impossible, mitigating this weakness.

Effectiveness: High

### Use Map Instead of Objects (Implementation)

`Map` can be used instead of objects in most cases. If `Map` methods are used instead of object attributes, it is not possible to access the object prototype or modify it.

Effectiveness: Moderate
