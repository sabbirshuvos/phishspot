// Consistent 24 px line icons.
const glyphs={
 practice:'<path d="M9 3H5a2 2 0 0 0-2 2v4m12-6h4a2 2 0 0 1 2 2v4M3 15v4a2 2 0 0 0 2 2h4m6 0h4a2 2 0 0 0 2-2v-4"/><circle cx="12" cy="12" r="4"/>',
 stats:'<path d="M4 20V12m8 8V4m8 16V8" stroke-width="3"/>',
 book:'<path d="M12 6C9 4 6 3 2 4v15c4-1 7 0 10 2 3-2 6-3 10-2V4c-4-1-7 0-10 2v15"/>',
 globe:'<circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4.3" ry="9.5"/><path d="M3 12h18"/>',
 help:'<circle cx="12" cy="12" r="9.5"/><path d="M9 9a3 3 0 1 1 4 2.9Q12 12.5 12 14m0 3h.01"/>',
 cap:'<path d="m2 9 10-5 10 5-10 5zM6 12v5q6 5 12 0v-5M22 9v7"/>',
 email:'<rect x="2" y="4" width="20" height="16" rx="3"/><path d="m3 6 9 7 9-7"/>',
 sms:'<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M11 18h2"/>',
 chat:'<path d="M3 21l1-5a9 9 0 1 1 4 4zM8 12h.1M12 12h.1M16 12h.1"/>',
 bookmark:'<path d="M5 21V5q0-2 2-2h10q2 0 2 2v16l-7-4.5Z"/>',
 bulb:'<path d="M9 17v-1C9 14 5 13 5 9a7 7 0 1 1 14 0c0 4-4 5-4 7v1ZM10 21h4"/>',
 check:'<path d="m5 12 4 4L19 6"/>',
 safe:'<path d="M12 2q4 3 9 3v6q0 7-9 11-9-4-9-11V5q5 0 9-3Z"/><path d="m8.5 12 2.4 2.4 4.8-5"/>',
 fish:'<path d="M17 7v8a6 6 0 0 1-12 0v-4l4 4"/><circle cx="17" cy="4.5" r="2.5"/>',
 target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
 trophy:'<path fill="#ffbb2a" stroke="#ed8d0b" d="M6 3h12v6q0 7-6 7T6 9Z"/><path stroke="#ed8d0b" d="M6 5H2q0 7 5 7m11-7h4q0 7-5 7m-5 4v5m-4 0h8"/><path stroke="#fff1b5" d="M9 6v3"/>',
 fire:'<path fill="#ff6a25" stroke="none" d="M10 1q9 6 7 12 3-2 2-6C29 22 9 28 4 18q-3-6 4-12-1 4 1 4 3-4 1-9Z"/><path fill="#ffce35" stroke="none" d="M12 12c7 7 1 11-2 9q-4-2 2-9"/>',
 down:'<path d="m6 9 6 6 6-6"/>',
 close:'<path d="M6 6l12 12M6 18 18 6"/>',
 link:'<path d="M10 13a5 5 0 0 0 7.5.5l3-3A5 5 0 0 0 13 4l-1.5 1.6M14 11a5 5 0 0 0-7.5-.5l-3 3A5 5 0 0 0 11 20l1.5-1.6"/>',
 zoom:'<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/>',
 bag:'<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M8 7V4q0-1 1-1h6q1 0 1 1v3M2 12h20m-10-1v3"/>',
 user:'<circle cx="12" cy="8" r="4"/><path d="M4 21q0-6 8-6t8 6"/>',
 bus:'<rect x="4" y="3" width="16" height="16" rx="3"/><path d="M4 12h16M7 19v2m10-2v2M8 15h.1m8 0h.1"/>',
 wallet:'<rect x="3" y="6" width="18" height="15" rx="2"/><path d="M3 9V5l14-3v4m4 5h-5v5h5"/>',
 cloud:'<path d="M7 19a5 5 0 0 1-1-10 7 7 0 0 1 13 1 4.5 4.5 0 0 1-1 9Z"/>',
 lock:'<rect x="4" y="10" width="16" height="11" rx="3"/><path d="M7 10V7a5 5 0 0 1 10 0v3m-5 5v2"/>',
 repeat:'<path d="M4 10a8 8 0 1 1 1 7M3 4v6h6"/>',
 print:'<path d="M6 9V3h12v6M6 18H3V9h18v9h-3"/><path d="M6 14h12v7H6z"/>'
};
glyphs.phone=glyphs.sms;
function icon(name,size=20){
 return '<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">'+glyphs[name]+'</svg>';
}
glyphs.handset='<path d="M5 3H3q-1 0-1 2c1 9 8 16 17 17q2 0 2-2v-3q0-1-1-1l-4-2q-1-0.5-2 1l-1 1Q9 14 8 11l1-1q1-1 1-2L8 4Q8 3 7 3Z"/><path d="M14 3q6 0 7 7m-7-3q3 0 3 3"/>';
glyphs.shieldAlert='<path d="M12 2q4 3 9 3v6q0 7-9 11-9-4-9-11V5q5 0 9-3Z"/><path d="M12 7v5m0 4v.1"/>';
glyphs.radar='<circle cx="12" cy="12" r="9.5"/><path d="M17.5 12a5.5 5.5 0 1 1-5.5-5.5M12 12l7-7"/><circle cx="12" cy="12" r="1"/>';
glyphs.arrow='<path d="M3 12h18m-7-7 7 7-7 7"/>';
glyphs.wave='<path d="M2 10v4m4-7v10m4-15v20m4-17v14m4-11v8m4-6v4"/>';
glyphs.clock='<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>';
glyphs.upload='<path d="M12 16V3M7 8l5-5 5 5M3 15v4q0 2 2 2h14q2 0 2-2v-4"/>';
glyphs.out='<path d="M5 19 19 5M6 5h13v13"/>';

Object.assign(glyphs,{
  camera:'<path d="M3 7h4l2-3h6l2 3h4q1 0 1 2v10q0 1-1 1H3q-1 0-1-1V9q0-2 1-2Z"/><circle cx="12" cy="13" r="4"/>',
  pic:'<rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8" cy="8" r="1.7"/><path d="m4 18 5-5 4 4m-2-2 5-5 5 5"/>',
  mic:'<rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 11a7 7 0 0 0 14 0m-7 7v4m-3 0h6"/>',
  stop:'<rect x="5" y="5" width="14" height="14" rx="2" fill="currentColor"/>',
  qr:'<path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h3v3h-3v4m7-7v3m-3 4h3"/><path d="M6.5 6.5h.01M17.5 6.5h.01M6.5 17.5h.01"/>',
  bot:'<path d="M11 3Q10 11 2 12q8 1 9 9 1-8 9-9-8-1-9-9ZM19 2v5m-2.5-2.5h5M20 17v4m-2-2h4"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M19 5l-1.4 1.4"/>',
  moon:'<path d="M21 14a9 9 0 0 1-11-11A9.3 9.3 0 1 0 21 14Z"/>',
  download:'<path d="M12 3v13m-5-5 5 5 5-5M3 16v3q0 2 2 2h14q2 0 2-2v-3"/>',
  right:'<path d="m9 5 7 7-7 7"/>',
  trash:'<path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 11v6m4-6v6"/>',
  scan:'<path d="M3 9V5q0-2 2-2h4m6 0h4q2 0 2 2v4M3 15v4q0 2 2 2h4m6 0h4q2 0 2-2v-4M2 12h20M8 8h4m-4 8h8"/>',
  layers:'<path d="m12 2 10 5-10 5L2 7zM2 12l10 5 10-5M2 17l10 5 10-5"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18m-13 5 3 3 5-5"/>'
});
