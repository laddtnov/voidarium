/* ── galaxiesData ─────────────────────────────────────────
   Single source of truth for every object on the map.

   Top-level objects (galaxies, lone black holes, voids):
     x, y     → world coordinates (map units)
     visibility → 'eye' | 'binoculars' | 'telescope' | 'none' (badge on the info card)
     constellation, discovered, facts[2] → shown on the info card (every object)
     region   → galaxies only: 'Local Group' | 'Nearby Universe' | 'Distant Universe'
                (drawer grouping; a galaxy without one is not listed)

   Interior objects (stars / black holes inside a galaxy):
     parent   → id of the host galaxy
     local    → { r, a } polar offset from the galaxy core.
                They orbit as the galaxy spins and only appear
                once you zoom into the host.

   radius    → visual + hit-test radius in world units
   palette   → CSS variable names from variables.css
   spinSpeed → radians per millisecond (own-axis rotation)
   elliptical / ring → alternate galaxy particle shapes */

const galaxiesData = {
  objects: [
    /* ══ GALAXIES ══ */
    {
      id: 'milky-way', name: 'MILKY WAY', type: 'galaxy',
      region: 'Local Group',
      class: 'Barred spiral · SBbc',
      x: 0, y: 0, radius: 225, arms: 4,
      palette: ['--neon-cyan', '--star-white', '--neon-purple'],
      spinSpeed: 0.00010,
      distance: '0 ly — you are here',
      size: '~105,700 ly across',
      visibility: 'eye',
      constellation: 'Sagittarius (core)',
      discovered: 'Known since antiquity',
      facts: [
        'Our Sun takes about 230 million years to orbit its centre once.',
        'We see its disk edge-on, as the pale band across the night sky.'
      ],
      desc: 'Home galaxy of the Solar System — a barred spiral of 100–400 billion stars. Zoom in: inside you will find Sagittarius A*, the black hole every one of those stars orbits, and some of the largest stars ever measured.'
    },
    {
      id: 'andromeda', name: 'ANDROMEDA · M31', type: 'galaxy',
      region: 'Local Group',
      class: 'Spiral · SA(s)b',
      x: 640, y: -430, radius: 165, arms: 2,
      palette: ['--cyber-pink', '--star-white', '--neon-purple'],
      spinSpeed: 0.00008,
      distance: '2.54 million ly',
      size: '~220,000 ly across',
      visibility: 'eye',
      constellation: 'Andromeda',
      discovered: 'c. 964 (al-Sufi)',
      facts: [
        'The most distant object most people can see with the naked eye.',
        'It is approaching us at about 110 km/s.'
      ],
      desc: 'The nearest major galaxy and the largest member of the Local Group. Andromeda is on a collision course with the Milky Way — in roughly 4.5 billion years the two will merge into a single elliptical galaxy, informally dubbed "Milkomeda".'
    },
    {
      id: 'triangulum', name: 'TRIANGULUM · M33', type: 'galaxy',
      region: 'Local Group',
      class: 'Spiral · SA(s)cd',
      x: 1060, y: 140, radius: 95, arms: 3,
      palette: ['--neon-purple', '--star-white', '--neon-cyan'],
      spinSpeed: 0.00013,
      distance: '2.73 million ly',
      size: '~60,000 ly across',
      visibility: 'binoculars',
      constellation: 'Triangulum',
      discovered: '1654 (Hodierna)',
      facts: [
        'No central supermassive black hole has been confirmed.',
        'We see it at a moderate tilt, its arms open and patchy.'
      ],
      desc: 'Third-largest galaxy of the Local Group and possibly a distant, gravitationally bound companion of Andromeda. Its loose spiral arms host NGC 604, one of the largest star-forming regions known — over 1,500 ly across.'
    },
    {
      id: 'whirlpool', name: 'WHIRLPOOL · M51', type: 'galaxy',
      region: 'Nearby Universe',
      class: 'Interacting spiral · SA(s)bc pec',
      x: -720, y: -540, radius: 110, arms: 2,
      palette: ['--neon-cyan', '--star-white', '--cyber-pink'],
      spinSpeed: 0.00012,
      distance: '~23 million ly',
      size: '~76,000 ly across',
      visibility: 'binoculars',
      constellation: 'Canes Venatici',
      discovered: '1773 (Messier)',
      facts: [
        'It has hosted several supernovae since 1994.',
        'Its core holds a mildly active nucleus.'
      ],
      desc: 'A textbook grand-design spiral, its arms sharpened by a gravitational tug-of-war with the dwarf companion NGC 5195. The first galaxy ever recognized to have spiral structure, sketched by Lord Rosse in 1845.'
    },
    {
      id: 'sombrero', name: 'SOMBRERO · M104', type: 'galaxy',
      region: 'Nearby Universe',
      class: 'Lenticular-spiral · SA(s)a',
      x: -1080, y: 320, radius: 90, arms: 3,
      palette: ['--golden-yellow', '--star-white', '--neon-cyan'],
      spinSpeed: 0.00009,
      distance: '~29.3 million ly',
      size: '~49,000 ly across',
      visibility: 'binoculars',
      constellation: 'Virgo',
      discovered: '1781 (Méchain)',
      facts: [
        'We see it only about 6° away from edge-on.',
        'Its bulge is unusually large for a spiral galaxy.'
      ],
      desc: 'Named for its brilliant bulge and the dramatic dust lane ringing its edge-on disk. Swarms with ~2,000 globular clusters — and hides a billion-solar-mass black hole, M104*, at its core. Zoom in to find it.'
    },
    {
      id: 'pinwheel', name: 'PINWHEEL · M101', type: 'galaxy',
      region: 'Nearby Universe',
      class: 'Grand-design spiral · SAB(rs)cd',
      x: -300, y: -1250, radius: 120, arms: 4,
      palette: ['--neon-cyan', '--star-white', '--terminal-green'],
      spinSpeed: 0.00011,
      distance: '~20.9 million ly',
      size: '~170,000 ly across',
      visibility: 'binoculars',
      constellation: 'Ursa Major',
      discovered: '1781 (Méchain)',
      facts: [
        'It hosted SN 2011fe, a close and well-studied Type Ia supernova.',
        'SN 2023ixf exploded in one of its arms in 2023.'
      ],
      desc: 'A sprawling spiral nearly twice the diameter of the Milky Way, tilted perfectly face-on to Earth. Its arms are studded with over 3,000 star-forming regions, warped and fed by close encounters with its companion galaxies.'
    },
    {
      id: 'messier-87', name: 'MESSIER 87', type: 'galaxy',
      region: 'Nearby Universe',
      class: 'Supergiant elliptical · E0', elliptical: true,
      x: -380, y: -920, radius: 130,
      palette: ['--golden-yellow', '--star-white', '--star-red'],
      spinSpeed: 0.00005,
      distance: '~53.5 million ly',
      size: '~120,000 ly across',
      visibility: 'telescope',
      constellation: 'Virgo',
      discovered: '1781 (Messier)',
      facts: [
        'It sits near the heart of the Virgo Cluster.',
        'It likely grew by absorbing many smaller galaxies.'
      ],
      desc: 'A colossal ball of a trillion ancient stars with 12,000 globular clusters and no spiral structure at all. At its heart sits M87* — zoom in to visit the first black hole humanity ever photographed.'
    },
    {
      id: 'lmc', name: 'LARGE MAGELLANIC CLOUD', type: 'galaxy',
      region: 'Local Group',
      class: 'Barred irregular · SB(s)m',
      x: 330, y: 270, radius: 70, arms: 2,
      palette: ['--terminal-green', '--star-white', '--neon-cyan'],
      spinSpeed: 0.00014,
      distance: '~163,000 ly',
      size: '~32,600 ly across',
      visibility: 'eye',
      constellation: 'Dorado / Mensa',
      discovered: 'Known since antiquity',
      facts: [
        'Europeans described it after Magellan’s voyage of 1519–1522.',
        'It hosted SN 1987A.'
      ],
      desc: 'The Milky Way’s brightest satellite galaxy, visible to the naked eye from the southern hemisphere. Home to the Tarantula Nebula — the most violent star factory in the Local Group — and the monster star R136a1. Zoom in to find it.'
    },
    {
      id: 'centaurus-a', name: 'CENTAURUS A', type: 'galaxy',
      region: 'Nearby Universe',
      class: 'Elliptical + dust lane · S0 pec', elliptical: true,
      x: 150, y: 1300, radius: 105,
      palette: ['--golden-yellow', '--star-white', '--cyber-pink'],
      spinSpeed: 0.00007,
      distance: '~12 million ly',
      size: '~60,000 ly across',
      visibility: 'binoculars',
      constellation: 'Centaurus',
      discovered: '1826 (Dunlop)',
      facts: [
        'It is the nearest giant galaxy with an active nucleus.',
        'Its radio lobes span many full Moons across the sky.'
      ],
      desc: 'The wreckage of a galactic collision — an ancient elliptical devouring a spiral, wrapped in a twisted lane of dust. Its central black hole fires plasma jets a million light-years long, one of the brightest radio sources in the sky.'
    },
    {
      id: 'cartwheel', name: 'CARTWHEEL GALAXY', type: 'galaxy',
      region: 'Distant Universe',
      class: 'Ring galaxy · S pec', ring: true,
      x: 1500, y: 450, radius: 85,
      palette: ['--neon-cyan', '--cyber-pink', '--star-white'],
      spinSpeed: 0.00012,
      distance: '~500 million ly',
      size: '~150,000 ly across',
      visibility: 'telescope',
      constellation: 'Sculptor',
      discovered: '1941 (Zwicky)',
      facts: [
        'Its outer ring is a wave of newborn stars.',
        'Webb imaged it in detail in 2022.'
      ],
      desc: 'A cosmic bullseye formed when a smaller galaxy punched straight through its disk 200 million years ago. The impact sent a ring-shaped shockwave of star formation expanding outward like a ripple in a pond.'
    },
    {
      id: 'm82', name: 'CIGAR GALAXY · M82', type: 'galaxy',
      region: 'Nearby Universe',
      class: 'Starburst irregular · I0',
      x: -1500, y: 800, radius: 75, arms: 2,
      palette: ['--cyber-pink', '--star-white', '--golden-yellow'],
      spinSpeed: 0.00016,
      distance: '~12 million ly',
      size: '~37,000 ly across',
      visibility: 'binoculars',
      constellation: 'Ursa Major',
      discovered: '1774 (Bode)',
      facts: [
        'It is one of the nearest starburst galaxies.',
        'SN 2014J exploded here in 2014.'
      ],
      desc: 'A furious starburst galaxy, forming stars ten times faster than the Milky Way after a close pass with its neighbor M81. Its disk glows pink with ionized hydrogen blown out by supernovae. Zoom in for the neutron star hiding in the wreckage.'
    },
    {
      id: 'ngc1313', name: 'TOPSY TURVY · NGC 1313', type: 'galaxy',
      region: 'Nearby Universe',
      class: 'Barred spiral · SB(s)d',
      x: 1000, y: 1050, radius: 65, arms: 3,
      palette: ['--terminal-green', '--star-white', '--neon-cyan'],
      spinSpeed: 0.00015,
      distance: '~15 million ly',
      size: '~50,000 ly across',
      visibility: 'telescope',
      constellation: 'Reticulum',
      discovered: '1826 (Dunlop)',
      facts: [
        'Star formation is scattered unevenly across it.',
        'It is nicknamed the Topsy Turvy Galaxy.'
      ],
      desc: 'A lopsided barred spiral with no clear center of rotation, likely still recovering from a past collision. Prolific at forming stars for its modest size — and home to one of the most extreme neutron stars ever clocked.'
    },
    {
      id: 'ngc253', name: 'SCULPTOR GALAXY · NGC 253', type: 'galaxy',
      region: 'Nearby Universe',
      class: 'Starburst spiral · SAB(s)c',
      x: 900, y: -1080, radius: 85, arms: 4,
      palette: ['--golden-yellow', '--star-white', '--terminal-green'],
      spinSpeed: 0.00010,
      distance: '~11.4 million ly',
      size: '~70,000 ly across',
      visibility: 'binoculars',
      constellation: 'Sculptor',
      discovered: '1783 (C. Herschel)',
      facts: [
        'It is one of the brightest galaxies in the sky.',
        'A starburst in its core drives a wind of gas outward.'
      ],
      desc: 'One of the dustiest galaxies known, its core hidden behind thick lanes of star-forming gas. A giant flare recorded in 2020 is suspected to have come from a magnetar buried deep inside it — one of the few ever traced to another galaxy.'
    },
    {
      id: 'phoenix-cluster-galaxy', name: 'PHOENIX CLUSTER GALAXY', type: 'galaxy',
      region: 'Distant Universe',
      class: 'Brightest cluster galaxy · cD', elliptical: true,
      x: -1550, y: -350, radius: 80,
      palette: ['--cyber-pink', '--star-white', '--golden-yellow'],
      spinSpeed: 0.00004,
      distance: '~5.8 billion ly',
      size: '~200,000 ly across',
      visibility: 'telescope',
      constellation: 'Phoenix',
      discovered: '2010 (cluster found)',
      facts: [
        'It anchors one of the most massive galaxy clusters known.',
        'The cluster was found with the South Pole Telescope.'
      ],
      desc: 'The monstrous central galaxy of the Phoenix Cluster, bathed in more X-ray light than almost any other cluster known. Cooling gas rains onto it from the surrounding cluster medium, fueling one of the highest star-formation rates ever measured in a giant galaxy.'
    },
    {
      id: 'ton-618-host', name: 'TON 618 HOST GALAXY', type: 'galaxy',
      region: 'Distant Universe',
      class: 'Unresolved · quasar host', elliptical: true,
      x: 850, y: 720, radius: 75,
      palette: ['--neon-purple', '--star-white', '--cyber-pink'],
      spinSpeed: 0.00006,
      distance: '~10.8 billion ly',
      size: 'unresolved — quasar outshines it',
      visibility: 'none',
      constellation: 'Canes Venatici',
      discovered: '1957 (as a blue star)',
      facts: [
        'The source was recognised as a quasar around 1970.',
        'Its light left about 10 billion years ago.'
      ],
      desc: 'The galaxy presumed to surround TON 618 is so thoroughly outshone by its quasar that its actual shape has never been directly resolved — this is an artist’s reconstruction of what a host massive enough to feed such a black hole would look like.'
    },
    {
      id: 'ic1101', name: 'IC 1101', type: 'galaxy',
      region: 'Distant Universe',
      class: 'Supergiant elliptical · cD', elliptical: true,
      x: 1650, y: 150, radius: 115,
      palette: ['--neon-purple', '--star-white', '--void-blue'],
      spinSpeed: 0.00003,
      distance: '~1.04 billion ly',
      size: 'up to ~4 million ly across (disputed)',
      visibility: 'telescope',
      constellation: 'Serpens',
      discovered: '1890 (E. D. Swift)',
      facts: [
        'It dominates the galaxy cluster Abell 2029.',
        'Its faint halo makes its true size hard to define.'
      ],
      desc: 'One of the largest galaxies ever discovered, anchoring the Abell 2029 cluster. Early estimates put its faint outer halo at 4 million light-years across — 40 times the Milky Way — though modern reanalysis suggests a smaller, still-staggering true extent.'
    },
    {
      id: 'm60', name: 'MESSIER 60', type: 'galaxy',
      region: 'Nearby Universe',
      class: 'Giant elliptical · E2', elliptical: true,
      x: -900, y: 1000, radius: 95,
      palette: ['--golden-yellow', '--star-white', '--neon-purple'],
      spinSpeed: 0.00006,
      distance: '~55 million ly',
      size: '~120,000 ly across',
      visibility: 'telescope',
      constellation: 'Virgo',
      discovered: '1779 (Köhler)',
      facts: [
        'The ultracompact dwarf M60-UCD1 orbits it.',
        'It is one of the brightest members of the Virgo Cluster.'
      ],
      desc: 'A giant elliptical in the Virgo Cluster, seen from Earth almost overlapping its spiral neighbor NGC 4647 — an "odd couple" caught mid-gravitational-dance, though they are millions of light-years apart in reality. Zoom in for the black hole anchoring its core.'
    },
    {
      id: 'maffei1', name: 'MAFFEI 1', type: 'galaxy',
      region: 'Nearby Universe',
      class: 'Giant elliptical · E3', elliptical: true,
      x: 280, y: -380, radius: 60,
      palette: ['--star-red', '--star-white', '--golden-yellow'],
      spinSpeed: 0.00005,
      distance: '~9.8 million ly',
      size: '~150,000 ly across',
      visibility: 'telescope',
      constellation: 'Cassiopeia',
      discovered: '1967 (Paolo Maffei)',
      facts: [
        'It is named after astronomer Paolo Maffei.',
        'Without the dust it would be a prominent galaxy in our sky.'
      ],
      desc: 'A giant elliptical hiding directly behind the dust and stars of the Milky Way\'s own disk, in a region astronomers call the Zone of Avoidance. Invisible in ordinary light, it was only discovered in 1967 by looking in infrared.'
    },
    {
      id: 'cygnus-a', name: 'CYGNUS A', type: 'galaxy',
      region: 'Distant Universe',
      class: 'Elliptical radio galaxy · FR II', elliptical: true,
      x: -1200, y: -1200, radius: 100,
      palette: ['--cyber-pink', '--star-white', '--void-blue'],
      spinSpeed: 0.00005,
      distance: '~760 million ly',
      size: 'radio jets span ~300,000 ly',
      visibility: 'telescope',
      constellation: 'Cygnus',
      discovered: '1939 (radio)',
      facts: [
        'It is one of the brightest radio sources in the sky.',
        'Its jets end in bright radio hot spots.'
      ],
      desc: 'The archetypal radio galaxy — the first strong extragalactic radio source ever discovered, in 1939. Its central black hole fires jets of plasma far beyond the visible galaxy, glowing so brightly in radio waves that it was found decades before its faint elliptical host was.'
    },
    {
      id: 'ngc1300', name: 'NGC 1300', type: 'galaxy',
      region: 'Nearby Universe',
      class: 'Barred spiral · SB(rs)bc',
      x: 1150, y: -1050, radius: 90, arms: 2,
      palette: ['--neon-purple', '--star-white', '--neon-cyan'],
      spinSpeed: 0.00009,
      distance: '~61 million ly',
      size: '~110,000 ly across',
      visibility: 'telescope',
      constellation: 'Eridanus',
      discovered: '1835 (J. Herschel)',
      facts: [
        'It is often used as the textbook barred spiral.',
        'Its arms begin at the two ends of the bar.'
      ],
      desc: 'One of the most photogenic barred spirals known — its straight central bar feeds gas so efficiently that a miniature spiral has formed in its own nucleus, a structure astronomers call a "grand-design" inner disk.'
    },
    {
      id: 'ngc3923', name: 'NGC 3923', type: 'galaxy',
      region: 'Nearby Universe',
      class: 'Elliptical shell galaxy · E4-5', elliptical: true, shell: true,
      x: -1200, y: 550, radius: 85,
      palette: ['--golden-yellow', '--star-white', '--void-blue'],
      spinSpeed: 0.00004,
      distance: '~65 million ly',
      size: '~150,000 ly across',
      visibility: 'telescope',
      constellation: 'Hydra',
      discovered: '1791 (W. Herschel)',
      facts: [
        'It is one of the richest shell galaxies known.',
        'Its shells help astronomers probe its dark matter.'
      ],
      desc: 'Wrapped in over twenty faint concentric shells of stars, like the rings of an onion — frozen ripples left behind after this galaxy swallowed a smaller companion. Each shell is a wave of stars still settling, hundreds of millions of years after the meal.'
    },
    {
      id: 'antennae', name: 'ANTENNAE GALAXIES · NGC 4038/4039', type: 'galaxy',
      region: 'Nearby Universe',
      class: 'Colliding spiral pair', arms: 2,
      x: 1750, y: -250, radius: 90,
      palette: ['--cyber-pink', '--star-white', '--golden-yellow'],
      spinSpeed: 0.00013,
      distance: '~45 million ly',
      size: 'tidal tails span ~500,000 ly',
      visibility: 'telescope',
      constellation: 'Corvus',
      discovered: '1785 (W. Herschel)',
      facts: [
        'It is catalogued as NGC 4038 and NGC 4039.',
        'They first passed through each other about 600 million years ago.'
      ],
      desc: 'Two spiral galaxies caught mid-collision, flung apart into long curving tails of stars that gave them their name. Already the crash has triggered a firestorm of star formation — over a thousand young star clusters have ignited along the wreckage. In a few hundred million years, they will settle into one elliptical galaxy — a preview of the Milky Way and Andromeda\'s own distant future.'
    },
    {
      id: 'ngc1569', name: 'NGC 1569', type: 'galaxy',
      region: 'Nearby Universe',
      class: 'Dwarf starburst galaxy · Irr',
      x: -1600, y: -700, radius: 55, arms: 2,
      palette: ['--cyber-pink', '--golden-yellow', '--star-white'],
      spinSpeed: 0.00018,
      distance: '~11 million ly',
      size: '~10,000 ly across',
      visibility: 'telescope',
      constellation: 'Camelopardalis',
      discovered: '1788 (W. Herschel)',
      facts: [
        'It is a dwarf galaxy, far smaller than the Milky Way.',
        'Its light is blueshifted: it is moving toward us.'
      ],
      desc: 'A small galaxy caught in an extraordinary burst of star birth, forming stars roughly 100 times faster than the Milky Way for its size. It hosts several "super star clusters" — clusters so dense and massive they resemble young globular clusters in the making.'
    },
    {
      id: 'ngc1068', name: 'SEYFERT GALAXY · M77', type: 'galaxy',
      region: 'Nearby Universe',
      class: 'Seyfert II · SA(rs)b', arms: 3,
      x: -100, y: 1550, radius: 95,
      palette: ['--terminal-green', '--star-white', '--neon-cyan'],
      spinSpeed: 0.00008,
      distance: '~47 million ly',
      size: '~170,000 ly across',
      visibility: 'telescope',
      constellation: 'Cetus',
      discovered: '1780 (Méchain)',
      facts: [
        'It is the prototype Type 2 Seyfert galaxy.',
        'IceCube linked it to high-energy neutrinos in 2022.'
      ],
      desc: 'One of the nearest and best-studied active galaxies, its brilliant core outshining the combined light of billions of ordinary stars. It was one of six unusual galaxies catalogued by Carl Seyfert in 1943, giving this entire class of active galaxy its name. Zoom in to visit the black hole responsible.'
    },
    {
      id: 'holm15a', name: 'HOLM 15A', type: 'galaxy',
      region: 'Distant Universe',
      class: 'Type-cD galaxy', elliptical: true,
      x: -50, y: -1650, radius: 110,
      palette: ['--void-blue', '--star-white', '--neon-purple'],
      spinSpeed: 0.00003,
      distance: '~700 million ly',
      size: 'core alone ~20,000 ly wide',
      visibility: 'telescope',
      constellation: 'Cetus',
      discovered: '1937 (Holmberg)',
      facts: [
        'It is the brightest galaxy of the Abell 85 cluster.',
        'Its core was likely scoured out by merging black holes.'
      ],
      desc: 'The central galaxy of the Abell 85 cluster, once reported to have the largest galactic core known — a diffuse haze of ancient stars so vast that most other giant ellipticals could fit entirely inside it. Zoom in to visit the black hole thought to have grown it.'
    },

    {
      id: 'smc', name: 'SMALL MAGELLANIC CLOUD', type: 'galaxy',
      region: 'Local Group',
      class: 'Dwarf irregular · SB(s)m pec',
      x: 470, y: 400, radius: 55, arms: 2,
      palette: ['--ice-blue', '--star-white', '--neon-purple'],
      spinSpeed: 0.00012,
      distance: '~200,000 ly',
      size: '~18,900 ly across',
      visibility: 'eye',
      constellation: 'Tucana',
      discovered: 'Known since antiquity',
      facts: [
        'A bridge of gas links it to the LMC.',
        'Its variable stars led Henrietta Leavitt to the period–luminosity law.'
      ],
      desc: 'The Milky Way’s second-brightest satellite galaxy, a ragged dwarf being stretched by the gravity of its larger sibling, the LMC, and by the Milky Way itself. Its gas is poor in heavy elements, making it a nearby stand-in for star formation in the early universe.'
    },
    {
      id: 'm32', name: 'MESSIER 32', type: 'galaxy',
      region: 'Local Group',
      class: 'Compact elliptical · cE2', elliptical: true,
      x: 820, y: -300, radius: 40,
      palette: ['--golden-yellow', '--star-red', '--star-white'],
      spinSpeed: 0.00012,
      distance: '~2.5 million ly',
      size: '~6,500 ly across',
      visibility: 'telescope',
      constellation: 'Andromeda',
      discovered: '1749 (Le Gentil)',
      facts: [
        'It was the first elliptical galaxy ever discovered.',
        'A small telescope shows it beside Andromeda’s disk.'
      ],
      desc: 'A tiny, extraordinarily dense satellite of Andromeda — packed with stars far more tightly than the Milky Way’s neighborhood. Many astronomers think it is the stripped core of a much larger galaxy that Andromeda tore apart long ago.'
    },
    {
      id: 'hoags-object', name: 'HOAG’S OBJECT', type: 'galaxy',
      region: 'Distant Universe',
      class: 'Ring galaxy · (R) pec', ring: true,
      x: -700, y: -150, radius: 75,
      palette: ['--neon-cyan', '--golden-yellow', '--star-white'],
      spinSpeed: 0.00011,
      distance: '~600 million ly',
      size: '~120,000 ly across',
      visibility: 'telescope',
      constellation: 'Serpens',
      discovered: '1950 (Arthur Hoag)',
      facts: [
        'Hoag first suspected it was a planetary nebula.',
        'True ring galaxies like this are very rare.'
      ],
      desc: 'A near-perfect ring of young blue stars wrapped around a smooth yellow core, separated by a gap of dark space. Through that gap Hubble spotted a second, far more distant ring galaxy. How Hoag’s Object formed is still debated.'
    },

    /* ══ STAR CLUSTERS (gravitationally bound groups of stars) ══ */
    {
      id: 'pleiades', name: 'PLEIADES · M45', type: 'cluster',
      class: 'Open cluster · "Seven Sisters"',
      parent: 'milky-way', local: { r: 150, a: 0.6 }, radius: 18,
      nebulosity: true,
      palette: ['--ice-blue', '--neon-cyan', '--star-white'],
      spinSpeed: 0.0002,
      distance: '~444 ly',
      size: '~8 ly across (core)',
      visibility: 'eye',
      constellation: 'Taurus',
      discovered: 'Known since antiquity',
      facts: [
        'It is nicknamed the Seven Sisters.',
        'The cluster is roughly 100 million years old.'
      ],
      desc: 'A loose knot of hot young stars still wrapped in wisps of the blue reflection nebula they are passing through — visible to the naked eye as a tiny dipper-shaped smudge, and one of the closest, brightest star clusters in the sky.'
    },
    {
      id: 'omega-centauri', name: 'OMEGA CENTAURI', type: 'cluster',
      class: 'Globular cluster',
      parent: 'milky-way', local: { r: 203, a: 4.7 }, radius: 16,
      globular: true,
      palette: ['--golden-yellow', '--star-white', '--terminal-green'],
      spinSpeed: 0.0001,
      distance: '~17,000 ly',
      size: '~150 ly across',
      visibility: 'eye',
      constellation: 'Centaurus',
      discovered: 'c. 150 (Ptolemy)',
      facts: [
        'Halley noted it as a nebulous patch in 1677.',
        'A 2024 study found evidence for an intermediate-mass black hole inside.'
      ],
      desc: 'The largest and brightest globular cluster in the Milky Way — a dense ball of roughly ten million stars, some of them possibly the stripped core of a small galaxy the Milky Way consumed long ago.'
    },
    {
      id: 'ngc1569-a', name: 'NGC 1569-A', type: 'cluster',
      class: 'Super star cluster',
      parent: 'ngc1569', local: { r: 25, a: 1.5 }, radius: 10,
      globular: true,
      palette: ['--cyber-pink', '--star-white', '--golden-yellow'],
      spinSpeed: 0.00015,
      distance: '~11 million ly',
      size: '~13 ly across',
      visibility: 'telescope',
      constellation: 'Camelopardalis',
      discovered: '1980s (as a cluster)',
      facts: [
        'Hubble resolved it into two overlapping clusters.',
        'It may evolve into a globular cluster.'
      ],
      desc: 'One of two super star clusters igniting inside NGC 1569\'s starburst — a few million years old and packed with thousands of massive stars, so dense some astronomers suspect it hides an intermediate-mass black hole at its heart.'
    },

    {
      id: 'mayall-ii', name: 'MAYALL II · G1', type: 'cluster',
      class: 'Globular cluster · black hole candidate',
      parent: 'andromeda', local: { r: 110, a: 1.0 }, radius: 11,
      globular: true,
      palette: ['--golden-yellow', '--star-white', '--star-red'],
      spinSpeed: 0.00015,
      distance: '~2.5 million ly',
      size: '~7 million solar masses',
      visibility: 'telescope',
      constellation: 'Andromeda',
      discovered: '1953 (Mayall & Eggen)',
      facts: [
        'It is brighter than any Milky Way globular cluster.',
        'It may be the stripped core of a dwarf galaxy.'
      ],
      desc: 'The most massive globular cluster in the Local Group, heavier than Omega Centauri, orbiting far out in Andromeda’s halo. X-ray and stellar-motion hints of an intermediate-mass black hole at its core are still debated.'
    },
    {
      id: 'ngc3923-gcs', name: 'NGC 3923 GLOBULAR SYSTEM', type: 'cluster',
      class: 'Globular cluster system',
      parent: 'ngc3923', local: { r: 45, a: 2.0 }, radius: 12,
      globular: true,
      palette: ['--golden-yellow', '--star-white', '--star-red'],
      spinSpeed: 0.00012,
      distance: '~65 million ly',
      size: 'well over a thousand clusters',
      visibility: 'telescope',
      constellation: 'Hydra',
      discovered: 'Studied since 1990s',
      facts: [
        'Cluster colours record different waves of formation.',
        'Astronomers use them to trace past mergers.'
      ],
      desc: 'A swarm of ancient globular clusters orbiting the shell galaxy — relics of its violent merger history. The same mergers likely scattered the 20+ faint stellar shells that give NGC 3923 its onion-layer look.'
    },
    /* ══ SUPERMASSIVE STARS (inside their host galaxies) ══ */
    {
      id: 'uy-scuti', name: 'UY SCUTI', type: 'star',
      class: 'Red supergiant · M4Ia',
      parent: 'milky-way', local: { r: 108, a: 1.1 }, radius: 12,
      palette: ['--star-red', '--golden-yellow'],
      spinSpeed: 0.0004,
      distance: '~5,900 ly',
      size: '~1,700 solar radii',
      visibility: 'telescope',
      constellation: 'Scutum',
      discovered: '1860 (Bonn survey)',
      facts: [
        'Its radius estimate carries large uncertainty.',
        'Its brightness varies over roughly two years.'
      ],
      desc: 'One of the largest known stars. Placed at the center of the Solar System, its surface would extend past the orbit of Jupiter. Despite the enormous volume, its bloated outer layers are thinner than Earth’s atmosphere.'
    },
    {
      id: 'stephenson-2-18', name: 'STEPHENSON 2-18', type: 'star',
      class: 'Red supergiant · M6',
      parent: 'milky-way', local: { r: 180, a: 5.6 }, radius: 13,
      palette: ['--star-red', '--cyber-pink'],
      spinSpeed: 0.0003,
      distance: '~18,900 ly',
      size: '~2,150 solar radii',
      visibility: 'telescope',
      constellation: 'Scutum',
      discovered: '1990 (cluster survey)',
      facts: [
        'Its size depends on an uncertain distance.',
        'Its membership in the cluster was long debated.'
      ],
      desc: 'Possibly the largest star known — roughly 10 billion times the Sun’s volume. Light takes almost 9 hours just to cross its diameter. It sits in the massive open cluster Stephenson 2, deep in the Scutum arm.'
    },
    {
      id: 'betelgeuse', name: 'BETELGEUSE', type: 'star',
      class: 'Red supergiant · M1-M2Ia',
      parent: 'milky-way', local: { r: 168, a: 5.3 }, radius: 10,
      palette: ['--star-red', '--golden-yellow'],
      spinSpeed: 0.0005,
      distance: '~550 ly',
      size: '~764 solar radii',
      visibility: 'eye',
      constellation: 'Orion',
      discovered: 'Known since antiquity',
      facts: [
        'It dimmed dramatically in 2019–2020 after ejecting dust.',
        'Its orange-red colour is visible to the naked eye.'
      ],
      desc: 'The shoulder of Orion and one of the most famous stars in the sky. It is expected to explode as a supernova within the next 100,000 years — when it does, it will shine as bright as the half Moon for weeks.'
    },
    {
      id: 'eta-carinae', name: 'ETA CARINAE', type: 'star',
      class: 'Luminous blue variable binary',
      parent: 'milky-way', local: { r: 83, a: 2.5 }, radius: 10,
      palette: ['--neon-cyan', '--star-white'],
      spinSpeed: 0.0006,
      distance: '~7,500 ly',
      size: '~100 solar masses',
      visibility: 'eye',
      constellation: 'Carina',
      discovered: '1677 (Halley)',
      facts: [
        'It is a binary with a 5.5-year orbit.',
        'Its eruption built the Homunculus Nebula.'
      ],
      desc: 'A doomed binary that staged the "Great Eruption" of 1843, briefly becoming the second-brightest star in the sky while ejecting ten Suns’ worth of gas. It teeters on the edge of detonating as a hypernova.'
    },
    {
      id: 'r136a1', name: 'R136a1', type: 'star',
      class: 'Wolf–Rayet · WN5h',
      parent: 'lmc', local: { r: 30, a: 0.8 }, radius: 11,
      palette: ['--neon-cyan', '--star-white'],
      spinSpeed: 0.0006,
      distance: '~163,000 ly (LMC)',
      size: '~196 solar masses',
      visibility: 'telescope',
      constellation: 'Dorado',
      discovered: '1980s (resolved)',
      facts: [
        'It sits in the R136 cluster of the Tarantula Nebula.',
        'It was born even heavier than it is today.'
      ],
      desc: 'The most massive and one of the most luminous stars known — nearly 5 million times brighter than the Sun. It burns so fiercely that it sheds an Earth’s mass of material every month in a ferocious stellar wind.'
    },
    {
      id: 'sirius', name: 'SIRIUS', type: 'star',
      class: 'A-type main sequence + white dwarf binary',
      parent: 'milky-way', local: { r: 205, a: 6.24 }, radius: 11,
      palette: ['--star-white', '--ice-blue'],
      spinSpeed: 0.0007,
      distance: '~8.6 ly',
      size: '~1.7 solar masses (Sirius A)',
      visibility: 'eye',
      constellation: 'Canis Major',
      discovered: 'Antiquity (B: 1862)',
      facts: [
        'It is about 8.6 light-years away.',
        'Its name comes from the Greek for “scorching”.'
      ],
      desc: 'The brightest star in Earth\'s night sky — not because it\'s especially powerful, but because it\'s one of our nearest neighbors. It has a hidden companion, Sirius B: the first white dwarf ever discovered, a star\'s entire mass crushed into a sphere the size of Earth, the two locked in a 50-year orbital dance.'
    },

    {
      id: 'woh-g64', name: 'WOH G64', type: 'star',
      class: 'Red supergiant · one of the largest known stars',
      parent: 'lmc', local: { r: 55, a: 2.2 }, radius: 9,
      palette: ['--star-red', '--golden-yellow'],
      spinSpeed: 0.0004,
      distance: '~160,000 ly',
      size: '~1,500–2,000 solar radii',
      visibility: 'telescope',
      constellation: 'Dorado',
      discovered: '1981 (WOH catalogue)',
      facts: [
        'It is surrounded by a thick ring of dust.',
        'Recent spectra suggest it has a hot companion.'
      ],
      desc: 'Imaged by the Very Large Telescope Interferometer in 2024 — the first close-up portrait of a star outside the Milky Way, wrapped in an egg-shaped cocoon of its own ejected dust. It is shedding mass fast and appears to be changing its look, a star in its final act.'
    },

    /* ══ NEUTRON STARS (city-sized cores left behind by supernovae) ══ */
    {
      id: 'm82-x2', name: 'M82 X-2', type: 'neutron',
      class: 'Ultraluminous X-ray pulsar',
      parent: 'm82', local: { r: 42, a: 2.1 }, radius: 8,
      palette: ['--terminal-green', '--star-white'],
      spinSpeed: 0.0012,
      distance: '~12 million ly',
      size: '~1.4 solar masses, ~20 km wide',
      visibility: 'none',
      constellation: 'Ursa Major',
      discovered: '2014 (pulses)',
      facts: [
        'It spins about once every 1.4 seconds.',
        'NASA’s NuSTAR telescope caught its pulses.'
      ],
      desc: 'A neutron star no bigger than a city, somehow shining 10 million times brighter than the Sun — physics that shouldn’t work unless its magnetic field is scavenging far more infalling gas than anyone expected. Discovered in 2014, it was the first pulsar found powering an ultraluminous X-ray source.'
    },
    {
      id: 'ngc1313-x2', name: 'NGC 1313 X-2', type: 'neutron',
      class: 'Accreting X-ray pulsar',
      parent: 'ngc1313', local: { r: 38, a: 5.0 }, radius: 7,
      palette: ['--terminal-green', '--neon-cyan'],
      spinSpeed: 0.0014,
      distance: '~15 million ly',
      size: '~1.4 solar masses, ~20 km wide',
      visibility: 'none',
      constellation: 'Reticulum',
      discovered: '2019 (pulses)',
      facts: [
        'It spins about once every 1.5 seconds.',
        'Its pulses are faint and not always detectable.'
      ],
      desc: 'One of the most extreme spin-up cases on record — this dead star is dragging in so much matter from a companion that its rotation is measurably accelerating year over year, a rare direct look at a neutron star being spun faster by accretion.'
    },
    {
      id: 'ngc253-magnetar', name: 'NGC 253 MAGNETAR', type: 'neutron',
      class: 'Magnetar candidate · soft gamma repeater',
      parent: 'ngc253', local: { r: 55, a: 3.4 }, radius: 8,
      palette: ['--golden-yellow', '--star-white'],
      spinSpeed: 0.0009,
      distance: '~11.4 million ly',
      size: '~1.4 solar masses, ~20 km wide',
      visibility: 'none',
      constellation: 'Sculptor',
      discovered: '2020 (giant flare)',
      facts: [
        'The main flash lasted only a fraction of a second.',
        'Such flares can mimic short gamma-ray bursts.'
      ],
      desc: 'The suspected source of a giant flare recorded on Earth in 2020 — a starquake on a neutron star wrapped in a magnetic field trillions of times stronger than any magnet ever built, briefly outshining its entire host galaxy in gamma rays.'
    },

    /* ══ STAR SYSTEMS (a star plus its orbiting planets) ══ */
    {
      id: 'solar-system', name: 'SOLAR SYSTEM', type: 'system',
      class: 'Star system · G2V + 8 planets',
      parent: 'milky-way', local: { r: 128, a: 3.7 }, radius: 14,
      palette: ['--golden-yellow', '--star-white', '--neon-cyan'],
      spinSpeed: 0.0003,
      distance: '0 ly — home',
      size: '~120 AU across, to the heliopause',
      visibility: 'eye',
      constellation: 'All around you',
      discovered: 'Formed 4.6 bn yrs ago',
      facts: [
        'The Sun holds about 99.8% of its mass.',
        'Voyager 1 crossed into interstellar space in 2012.'
      ],
      desc: 'Our own star system: the Sun and eight planets bound by its gravity, orbiting roughly 26,000 light-years from the Milky Way’s core. Every human who has ever lived called one of these worlds home.'
    },

    /* ══ NEBULAE (glowing clouds of gas and dust) ══ */
    {
      id: 'orion-nebula', name: 'ORION NEBULA · M42', type: 'nebula',
      class: 'Diffuse emission nebula · stellar nursery',
      parent: 'milky-way', local: { r: 143, a: 2.2 }, radius: 26,
      palette: ['--cyber-pink', '--neon-purple', '--star-white'],
      spinSpeed: 0.00006,
      distance: '~1,344 ly',
      size: '~24 ly across',
      visibility: 'eye',
      constellation: 'Orion',
      discovered: '1610 (Peiresc)',
      facts: [
        'Hubble found planet-forming disks inside it.',
        'It is part of the much larger Orion Molecular Cloud.'
      ],
      desc: 'The nearest large stellar nursery to Earth, visible to the naked eye as a fuzzy patch in Orion\'s sword. At its heart, the Trapezium Cluster of hot young stars lights up the surrounding gas — over 1,000 new stars are forming inside it right now.'
    },
    {
      id: 'crab-nebula', name: 'CRAB NEBULA · M1', type: 'nebula',
      class: 'Supernova remnant',
      parent: 'milky-way', local: { r: 68, a: 0.4 }, radius: 18,
      palette: ['--neon-cyan', '--neon-purple', '--star-white'],
      spinSpeed: 0.00007,
      distance: '~6,500 ly',
      size: '~11 ly across',
      visibility: 'binoculars',
      constellation: 'Taurus',
      discovered: '1731 (Bevis)',
      facts: [
        'Its pulsar was identified in 1968.',
        'The nebula is still expanding at about 1,500 km/s.'
      ],
      desc: 'Wreckage from a supernova so bright that Chinese and Arab astronomers recorded it as a daylight star in the year 1054. The very first entry in Messier\'s catalog, it still hides a neutron star at its core, spinning 30 times every second.'
    },
    {
      id: 'helix-nebula', name: 'HELIX NEBULA · NGC 7293', type: 'nebula',
      class: 'Planetary nebula · "Eye of God"',
      parent: 'milky-way', local: { r: 195, a: 1.0 }, radius: 20,
      palette: ['--terminal-green', '--neon-cyan', '--star-white'],
      spinSpeed: 0.00005,
      distance: '~650 ly',
      size: '~2.5 ly across',
      visibility: 'binoculars',
      constellation: 'Aquarius',
      discovered: 'c. 1824 (Harding)',
      facts: [
        'Thousands of comet-like knots fill its inner ring.',
        'We look almost straight down its barrel.'
      ],
      desc: 'The closest planetary nebula to Earth — the outer layers of a dying Sun-like star, shed into space and lit up by the exposed white-dwarf core left behind. Its layered, eye-like structure earned it the nickname "Eye of God".'
    },
    {
      id: 'tarantula-nebula', name: 'TARANTULA NEBULA · 30 DORADUS', type: 'nebula',
      class: 'Giant emission nebula · starburst region',
      parent: 'lmc', local: { r: 36, a: 3.5 }, radius: 30,
      palette: ['--cyber-pink', '--golden-yellow', '--star-white'],
      spinSpeed: 0.00008,
      distance: '~163,000 ly (LMC)',
      size: '~1,800 ly across',
      visibility: 'eye',
      constellation: 'Dorado',
      discovered: '1751 (Lacaille)',
      facts: [
        'SN 1987A exploded on its outskirts.',
        'It was first catalogued as a star, 30 Doradus.'
      ],
      desc: 'The most violent star-forming region in the Local Group — so luminous that, at the distance of the Orion Nebula, it would cast shadows on Earth. It cradles the super star cluster that gave birth to R136a1, the most massive star known.'
    },
    {
      id: 'ngc604', name: 'NGC 604', type: 'nebula',
      class: 'Giant emission nebula · HII region',
      parent: 'triangulum', local: { r: 55, a: 1.2 }, radius: 24,
      palette: ['--cyber-pink', '--neon-cyan', '--star-white'],
      spinSpeed: 0.00006,
      distance: '~2.73 million ly',
      size: '~1,500 ly across',
      visibility: 'telescope',
      constellation: 'Triangulum',
      discovered: '1784 (W. Herschel)',
      facts: [
        'Winds from massive stars have carved it into bubbles.',
        'It would dwarf the Orion Nebula in our sky at the same distance.'
      ],
      desc: 'One of the largest known star-forming regions in the Local Group — a sibling to the Orion Nebula, but roughly 100 times bigger. Over 200 hot, massive young stars light up the surrounding gas from within, only about 3.7 million years old.'
    },

    {
      id: 'ngc346', name: 'NGC 346', type: 'nebula',
      class: 'Emission nebula · star-forming region',
      parent: 'smc', local: { r: 20, a: 1.0 }, radius: 14,
      palette: ['--cyber-pink', '--neon-purple', '--star-white'],
      spinSpeed: 0.00007,
      distance: '~200,000 ly',
      size: '~200 ly across',
      visibility: 'telescope',
      constellation: 'Tucana',
      discovered: '1826 (Dunlop)',
      facts: [
        'Its stars and gas spiral inward toward the centre.',
        'It contains dozens of massive O-type stars.'
      ],
      desc: 'The brightest star-forming region in the Small Magellanic Cloud. Hubble and Webb found planet-forming disks around its young stars lasting unexpectedly long, even in gas starved of heavy elements — much like the early universe.'
    },
    {
      id: 'sn1987a', name: 'SN 1987A', type: 'nebula',
      class: 'Supernova remnant',
      parent: 'lmc', local: { r: 50, a: 5.5 }, radius: 9,
      palette: ['--cyber-pink', '--golden-yellow', '--star-white'],
      spinSpeed: 0.0001,
      distance: '~168,000 ly',
      size: '~1.5 ly across (inner ring)',
      visibility: 'telescope',
      constellation: 'Dorado',
      discovered: '24 February 1987',
      facts: [
        'Ian Shelton spotted it at Las Campanas Observatory.',
        'About two dozen of its neutrinos were detected on Earth.'
      ],
      desc: 'The brightest supernova seen from Earth since 1604. Neutrinos arrived hours before the light, and today the blast wave lights up a glowing ring of gas that Hubble and Webb watch brighten year by year. Webb has found signs of a neutron star hiding inside.'
    },
    {
      id: 's-andromedae', name: 'S ANDROMEDAE · SN 1885A', type: 'nebula',
      class: 'Supernova remnant · first extragalactic supernova',
      parent: 'andromeda', local: { r: 40, a: 4.0 }, radius: 11,
      palette: ['--golden-yellow', '--cyber-pink', '--star-white'],
      spinSpeed: 0.00008,
      distance: '~2.5 million ly',
      size: 'peaked near magnitude 6 in 1885',
      visibility: 'none',
      constellation: 'Andromeda',
      discovered: 'August 1885',
      facts: [
        'Its brightness suggested Andromeda was nearby, misleading astronomers.',
        'It is the only supernova yet seen in Andromeda.'
      ],
      desc: 'The first supernova ever recorded in another galaxy. In 1885 it flared near Andromeda’s core, just visible to the naked eye, years before anyone knew Andromeda was a galaxy. Hubble later found its faint, still-expanding debris.'
    },
    {
      id: 'antennae-overlap', name: 'ANTENNAE OVERLAP REGION', type: 'nebula',
      class: 'Starburst region · merger overlap',
      parent: 'antennae', local: { r: 20, a: 0.5 }, radius: 26,
      palette: ['--cyber-pink', '--neon-cyan', '--star-white'],
      spinSpeed: 0.00009,
      distance: '~45 million ly',
      size: 'spans thousands of light-years',
      visibility: 'telescope',
      constellation: 'Corvus',
      discovered: '1990s (infrared)',
      facts: [
        'Much of its star birth is hidden by dust.',
        'ALMA found dense gas clouds there that may form giant clusters.'
      ],
      desc: 'Where the two colliding disks overlap, compressed gas collapses into hundreds of young super star clusters — one of the most intense star-formation sites close enough to study in detail. Many of these clusters will not survive long.'
    },

    /* ══ BLACK HOLES ══ */
    {
      id: 'sagittarius-a', name: 'SAGITTARIUS A*', type: 'blackhole',
      class: 'Supermassive black hole',
      parent: 'milky-way', local: { r: 0, a: 0 }, radius: 16,
      palette: ['--golden-yellow', '--star-red'],
      spinSpeed: 0.0008,
      distance: '~26,000 ly',
      size: '4.15 million solar masses',
      visibility: 'none',
      constellation: 'Sagittarius',
      discovered: '1974 (Balick & Brown)',
      facts: [
        'Stars near it move at thousands of km/s.',
        'Tracking those stars earned the 2020 Nobel Prize in Physics.'
      ],
      desc: 'The gravitational anchor of the Milky Way. Every star in the galaxy orbits this point. Imaged by the Event Horizon Telescope in 2022 — the glowing ring of superheated gas is bent around a shadow the size of Mercury’s orbit.'
    },
    {
      id: 'm87-star', name: 'M87*', type: 'blackhole',
      class: 'Supermassive black hole',
      parent: 'messier-87', local: { r: 0, a: 0 }, radius: 22,
      palette: ['--golden-yellow', '--cyber-pink'],
      spinSpeed: 0.0006,
      distance: '~53.5 million ly',
      size: '6.5 billion solar masses',
      visibility: 'none',
      constellation: 'Virgo',
      discovered: 'Imaged 2019',
      facts: [
        'Its jet was noted by Heber Curtis in 1918.',
        'Its shadow is larger than our planetary system.'
      ],
      desc: 'The first black hole ever photographed (Event Horizon Telescope, 2019). It launches a relativistic jet of plasma 5,000 ly long, moving at 99% the speed of light — visible across the electromagnetic spectrum.'
    },
    {
      id: 'm31-star', name: 'M31*', type: 'blackhole',
      class: 'Supermassive black hole',
      parent: 'andromeda', local: { r: 0, a: 0 }, radius: 15,
      palette: ['--cyber-pink', '--neon-purple'],
      spinSpeed: 0.0007,
      distance: '2.54 million ly',
      size: '~140 million solar masses',
      visibility: 'none',
      constellation: 'Andromeda',
      discovered: '1988 (evidence)',
      facts: [
        'It sits inside a puzzling double nucleus of stars.',
        'It is very faint for a black hole of its mass.'
      ],
      desc: 'The quiet giant at Andromeda’s core, over 30 times heavier than the Milky Way’s own central black hole. Unusually dormant — a sleeping monster ringed by a mysterious disk of young blue stars that shouldn’t exist so close to it.'
    },
    {
      id: 'm104-star', name: 'M104*', type: 'blackhole',
      class: 'Supermassive black hole',
      parent: 'sombrero', local: { r: 0, a: 0 }, radius: 13,
      palette: ['--golden-yellow', '--star-red'],
      spinSpeed: 0.0007,
      distance: '~29.3 million ly',
      size: '~1 billion solar masses',
      visibility: 'none',
      constellation: 'Virgo',
      discovered: '1996 (Kormendy)',
      facts: [
        'It was weighed from the motion of nearby stars.',
        'It is only weakly active today.'
      ],
      desc: 'One of the most massive black holes ever found in a nearby galaxy, anchoring the Sombrero’s brilliant core — a billion Suns’ worth of gravity packed into a region smaller than our Solar System.'
    },
    {
      id: 'm60-star', name: 'M60*', type: 'blackhole',
      class: 'Supermassive black hole',
      parent: 'm60', local: { r: 0, a: 0 }, radius: 17,
      palette: ['--golden-yellow', '--neon-purple'],
      spinSpeed: 0.0006,
      distance: '~55 million ly',
      size: '~4.5 billion solar masses',
      visibility: 'none',
      constellation: 'Virgo',
      discovered: '2010 (weighed)',
      facts: [
        'It was weighed from the motion of stars and clusters.',
        'It is one of the heavier black holes in the Virgo Cluster.'
      ],
      desc: 'A black hole roughly a thousand times heavier than the Milky Way\'s own, anchoring one of the largest known galaxies in the nearby universe — extreme even by the standards of giant ellipticals.'
    },
    {
      id: 'cygnus-a-star', name: 'CYGNUS A*', type: 'blackhole',
      class: 'Supermassive black hole · radio jet engine',
      parent: 'cygnus-a', local: { r: 0, a: 0 }, radius: 20,
      palette: ['--cyber-pink', '--void-blue'],
      spinSpeed: 0.0006,
      distance: '~760 million ly',
      size: '~2.5 billion solar masses',
      visibility: 'none',
      constellation: 'Cygnus',
      discovered: '2003 (weighed)',
      facts: [
        'It powers the galaxy’s twin radio jets.',
        'Thick dust hides it from visible light.'
      ],
      desc: 'The engine behind Cygnus A\'s enormous radio jets. In 2016, X-ray observations turned up a surprising second, fainter source right beside it — a possible companion black hole, left over from a galaxy merger, still spiraling in.'
    },
    {
      id: 'ngc1068-star', name: 'M77*', type: 'blackhole',
      class: 'Supermassive black hole · active nucleus',
      parent: 'ngc1068', local: { r: 0, a: 0 }, radius: 12,
      palette: ['--terminal-green', '--star-white'],
      spinSpeed: 0.0009,
      distance: '~47 million ly',
      size: '~15 million solar masses',
      visibility: 'none',
      constellation: 'Cetus',
      discovered: '1990s (water masers)',
      facts: [
        'Water masers trace gas circling it.',
        'A dusty torus hides it from direct view.'
      ],
      desc: 'A comparatively modest black hole as supermassive black holes go, but an unusually hungry one — its accretion disk is so bright and so thickly wrapped in dust that it defines an entire category of active galaxy: the Seyfert.'
    },
    {
      id: 'holm15a-star', name: 'HOLM 15A*', type: 'blackhole',
      class: 'Ultramassive black hole',
      parent: 'holm15a', local: { r: 0, a: 0 }, radius: 50,
      palette: ['--void-blue', '--neon-purple'],
      spinSpeed: 0.0004,
      distance: '~700 million ly',
      size: '~40 billion solar masses',
      visibility: 'none',
      constellation: 'Cetus',
      discovered: '2019',
      facts: [
        'It was weighed from the motion of stars around it.',
        'Its mass dwarfs the Milky Way’s central black hole 10,000 times.'
      ],
      desc: 'One of the most massive black holes ever weighed, and likely the reason its host galaxy\'s core is so enormous and diffuse — repeated galaxy mergers are thought to have let this black hole grow to record size while scouring the stars out of the center it now anchors.'
    },
    {
      id: 'centaurus-a-star', name: 'CENTAURUS A*', type: 'blackhole',
      class: 'Supermassive black hole',
      parent: 'centaurus-a', local: { r: 0, a: 0 }, radius: 18,
      palette: ['--golden-yellow', '--star-white'],
      spinSpeed: 0.0006,
      distance: '~12 million ly',
      size: '~55 million solar masses',
      visibility: 'none',
      constellation: 'Centaurus',
      discovered: 'Imaged 2021 (jet base)',
      facts: [
        'The Event Horizon Telescope resolved the base of its jet.',
        'Its outflows reach far beyond the galaxy.'
      ],
      desc: 'The engine behind Centaurus A\'s famous dust lane and radio jets — one of the closest active black holes to Earth, making it a favorite target for studying how a supermassive black hole feeds and blasts energy back into its galaxy.'
    },
    {
      id: 'm101-ulx1', name: 'M101 ULX-1', type: 'blackhole',
      class: 'Ultraluminous X-ray source · stellar black hole',
      parent: 'pinwheel', local: { r: 70, a: 4.0 }, radius: 11,
      palette: ['--neon-cyan', '--star-white'],
      spinSpeed: 0.0007,
      distance: '~21 million ly',
      size: '~5 solar masses',
      visibility: 'none',
      constellation: 'Ursa Major',
      discovered: '2000s (X-ray source)',
      facts: [
        'It circles its companion in about 8 days.',
        'It was weighed from the companion’s orbit.'
      ],
      desc: 'A stellar-mass black hole feeding on a Wolf-Rayet companion star, precisely weighed at about five Suns — one of the few black holes outside the Milky Way with a directly measured mass, shining brighter in X-rays than almost any other point source in its galaxy.'
    },
    {
      id: 'm51-uls1', name: 'M51-ULS-1', type: 'neutron',
      class: 'X-ray binary · candidate exoplanet host',
      parent: 'whirlpool', local: { r: 60, a: 3.0 }, radius: 10,
      palette: ['--terminal-green', '--neon-cyan'],
      spinSpeed: 0.0008,
      distance: '~23 million ly',
      size: 'compact object + blue supergiant companion',
      visibility: 'none',
      constellation: 'Canes Venatici',
      discovered: '2021 (transit report)',
      facts: [
        'Its possible planet would be the first found in another galaxy.',
        'The X-ray dip lasted about three hours.'
      ],
      desc: 'An eclipsing X-ray binary — a neutron star or small black hole devouring a giant companion star. In 2021, a brief dip in its X-rays was proposed as the first candidate planet ever spotted in another galaxy, tentatively Saturn-sized. Still unconfirmed, but a tantalizing first.'
    },
    {
      id: 'cartwheel-ulx', name: 'CARTWHEEL ULX', type: 'blackhole',
      class: 'Ultraluminous X-ray source',
      parent: 'cartwheel', local: { r: 65, a: 2.0 }, radius: 12,
      palette: ['--cyber-pink', '--star-white'],
      spinSpeed: 0.0007,
      distance: '~500 million ly',
      size: 'tens of solar masses',
      visibility: 'none',
      constellation: 'Sculptor',
      discovered: '2000s (Chandra)',
      facts: [
        'It sits in the star-forming outer ring.',
        'Its X-ray brightness varies between observations.'
      ],
      desc: 'One of several black holes lit up by the same collision that built the Cartwheel\'s ring — gorging on gas stirred loose by the impact 200 million years ago, bright enough in X-rays to be picked out from half a billion light-years away.'
    },
    {
      id: 'ton-618', name: 'TON 618', type: 'blackhole',
      class: 'Ultramassive black hole · quasar',
      parent: 'ton-618-host', local: { r: 0, a: 0 }, radius: 48,
      gargantuaStyle: true, // from a distance renders as a lensed silhouette; up close (selected) it switches to the normal accretion-disk look
      palette: ['--neon-purple', '--cyber-pink'],
      spinSpeed: 0.0005,
      distance: '~10.8 billion ly',
      size: '~66 billion solar masses',
      visibility: 'telescope',
      constellation: 'Canes Venatici',
      discovered: '1957 (quasar: 1970)',
      facts: [
        'Its name comes from the Tonantzintla survey catalogue.',
        'Its mass is estimated from the width of its emission lines.'
      ],
      desc: 'One of the most massive black holes ever measured, powering a quasar 140 trillion times brighter than the Sun. Its event horizon is so vast that light would need weeks to cross it — over 40 Solar Systems could fit inside.'
    },
    {
      id: 'phoenix-a', name: 'PHOENIX A', type: 'blackhole',
      class: 'Ultramassive black hole',
      parent: 'phoenix-cluster-galaxy', local: { r: 0, a: 0 }, radius: 55,
      palette: ['--cyber-pink', '--golden-yellow'],
      spinSpeed: 0.0004,
      distance: '~5.8 billion ly',
      size: '~100 billion solar masses',
      visibility: 'none',
      constellation: 'Phoenix',
      discovered: '2010 (cluster found)',
      facts: [
        'Its mass is inferred, not directly measured.',
        'It feeds on gas cooling out of the surrounding cluster.'
      ],
      desc: 'The central engine of the Phoenix Cluster and possibly the most massive black hole known — estimates reach 100 billion solar masses. It floods its cluster with so much energy that stars form around it at 740 Suns per year.'
    },

    {
      id: 'ngc1300-star', name: 'NGC 1300*', type: 'blackhole',
      class: 'Supermassive black hole',
      parent: 'ngc1300', local: { r: 0, a: 0 }, radius: 12,
      palette: ['--golden-yellow', '--cyber-pink'],
      spinSpeed: 0.0006,
      distance: '~61 million ly',
      size: '~70 million solar masses (estimated)',
      visibility: 'none',
      constellation: 'Eridanus',
      discovered: '2005 (weighed)',
      facts: [
        'Its mass carries a large uncertainty.',
        'It is quiet compared with active galactic nuclei.'
      ],
      desc: 'A quiet black hole at the center of one of the sharpest barred spirals known. Its mass is inferred from the motion of stars around it, not imaged — a reminder that most black holes are weighed, not seen.'
    },
    {
      id: 'ngc3923-star', name: 'NGC 3923*', type: 'blackhole',
      class: 'Supermassive black hole · inferred',
      parent: 'ngc3923', local: { r: 0, a: 0 }, radius: 15,
      palette: ['--golden-yellow', '--neon-purple'],
      spinSpeed: 0.0006,
      distance: '~65 million ly',
      size: 'billions of solar masses (inferred)',
      visibility: 'none',
      constellation: 'Hydra',
      discovered: 'Inferred only',
      facts: [
        'No direct measurement exists yet.',
        'It likely grew through the mergers that made the shells.'
      ],
      desc: 'Giant ellipticals this large nearly always host a billion-Sun-class black hole. Its mass here is inferred from the galaxy’s starlight, not measured directly.'
    },
    {
      id: 'ic1101-star', name: 'IC 1101*', type: 'blackhole',
      class: 'Supermassive black hole · inferred',
      parent: 'ic1101', local: { r: 0, a: 0 }, radius: 20,
      palette: ['--cyber-pink', '--golden-yellow'],
      spinSpeed: 0.0005,
      distance: '~1.04 billion ly',
      size: '~40–100 billion solar masses (inferred)',
      visibility: 'none',
      constellation: 'Serpens',
      discovered: 'Inferred only',
      facts: [
        'No direct measurement exists yet.',
        'Published estimates differ by more than a factor of two.'
      ],
      desc: 'If the estimates hold, this is one of the heaviest black holes in the nearby universe, rivaling TON 618. Its mass is extrapolated from the galaxy’s size and starlight; nothing has resolved it directly.'
    },
    {
      id: 'm32-star', name: 'M32*', type: 'blackhole',
      class: 'Supermassive black hole',
      parent: 'm32', local: { r: 0, a: 0 }, radius: 8,
      palette: ['--cyber-pink', '--golden-yellow'],
      spinSpeed: 0.0007,
      distance: '~2.5 million ly',
      size: '~2–3 million solar masses',
      visibility: 'none',
      constellation: 'Andromeda',
      discovered: '1980s (stellar motions)',
      facts: [
        'It was among the first black holes inferred from stellar motions.',
        'Hubble data later strengthened the case.'
      ],
      desc: 'A black hole about as heavy as the Milky Way’s own, hiding in a galaxy a fraction of the size — one more hint that M32 is the stripped remnant of something far bigger.'
    },

    /* ══ VOIDS (the empty gaps BETWEEN galaxies) ══ */
    {
      id: 'bootes-void', name: 'BOÖTES VOID', type: 'void',
      class: 'Supervoid · "The Great Nothing"',
      x: -480, y: 820, radius: 300,
      palette: ['--void-blue'],
      spinSpeed: 0.00002,
      distance: '~700 million ly',
      size: '~330 million ly across',
      visibility: 'none',
      constellation: 'Boötes',
      discovered: '1981 (Kirshner et al.)',
      facts: [
        'It is sometimes called the Great Nothing.',
        'It was found by measuring galaxy redshifts.'
      ],
      desc: 'A sphere of almost perfect emptiness containing only ~60 known galaxies where thousands would be expected. If the Milky Way sat at its center, we wouldn’t have known other galaxies existed until the 1960s.'
    },
    {
      id: 'local-void', name: 'LOCAL VOID', type: 'void',
      class: 'Void · adjacent to Local Group',
      x: 1380, y: -600, radius: 330,
      palette: ['--void-blue'],
      spinSpeed: 0.00002,
      distance: 'begins ~75 million ly away',
      size: '~150–300 million ly across',
      visibility: 'none',
      constellation: 'Aquila (direction)',
      discovered: '1987 (Tully & Fisher)',
      facts: [
        'Part of it is hidden behind the Milky Way.',
        'The few galaxies inside are mostly small dwarfs.'
      ],
      desc: 'The vast empty region right next door to the Local Group. Its expansion actively pushes the Milky Way away at ~260 km/s — we are literally being repelled by nothing. Voids like this make up most of the universe’s volume.'
    },
    {
      id: 'eridanus-supervoid', name: 'ERIDANUS SUPERVOID', type: 'void',
      class: 'Supervoid · CMB Cold Spot',
      x: 480, y: -1400, radius: 280,
      palette: ['--void-blue'],
      spinSpeed: 0.00002,
      distance: '~1.8 billion ly',
      size: 'up to ~1 billion ly across',
      visibility: 'none',
      constellation: 'Eridanus',
      discovered: '2015 (reported)',
      facts: [
        'It lies toward the CMB Cold Spot.',
        'On its own it likely cannot explain the Cold Spot.'
      ],
      desc: 'A suspected billion-light-year gap in the cosmic web, aligned with the mysterious Cold Spot in the cosmic microwave background. If confirmed, it is one of the largest structures — or absences — ever found.'
    }
  ]
};
