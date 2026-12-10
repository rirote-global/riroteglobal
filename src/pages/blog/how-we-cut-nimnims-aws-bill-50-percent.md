---
layout: ../../layouts/BlogLayout.astro
title: "How we cut NimNim's AWS bill by 50% — and stopped a sign-up attack on a live laundry platform"
seoTitle: "Cutting NimNim's AWS Bill by 50% | Rirote Global"
description: "How we stabilised the NimNim laundry platform: 4 servers to 2, AWS bill 50% lower, API 50% faster — and stopped a fake sign-up flood while customers kept ordering."
date: 2026-12-10
author: Rishabh Sisodiya
tags: [Cloud & DevOps, AWS, Node.js]
crumb: "NimNim's AWS bill"
---

The [NimNim laundry platform](/projects/nimnim) does on-demand laundry and dry cleaning in Boston, New York and Miami. Six apps run the whole thing: the website, partner app, driver app, buildings app, admin, and the API sitting behind all of them.

When we first looked at the servers, I'll be honest, it was a bit scary. The apps were running as development servers on EC2. No process manager. No memory buffer. We audited the firewall and found the database port open to the internet, along with internal app ports. Cloudflare was in front of the site, but anyone who knew the server address could just walk around it.

And if a memory spike took a server down, everything stayed down. Someone had to notice, log in, and restart things by hand.

The platform was live the whole time. Customers ordering, drivers moving. That's what makes this kind of cleanup tricky. You can't switch it off for a weekend and rebuild it properly.

## What we actually changed

We got it down to one hardened server per environment. Production on one, development on another. Four servers became two.

The five web apps don't run as Node processes anymore. We build them once and Nginx serves the files. Simple, and it freed up a lot of memory. The API now restarts itself if it crashes or the server reboots. There's a swap buffer too, so a memory spike slows things down instead of killing the box.

Firewall-wise, only web traffic through Cloudflare gets in now, plus SSH from addresses we know. MongoDB is closed off from the internet completely. We also fixed some slow queries while we were in there.

One fix I liked: passing the real visitor IP through Cloudflare and Nginx. Before that, every visitor looked like they were coming from Cloudflare's address. So rate limiting was useless. One limit, shared by everybody. Now the API can tell people apart.

This is the [cloud and DevOps work](/services/cloud-devops) we end up doing for most live platforms, honestly. Nothing fancy. Just making the setup boring and predictable.

## The numbers, after

- Memory for the full stack: 4.4 GB down to 0.66 GB
- Servers: 4 down to 2
- AWS bill: half of what it was
- API responses: about 50% faster

And orders kept coming in while we did it. No maintenance window, no "we'll be back soon" page.

## Then a hacker tried to flood the sign-ups

A hacker pointed a script at our sign-up API and started creating fake customer accounts. One request every second. They kept it running for 8 to 10 hours, so we're talking millions of requests.

Cloudflare blocked a good chunk of it. Bot Fight Mode, custom rules, DDoS protection, all of that helped. But they kept rotating IP addresses to get around the blocks, and some requests still got through. The weak point was our own sign-up API. It had no rate limit and no phone verification. Anyone could call it as fast as they wanted.

So we fixed it in the API itself. Rate limit on sign-ups, phone check before an account gets created. That stopped the fake accounts. Real customers didn't notice anything, which is how it should be.

I'd say this is where [full-stack development](/services/full-stack-development) earns its keep. Security can't only live in Cloudflare settings. The API has to protect itself too.

## What I took from this

None of this was new technology. No re-architecture, no shiny tools. We closed ports that should never have been open, made the server recover on its own, and stopped running production like a dev setup.

If your platform is live and someone on your team is restarting servers by hand, that's the sign. Fix it before a traffic spike, or a hacker like this one, finds it for you.

If that sounds familiar, [talk to us](/contact). Let's automate your business.
