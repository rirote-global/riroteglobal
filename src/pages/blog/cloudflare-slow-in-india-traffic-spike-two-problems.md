---
layout: ../../layouts/BlogLayout.astro
title: "Cloudflare Slow in India and a Traffic Spike: Two Different Problems"
seoTitle: "Cloudflare Slow in India: cf-ray Check | Rirote Global"
description: "My Cloudflare site was slow in India and traffic spiked for a different reason. Here's how I checked cf-ray, routing and a scanner burst separately."
date: 2026-12-11
author: Rishabh Sisodiya
tags: [Cloud & DevOps, Cloudflare, Custom Software]
crumb: "Cloudflare slow in India"
---

I ran into a Cloudflare slow in India problem on my own site, and my traffic numbers had also jumped. My first thought was the obvious one: something's broken, and it's probably one thing causing both. It wasn't. They were two different problems. That sounds like a small distinction. It isn't, because if you mix them up, you can spend hours fixing the wrong thing while the real problem sits there untouched.

I'm writing this for developers and small business owners who run sites on Cloudflare. No theory, just what I saw, what I checked, and what I'd check again. If your site feels slow, don't start by rewriting code or changing settings at random. Start by measuring. And measure from where your users actually are.

## The numbers, side by side

- My site, from India: served from Paris (CDG), about 1 to 11 seconds, some timeouts
- cloudflare.com, same connection: served from Delhi (DEL), about 0.05 seconds
- Requests in 24 hours: up about 350%, to 2,330
- Visits in the same period: down about 22%
- About 75% of those requests: one cloud server, one short burst

Two sets of numbers, two different problems. Here's how I separated them.

## Cloudflare slow in India: check where you're being served from

The slowness wasn't subtle. My site was slow on both Wi-Fi and mobile data, and worse on Wi-Fi. That already told me something useful. If it had only been Wi-Fi, I'd have blamed my connection and moved on. It wasn't only Wi-Fi, so I kept digging.

Requests from India to my site were being served by Cloudflare's Paris data center, CDG. From the same connection, cloudflare.com was served from Delhi, DEL. Same connection, two very different answers. That's the kind of detail that's easy to miss if you only look at a speed test result and stop there.

The timing matched the slowness. My site took about 1 to 11 seconds, and some requests timed out. cloudflare.com, from that same connection, took about 0.05 seconds. I'm not saying that comparison proves everything. It doesn't. But it does tell you the connection itself could reach Cloudflare quickly, while my site was taking a very different path.

Cloudflare's status page listed Delhi, Mumbai and Chennai as under maintenance. I want to be careful here: I haven't confirmed that this caused the problem. It lines up as something worth noting, not as a proven cause. I also saw another developer report the same India-to-Paris routing, which made me less likely to treat it as just my setup. Still, that's not proof either.

You can check your own routing in a few seconds. Run this:

```bash
curl -sI https://yourdomain.com
```

Look for the cf-ray header in the response. The code after the dash is the data center that served the request. So if you see CDG at the end, that request was served from Paris. If you see DEL, it was Delhi. Run it from the place your users are, not just from wherever your office or server happens to be. A site can look fine from one country and still be painful somewhere else.

This is the boring part of [cloud and DevOps work](/services/cloud-devops) that actually matters: checking the path a request takes before you blame the application.

## Then I saw the traffic spike

Separately, I checked the analytics. In 24 hours, requests had risen about 350% to 2,330. That looks exciting for about five seconds. Then you notice visits had fallen about 22%. More requests, fewer visits. That's not growth. That's a clue something automated was hitting the site.

About 75% of those requests appear to have come from a single cloud server, in one short burst. It was a scanner looking for leaked files such as .git, .env and _profiler. If you run a public site, this kind of probing is worth knowing about, even if nothing gets through. The paths themselves tell you what the scanner was hoping to find: files that should never be public.

The good news, in my case, was limited but real. There were no 5xx errors, and the secret-file paths I tested returned 404. I checked that myself instead of assuming. A scanner showing up in your logs doesn't automatically mean it found anything. But you don't know that until you look at what it asked for and what your site answered.

And here's the part I nearly got wrong. That burst happened many hours before my slowness tests. It didn't cause the slowness. If I'd only glanced at the totals — slow site, traffic up — I could have blamed the spike and stopped investigating. The timeline said otherwise. Two symptoms, two separate investigations.

## What I'd put in place against scanners

I haven't measured the results of these protections yet, so I won't pretend they're a proven fix for my site. They're suggested steps, and they're aimed at the scanner problem only. They don't fix routing problems. If requests from India are being served from Paris, a firewall rule won't move them to Delhi.

First, block hidden files with a rule using this expression:

```
(http.request.uri.path contains "/." and not starts_with(http.request.uri.path, "/.well-known/"))
```

Read it slowly and it makes sense. If the path contains a hidden-file style segment, block it, but leave /.well-known/ alone because legitimate services use that path. Don't just copy rules blindly, though. Test your own site afterwards, especially anything that might rely on a path you didn't think about.

Second, add a rate limit: 100 requests per 10 seconds per IP, then block. That's the suggested setting, not a magic number for every site. A busy shared connection and a scanner can look similar if you're careless, so watch what happens after you turn it on. And again, results on my site aren't measured yet.

Edge rules help, but they don't replace building the application properly in the first place. That's true whether you maintain the site yourself or work with a team on [full-stack development](/services/full-stack-development). Keep secrets out of public paths, return the right status codes, and check what your site actually exposes. Boring advice. Still the advice that matters.

## What I took from this

Measure from where your users are. A test from the wrong place can give you a clean result and still miss the problem your users are having. Check Cloudflare's status page, but don't rely on it alone. In my case it listed Delhi, Mumbai and Chennai as under maintenance, and I still haven't confirmed that caused the routing I saw. Use it as one signal. Then verify with your own request.

And investigate each symptom separately. Slow doesn't automatically mean overloaded. A traffic spike doesn't automatically mean popular. Sometimes you're looking at a routing issue and a scanner at once, and the only connection between them is that you noticed both while you were already worried about your site.

If you're seeing something similar and want a second pair of eyes on it, [get in touch](/contact). Bring the timing, the cf-ray result and what the traffic actually asked for. That gives us something real to work from, instead of guesses.

## A short checklist

- Test from where your users are, on more than one connection if you can.
- Run `curl -sI https://yourdomain.com` and read the code after the dash in cf-ray.
- Compare timing, but don't treat one comparison as proof of cause.
- Check the status page, then verify with your own request.
- If requests jump while visits fall, look at what paths were requested.
- Check whether secret-file paths return 404 and whether you saw any 5xx errors.
- Block hidden files, rate-limit repeated hits, and remember neither fixes routing.
