#!/usr/bin/env python3
"""Download the HIGHEST-resolution originals of every video/image in an X post or X article.

Why: X's default player variant is often 640x360 or 1280x720. The same post usually also
serves 1920x1080 / 3840x2160 masters. Studying a 2x2 grid at 960x540 per quadrant (what we did
before) hides kerning, hairlines, grain and glass detail -> recreations look cheap.

Usage:  python3 -I fetch-x-media.py https://x.com/<user>/status/<id> --out ./ref
        (stdlib only; uses the public api.fxtwitter.com mirror, no login)
Writes  <out>/<index>_<media_id>.mp4|jpg and <out>/manifest.json (+ article text in article.md).
"""
import argparse, json, os, re, sys, urllib.request

def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (media-study-client)"})
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.read()

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("url"); ap.add_argument("--out", default="./ref")
    a = ap.parse_args()
    m = re.search(r"x\.com/([^/]+)/status/(\d+)|twitter\.com/([^/]+)/status/(\d+)", a.url)
    if not m: sys.exit("not an X status url")
    user, sid = (m.group(1) or m.group(3)), (m.group(2) or m.group(4))
    os.makedirs(a.out, exist_ok=True)
    d = json.loads(get(f"https://api.fxtwitter.com/{user}/status/{sid}"))
    t = d["tweet"]; items = []
    art = t.get("article")
    if art:
        blocks = art.get("content", {}).get("blocks", [])
        with open(os.path.join(a.out, "article.md"), "w") as f:
            f.write(f"# {art.get('title','')}\n\n")
            for b in blocks:
                f.write(("[MEDIA]\n" if b["type"] == "atomic" else ("## " if "header" in b["type"] else "") + b["text"] + "\n"))
        for me in art.get("media_entities", []):
            mi = me["media_info"]
            vs = sorted([v for v in mi.get("variants", []) if v.get("content_type") == "video/mp4"], key=lambda v: v.get("bit_rate", 0))
            items.append((me["media_id"], vs[-1]["url"] if vs else mi.get("original_img_url") + "?name=orig"))
        cov = art.get("cover_media", {}).get("media_info", {}).get("original_img_url")
        if cov: items.append(("cover", cov + "?name=orig"))
    for me in (t.get("media") or {}).get("all", []):
        vs = sorted([v for v in me.get("variants", []) if "mp4" in v.get("content_type", "")], key=lambda v: v.get("bitrate", v.get("bit_rate", 0)))
        items.append((me.get("id", "m"), vs[-1]["url"] if vs else me.get("url")))
    manifest = []
    for i, (mid, url) in enumerate(items):
        ext = "jpg" if "pbs.twimg" in url else "mp4"
        p = os.path.join(a.out, f"{i:02d}_{mid}.{ext}")
        if not os.path.exists(p):
            open(p, "wb").write(get(url))
        res = re.search(r"/(\d+x\d+)/", url)
        manifest.append({"file": p, "url": url, "resolution": res.group(1) if res else None})
        print(p, manifest[-1]["resolution"] or "")
    json.dump(manifest, open(os.path.join(a.out, "manifest.json"), "w"), indent=1)

if __name__ == "__main__":
    main()
