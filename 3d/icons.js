'use strict'

// Shared line work uses the surrounding control's currentColor.
const glyphs={
 spark:'<path d="M12 1 14.65 9.35 23 12 14.65 14.65 12 23 9.35 14.65 1 12 9.35 9.35Z" fill="currentColor"/>',
 moon:'<path d="M17 3a9.8 9.8 0 1 0 4.3 12.2C13 20 4 10 17 3Z" fill="currentColor"/><path d="m18 4 1.1 3.9L23 9l-3.9 1.1L18 14l-1.1-3.9L13 9l3.9-1.1Z" fill="currentColor" stroke="none"/>',
 heart:'<path d="m12 21-8.9-9.2a6 6 0 0 1 8.9-8 6 6 0 0 1 8.9 8Z" fill="currentColor" stroke="none"/><path d="M4.2 8q.4-3.6 4.2-3.5" stroke="white" opacity=".56"/>',
 gem:'<path d="m12 2 7 10-7 10-7-10Z" fill="currentColor"/><path d="M12 4 8 12l4-2" fill="white" stroke="none" opacity=".83"/>',
 fly:'<path d="M2 20C4 8 9 7 22 4c-2 5-5 7-10 8l6 1c-3 3-7 3-11 3l3 2-8 2Z"/><path d="M2 20q4-8 12-11"/>',
 time:'<path d="M5 2h14M5 22h14M7 2c0 8 3 8 5 10-2 2-5 2-5 10m10 0c0-8-3-8-5-10 2-2 5-2 5-10"/><path fill="currentColor" d="m9 7 3 4 3-4Zm3 9-4 5h8Z" stroke-width=".7"/>',
 swords:'<path d="m3 3 5 1 11 12-3 3L4 7ZM14 20l6-6m-2 4 4 4M14 8l3-4 4-1-1 5-4 4m-6 3-3 4-3-3 4-4m-5 2 7 7m-8 1 4-4"/>',
 keep:'<path d="M3 21h18M5 20V10L3 8V3h4v3h3V3h4v3h3V3h4v5l-2 2v10m-10 0v-4a3 3 0 0 1 6 0v4M5 11h14"/>',
 reset:'<path d="M4 10a8.1 8.1 0 1 1 1.4 7M4 4v6h6"/>',
 save:'<path d="M12 2v12m-5-5 5 5 5-5M4 13v7h16v-7"/>',
 load:'<path d="M12 15V3M7 8l5-5 5 5M4 13v7h16v-7"/>',
 help:'<path d="M12 20V6Q7 2 1.5 4v14Q7 16 12 20q5-4 10.5-2V4Q17 2 12 6"/>',
 sound:'<path d="M3 9h4l5-5v16l-5-5H3Zm13-2q4 5 0 10m3-13q6 8 0 16"/>',
 mute:'<path d="M3 9h4l5-5v16l-5-5H3Zm13 0 6 6m0-6-6 6"/>',
 settings:'<path d="M3 6h10m4 0h4M3 12h3m4 0h11M3 18h10m4 0h4"/><circle cx="15" cy="6" r="2"/><circle cx="8" cy="12" r="2"/><circle cx="15" cy="18" r="2"/>',
 fire:'<path d="M13 1C13.8 6.6 5 8 7 14Q4 13 4 10C-1 21 15 26 20 17Q23 11 17 6L17.4 11C14.9 10 16.9 4 13 1Z" fill="currentColor" fill-opacity=".23"/><path d="M12 21c-5-1-4-5-1-7q1-1 1-3 7 7 0 10Z" fill="currentColor" stroke-width=".8"/><path d="M4 6 6 3m15 3-1-2"/>',
 frost:'<path d="m12 22-4-12 4-9 4 9Z" fill="currentColor" fill-opacity=".26"/><path d="M12 2v19M9 21l-6-5L1 7l5 3m9 11 6-5 2-9-5 3M7 15l2 5m8-5-2 5"/>',
 vortex:'<path d="M1 13C2 1 21-1 20 11c-.5 7-12 9-12 2 0-4 6-5 6-2M23 11C22 23 3 25 4 13 4.5 6 16 4 16 11c0 4-6 5-6 2"/><circle cx="12" cy="12" r="1.7" fill="currentColor" stroke="none"/>',
 bolt:'<path d="M14.8 1 4 14h7l-3 9L20 9h-7Z" fill="currentColor" fill-opacity=".4"/><path d="M5 8Q6 5 9 4m10 11-3 4m4-14 1-2M3 18l-1 2"/>',
 meteor:'<path d="m2.8 13 5.4-7.6-.4 4.9L22 1l-6.4 11.8 4.2-1.3-6.4 8.9" fill="currentColor" fill-opacity=".23"/><circle cx="8.6" cy="15.3" r="6.3"/><path d="m6.2 17-1-2.7 2.7-2.1 3.2 1.1.8 3-2 2.3Z" fill="currentColor" stroke="none"/>',
 tornado:'<path d="M21 8C19 4 6 5 6 7s15 3 16-1S6 1 2 5c-2 3 5 6 16 5M4 11q2 3 14 2m-11 2q4 2 9 1m-6 2q1 1 4 1m-2 2 3 1"/>',
 shield:'<path d="M12 2 3 5l1 9q1 4 8 8 7-4 8-8l1-9Z"/><path d="m12 6 2 4 3 1-3 1-2 5-2-5-3-1 3-1Z" fill="currentColor"/>',
 repair:'<path d="M3 21h18v-6H3zm0-6V9h8m1 6v6m-5-6V9M17 1l1.3 4.7L23 7l-4.7 1.3L17 13l-1.3-4.7L11 7l4.7-1.3Z"/>',
 build:'<path d="m12 2 9 5v10l-9 5-9-5V7Zm0 20V12M3 7l9 5 9-5M7 5l9 5v5"/>',
 arrow:'<path d="m9 5 7 7-7 7"/>'
}
function symbol(name,size=18){
 return '<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.65">'+glyphs[name]+'</svg>'
}
