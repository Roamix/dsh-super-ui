// Three original, self-contained renditions of one hillside cottage. No image fetches.
export function cottage(h, index) {
  const svg = (box, shapes, attrs = {}) => h('svg', {
    viewBox: box, preserveAspectRatio: 'xMidYMid slice', 'aria-hidden': true, focusable: false, ...attrs,
  }, ...shapes);
  const path = (fill, d, stroke, strokeWidth) => h('path', { fill, d, stroke, strokeWidth, strokeLinejoin: 'round', strokeLinecap: 'round' });
  const dot = (fill, cx, cy, r, stroke, strokeWidth) => h('circle', { fill, cx, cy, r, stroke, strokeWidth });
  if (index === 1) return svg('0 0 64 34', [
    path('#a0ddff', 'M0 0h64v34H0z'),
    path('#ffcd64', 'M47 3h5v1h1v1h1v5h-1v1h-1v1h-5v-1h-1v-1h-1V5h1V4h1Z'),
    path('#fff9e2','M2 7h3V5h3V3h6v2h2v1h3v2H2ZM38 6h2V4h4v1h2v2h-8ZM52 11h3V9h4V8h3v2h2v2H52Z'),
    path('#6cb4b2','M0 14h4v-2h4v2h6v2h3v2h3v-3h3v-2h3v-2h3v2h2v2h3v2h5v3h3v-2h4v-2h3v-1h3v2h7v2h2v-1h3v9H0Z'),
    path('#81b954','M0 21h64v13H0Z'),
    path('#c7e77b','M0 24h12v-1h6v2h12v2h14v-3h9v-1h11v11H0Z'),
    ...[[-3,8],[7,10],[51,7],[44,10]].map(([x,y]) => h('g', { transform: `translate(${x} ${y})` },
      path('#204b47','M4 0h2v2h1v2h1v2h1v2H8v1h2v2h1v2H6v3H4v-3H0v-2h1V9h1V8H1V6h1V4h1V2h1Z'),
      path('#328858','M4 2h2v2h1v2h1v1H6v2h2v2h2v1H1v-1h1V9h2V7H2V6h1V4h1Z'),
      path('#97d45a','M4 2h1v3H4v1H3V4h1ZM3 9h2v1H4v1H2v-1h1Z'))),
    path('#f3ce86','M34 23h5v4h-2v2h4v2h3v3H32v-2h3v-2h-3v-3h2Z'),
    path('#413344','M19 15h2v-2h2v-2h2V6h4v3h9v2h2v2h2v2h2v2h2v2h-3v6H21v-6h-3v-2h1Z'),
    path('#ffd190','M22 18h9v6h-9Z'), path('#fff4c9','M31 17h2v-2h2v-2h3v2h2v2h2v7H31Z'),
    path('#c14735','M20 16h2v-2h2v-2h2v-2h11v1h-2v2h-2v2h-2v2H20Z'),
    path('#fe8b4c','M21 16h2v-2h2v-2h2v-2h9v1h-3v1h-4v1h-3v2h-2v1ZM38 11h1v2h2v2h2v2h-1v-1h-2v-2h-2Z'),
    path('#7c452f','M34 19h5v6h-5ZM24 19h5v4h-5ZM35 15h3v3h-3ZM26 7h2v3h-2Z'),
    path('#56b8d0','M25 20h1v2h-1ZM27 20h1v2h-1ZM36 16h1v1h-1Z'),
    path('#db5235','M13 28h1v1h-1ZM23 31h2v1h-2ZM47 27h1v1h-1ZM57 30h2v1h-2Z'),
    path('#fff8dd','M5 29h2v1H5ZM21 27h2v1h-2ZM51 32h2v1h-2ZM59 25h2v1h-2Z'),
  ], { shapeRendering: 'crispEdges' });
  if (index === 0) {
    const ink = '#604f3b';
    return svg('0 0 192 100', [
      path('#faf1d9','M0 0h192v100H0Z'), path('#d8ebea','M0 6Q44 0 97 7T192 5V51H0Z'),
      dot('#f2c065',142,24,14), path('#9bbdac','M0 41Q22 28 38 37L54 31Q71 23 98 42Q120 38 134 43Q172 23 202 42V72H0Z'),
      path('#a5bd7b','M0 58Q29 45 65 57Q100 68 134 53T200 55V100H0Z'),
      path('#d7da92','M0 80Q42 58 110 74T200 65V103H0Z', ink, .8),
      path('#fcf8ee','M8 21Q13 19 20 19Q28 5 41 16Q52 12 59 21Q37 23 8 21M155 12q4-5 8 0q4-5 8-2M66 23q4-2 6 1q2-4 6-3', ink,.8),
      path('#66966c','M42 71Q19 69 26 52Q13 44 28 34Q32 19 43 25Q55 19 60 36Q72 42 62 54Q65 67 42 71ZM146 65Q135 60 143 51L151 32Q157 25 160 45L165 59Q165 66 146 65Z',ink,1.2),
      path('none','M40 76L42 37M42 60L55 44M41 54L32 41M42 66L29 58M53 50L58 49M153 69V40m1 15 5-6m-6 9-6-6', ink,1.3),
      path('#f6e8cb','M107 70Q96 78 108 85Q123 94 90 103H126Q145 90 118 82Q105 77 115 68',ink,.7),
      path('#fff5dd','M70 46L70 69L107 73L132 67L131 48L107 27Z',ink,1.6),
      path('#ecd4a4','M70 46L107 49L107 73L70 69Z',ink,1),
      path('#ad5a40','M81 34V21L88 22L88 35M79 21L90 22V19L79 18ZM64 49L80 27L113 24L137 48L132 49L113 30L99 52Z',ink,1.5),
      path('none','M72 42L98 44M79 35L102 36M84 30L108 29M80 48L92 30M91 47L100 34',ink,.8),
      path('#875943','M109 72L109 57Q114 51 120 56L121 70Z',ink,1),
      path('#91b8bf','M79 54L91 55V64L79 63ZM85 54V64M79 59H91M110 42H118V49H110ZM113 42V49',ink,1.3),
      path('none','M81 15q-5-4-1-7m5 8q4-4 1-9M18 86l-3-6m4 6 3-5m36 8-2-5m3 5 4-6m88 8-3-7m4 7 3-6m19-13v-5m-2 6-3-5M10 91l29-7m-10 8 11-3m32-9 17-3m41 1 12-2m13 12 22-4',ink,.9),
    ]);
  }
  const line = '#813f2a';
  return svg('0 0 192 100', [
    path('#98e1ff','M0 0h192v100H0Z'), dot('#ffcb43',146,23,15),
    path('#fffdf5','M8 27a8 8 0 0 1 7-11 14 14 0 0 1 26 1 9 9 0 0 1 12 10ZM134 34q0-6 9-6a10 10 0 0 1 18-3q13-4 17 9Z'),
    path('#50bc95','M0 56Q27 20 66 48Q105 19 136 47Q169 18 192 47V97H0Z'),
    path('#9ad957','M0 64Q48 42 95 59Q149 35 192 56V100H0Z'),
    path('#ddeb8a','M0 81Q54 58 110 75Q157 89 192 64V100H0Z'),
    path('#ffc575','M104 66Q82 79 105 86T96 101H127Q144 88 116 82Q96 78 119 66'),
    path('none','M37 73V48M158 67V46',line,7),
    path('#57c783','M23 62a14 14 0 0 1-3-27 17 17 0 0 1 33 1 14 14 0 1 1 1 26Q43 68 23 62Z','#22756a',3),
    path('none','M18 49Q14 42 27 39Q31 23 43 32','#dafa90',5),
    path('#a6d645','M152 59a10 10 0 0 1-5-17 12 12 0 0 1 23 0 10 10 0 0 1-4 17Z','#22756a',3),
    path('#fb8053','M76 32V15H88V32Z',line,3), path('#ffdfa3','M64 45H128V66Q128 72 122 72H70Q64 72 64 65Z',line,3),
    path('#fff7db','M91 45L110 25L129 45V67Q129 72 124 72H91Z',line,3),
    path('#f65536','M58 42L72 23Q74 20 80 20H108Q112 20 115 23L136 43Q141 51 131 51L110 32L94 50H62Q54 50 58 42Z',line,3),
    path('none','M64 43L77 26H100','#ff9861',5), path('#6ac6ea','M71 54H84V66H71Z',line,3),
    path('none','M77.5 55V65M72 60H83','#fff7db',2), path('#ffb83c','M101 72V59a9 9 0 0 1 18 0v13Z',line,3),
    dot('#91d5ff',110,42,4,line,2),dot(line,114,62,1.7),
    path('#338959','M0 84Q3 62 19 74Q35 56 47 75Q66 69 66 84ZM135 81Q137 68 148 71Q155 56 168 66Q183 54 192 61V81Z'),
    ...[[22,79],[37,73],[147,76],[169,71]].map(([x,y]) => dot('#ffd357',x,y,2.6,'#fffbea',2)),
  ]);
}
