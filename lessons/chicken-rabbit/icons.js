const icons={
play:'<path d="M6 4q0-2 2-1l13 8q1 1 0 2L8 21q-2 1-2-1Z" fill="currentColor" stroke="none"/>',
pause:'<path d="M8 5v14M16 5v14" stroke-width="5"/>',
redo:'<path d="M3 4v6h6m-6 0a9 9 0 1 1 .8 6"/>',
voice:'<path d="M3 9h4l5-5v16l-5-5H3z" fill="currentColor"/><path d="M16 8q4 4 0 8m3-11q7 7 0 14"/>',
mute:'<path d="M3 9h4l5-5v16l-5-5H3z" fill="currentColor"/><path d="m16 9 6 6m0-6-6 6"/>',
sound:'<path d="M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q7 7 0 14"/>',
full:'<path d="M8 4H4v4m12-4h4v4M4 16v4h4m8 0h4v-4"/>',
shrink:'<path d="M4 8h4V4m8 0v4h4M4 16h4v4m8 0v-4h4"/>',
flask:'<path d="M8 3h8m-6 1v6l-7 9q-1 2 2 2h14q3 0 2-2l-7-9V4M7 14q3-1 5 0t5 0M9 18h1"/>',
clock:'<circle cx="12" cy="14" r="8"/><path d="M10 2h4m-2 1v2m6 3 2-2m-8 4v4l3 1"/>',
ruler:'<path d="M3 6h18v12H3zM7 6v5m5-5v3m5-3v5"/>',
train:'<rect x="5" y="3" width="14" height="15" rx="4"/><path d="m5 21 3-3m11 3-3-3M6 10h12M9 14h.3m5.4 0h.3"/>',
bridge:'<path d="M2 10h20M4 19v-9m16 0v9M5 18a7 7 0 0 1 14 0M4 5v5m16-5v5M4 6q8 4 16 0"/>',
speed:'<path d="M4 18a10 10 0 1 1 16 0H4zM12 14l5-6M5 12h1m5-6v1m6 6h1"/><circle cx="12" cy="14" r="1.3"/>',
wide:'<rect x="2" y="4" width="20" height="16" rx="3"/><path d="m3 16 5-5 5 5 3-3 5 5M15 8h1"/>',
side:'<path d="M3 18h18M3 14V6h18v8zM9 6v4m6-4v4"/>',
ride:'<rect x="2" y="6" width="14" height="13" rx="3"/><path d="m16 10 6-4v13l-6-4z"/>',
next:'<path d="M4 12h16m-7-7 7 7-7 7"/>',
back:'<path d="M20 12H4m7-7-7 7 7 7"/>',
check:'<path d="m4 12 5 5L20 6" stroke-width="3"/>',
star:'<path d="m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" fill="currentColor"/>'
}
export const icon=name=>name?'<svg class="ico" aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+icons[name]+'</svg>':''
