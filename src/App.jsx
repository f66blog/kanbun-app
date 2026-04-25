import { useState } from "react";

const FS = '"Hiragino Mincho ProN","Yu Mincho","MS Mincho",Georgia,serif';
const FG = '"Hiragino Sans","Yu Gothic","Meiryo",sans-serif';

const PASSAGES = [
  {
    id: "rongo",
    title: "論語 学而篇",
    source: "孔子（前551–前479）",
    kundoku: "学びて時に之を習ふ。亦た説ばしからずや。",
    modern: "学んで、折にふれて復習する。なんと喜ばしいことではないか。",
    segments: [
      { k: "學", y: "まなび",     o: "て",          r: ""   },
      { k: "而", y: "しかうして", o: "",             r: ""   },
      { k: "時", y: "とき",       o: "に",           r: ""   },
      { k: "習", y: "なら",       o: "ふ",           r: "レ" },
      { k: "之", y: "これ",       o: "を",           r: ""   },
      { punct: "、" },
      { k: "不", y: "ず",         o: "",             r: "二" },
      { k: "亦", y: "また",       o: "",             r: ""   },
      { k: "説", y: "よろこ",     o: "ばしから",     r: "一" },
      { k: "乎", y: "や",         o: "",             r: ""   },
    ],
  },
  {
    id: "moshi",
    title: "孟子 公孫丑篇",
    source: "孟子（前372–前289）",
    kundoku: "仁者には敵無し。",
    modern: "仁の道を行う者には、天下に敵はいない。",
    segments: [
      { k: "仁", y: "じん",  o: "",      r: ""   },
      { k: "者", y: "しゃ",  o: "には",  r: ""   },
      { k: "無", y: "な",    o: "し",    r: "レ" },
      { k: "敵", y: "てき",  o: "",      r: ""   },
      { punct: "。" },
    ],
  },
  {
    id: "shunkyo",
    title: "春暁（孟浩然）",
    source: "孟浩然（689–740）",
    kundoku: "春眠暁を覚えず。処処啼鳥を聞く。",
    modern: "春の眠りは夜明けに気づかない。あちこちで鳥の鳴き声が聞こえる。",
    segments: [
      { k: "春", y: "しゅん",   o: "",    r: ""   },
      { k: "眠", y: "みん",     o: "",    r: ""   },
      { k: "不", y: "ず",       o: "",    r: "レ" },
      { k: "覺", y: "おぼ",     o: "え",  r: "レ" },
      { k: "曉", y: "あかつき", o: "を",  r: ""   },
      { punct: "。" },
      { k: "處", y: "しょ",     o: "",    r: ""   },
      { k: "處", y: "しょ",     o: "",    r: ""   },
      { k: "聞", y: "き",       o: "く",  r: "二" },
      { k: "啼", y: "なく",     o: "",    r: ""   },
      { k: "鳥", y: "とり",     o: "を",  r: "一" },
      { punct: "。" },
    ],
  },
  {
    id: "sonshi",
    title: "孫子 謀攻篇",
    source: "孫武（前544–前496）",
    kundoku: "彼を知り己を知れば、百戦殆うからず。",
    modern: "敵を知り自分を知れば、百回戦っても敗れることはない。",
    segments: [
      { k: "知", y: "し",     o: "り",   r: "レ" },
      { k: "彼", y: "かれ",   o: "を",   r: ""   },
      { k: "知", y: "し",     o: "れば", r: "レ" },
      { k: "己", y: "おのれ", o: "を",   r: ""   },
      { punct: "、" },
      { k: "百", y: "ひゃく", o: "",     r: ""   },
      { k: "戦", y: "せん",   o: "",     r: ""   },
      { k: "不", y: "から",   o: "ず",   r: "レ" },
      { k: "殆", y: "あやふ", o: "",     r: ""   },
      { punct: "。" },
    ],
  },
];

const LEVELS = [
  { id: "n", label: "入門",  desc: "全補助表示",   sf: true,  so: true,  sk: true  },
  { id: "s", label: "初級",  desc: "読み仮名なし", sf: false, so: true,  sk: true  },
  { id: "c", label: "中級",  desc: "返点のみ",     sf: false, so: false, sk: true  },
  { id: "j", label: "白文",  desc: "補助なし",     sf: false, so: false, sk: false },
];

// ひらがな → カタカナ変換
const toKatakana = (s) =>
  s ? s.replace(/[\u3041-\u3096]/g, c => String.fromCharCode(c.charCodeAt(0) + 0x60)) : "";

// ── 縦書き用の一文字コンポーネント ──────────────────────
// 右から：読み仮名列(fW) | gap | 送り仮名列(oW) | 漢字 | 返点
// すべて position:absolute で独立配置し、重なりゼロを保証
// ────────────────────────────────────────────────────────
const FW  = 0.62;   // 読み仮名列の幅 (rem)
const OW  = 0.60;   // 送り仮名列の幅 (rem)
const COL_GAP = 0.12; // 列間の余白 (rem)

function Char({ seg, sf, so, sk }) {
  const showK = sk && !!seg.r;
  const showF = sf && !!seg.y;
  const showO = so && !!seg.o;
  const isNum = seg.r === "一" || seg.r === "二" || seg.r === "三";

  // 必要な右側の余白を計算
  const padRight = showF && showO
    ? `${FW + COL_GAP + OW + 0.05}rem`
    : showF ? `${FW + 0.05}rem`
    : showO ? `${OW + 0.05}rem`
    : "0.12em";

  // 送り仮名の right 値：読み仮名がある場合はその内側
  const okuriRight = showF
    ? `${FW + COL_GAP}rem`
    : "0.05rem";

  return (
    <span style={{
      position:     "relative",
      display:      "inline-block",
      paddingLeft:  showK ? "0.72em" : "0.12em",
      paddingRight: padRight,
    }}>

      {/* 返点：左下・横書き */}
      {showK && (
        <span style={{
          position:    "absolute",
          bottom:      "0.08em",
          left:        "0.06em",
          fontSize:    isNum ? "0.55rem" : "0.62rem",
          color:       "#8b1c1c",
          fontFamily:  FG,
          fontWeight:  700,
          lineHeight:  1,
          writingMode: "horizontal-tb",
          whiteSpace:  "nowrap",
        }}>
          {seg.r}
        </span>
      )}

      {/* 漢字 */}
      <span style={{ fontSize: "2.3rem", fontFamily: FS, lineHeight: 1.05 }}>
        {seg.k}
      </span>

      {/* 読み仮名：最右端・縦センタリング・文字数に応じて縮小 */}
      {showF && (
        <span style={{
          position:      "absolute",
          top:           "50%",
          transform:     "translateY(-50%)",
          right:         "0.05rem",
          fontSize:      `${Math.min(0.52, 2.3 / seg.y.length)}rem`,
          fontFamily:    FG,
          color:         "#1a4d28",
          writingMode:   "vertical-rl",
          lineHeight:    1,
          letterSpacing: "0.04em",
          whiteSpace:    "nowrap",
        }}>
          {seg.y}
        </span>
      )}

      {/* 送り仮名：カタカナ・読み仮名の内側・下寄り・縦組み */}
      {showO && (
        <span style={{
          position:    "absolute",
          bottom:      "0.05em",
          right:       okuriRight,
          fontSize:    "0.58rem",
          fontFamily:  FS,
          color:       "#17100a",
          writingMode: "vertical-rl",
          lineHeight:  1,
          whiteSpace:  "nowrap",
        }}>
          {toKatakana(seg.o)}
        </span>
      )}
    </span>
  );
}

// ── メインアプリ ──────────────────────────────────────────
export default function KanbunApp() {
  const [pi,  setPi]  = useState(0);
  const [sf,  setSf]  = useState(true);
  const [so,  setSo]  = useState(true);
  const [sk,  setSk]  = useState(true);
  const [mod, setMod] = useState(false);
  const [lvl, setLvl] = useState("n");

  const p = PASSAGES[pi];

  const applyLevel = (lv) => {
    setLvl(lv.id); setSf(lv.sf); setSo(lv.so); setSk(lv.sk);
  };

  const toggle = (setter, cur, key) => {
    const nv = !cur;
    setter(nv);
    const ns = { sf: key==="sf"?nv:sf, so: key==="so"?nv:so, sk: key==="sk"?nv:sk };
    const m  = LEVELS.find(l => l.sf===ns.sf && l.so===ns.so && l.sk===ns.sk);
    setLvl(m?.id ?? null);
  };

  const C = {
    bgGrad: "linear-gradient(145deg,#f5e9cc,#ede0bc,#f2e8ce)",
    ink:    "#17100a",
    gold:   "#896a12",
    goldL:  "#c4a84a",
    muted:  "#7a6040",
    border: "#c4a878",
    paper:  "rgba(255,251,240,0.9)",
    red:    "#8b1c1c",
    green:  "#1a4d28",
  };

  const allOff = !sf && !so && !sk;

  return (
    <div style={{ minHeight:"100vh", background:C.bgGrad, fontFamily:FS, color:C.ink }}>

      {/* ── ヘッダー ── */}
      <div style={{
        background: C.ink, padding:"14px 28px",
        borderBottom:`3px solid ${C.gold}`,
        display:"flex", justifyContent:"space-between", alignItems:"center",
      }}>
        <div>
          <div style={{ fontSize:"1.4rem", color:"#f5e8cc", letterSpacing:"0.42em", fontWeight:700, lineHeight:1 }}>
            漢文習得
          </div>
          <div style={{ fontSize:"0.55rem", color:C.goldL, letterSpacing:"0.45em", marginTop:5, fontFamily:FG }}>
            KANBUN · LEARNING STUDIO
          </div>
        </div>
        <div style={{ display:"flex", gap:5, fontFamily:FG }}>
          {[
            { label:"読み仮名", active:sf, color:C.green },
            { label:"送り仮名", active:so, color:"#4a4a4a" },
            { label:"返点",     active:sk, color:C.red   },
          ].map(x => (
            <div key={x.label} style={{
              padding:"2px 8px", borderRadius:3,
              fontSize:"0.56rem", letterSpacing:"0.06em",
              background: x.active ? x.color : "transparent",
              color:      x.active ? "#fff"   : "rgba(255,255,255,0.28)",
              border:`1px solid ${x.active ? x.color : "rgba(255,255,255,0.1)"}`,
              transition:"all 0.22s",
            }}>
              {x.label}
            </div>
          ))}
        </div>
      </div>

      <div style={{ maxWidth:840, margin:"0 auto", padding:"24px 20px 52px" }}>

        {/* ── テキスト選択 ── */}
        <div style={{ display:"flex", gap:6, flexWrap:"wrap", marginBottom:5 }}>
          {PASSAGES.map((pass, i) => (
            <button key={pass.id} onClick={()=>setPi(i)} style={{
              padding:"5px 14px",
              border:`${i===pi?2:1}px solid ${i===pi?C.ink:C.border}`,
              background:i===pi?C.ink:"transparent",
              color:     i===pi?"#f5e8cc":C.muted,
              cursor:"pointer", fontSize:"0.76rem",
              fontFamily:FG, borderRadius:3, letterSpacing:"0.04em",
              transition:"all 0.15s",
            }}>
              {pass.title}
            </button>
          ))}
        </div>
        <div style={{ fontSize:"0.62rem", color:C.muted, marginBottom:20, fontFamily:FG, letterSpacing:"0.14em" }}>
          {p.source}
        </div>

        {/* ── コントロール ── */}
        <div style={{ background:C.paper, border:`1px solid ${C.border}`, borderRadius:8, padding:"16px 20px", marginBottom:18 }}>
          {/* 段階プリセット */}
          <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:14, flexWrap:"wrap" }}>
            <span style={{ fontSize:"0.62rem", color:C.muted, letterSpacing:"0.2em", fontFamily:FG, flexShrink:0 }}>
              学習段階
            </span>
            <div style={{ display:"flex", gap:5, flexWrap:"wrap" }}>
              {LEVELS.map(lv => (
                <button key={lv.id} onClick={()=>applyLevel(lv)} style={{
                  padding:"4px 14px", borderRadius:20,
                  border:`${lvl===lv.id?2:1}px solid ${lvl===lv.id?C.gold:C.border}`,
                  background: lvl===lv.id ? C.gold : "transparent",
                  color:      lvl===lv.id ? "#fff"  : C.muted,
                  cursor:"pointer", fontSize:"0.76rem",
                  fontFamily:FG, letterSpacing:"0.08em",
                  transition:"all 0.15s",
                }}>
                  {lv.label}
                </button>
              ))}
            </div>
            {lvl && (
              <span style={{ fontSize:"0.6rem", color:C.muted, fontFamily:FG }}>
                — {LEVELS.find(l=>l.id===lvl)?.desc}
              </span>
            )}
          </div>
          {/* 個別トグル */}
          <div style={{ display:"flex", gap:22, flexWrap:"wrap" }}>
            {[
              { label:"読み仮名", val:sf, color:C.green,   key:"sf", set:setSf },
              { label:"送り仮名", val:so, color:"#3a3a3a", key:"so", set:setSo },
              { label:"返　点",  val:sk, color:C.red,     key:"sk", set:setSk },
            ].map(t => (
              <div key={t.key} onClick={()=>toggle(t.set,t.val,t.key)} style={{
                display:"flex", alignItems:"center", gap:10,
                cursor:"pointer", userSelect:"none",
              }}>
                <div style={{
                  width:38, height:20, borderRadius:10,
                  background: t.val ? t.color : "#b8a882",
                  position:"relative", transition:"background 0.2s", flexShrink:0,
                }}>
                  <div style={{
                    position:"absolute", top:2,
                    left: t.val ? 18 : 2,
                    width:16, height:16, borderRadius:"50%",
                    background:"#fff", boxShadow:"0 1px 3px rgba(0,0,0,0.2)",
                    transition:"left 0.18s",
                  }} />
                </div>
                <span style={{ fontSize:"0.74rem", color:t.val?C.ink:C.muted, fontFamily:FG, transition:"color 0.15s" }}>
                  {t.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* ── メイン縦書きテキスト ── */}
        <div style={{
          background:  C.paper,
          border:     `1px solid ${C.border}`,
          borderRadius:8,
          boxShadow:  "0 4px 24px rgba(0,0,0,0.07), inset 0 1px 0 rgba(255,255,255,0.55)",
          marginBottom:16,
          position:   "relative",
        }}>
          {/* 四隅の飾り */}
          {[
            { top:10,  left:10,  t:true,  l:true  },
            { top:10,  right:10, t:true,  r:true  },
            { bottom:10, left:10, b:true, l:true  },
            { bottom:10, right:10, b:true, r:true },
          ].map((d,i) => (
            <div key={i} style={{
              position:"absolute",
              top:d.top, left:d.left, bottom:d.bottom, right:d.right,
              width:16, height:16, opacity:0.4, zIndex:1,
              borderTop:    d.t ? `1.5px solid ${C.gold}` : "none",
              borderBottom: d.b ? `1.5px solid ${C.gold}` : "none",
              borderLeft:   d.l ? `1.5px solid ${C.gold}` : "none",
              borderRight:  d.r ? `1.5px solid ${C.gold}` : "none",
            }} />
          ))}

          {/* 白文バッジ */}
          {allOff && (
            <div style={{
              position:"absolute", top:16, right:18, zIndex:1,
              fontSize:"0.54rem", color:C.gold,
              letterSpacing:"0.35em", fontFamily:FG,
              writingMode:"vertical-rl",
            }}>
              白文
            </div>
          )}

          {/* ── 縦書きテキスト本体 ──
              writing-mode: vertical-rl
              → インライン方向：上→下
              → ブロック方向：右→左（古典漢文の組み方と一致）
              white-space: nowrap で一列に保つ
          */}
          <div style={{
            overflowX:"auto",
            display:"flex",
            justifyContent:"center",
            padding:"44px 56px",
            minHeight:"300px",
          }}>
            <div style={{
              writingMode:    "vertical-rl",
              textOrientation:"mixed",
              whiteSpace:     "nowrap",
              display:        "inline-block",
              lineHeight:     1.1,
            }}>
              {p.segments.map((seg, i) =>
                seg.punct ? (
                  <span key={i} style={{
                    fontSize:   "2.1rem",
                    fontFamily: FS,
                    color:      "#3a2810",
                    lineHeight: 1,
                    display:    "inline-block",
                    paddingLeft:"0.12em",
                    paddingRight:"0.12em",
                  }}>
                    {seg.punct}
                  </span>
                ) : (
                  <Char key={i} seg={seg} sf={sf} so={so} sk={sk} />
                )
              )}
            </div>
          </div>
        </div>

        {/* ── 訓読文 ── */}
        <div style={{
          padding:"10px 16px",
          borderLeft:`3px solid ${C.border}`,
          marginBottom:12,
        }}>
          <div style={{ fontSize:"0.58rem", color:C.muted, letterSpacing:"0.25em", fontFamily:FG, marginBottom:4 }}>
            訓読文
          </div>
          <div style={{ fontSize:"0.94rem", lineHeight:2.0, color:"#281808", letterSpacing:"0.04em" }}>
            {p.kundoku}
          </div>
        </div>

        {/* ── 現代語訳（折りたたみ） ── */}
        <div style={{ marginBottom:26 }}>
          <button onClick={()=>setMod(!mod)} style={{
            background:"none", border:"none", cursor:"pointer",
            fontSize:"0.68rem", color:C.muted, fontFamily:FG,
            letterSpacing:"0.12em", padding:"4px 0",
            display:"flex", alignItems:"center", gap:7,
          }}>
            <span style={{
              fontSize:"0.5rem", display:"inline-block",
              transform: mod ? "rotate(90deg)" : "rotate(0deg)",
              transition:"transform 0.15s",
            }}>▶</span>
            現代語訳
          </button>
          {mod && (
            <div style={{
              marginTop:9, padding:"12px 16px",
              background:"rgba(255,251,240,0.72)",
              border:`1px solid ${C.border}`, borderRadius:6,
              fontSize:"0.86rem", lineHeight:1.9,
              color:"#3a2010", fontFamily:FG, letterSpacing:"0.04em",
            }}>
              {p.modern}
            </div>
          )}
        </div>

        {/* ── 凡例 ── */}
        <div style={{ borderTop:`1px solid ${C.border}`, paddingTop:12, display:"flex", gap:20, flexWrap:"wrap" }}>
          {[
            { samp:"よみ",  color:C.green, label:"読み仮名（文字の右側）", fs:"0.52rem", ff:FG },
            { samp:"ガナ",  color:C.ink,   label:"送り仮名（右下・カタカナ）", fs:"0.68rem", ff:FS },
            { samp:"レ",    color:C.red,   label:"レ点（左下）",            fs:"0.62rem", ff:FG, bold:true },
            { samp:"一二",  color:C.red,   label:"一二点（左下）",          fs:"0.52rem", ff:FG, bold:true },
          ].map(x => (
            <div key={x.label} style={{
              display:"flex", alignItems:"center", gap:6,
              fontSize:"0.64rem", color:C.muted, fontFamily:FG,
            }}>
              <span style={{ color:x.color, fontSize:x.fs, fontFamily:x.ff, fontWeight:x.bold?700:400 }}>
                {x.samp}
              </span>
              <span>{x.label}</span>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}
