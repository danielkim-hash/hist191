
"use client";
import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Download, FileCheck2, PenLine, TimerReset } from "lucide-react";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

import { Card, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { Textarea } from "@/components/ui/Textarea";
import { Progress } from "@/components/ui/Progress";
import { Badge } from "@/components/ui/Badge";
import { contractLines, EVAL_INTRO, EVAL_EXC, EVAL_SAT, EVAL_UNS, ACK } from "@/lib/contracts";

type Answer = 1|2|3|4|5;
type Question = { id:number; prompt:string; key: "writer"|"exam"|"time" };

const QUESTIONS: Question[] = [
  { id: 1,  prompt: "I express ideas more clearly in writing than under timed conditions.", key: "writer" },
  { id: 2,  prompt: "I enjoy analyzing objects and primary sources in detail.", key: "writer" },
  { id: 3,  prompt: "Drafting and revising essays helps me develop stronger arguments.", key: "writer" },
  { id: 4,  prompt: "I prefer frequent short papers to show my understanding.", key: "writer" },
  { id: 5,  prompt: "I prefer in-person, closed-book assessments.", key: "exam" },
  { id: 6,  prompt: "I manage test anxiety well.", key: "exam" },
  { id: 7,  prompt: "Timed exams help me demonstrate what I know efficiently.", key: "exam" },
  { id: 8,  prompt: "I work well under time pressure during assessments.", key: "exam" },
  { id: 9,  prompt: "I am confident explaining course themes without notes.", key: "exam" },
  { id: 10, prompt: "I prefer clear, single-event assessments (like exams) to multiple small assignments.", key: "exam" },
  { id: 11, prompt: "I can attend almost every class meeting.", key: "time" },
  { id: 12, prompt: "I can keep up with weekly readings and discussions.", key: "time" },
  { id: 13, prompt: "I can complete five short writing assignments across the term.", key: "time" },
  { id: 14, prompt: "I can revise written work within one week of feedback.", key: "time" },
  { id: 15, prompt: "This course will be one of my top academic priorities this term.", key: "time" },
  { id: 16, prompt: "I am comfortable outlining arguments before writing.", key: "writer" },
  { id: 17, prompt: "I can recall key course terms, dates, and objects accurately.", key: "exam" },
  { id: 18, prompt: "I’m comfortable citing class readings to support my points.", key: "writer" },
  { id: 19, prompt: "I stay on top of weekly deadlines.", key: "time" },
  { id: 20, prompt: "I like feedback cycles and know how to revise.", key: "writer" },
];

const writerQs = QUESTIONS.filter(q=>q.key==="writer").map(q=>q.id);
const examQs = QUESTIONS.filter(q=>q.key==="exam").map(q=>q.id);
const timeQs = QUESTIONS.filter(q=>q.key==="time").map(q=>q.id);

function score(answers: Record<number, Answer>) {
  const sum = (ids:number[]) => ids.reduce((s,i)=> s+(answers[i]||0),0);
  const writer = sum(writerQs);
  const exam = sum(examQs);
  const time = sum(timeQs);
  const track: "Paper"|"Bluebook" = writer > exam ? "Paper" : "Bluebook"; // ties -> Exam
  const tier = time >= 20 ? "A" : time >= 16 ? "B" : "C";
  return { writer, exam, time, track, tier } as const;
}

// ====================== PDF Generator ======================
function kebab(s:string){ return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g,""); }

async function makePdf(opts:{ name:string; email:string; track:"Paper"|"Bluebook"; tier:"A"|"B"|"C"; }){
  const doc = await PDFDocument.create();
  let page = doc.addPage([612, 792]); // Letter
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);

  const BLUE = rgb(28/255, 100/255, 242/255);
  const BLACK = rgb(0,0,0);
  const WHITE = rgb(1,1,1);

  const ML = 54, MR = 54, MT = 54, MB = 54;
  const WIDTH = 612 - ML - MR;
  let y = 792 - MT;

  function sanitize(s:string){
    return (s||"")
      .replace(/\u2011/g,"-").replace(/\u2013/g,"-").replace(/\u2014/g,"-").replace(/\u2212/g,"-")
      .replace(/\u00A0|\u202F|\u2009/g," ")
      .replace(/\u2026/g,"...")
      .replace(/\u2018|\u2019/g,"'").replace(/\u201C|\u201D/g,'"');
  }

  const draw = (t:string,x:number,y:number,size=11,b=false,color=BLACK)=>
    (page as any).drawText(sanitize(t),{ x, y, size, font: b ? bold : font, color });

  const rect = (x:number,y:number,w:number,h:number,fill?:any,stroke?:any,th=0.75)=>
    page.drawRectangle({ x, y, width:w, height:h, color: fill, borderColor: stroke, borderWidth: stroke ? th : 0 });

  function wrap(
    text: string,
    x: number,
    yStart: number,
    maxWidth: number,
    size = 11,
    color = BLACK,
    b = false
  ){
    text = sanitize(text);
    const measure = (s:string)=> font.widthOfTextAtSize(s, size);
    const hyphenW = measure("-");
    const words = (text||"").split(/\s+/);
    const lines:string[] = [];
    let cur = "";
    const pushLine=(line:string)=>{ if(line!==undefined&&line!==null) lines.push(line); };

    for(const w of words){
      const candidate = cur ? cur + " " + w : w;
      if (measure(candidate) <= maxWidth){
        cur = candidate; continue;
      }
      if (cur){ pushLine(cur); cur = ""; }
      if (measure(w) > maxWidth){
        let chunk = w;
        while (measure(chunk) > maxWidth){
          let lo=1, hi=chunk.length;
          const limit = Math.max(0, maxWidth - hyphenW);
          while (lo < hi){
            const mid = Math.floor((lo+hi+1)/2);
            const seg = chunk.slice(0, mid);
            if (measure(seg) <= limit) lo = mid; else hi = mid - 1;
          }
          if (lo <= 0) lo = 1;
          const piece = chunk.slice(0, lo) + "-";
          lines.push(piece);
          chunk = chunk.slice(lo);
        }
        cur = chunk;
      } else {
        cur = w;
      }
    }
    if (cur) pushLine(cur);

    let yPos = yStart;
    const advance = size + 4;
    for (const ln of lines){
      if (yPos < MB + advance + 8){
        page = doc.addPage([612, 792]);
        yPos = 792 - MT - 4;
      }
      (page as any).drawText(ln, { x, y: yPos, size, font: b ? bold : font, color });
      yPos -= advance;
    }
    return yPos;
  }

  // Header
  rect(ML, y, WIDTH, 30, BLUE, BLUE);
  draw("HIST191 — Grading Contract", ML + 12, y + 8, 14, true, WHITE);
  y -= 40;

  // Student card
  const pad = 12;
  const st = y; rect(ML, st - 70, WIDTH, 70, undefined, BLUE, 1.25);
  let ix = ML + pad, iy = st - pad;
  draw(`Student: ${opts.name || "________________"}`, ix, iy); iy -= 16;
  draw(`Email: ${opts.email || "________________"}`, ix, iy); iy -= 16;
  draw("Date: ____________________", ix, iy);
  y = (st - 70) - 14;

  // Tier/Track
  draw(`Contract Tier: ${opts.tier} — Track: ${opts.track==="Bluebook"?"In Class Exam":"Paper"}`, ML, y, 12, true);
  rect(ML, y-5, WIDTH, 2, BLUE, BLUE, 0.75);
  y -= 16;

  // Contract Requirements (exact prose via lib)
  const reqs = contractLines(opts.track, opts.tier);
  const crStart = y;
  ix = ML + 12; iy = crStart;
  (page as any).drawText("Contract Requirements", { x: ix, y: iy, size: 12, font: bold, color: BLACK }); iy -= 16;
  for (const r of reqs){ iy = wrap(r, ix, iy, WIDTH - 24); }
  const crH = (crStart - iy) + 24;
  rect(ML, crStart - crH, WIDTH, crH, undefined, BLUE, 0.75);
  y = (crStart - crH) - 14;

  // Evaluation
  const evStart = y;
  ix = ML + 12; iy = evStart;
  (page as any).drawText("Evaluation", { x: ix, y: iy, size: 12, font: bold, color: BLACK }); iy -= 16;
  iy = wrap(EVAL_INTRO, ix, iy, WIDTH - 24);
  iy = wrap(EVAL_EXC,   ix, iy, WIDTH - 24);
  iy = wrap(EVAL_SAT,   ix, iy, WIDTH - 24);
  iy = wrap(EVAL_UNS,   ix, iy, WIDTH - 24);
  const evH = (evStart - iy) + 24;
  rect(ML, evStart - evH, WIDTH, evH, undefined, BLUE, 0.75);
  y = (evStart - evH) - 14;

  // Acknowledgment
  (page as any).drawText("Acknowledgment", { x: ML, y, size: 12, font: bold, color: BLACK }); y -= 14;
  y = wrap(ACK, ML, y, WIDTH);
  y -= 8;
  draw("Student Signature: ________________________________   Date: ____________", ML, y); y -= 18;
  draw("Instructor Signature: ______________________________   Date: ____________", ML, y);

  const bytes = await doc.save();
  return new Blob([bytes], { type: "application/pdf" });
}

// ====================== UI ======================
function Likert({ q, value, onChange }:{ q:Question; value?:number; onChange:(v:Answer)=>void }){
  const choices: {label:string; val:Answer}[] = [
    { label:"Strongly disagree", val:1 },
    { label:"Disagree", val:2 },
    { label:"Neutral", val:3 },
    { label:"Agree", val:4 },
    { label:"Strongly agree", val:5 },
  ];
  return (
    <div className="card">
      <div className="p-5">
        <div className="text-base font-medium mb-4">{q.id}. {q.prompt}</div>
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
          {choices.map(c=> (
            <label key={c.val} className={`radio ${value===c.val? "radio-checked":"radio-unchecked"}`}>
              <input type="radio" className="sr-only" checked={value===c.val} onChange={()=>onChange(c.val)} />
              <span>{c.label}</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function Page(){
  const [answers, setAnswers] = useState<Record<number, Answer>>({});
  const [name, setName] = useState(""); const [email, setEmail] = useState("");
  const done = Object.keys(answers).length; const pct = Math.round((done/QUESTIONS.length)*100);
  const { writer, exam, time, track, tier } = useMemo(()=>score(answers), [answers]);
  const displayTrack = track === "Bluebook" ? "In Class Exam" : "Paper";

  const generate = async () => {
    if (Object.keys(answers).length < QUESTIONS.length) return;
    const blob = await makePdf({ name, email, track, tier });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `HIST191-contract-${kebab(name||"student")}-${tier}-${track.toLowerCase()}.pdf`;
    a.click();
    setTimeout(()=> URL.revokeObjectURL(url), 1500);
  };

  return (
    <div className="py-10">
      <div className="container">
        <header className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">HIST191 — Survey & Grading Contract</h1>
            <p className="text-gray-600">Choose your path for Dr. Kim's HIST 191 - Premodern Asia: A Material History</p>
          </div>
          <Badge>Exact‑prose</Badge>
        </header>

        <motion.div initial={{opacity:0, y:8}} animate={{opacity:1,y:0}}>
          <div className="card mb-6">
            <div className="p-6">
              <div className="flex items-center gap-3 mb-3">
                <TimerReset className="h-5 w-5"/>
                <div className="font-medium">Progress</div>
              </div>
              <Progress value={pct}/>
              <div className="text-sm text-gray-600 mt-2">{done}/{QUESTIONS.length} answered</div>
            </div>
          </div>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            {QUESTIONS.map(q=> (
              <Likert key={q.id} q={q} value={answers[q.id]} onChange={(v)=> setAnswers(prev=> ({...prev, [q.id]: v}))} />
            ))}
          </div>

          <div className="space-y-4">
            <div className="card">
              <div className="p-5 space-y-4">
                <div className="flex items-center gap-2">
                  <FileCheck2 className="h-5 w-5"/><div className="font-semibold">Your recommendation</div>
                </div>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="text-gray-500">Writer score</div><div className="font-medium">{writer}</div>
                  <div className="text-gray-500">Exam score</div><div className="font-medium">{exam}</div>
                  <div className="text-gray-500">Time score</div><div className="font-medium">{time}</div>
                  <div className="text-gray-500">Track</div><div className="font-medium">{displayTrack}</div>
                  <div className="text-gray-500">Contract tier</div><div className="font-medium">{tier}</div>
                </div>
                <div className="rounded-xl bg-gray-50 p-3 text-sm">
                  <div className="font-medium mb-1">What this means</div>
                  <ul className="list">
                    <li>Attendance target: {tier==="A"?"≥95%":tier==="B"?"≥85%":"≥75%"}</li>
                    <li>{displayTrack === "In Class Exam" ? "Assessments:" : "Short papers:"} {displayTrack === "In Class Exam" ? "Two in-class exams (midterm + final)" : (tier==="A"?"5 Exceptional":"B"===tier?"5 Satisfactory":"3 Satisfactory")}</li>
                    <li>Digital Curation Project: {tier==="A"?"Exceptional":"Satisfactory"}</li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="card">
              <div className="p-5 space-y-4">
                <div className="flex items-center gap-2">
                  <PenLine className="h-5 w-5"/><div className="font-semibold">Contract details</div>
                </div>
                <div className="grid grid-cols-1 gap-3">
                  <div className="space-y-1">
                    <Label htmlFor="name">Student name</Label>
                    <Input id="name" value={name} onChange={e=>setName(e.target.value)} placeholder="Full name" />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@school.edu" />
                  </div>
                </div>
                <Button onClick={generate} disabled={Object.keys(answers).length < QUESTIONS.length} className="w-full">
                  <Download className="h-4 w-4"/> Generate PDF Contract
                </Button>
                {Object.keys(answers).length < QUESTIONS.length && (
                  <p className="text-xs text-gray-500">Please answer all {QUESTIONS.length} questions to enable PDF generation.</p>
                )}
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
