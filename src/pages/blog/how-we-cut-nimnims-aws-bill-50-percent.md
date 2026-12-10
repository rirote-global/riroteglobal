---
layout: ../../layouts/BlogLayout.astro
title: "How we cut NimNim's AWS bill by 50% — and stopped a sign-up attack on a live laundry platform"
seoTitle: "Cutting NimNim's AWS Bill by 50% | Rirote Global"
description: "How we stabilised the NimNim laundry platform: 4 servers to 2, AWS bill 50% lower, API 50% faster — and stopped a fake sign-up flood while customers kept ordering."
date: 2026-12-10
author: Rishabh Sisodiya
tags: [Cloud & DevOps, AWS, Node.js]
---

The [NimNim laundry platform](/projects/nimnim) runs on-demand laundry and dry cleaning across Boston, New York and Miami, with six apps working together: website, partner, driver, buildings, admin, and the API behind them.

When we took it on, those six apps ran on two EC2 servers as development servers. There was no process manager and no memory buffer. A firewall audit found the database port and internal app ports reachable from the internet, bypassing Cloudflare entirely. And when a memory spike crashed a server, every app stayed down until someone restarted it by hand.

That is the part founders recognise: the platform works, customers are ordering, and underneath it everything depends on nobody touching it wrong.

## What we changed

We moved the whole stack onto one hardened server per environment — production and development — down from four servers to two. This is the same [cloud and DevOps work](/services/cloud-devops) we do for other live platforms: faster, safer and cheaper hosting, without taking the software offline.

- The five web apps are now prebuilt files served by Nginx, instead of running as Node processes.
- The API restarts itself after a crash or reboot.
- A swap buffer absorbs memory spikes instead of letting one take the server down.
- The firewall allows only web traffic through Cloudflare, plus SSH from known addresses. MongoDB is closed to the internet, and slow queries were optimised.
- The real visitor address now passes through Cloudflare and Nginx, so rate limiting treats each person as themselves — before, every visitor arrived looking like Cloudflare's single address, so one limit covered everybody at once.

All of it was done while customers kept ordering. There was no maintenance window to hide behind.

## The numbers

- Memory the full stack needs: **4.4 GB → 0.66 GB (85% less)**
- Servers, production and dev: **4 → 2**
- AWS bill: **50% lower**
- API response time: **50% faster**

## Then the attack

A script tried to flood the platform with fake customer accounts — one new sign-up request every second, for 8 to 10 hours, millions of requests in total. Cloudflare Bot Fight Mode, custom rules and DDoS protection blocked a lot of it, but the script kept changing its IP address, so some requests still got through.

The sign-up API had no rate limit and no phone check. We added both, in the API itself — the kind of backend hardening that belongs in [full-stack development](/services/full-stack-development), not bolted on afterwards. With Cloudflare in front and those checks behind it, fake account creation stopped — and real customers still sign up normally.

## The lesson

Most of this work was not new technology. It was closing doors that should never have been open, giving the server a way to recover on its own, and making the apps boring to run: prebuilt files, a buffer, a restart.

If your platform is live, taking orders, and held together by manual restarts and hope, that is exactly the point to fix it — before the spike or the script finds it first.

**Let's automate your business.** If this sounds like your platform, [talk to us](/contact).
