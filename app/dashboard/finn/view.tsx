"use client";
import { useEffect, useRef, useState } from "react";
import { useLocal } from "@/lib/store";
import { usePortfolio, useSettings } from "@/lib/portfolio";
import { finnReply } from "@/lib/finn";
import { PageHead } from "@/components/kit";

type Msg = { who: "me" | "coach"; text: string };
const seed: Msg[] = [{ who: "coach", text: "Hi, I’m Finn. I explain money concepts in plain English using your figures. I don’t give financial advice. What would you like to understand?" }];
const suggestions = ["What is my net worth?", "Explain franking credits", "How is my property equity?", "Compare debt strategies", "How much do I spend?"];

export default function Finn() {
  const [log, setLog] = useLocal<Msg[]>("finn-chat", seed);
  const { p } = usePortfolio();
  const [s] = useSettings();
  const [text, setText] = useState("");
  const [typing, setTyping] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => { box.current?.scrollTo({ top: box.current.scrollHeight, behavior: "smooth" }); }, [log, typing]);
  useEffect(() => () => clearTimeout(timer.current), []);

  function send(q: string) {
    const msg = q.trim();
    if (!msg || typing) return;
    setLog((l) => [...l, { who: "me", text: msg }]);
    setText("");
    setTyping(true);
    const reply = finnReply(msg, p, s);
    timer.current = setTimeout(() => { setLog((l) => [...l, { who: "coach", text: reply }]); setTyping(false); }, 900);
  }

  return (
    <>
      <PageHead title="Ask Finn">Finn explains concepts and points you to the right page. Finn doesn’t recommend products or tell you what to do with your money.</PageHead>
      <div className="card chat">
        <div className="chat-tools">
          <span>Finn · demo replies · general information only</span>
          <button onClick={() => { clearTimeout(timer.current); setTyping(false); setLog(seed); }}>Clear chat</button>
        </div>
        <div className="chat-log" role="log" aria-live="polite" ref={box}>
          {log.map((m, i) => <div key={i} className={`bubble ${m.who}`}>{m.who === "coach" && <span className="bwho"><i>F</i>Finn</span>}{m.text}</div>)}
          {typing && <div className="bubble coach" aria-label="Finn is typing"><span className="bwho"><i>F</i>Finn</span><span className="typing"><b /><b /><b /></span></div>}
        </div>
        <div className="chat-sugg">{suggestions.map((x) => <button key={x} onClick={() => send(x)} disabled={typing}>{x}</button>)}</div>
        <form className="chat-in" onSubmit={(e) => { e.preventDefault(); send(text); }}>
          <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Ask about your money…" aria-label="Message" />
          <button className="btn btn-dark" type="submit" disabled={!text.trim() || typing}>Send</button>
        </form>
      </div>
      <p className="disc">Finn uses scripted demo responses in this preview. It does not provide financial, tax or credit advice.</p>
    </>
  );
}
