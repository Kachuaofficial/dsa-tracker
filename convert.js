import fs from "fs";
try {
  let c = fs.readFileSync("src/app/page.tsx", "utf8");
  let originalLen = c.length;
  c = c.replace(/text-white/g, "text-emerald-400");
  c = c.replace(/border-white\/10/g, "border-emerald-500/30");
  c = c.replace(/border-white\/15/g, "border-emerald-500/30");
  c = c.replace(/bg-white\/5/g, "bg-emerald-950/20");
  c = c.replace(/bg-white\/6/g, "bg-emerald-950/20");
  c = c.replace(/bg-slate-950\/60/g, "bg-black border border-emerald-500/30");
  c = c.replace(/bg-slate-950\/70/g, "bg-black border border-emerald-500/30");
  c = c.replace(/bg-slate-950/g, "bg-black");
  c = c.replace(/text-slate-300/g, "text-emerald-500/70");
  c = c.replace(/text-slate-400/g, "text-emerald-500/50");
  c = c.replace(/text-slate-200/g, "text-emerald-400/80");
  c = c.replace(/bg-\[radial-gradient[^\]]+\]/g, "bg-black");
  c = c.replace(/cyan-400/g, "emerald-500");
  c = c.replace(/cyan-200/g, "emerald-300");
  c = c.replace(/cyan-300/g, "emerald-400");
  c = c.replace(/fuchsia-400/g, "lime-500");
  c = c.replace(/fuchsia-200/g, "lime-300");
  c = c.replace(/fuchsia-100/g, "lime-200");
  
  // Custom Hacker UI gradient to black:
  c = c.replace(/bg-\[radial-gradient\(circle_at_top,#1d4ed81f,transparent_28%\),radial-gradient\(circle_at_right,#34d39914,transparent_24%\),linear-gradient\(180deg,#06111f_0%,#020617_45%,#02030a_100%\)\]/g, "bg-black");
  
  fs.writeFileSync("src/app/page.tsx", c);
  console.log("Successfully replaced classes. Length changed from", originalLen, "to", c.length);
} catch (e) {
  console.error("Error:", e);
}
