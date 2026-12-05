---
title: "Document the HTTP redirects, the private addresses and the local-network grant of gadgets"
kind: docs
component: docs
origin: implementation
tags: [gpui-rewrite]
---
# Document the HTTP redirects, the private addresses and the local-network grant of gadgets

Gadget HTTP requests follow redirects only to origins the gadget lists, and they never reach private addresses unless the gadget grants a local-network origin. `development/manifest.mdx` ("HTTP") has the rule in outline: redirects only to listed origins, a request never reaching a private address even under `"*"`, `localhost` and IP literals, the `local-network` key, the install review wording and the ignored proxy variables. `development/interfaces/imports.mdx` names the error cases in general. What is left is the exact rules below, for `manifest.mdx` and the http errors of `imports.mdx`. Check each against the code.

## Redirects and URLs

- A redirect to an origin outside the list fails with `http-error.permission-denied`, and the message is the refused hop's origin, such as `http://127.0.0.1:8080`. The limit stays at 10 redirects per request.
- Another scheme than http or https (ftp:, file:, data:, mailto:) fails at start with `permission-denied`, also under `"*"`. An unparseable URL fails at start with `invalid-url`.

## Private addresses

- Refused even under `"*"`: loopback (127.0.0.0/8, ::1), private (10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16), link-local (169.254.0.0/16, including the cloud metadata address 169.254.169.254, and fe80::/10), shared address space (100.64.0.0/10), unique local (fc00::/7), site-local (fec0::/10), unspecified (0.0.0.0/8 and ::), IPv4-compatible IPv6 (::/96), and the IPv4-mapped and NAT64 forms (64:ff9b::/96) of the IPv4 ranges. The page names only some of these.
- The check holds for the address Torchsnap connects to. A hostname whose DNS answer is private is refused. In a mixed answer only the public addresses are kept. Names such as `nas.lan`, `*.local`, Tailscale MagicDNS names and internal company names cannot reach a private address, even when listed in `origins`, unless `local-network` lists them.
- `http://localhost:9993` does not grant `http://127.0.0.1:9993`, and the other way round. A literal origin reaches its address for that scheme and port only.
- A redirect reaches a listed private destination only from another private destination, never from a public server.
- Where the refusal shows: for the URL the gadget names, a start error `permission-denied` with the message "<origin> is a private address". For a redirect hop, `http-error.permission-denied` with the same message. For a DNS answer, `http-error.permission-denied` with "<host> resolves to the private address <address>".

## The local-network grant

- Manifest errors: `"*"`, an entry with a path, query or fragment, and an empty list (the page names `"*"` and the empty list).
- Only the listed origins resolve privately, also under `"*"`. The same host on another port or scheme is refused.
- A redirect from a public server into a local-network origin is refused. Between local-network origins, private literals and `localhost`, a redirect is followed, and out to a public listed origin too.
- The install review and the gadget's card show an origin that names another private IP literal as "<origin> on your local network", as a warning. A local-network entry is a warning because whoever controls the name's DNS can point it at any device on the local network. `localhost` and IP literal origins need no `local-network` entry.

## Limitations to state

- On an IPv6 network a device's global address (another device on the LAN, the router, or a service on the Mac bound to ::) counts as public.
- VPN tools in fake-IP mode (198.18.0.0/15) resolve names themselves, so the guard does not hold under them.
- NAT64: the well-known prefix 64:ff9b::/96 is judged by its embedded IPv4 address. The local-use prefix 64:ff9b:1::/48 is refused. A network-specific prefix counts as public.

## Done when

The http section lists the exact redirect rule, the private ranges, the manifest errors of `local-network` and the two limitations.
