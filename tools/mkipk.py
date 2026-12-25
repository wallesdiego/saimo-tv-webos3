import os, io, tarfile, json, time, sys
src, out = sys.argv[1], sys.argv[2]
info = json.load(open(os.path.join(src, "appinfo.json")))
APPID, VER = info["id"], info["version"]
now = int(time.time())
def tinfo(name, size=0, d=False):
    t = tarfile.TarInfo(name); t.uid = t.gid = 0; t.uname = t.gname = "root"; t.mtime = now
    if d: t.type = tarfile.DIRTYPE; t.mode = 0o755
    else: t.size = size; t.mode = 0o644
    return t
def mk_tgz(entries):  # entries: list of (name, bytes or None for dir)
    bio = io.BytesIO()
    with tarfile.open(fileobj=bio, mode="w:gz", format=tarfile.GNU_FORMAT) as tf:
        for n, data in entries:
            if data is None: tf.addfile(tinfo(n, d=True))
            else: tf.addfile(tinfo(n, len(data)), io.BytesIO(data))
    return bio.getvalue()
base = "usr/palm/applications/" + APPID
pkgd = "usr/palm/packages/" + APPID
ents, dirs, total = [], set(), 0
def adddir(p):
    parts = p.split("/")
    for i in range(1, len(parts)+1):
        d = "./" + "/".join(parts[:i]) + "/"
        if d not in dirs: dirs.add(d); ents.append((d, None))
for root, ds, fs in os.walk(src):
    ds.sort()
    rel = os.path.relpath(root, src); rel = "" if rel == "." else rel.replace(os.sep, "/")
    adddir(base + ("/" + rel if rel else ""))
    for f in sorted(fs):
        data = open(os.path.join(root, f), "rb").read(); total += len(data)
        ents.append(("./" + base + ("/" + rel if rel else "") + "/" + f, data))
# Serviço de rede do autor (desde a 3.13): vai junto, sem nenhuma alteração
servs, sbase = [], os.path.join(src, "..", "..", "services")
for sid in sorted(os.listdir(sbase)) if os.path.isdir(sbase) else []:
    servs.append(sid)
    for root, ds, fs in os.walk(os.path.join(sbase, sid)):
        ds.sort()
        rel = "usr/palm/services/" + os.path.relpath(root, sbase).replace(os.sep, "/")
        adddir(rel)
        for f in sorted(fs):
            data = open(os.path.join(root, f), "rb").read(); total += len(data)
            ents.append(("./" + rel + "/" + f, data))
pinfo = {"app": APPID, "id": APPID, "loc_name": info.get("title", APPID), "package_format_version": 2, "vendor": info.get("vendor", ""), "version": VER}
if servs: pinfo["services"] = servs
pi = json.dumps(pinfo, indent=4).encode()
adddir(pkgd); ents.append(("./" + pkgd + "/packageinfo.json", pi)); total += len(pi)
control = ("Package: %s\nVersion: %s\nSection: misc\nPriority: optional\nArchitecture: all\nInstalled-Size: %d\nMaintainer: N/A <nobody@example.com>\nDescription: This is a webOS application.\nwebOS-Package-Format-Version: 2\nwebOS-Packager-Version: x.y.x\n" % (APPID, VER, (total+1023)//1024)).encode()
members = [("debian-binary", b"2.0\n"), ("control.tar.gz", mk_tgz([("./", None), ("./control", control)])), ("data.tar.gz", mk_tgz([("./", None)] + ents))]
with open(out, "wb") as f:
    f.write(b"!<arch>\n")
    for n, data in members:
        hdr = "%-16s%-12d%-6d%-6d%-8s%-10d`\n" % (n, now, 0, 0, "100644", len(data))
        f.write(hdr.encode()); f.write(data)
        if len(data) % 2: f.write(b"\n")
print(out, os.path.getsize(out))
