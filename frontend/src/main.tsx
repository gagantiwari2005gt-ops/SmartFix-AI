import {detect,Nearby,Aftercare} from "./extras";
import React, { useState as state, useEffect as effect, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  Sparkles,
  Smartphone,
  Monitor,
  Watch,
  Headphones,
  WashingMachine,
  Grid2X2,
  History,
  Bookmark,
  Settings2,
  ArrowUp,
  Mic,
  Camera,
  Sun,
  Moon,
  LogOut,
  Plus,
  Check,
  Trash2,
  Copy,
  Volume2,
  BookOpen,
  ChevronRight,
  ExternalLink,
  Menu,
  X,
  ShieldCheck,
  Search,
  FileText,
  MapPin,
  Languages,
  ThumbsUp,
  ThumbsDown,
  RefreshCw,
  Cpu,
} from "lucide-react";
import "./style.css";
const icons = {
  Phone: Smartphone,
  TV: Monitor,
  Laundry: WashingMachine,
  Watch,
  Audio: Headphones,
};
const brands = [
  "Samsung",
  "Apple",
  "realme",
  "OnePlus",
  "Xiaomi",
  "LG",
  "HP",
  "Dell",
  "Sony",
  "Vivo",
  "Oppo",
];
const langs = ["English", "Hindi", "Hinglish"];
const hints = [
  "My battery drains quickly",
  "My TV has no sound",
  "What does UB mean?",
  "My battery drains quickly",
  "Battery jaldi khatam hoti hai",
];
const nav = [
  ["Assistant", Sparkles],
  ["My devices", Bookmark],
  ["History", History],
  ["Service centres", MapPin],
  ["Admin", Settings2],
];
const api = async (path: string, d?: any, method?: string) => {
  let r = await fetch("/api/" + path, {
    method: method || (d ? "POST" : "GET"),
    headers: {
      "X-SmartFix": "local",
      ...(d instanceof FormData ? {} : { "Content-Type": "application/json" }),
    },
    body: d instanceof FormData ? d : JSON.stringify(d),
  });
  if (r.status === 401 && path === "me") return null;
  let v = await r.json().catch(() => null);
  if (!r.ok)
    throw Error(
      typeof v?.detail === "string"
        ? v.detail
        : "Request failed. Check file size or sign in again.",
    );
  return v;
};
function Logo() {
  return (
    <div className="logo">
      <span>
        <Sparkles />
      </span>
      SmartFix <b>AI</b>
    </div>
  );
}
function Illustration() {
  return (
    <div className="art" aria-hidden="true">
      <div className="orbit" />
      <div className="orbit small" />
      <div className="tablet">
        <div />
      </div>
      <div className="phone">
        <i />
        <Sparkles size={43} />
      </div>
      <div className="badge">
        <Check size={26} />
      </div>
    </div>
  );
}
function App() {
  const [me, set] = state<any>(),
    [health, H] = state<any>({}),
    [reg, R] = state(false),
    [dark, D] = state(localStorage.theme === "dark"),
    [tab, T] = state(0),
    [id, I] = state(1),
    [hist, B] = state<any[]>([]),
    [stats, S] = state<any>({}),
    [msg, M] = state(""),
    [busy, W] = state(false),
    [q, Q] = state(""),
    [lang, L] = state("English"),
    [menu, N] = state(false),
    [picker, P] = state(false),
    [filter, F] = state(""),
    [cloud, C] = state(false),
    [answer, A] = state(0),
    [listening, V] = state(false);
  const [auto,Auto]=state(true);
  const box = useRef<HTMLTextAreaElement>(null);
  async function run(f) {
    W(true);
    M("");
    try {
      await f();
    } catch (e) {
      M(e.message);
    } finally {
      W(false);
    }
  }
  async function refresh() {
    let m = await api("me");
    set(m);
    if (m) {
      B(await api("history"));
      if (m.admin) S(await api("admin"));
    }
  }
  effect(() => {
    run(async () => {
      let h = await api("health");
      H(h);
      R(h.first);
      await refresh();
    });
  }, []);
  effect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    localStorage.theme = dark ? "dark" : "light";
  }, [dark]);
  effect(() => {
    if (msg) {
      let t = setTimeout(() => M(""), 5500);
      return () => clearTimeout(t);
    }
  }, [msg]);
  const devices = me?.devices || [],
    dev = devices.find((x) => x.id === id) || devices[0],
    res = hist.find((x) => x.id === answer);
  const detected=auto?detect(q,devices):null
  const target=detected?.id?detected:dev
  function go(t) {
    T(t);
    N(false);
    P(false);
    F("");
    window.scrollTo(0, 0);
  }
  function select(n, a = 0) {
    Auto(true); I(n);
    A(a);
    Q("");
    go(0);
  }
  function send(text = q) {
    if (!text.trim() || busy) return;
    run(async () => {
      const dest=text===q?target:dev;
      if(text===q&&detected?.error)throw Error(detected.error)
      let n = await api("chat/" + dest.id, { q: text, lang, cloud });
      await refresh();
      I(dest.id); A(n);
      Q("");
      window.scrollTo(0, 0);
    });
  }
  function change(path, data, note = "", method?) {
    run(async () => {
      await api(path, data, method);
      await refresh();
      M(note);
    });
  }
  function speak(text) {
    if (!window.speechSynthesis) return M("Speech unavailable");
    if (speechSynthesis.speaking) return speechSynthesis.cancel();
    let s = new SpeechSynthesisUtterance(text);
    s.lang = lang === "Hindi" ? "hi-IN" : "en-IN";
    speechSynthesis.speak(s);
  }
  function listen() {
    let SR =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;
    if (!SR) return M("Voice input unavailable. Type your question.");
    if (
      !confirm(
        "Speech recognition may send audio to your browser provider. Continue?",
      )
    )
      return;
    let r = new SR();
    r.lang = lang === "Hindi" ? "hi-IN" : "en-IN";
    r.onresult = (e) => Q(e.results[0][0].transcript);
    r.onerror = () => M("Check microphone permission or type instead.");
    r.onend = () => V(false);
    r.start();
    V(true);
  }
  function visual(f){
    if(!f||busy)return
    if(!cloud)return M("Enable Gemini below to check visible damage.")
    if(!confirm("Send this photo and selected device details to Gemini? Crop private details first. Only the result is saved in local history."))return
    run(async()=>{
      const data=new FormData()
      data.append("file",f);data.append("lang",lang);data.append("cloud","true")
      const mid=await api("visual/"+dev.id,data)
      await refresh(); I(dev.id);A(mid);Q("");window.scrollTo(0,0)
    })
  }
  function photo(f) {
    if (!f) return;
    if (!cloud && !health.ocr)
      return M(
        "Install Tesseract OCR or enable Gemini. You can also type the code.",
      );
    if (
      cloud &&
      !confirm("Send this image to Gemini? Crop out private details first.")
    )
      return;
    run(async () => {
      let data = new FormData();
      data.append("file", f);
      data.append("cloud", String(cloud));
      let txt = await api("image", data);
      Q(txt);
      M(
        txt
          ? "Check the detected text before sending."
          : "No text found. Type the code.",
      );
      box.current?.focus();
    });
  }
  const toggle = (
    <button className="icon" title="Toggle theme" onClick={() => D(!dark)}>
      {dark ? <Sun /> : <Moon />}
    </button>
  );
  const toast = msg && (
    <div role="alert" className="toast" onClick={() => M("")}>
      {msg}
    </div>
  );
  if (!me)
    return (
      <div className="login">
        {toast}
        <section>
          <Logo />
          <div>
            <Illustration />
            <p className="eyebrow">PERSONAL DEVICE SUPPORT</p>
            <h1>
              Get your devices
              <br />
              back on track.
            </h1>
            <p>
              Ask in English, Hindi or Hinglish. Follow the steps and check the
              source as you go.
            </p>
          </div>
          <small>Independent project · Samsung & other brands</small>
        </section>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            let d = Object.fromEntries(new FormData(e.currentTarget));
            run(async () => {
              await api("auth", { ...d, register: reg });
              await refresh();
            });
          }}
        >
          <Logo />
          <h2>{reg ? "Create local account" : "Welcome back"}</h2>
          <p>
            {health.first
              ? "Your first account manages devices and manuals."
              : "Your history stays on this computer."}
          </p>
          <label>
            Email
            <input
              name="email"
              type="email"
              placeholder="you@example.com"
              required
            />
          </label>
          <label>
            Password
            <input
              type="password"
              name="password"
              placeholder="At least 10 characters"
              minLength={10}
              required
            />
          </label>
          <button className="primary" disabled={busy}>
            {busy ? "Connecting…" : reg ? "Create account" : "Sign in"}{" "}
            <ChevronRight />
          </button>
          <button type="button" onClick={() => R(!reg)}>
            {reg ? "Already registered? Sign in" : "Create a local account"}
          </button>
        </form>
      </div>
    );
  const deviceCard = (d) => {
    let Icon = icons[d.kind] || Cpu;
    return (
      <div key={d.id} className={"card " + (id === d.id ? "active" : "")}>
        <button
          onClick={() => {
            select(d.id);
            if (picker) {Q(q);Auto(false)}
          }}
        >
          <span className="tile">
            <Icon />
          </span>
          <small>{d.brand}</small>
          <strong>{d.model}</strong>
          <small>
            {d.starter
              ? d.topic
              : d.count
                ? d.count + " PDF(s)"
                : "Needs manual"}
          </small>
        </button>
        <button
          title="Save device"
          className="pin"
          onClick={() => change("save/" + d.id, {})}
        >
          <Bookmark fill={me.saved.includes(d.id) ? "currentColor" : "none"} />
        </button>
      </div>
    );
  };
  const history = (arr) =>
    arr.map((x) => (
      <div className="line" key={x.id}>
        <button className="grow" onClick={() => select(x.dev, x.id)}>
          <b>{x.q}</b>
          <small>
            {devices.find((d) => d.id === x.dev)?.model} · {x.created} UTC ·{" "}
            {x.ans.mode}
          </small>
        </button>
        <button
          title="Delete question"
          onClick={() => {
            if (confirm("Delete this question and answer?"))
              change("message/" + x.id, { delete: true });
          }}
        >
          <Trash2 />
        </button>
      </div>
    ));
  let Icon = icons[target.kind] || Cpu;
  const pickerPanel = (
    <div className="panel">
      <div className="row">
        <h3>Choose a device</h3>
        <button onClick={() => P(false)}>
          <X />
        </button>
      </div>
      <input
        placeholder="Search brand or model"
        value={filter}
        onChange={(e) => F(e.target.value)}
      />
      <div className="cards">
        {devices
          .filter((d) =>
            (d.brand + " " + d.kind + " " + d.model)
              .toLowerCase()
              .includes(filter.toLowerCase()),
          )
          .map(deviceCard)}
      </div>
      <p>
        Missing your model?{" "}
        {me.admin ? (
          <button onClick={() => go(4)}>Add a device →</button>
        ) : (
          "Ask the local admin to add a manual."
        )}
      </p>
    </div>
  );
  const composer = (
    <div className="compose">
      <textarea
        maxLength={700}
        ref={box}
        value={q}
        onChange={(e) => Q(e.target.value)}
        placeholder={
          lang === "Hindi"
            ? "अपने डिवाइस की समस्या लिखें…"
            : lang === "Hinglish"
              ? "Apne device ki problem likho…"
              : "Describe the issue or enter an error code…"
        }
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            send();
          }
        }}
      />
      <div className="row">
        <button className="chip" onClick={() => P(!picker)}>
          <Icon />
          {target.model}
          <ChevronRight />
        </button>
        <div className="tools">
          <label title="Read an error image" className="icon">
            <Camera />
            <input
              hidden
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={(e) => {
                photo(e.target.files[0]);
                e.target.value = "";
              }}
            />
          </label>
          <button
            title="Voice input"
            onClick={listen}
            disabled={listening}
            className="icon"
          >
            <Mic color={listening ? "red" : undefined} />
          </button>
          <button
            className="send"
            title="Send"
            disabled={busy || !q.trim()}
            onClick={() => send()}
          >
            <ArrowUp />
          </button>
        </div>
      </div>
      <div className="vtools choices">
        <label><input type="checkbox" checked={auto} onChange={e=>Auto(e.target.checked)}/>Auto-detect device</label>
        {!q.trim()&&<label className="damage"><Camera/>Check damage photo<input hidden type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>{visual(e.target.files[0]);e.target.value=""}}/></label>}
      </div>
      {detected&&<small role="status">{detected.error||("Detected · "+target.brand+" · "+target.model)} {detected.error&&"Use the device button to confirm."}</small>}
    </div>
  );
  return (
    <div className="layout">
      {toast}
      {menu && <div className="shade" onClick={() => N(false)} />}
      <aside className={menu ? "show" : ""}>
        <Logo />
        <button className="primary" onClick={() => select(id)}>
          <Plus /> New question
        </button>
        <small className="eyebrow">WORKSPACE</small>
        {nav.map(
          ([label, G]: any, i) =>
            (i !== 4 || me.admin) && (
              <button
                key={i}
                className={tab === i ? "current" : ""}
                onClick={() => go(i)}
              >
                <G />
                {label}
              </button>
            ),
        )}
        <small className="eyebrow">RECENT QUESTIONS</small>
        {!hist.length && <small>Questions appear here</small>}
        {hist.slice(0, 4).map((x) => (
          <button
            key={x.id}
            className="truncate"
            onClick={() => select(x.dev, x.id)}
          >
            {x.q}
          </button>
        ))}
        <footer>
          <div className="avatar">{me.email[0].toUpperCase()}</div>
          <div className="grow">
            {me.email}
            <small>{me.admin ? "Local admin" : "Local account"}</small>
          </div>
          <button
            title="Sign out"
            onClick={() =>
              run(async () => {
                await api("logout", {});
                location.reload();
              })
            }
          >
            <LogOut />
          </button>
        </footer>
      </aside>
      <main>
        <header>
          <button className="mobile" onClick={() => N(true)}>
            <Menu />
          </button>
          <b>{nav[tab][0] as string}</b>
          <div className="tools">
            <Languages />
            <select
              aria-label="Answer language"
              value={lang}
              onChange={(e) => L(e.target.value)}
            >
              {langs.map((l) => (
                <option key={l}>{l}</option>
              ))}
            </select>
            {toggle}
          </div>
        </header>
        <article>
          {tab === 0 && (
            <>
              {!res && (
                <div className="hero">
                  <div>
                    <div className="eyebrow">
                      <span className="dot" />{" "}
                      {cloud ? "GEMINI ENABLED" : "GUIDE SEARCH"}
                    </div>
                    <h1>What needs fixing?</h1>
                    <p>Get step-by-step help from your device guides.</p>
                  </div>
                  <Illustration />
                </div>
              )}
              {res && (
                <>
                  <div className="row">
                    <small>
                      {dev.brand} · {dev.model}
                    </small>
                    <button onClick={() => select(id)}>
                      New question <Plus />
                    </button>
                  </div>
                  <h2>{res.q}</h2>
                  <div className="panel">
                    <div className="row">
                      <h3>
                        <Sparkles /> {res.ans.mode}
                      </h3>
                      <div>
                        <button
                          title="Copy"
                          onClick={() =>
                            run(async () => {
                              await navigator.clipboard.writeText(
                                res.ans.steps.join("\n"),
                              );
                              M("Copied");
                            })
                          }
                        >
                          <Copy />
                        </button>
                        <button
                          title="Read aloud"
                          onClick={() => speak(res.ans.steps.join(". "))}
                        >
                          <Volume2 />
                        </button>
                        {!res.ans.visual&&<button title="Retry" onClick={() => send(res.q)}>
                          <RefreshCw />
                        </button>}
                      </div>
                    </div>
                    {res.ans.steps.map((s, j) => (
                      <label className="step" key={j}>
                        <input
                          type="checkbox"
                          checked={res.done.includes(j)}
                          onChange={(e) =>
                            change("message/" + answer, {
                              done: e.target.checked
                                ? [...res.done, j]
                                : res.done.filter((x) => x !== j),
                            })
                          }
                        />
                        {s}
                      </label>
                    ))}
                    {res.ans.refs.map((r, j) => (
                      <details key={j}>
                        <summary>
                          [{j + 1}] {r.title}
                          {r.page
                            ? " · PDF page " + r.page
                            : " · General guide"}
                        </summary>
                        <p>{r.body}</p>
                        {r.url && (
                          <a href={r.url} target="_blank" rel="noreferrer">
                            Manufacturer support ↗
                          </a>
                        )}
                      </details>
                    ))}
                    <div className="actions">
                      <button
                        className={res.feedback === 1 ? "current" : ""}
                        onClick={() =>
                          change(
                            "message/" + answer,
                            { feedback: 1 },
                            "Saved as solved",
                          )
                        }
                      >
                        <ThumbsUp /> Solved
                      </button>
                      <button
                        className={res.feedback === -1 ? "current" : ""}
                        onClick={() =>
                          change("message/" + answer, { feedback: -1 })
                        }
                      >
                        <ThumbsDown /> Still stuck
                      </button>
                    </div>
                    <Aftercare key={res.id} dev={dev} res={res} near={()=>go(3)}/>
                    {res.feedback === -1 && (
                      <p>
                        Include the exact error code and what you tried, or{" "}
                        <button onClick={() => go(3)}>find support →</button>
                      </p>
                    )}
                  </div>
                </>
              )}
              {picker && pickerPanel}
              {composer}
              <div className="row meta">
                <small>
                  {busy
                    ? "Working…"
                    : dev.starter
                      ? "General advice · Menus vary by model"
                      : dev.count
                        ? "Searching this model only"
                        : "No manual for this model"}
                </small>
                <label title="Sends question and relevant extracts to Google">
                  <input
                    type="checkbox"
                    disabled={!health.ai}
                    checked={cloud}
                    onChange={(e) =>
                      C(
                        e.target.checked &&
                          confirm(
                            "Send questions, selected device details and relevant source text to Google Gemini?",
                          ),
                      )
                    }
                  />{" "}
                  Gemini {health.ai ? "" : "· key needed"}
                </label>
              </div>
              {!res && (
                <>
                  <div className="row">
                    <h3>Device guides</h3>
                    <button onClick={() => P(!picker)}>
                      All devices <ChevronRight />
                    </button>
                  </div>
                  <div className="cards">
                    {devices.slice(0, 3).map(deviceCard)}
                  </div>
                  <h3>Try a question</h3>
                  <div className="suggest">
                    {hints.slice(0, 3).map((s, j) => (
                      <button
                        key={s}
                        onClick={() => {
                          select(devices[j].id);
                          Q(s);
                          box.current?.focus();
                        }}
                      >
                        <Search />
                        {s}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </>
          )}
          {tab === 1 && (
            <>
              <h2>My devices</h2>
              <p>Use the bookmark on any device to save it here.</p>
              <div className="cards">
                {devices.filter((d) => me.saved.includes(d.id)).map(deviceCard)}
              </div>
              <h3>All devices</h3>
              <div className="cards">{devices.map(deviceCard)}</div>
            </>
          )}
          {tab === 2 && (
            <>
              <h2>Question history</h2>
              <p>Your latest 100 questions on this computer</p>
              {history(hist)}
            </>
          )}
          {tab === 3 && (
            <>
              <h2>Find a service centre</h2>
              <p>
                Use a manufacturer locator or search Maps. Confirm authorization
                with the brand before visiting.
              </p>
              <Nearby key={dev.id} dev={dev}/>
            </>
          )}
          {tab === 4 && me.admin && (
            <>
              <h2>Admin dashboard</h2>
              <div className="numbers">
                {["Accounts", "Questions", "Solved", "Unresolved"].map(
                  (s, j) => (
                    <div key={j}>
                      <b>{stats.counts?.[j]}</b>
                      {s}
                    </div>
                  ),
                )}
              </div>
              <div className="panel">
                <h3>Add a model</h3>
                <form
                  className="fields"
                  onSubmit={(e) => {
                    e.preventDefault();
                    let f = e.currentTarget;
                    let d = Object.fromEntries(new FormData(f));
                    run(async () => {
                      I(await api("device", d));
                      await refresh();
                      f.reset();
                      M("Model added. Now upload its manual.");
                    });
                  }}
                >
                  <datalist id="brands">
                    {brands.map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </datalist>
                  <input
                    required
                    list="brands"
                    name="brand"
                    placeholder="Brand"
                  />
                  <input
                    required
                    name="kind"
                    placeholder="Category, e.g. Phone"
                  />
                  <input
                    required
                    name="model"
                    placeholder="Exact model number"
                  />
                  <button disabled={busy} className="primary">
                    Add model
                  </button>
                </form>
              </div>
              <div className="panel">
                <h3>Manual library</h3>
                <p>
                  Only upload trusted text PDFs for the exact model. All local
                  users can search these documents. Max 12 MB.
                </p>
                <select
                  value={dev.starter ? "" : id}
                  onChange={(e) => {
                    I(+e.target.value);
                    A(0);
                  }}
                >
                  <option value="" disabled>
                    Select exact model
                  </option>
                  {devices
                    .filter((x) => !x.starter)
                    .map((x) => (
                      <option value={x.id} key={x.id}>
                        {x.brand} · {x.model}
                      </option>
                    ))}
                </select>
                {!dev.starter && (
                  <>
                    <form
                      className="row"
                      onSubmit={(e) => {
                        e.preventDefault();
                        let f = e.currentTarget;
                        let data = new FormData(f);
                        run(async () => {
                          let count = await api("upload/" + id, data);
                          await refresh();
                          f.reset();
                          M(count + " sections indexed");
                        });
                      }}
                    >
                      <input required type="file" name="file" accept=".pdf" />
                      <button className="primary" disabled={busy}>
                        Index PDF
                      </button>
                    </form>
                    {stats.docs
                      ?.filter((x) => x.dev === id)
                      .map((x) => (
                        <div className="line" key={x.id}>
                          <FileText />
                          {x.title}
                          <button
                            title="Remove PDF"
                            onClick={() =>
                              confirm(
                                "Remove from search? History retains old answers.",
                              ) &&
                              change("docs/" + x.id, null, "Removed", "DELETE")
                            }
                          >
                            <Trash2 />
                          </button>
                        </div>
                      ))}
                    <div className="row">
                      <button onClick={() => select(id)}>
                        Ask about this model →
                      </button>
                      <button
                        onClick={() => {
                          if (confirm("Remove empty device?"))
                            run(async () => {
                              await api("device/" + id, null, "DELETE");
                              I(1);
                              A(0);
                              await refresh();
                            });
                        }}
                      >
                        Remove model
                      </button>
                    </div>
                  </>
                )}
              </div>
            </>
          )}
          <small className="foot">
            Independent support tool · Check your manual before following
            advice.
          </small>
        </article>
      </main>
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
