---
title: "Document the HTTP redirects, the private addresses and the local-network grant of gadgets"
kind: docs
component: docs
origin: implementation
tags: [gpui-rewrite]
---
# Document the HTTP redirects, the private addresses and the local-network grant of gadgets

Gadget HTTP requests follow redirects only to origins the gadget lists, and they never reach private addresses unless the gadget grants a local-network origin. Gadget authors need the exact rules, and users see the grant in the install review. Pages: src/content/docs/development/manifest.mdx (the [permissions.http] section) and src/content/docs/development/interfaces/imports.mdx (the http errors).

## Redirects and URLs

- A redirect is followed only to an origin the gadget's origins list names. Under "*" any http or https origin is allowed. A redirect elsewhere fails with http-error.permission-denied, and the message is the refused hop's origin, such as http://127.0.0.1:8080.
- The limit stays at 10 redirects per request.
- Only http and https URLs with a host are allowed, also under "*". Another scheme (ftp:, file:, data:, mailto:) fails at start with permission-denied. An unparseable URL fails at start with invalid-url.

## Private addresses

- Refused even under "*": loopback (127.0.0.0/8, ::1), private (10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16), link-local (169.254.0.0/16, including the cloud metadata address 169.254.169.254, and fe80::/10), shared address space (100.64.0.0/10), unique local (fc00::/7), site-local (fec0::/10), unspecified (0.0.0.0/8 and ::), IPv4-compatible IPv6 (::/96), and the IPv4-mapped and NAT64 forms (64:ff9b::/96) of the IPv4 ranges.
- The check holds for the address Torchsnap connects to. A hostname whose DNS answer is private is refused. In a mixed answer only the public addresses are kept. So names such as nas.lan, *.local, Tailscale MagicDNS names and internal company names cannot reach a private address, even when listed in origins.
- An origin that names localhost or an IP address literally, such as http://localhost:9993 or http://192.168.1.10:8080, reaches that address, for that scheme and port only. localhost means 127.0.0.1 and ::1 without a DNS lookup. http://localhost:9993 does not grant http://127.0.0.1:9993, and the other way round.
- A redirect reaches a listed private destination only from another private destination, never from a public server.
- Where the refusal shows: for the URL the gadget names, a start error permission-denied with the message "<origin> is a private address". For a redirect hop, http-error.permission-denied with the same message. For a DNS answer, http-error.permission-denied with "<host> resolves to the private address <address>".
- Gadget requests ignore the proxy variables HTTP_PROXY, HTTPS_PROXY, ALL_PROXY, their lowercase forms and NO_PROXY.

## The local-network grant

- The key [permissions.http] local-network = ["http://nas.lan:8123"] lists origins whose names may resolve to private addresses, such as a NAS, a homeassistant.local name or a tailnet MagicDNS name. Each entry must also be in origins. "*", an entry with a path, query or fragment, and an empty list are manifest errors.
- Only the listed origins resolve privately, also under "*". The same host on another port or scheme is refused.
- A redirect from a public server into a local-network origin is refused. Between local-network origins, private literals and localhost, a redirect is followed, and out to a public listed origin too.
- The install review and the gadget's card show each entry under Network as "<origin> on your local network", as a warning, because whoever controls the name's DNS can point it at any device on the local network. An origin naming localhost or a loopback literal reads "<origin> on this Mac". An origin naming another private IP literal reads "<origin> on your local network". Both are warnings.
- localhost and IP literal origins need no local-network entry.

## Limitations to state

- On an IPv6 network a device's global address (another device on the LAN, the router, or a service on the Mac bound to ::) counts as public.
- VPN tools in fake-IP mode (198.18.0.0/15) resolve names themselves, so the guard does not hold under them.
- NAT64: the well-known prefix 64:ff9b::/96 is judged by its embedded IPv4 address. The local-use prefix 64:ff9b:1::/48 is refused. A network-specific prefix counts as public.

## Done when

The http section lists the redirect rule, the private ranges, the local-network key with its manifest errors, the install review wording, and the two limitations.
