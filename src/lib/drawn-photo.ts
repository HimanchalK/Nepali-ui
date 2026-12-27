/** Size of the drawing. Wider than a photo for a form, so that there is something to move. */
export const DRAWN_SIZE = { width: 1600, height: 1200 }

/**
 * A person who does not exist, for the examples with photos. The figure stands
 * a little to the right, and the grain makes a file as large as a real photo.
 */
export const DRAWN_PERSON = `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1200" viewBox="0 0 1600 1200">
<defs>
<linearGradient id="wall" x2="1" y2="1"><stop stop-color="#dfe9f2"/><stop offset="1" stop-color="#a9bfd3"/></linearGradient>
<linearGradient id="skin" x2="1" y2=".6"><stop stop-color="#d9a27c"/><stop offset="1" stop-color="#bd8059"/></linearGradient>
<linearGradient id="coat" x2=".6" y2="1"><stop stop-color="#33507a"/><stop offset="1" stop-color="#1f3355"/></linearGradient>
<filter id="grain" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".16" numOctaves="3"/><feColorMatrix values="0 0 0 0 .5 0 0 0 0 .5 0 0 0 0 .5 .9 0 0 0 -.28"/></filter>
</defs>
<rect width="1600" height="1200" fill="url(#wall)"/>
<path d="M510 1200c10-190 110-262 260-292l220 0c150 30 250 102 260 292z" fill="url(#coat)"/>
<path d="M790 780h180v130c0 60-180 60-180 0z" fill="#a96f4b"/>
<path d="M762 896l118 118 118-118 34 22-104 178-48-62-48 62-104-178z" fill="#f4f6f9"/>
<path d="M880 1014l34 44-20 142h-28l-20-142z" fill="#8f2f3f"/>
<path d="M664 520c-20-210 100-296 222-296s236 90 212 300l-24 90H688z" fill="#241c1c"/>
<ellipse cx="692" cy="592" rx="26" ry="48" fill="#bd8059"/><ellipse cx="1068" cy="592" rx="26" ry="48" fill="#b2764f"/>
<path d="M700 500c0-120 70-170 180-170s180 50 180 170v120c0 130-90 220-180 220s-180-90-180-220z" fill="url(#skin)"/>
<path d="M694 520c10-120 60-160 130-170 60 60 180 50 236 60 10 30 8 70 6 110 20-180-60-240-186-240s-206 60-186 240z" fill="#241c1c"/>
<g fill="none" stroke="#2b1f1d" stroke-linecap="round"><path d="M762 536q42-26 84 0M914 536q42-26 84 0" stroke-width="13"/><path d="M824 742q56 34 112 0" stroke="#8c4a3b" stroke-width="12"/><path d="M880 590q-22 74 6 84" stroke="#a5694a" stroke-width="9"/></g>
<g fill="#2b1f1d"><circle cx="805" cy="584" r="15"/><circle cx="955" cy="584" r="15"/></g>
<rect width="1600" height="1200" filter="url(#grain)" opacity=".5"/>
</svg>`
