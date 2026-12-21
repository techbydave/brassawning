"""Render a Reel from a JSON spec (what the dashboard's AI writes).

    python3 engine/render_spec.py spec.json out/video.mp4 out/cover.jpg [--voice en-CA-LiamNeural]

spec = {"lines": ["what the voice says, one line per scene beat", ...],
        "scenes": [{"kind": "head", "ln": 0, ...}, ...]}   (scene kinds: see engine/README.md)
Voice: Microsoft Edge neural TTS (free, no key). If it fails, the Reel still renders with captions,
timed at reading pace.
"""
import sys, json, os, subprocess, asyncio, time, tempfile, shutil

HERE = os.path.dirname(os.path.abspath(__file__))
FPS, SUB = 30, 2


def dur(path):
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path]).decode().strip())


async def tts(lines, voice, tmp):
    import edge_tts
    files = []
    for i, text in enumerate(lines):
        f = os.path.join(tmp, f"l{i}.mp3")
        for attempt in range(3):
            try:
                await edge_tts.Communicate(text, voice, rate="+4%").save(f)
                break
            except Exception as e:  # network blip: try again
                if attempt == 2: raise
                time.sleep(2)
        files.append(f)
    return files


def main():
    spec_path, out_mp4, out_cover = sys.argv[1:4]
    voice = sys.argv[sys.argv.index("--voice") + 1] if "--voice" in sys.argv else "en-CA-LiamNeural"
    spec = json.load(open(spec_path))
    lines = [str(x) for x in spec["lines"]]
    tmp = tempfile.mkdtemp()
    os.makedirs(os.path.dirname(os.path.abspath(out_mp4)), exist_ok=True)

    # 1. voice, one file per line, joined into one track; LINES = [start, duration] in that track
    combined = None
    try:
        files = asyncio.run(tts(lines, voice, tmp))
        durs = [dur(f) for f in files]
        lst = os.path.join(tmp, "list.txt")
        open(lst, "w").write("".join(f"file '{f}'\n" for f in files))
        combined = os.path.join(tmp, "vo.wav")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", lst, "-ar", "48000", "-ac", "1", combined], check=True)
        durs = []
        t = 0.0
        for f in files:
            d = dur(f); durs.append([t, d]); t += d
        LINES = durs
    except Exception as e:
        print("voice failed, rendering with captions only:", e, flush=True)
        t = 0.0; LINES = []
        for x in lines:
            d = max(1.4, len(x.split()) * 0.38); LINES.append([t, d]); t += d

    data = os.path.join(HERE, "data.js")
    open(data, "w").write("window.LINES=" + json.dumps(LINES) + ";window.TEXT=" + json.dumps(lines) + ";window.SPEC=" + json.dumps(spec) + ";")

    # 2. frames -> video
    from playwright.sync_api import sync_playwright
    vtmp = os.path.join(tmp, "v.mp4")
    with sync_playwright() as p:
        br = p.chromium.launch(args=["--allow-file-access-from-files"])
        pg = br.new_page(viewport={"width": 1080, "height": 1920})
        errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.goto(f"file://{HERE}/reels.html?r=spec")
        pg.wait_for_function("window.READY===true", timeout=90000)
        if errs: print("page errors:", errs[:3], flush=True)
        D = pg.evaluate("DUR"); vo = pg.evaluate("VO"); n = int(D * FPS)
        ff = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "image2pipe", "-framerate", str(FPS * SUB), "-c:v", "mjpeg", "-i", "-",
            "-vf", f"tmix=frames={SUB}:weights=1 1,select='eq(mod(n\\,{SUB})\\,{SUB-1})',setpts=N/{FPS}/TB,format=yuv420p",
            "-r", str(FPS), "-c:v", "libx264", "-preset", "veryfast", "-crf", "18", "-pix_fmt", "yuv420p", vtmp], stdin=subprocess.PIPE)
        for f in range(n):
            for s in range(SUB):
                t = (f + (s - (SUB - 1) / 2) / SUB) / FPS
                pg.evaluate(f"seek({max(0, min(D, t))})")
                ff.stdin.write(pg.screenshot(type="jpeg", quality=90))
            if f % 150 == 0: print("frame", f, "/", n, flush=True)
        pg.evaluate(f"seek({min(D, 1.6)})"); pg.screenshot(path=out_cover, type="jpeg", quality=88)
        ff.stdin.close(); assert ff.wait() == 0
        br.close()

    # 3. voice placed at each line's time, mixed and levelled
    if combined:
        fl = [f"[0:a]atrim=start={src:.3f}:end={src + d:.3f},asetpts=PTS-STARTPTS,adelay={int(at * 1000)}|{int(at * 1000)}[a{i}]" for i, (at, src, d) in enumerate(vo)]
        mix = "".join(f"[a{i}]" for i in range(len(vo)))
        fc = ";".join(fl) + f";{mix}amix=inputs={len(vo)}:normalize=0:duration=longest,apad=whole_dur={D:.3f},loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]"
        wav = os.path.join(tmp, "mix.wav")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", combined, "-filter_complex", fc, "-map", "[a]", "-t", f"{D:.3f}", "-c:a", "pcm_s16le", wav], check=True)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", vtmp, "-i", wav, "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", out_mp4], check=True)
    else:
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", vtmp, "-f", "lavfi", "-i", f"anullsrc=r=48000:cl=stereo", "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-shortest", "-movflags", "+faststart", out_mp4], check=True)
    shutil.rmtree(tmp, ignore_errors=True)
    print("done", out_mp4, round(D, 1), "s", flush=True)


if __name__ == "__main__":
    main()
