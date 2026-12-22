(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,77353,e=>{"use strict";var s=e.i(43476),i=e.i(71645),r=e.i(88653),a=e.i(46932),l=e.i(25939);let n={waiting:[String.raw`
     .------------.
    /            /|
   +------------+ |
   |            | |
   |            | +
   |            |/
   +------------+`],chat:[String.raw`
 .----------------.
( hi! I've an idea )
 '-.--------------'
  /
       .-------------.
      (      ...      )
       '----------.--'
                   \ `,String.raw`
 .----------------.
( hi! I've an idea )
 '-.--------------'
  /
       .-------------.
      ( tell me more! )
       '----------.--'
                   \ `],advice:[String.raw`

       \  |  /
        .---.
    -- /     \ --
       \     /
        |===|
        |===|
         '-'`,String.raw`
     \    |    /
       \  |  /
        .---.
  ---  /     \  ---
       \     /
        |===|
        |===|
         '-'`],scope:[String.raw`
    .---[____]---.
    |            |
    | [x] what   |
    | [x] when   |
    | [x] cost   |
    | [ ] deal   |
    '------------'`,String.raw`
    .---[____]---.
    |            |
    | [x] what   |
    | [x] when   |
    | [x] cost   |
    | [x] deal   |
    '------------'`],build:[String.raw`
            [#]

    |            |
    |       [#]  |
    |    [#][#]  |
    |[#][#][#][#]|
    '------------'`,String.raw`

            [#]
    |            |
    |       [#]  |
    |    [#][#]  |
    |[#][#][#][#]|
    '------------'`],review:[String.raw`
          .--.
         / ?? \
         \    /
          '--'\
               \\
    .------------.
    |[#][#][#][#]|
    '------------'`,String.raw`
          .--.
         / ok \
         \    /
          '--'\
               \\
    .------------.
    |[#][#][#][#]|
    '------------'`],deliver:[String.raw`
   *      .      +
     .------------.
    /     ||     /|
   +------------+ |
   |     ||     | |
   |     ||     | +
   |     ||     |/
   +------------+`,String.raw`
     +      *     .
     .------------.
    /     ||     /|
   +------------+ |
   |     ||     | |
   |     ||     | +
   |     ||     |/
   +------------+`]};for(let e of Object.values(n))e.forEach((s,i)=>{e[i]=s.replace(/^\n/,"")});let t=({steps:e,reached:i})=>{let l=e[i-1],t=i===e.length,c=n[l?l.icon:"waiting"]??n.waiting;return(0,s.jsxs)("div",{className:`process-label${t?" is-done":""}`,"aria-hidden":"true",children:[(0,s.jsx)("p",{className:"process-label-kicker",children:"Shipping label"}),(0,s.jsxs)("dl",{className:"process-label-route",children:[(0,s.jsxs)("div",{children:[(0,s.jsx)("dt",{children:"From"}),(0,s.jsx)("dd",{children:"Mudit"})]}),(0,s.jsxs)("div",{children:[(0,s.jsx)("dt",{children:"To"}),(0,s.jsx)("dd",{children:"You"})]}),(0,s.jsxs)("div",{children:[(0,s.jsx)("dt",{children:"Parcel"}),(0,s.jsx)("dd",{children:"Your project"})]})]}),(0,s.jsxs)("div",{className:"process-label-scene",children:[(0,s.jsx)(r.AnimatePresence,{mode:"wait",initial:!1,children:(0,s.jsx)(a.motion.div,{className:`process-scene${c.length>1?" is-animated":""}`,initial:{opacity:0},animate:{opacity:1},exit:{opacity:0},transition:{duration:.2},children:c.map((e,i)=>(0,s.jsx)("pre",{className:"process-scene-frame",children:e},i))},l?l.title:"waiting")}),t&&(0,s.jsx)("span",{className:"process-label-stamp",children:"Delivered"})]}),(0,s.jsxs)("div",{className:"process-label-status",children:[(0,s.jsx)("span",{className:"process-label-key",children:"Status"}),(0,s.jsxs)("span",{className:"process-label-count",children:[i," of ",e.length]})]}),(0,s.jsx)("p",{className:"process-label-step",children:l?l.title:"Waiting for you"}),(0,s.jsx)("p",{className:"process-label-note",children:l?l.duration_hint:"Scroll to send it on its way"}),(0,s.jsx)("div",{className:"process-label-progress",children:e.map((e,r)=>(0,s.jsx)("span",{className:r<i?"is-on":void 0},e.step??r))}),(0,s.jsx)("div",{className:"process-label-barcode"})]})};e.s(["default",0,({steps:e})=>{let r=(0,i.useRef)(null),[a,n]=(0,i.useState)(0);return((0,i.useEffect)(()=>{let e=[...r.current?.children??[]];if(!e.length)return;let s=new IntersectionObserver(()=>n(e.filter(e=>e.getBoundingClientRect().top<.65*window.innerHeight).length),{rootMargin:"0px 0px -35% 0px",threshold:[0,1]});return e.forEach(e=>s.observe(e)),()=>s.disconnect()},[e]),e&&0!==e.length)?(0,s.jsx)("section",{id:"process-section","aria-label":"How we'll work together",children:(0,s.jsxs)("div",{className:"process-column",children:[(0,s.jsx)(l.default,{section_name:"PROCESS"}),(0,s.jsxs)("div",{className:"process-layout",children:[(0,s.jsx)("ol",{className:"process-steps",ref:r,children:e.map((e,i)=>(0,s.jsxs)("li",{className:`process-step${i<a?" is-reached":""}`,children:[(0,s.jsx)("span",{className:"process-node","aria-hidden":"true",children:String(e.step??i+1).padStart(2,"0")}),(0,s.jsxs)("div",{className:"process-body",children:[(0,s.jsxs)("div",{className:"process-head",children:[(0,s.jsx)("h3",{className:"process-title",children:e.title}),e.duration_hint&&(0,s.jsx)("span",{className:"process-duration",children:e.duration_hint})]}),(0,s.jsx)("p",{className:"process-desc",children:e.description})]})]},e.step??i))}),(0,s.jsx)(t,{steps:e,reached:a})]})]})}):null}],77353)},65401,e=>{e.n(e.i(77353))}]);