/**
 * Catalogue products for the Swiss Domestica mockup.
 * Prices (priceChf) are DEMO ONLY — not real offers.
 * sourceUrl points to manufacturer / verified product pages.
 */
window.SD_PRODUCTS = [
  {
    id: "wash-vzug-adorawash-v4000",
    category: "laundry",
    brand: "V-ZUG",
    model: "AdoraWash V4000",
    priceChf: 2890,
    featured: true,
    offer: true,
    filter: { capacityKg: 8 },
    specs: {
      it: [
        { label: "Capacità", value: "8 kg" },
        { label: "Velocità centrifuga", value: "1600 giri/min" },
        { label: "Classe energetica", value: "A" },
        { label: "Origine", value: "Made in Switzerland" }
      ],
      de: [
        { label: "Fassungsvermögen", value: "8 kg" },
        { label: "Schleuderdrehzahl", value: "1600 U/min" },
        { label: "Energieeffizienz", value: "A" },
        { label: "Herkunft", value: "Made in Switzerland" }
      ]
    },
    name: {
      it: "Lavatrice V-ZUG AdoraWash V4000",
      de: "Waschmaschine V-ZUG AdoraWash V4000"
    },
    short: {
      it: "Lavatrice 8 kg con programmi intelligenti e anti-piega a vapore.",
      de: "8-kg-Waschmaschine mit intelligenten Programmen und Dampf-Antiknittern."
    },
    illustration: "washer",
    sourceUrl: "https://www.vzug.com/ch/en/washing-machines"
  },
  {
    id: "dry-vzug-adoradry-v4000",
    category: "laundry",
    brand: "V-ZUG",
    model: "AdoraDry V4000",
    priceChf: 2650,
    featured: true,
    offer: false,
    filter: { capacityKg: 7 },
    specs: {
      it: [
        { label: "Capacità", value: "7 kg" },
        { label: "Tecnologia", value: "Pompa di calore" },
        { label: "Volume cesto", value: "105 l" },
        { label: "Connettività", value: "WLAN / Bluetooth" }
      ],
      de: [
        { label: "Fassungsvermögen", value: "7 kg" },
        { label: "Technologie", value: "Wärmepumpe" },
        { label: "Trommelvolumen", value: "105 l" },
        { label: "Konnektivität", value: "WLAN / Bluetooth" }
      ]
    },
    name: {
      it: "Asciugatrice V-ZUG AdoraDry V4000",
      de: "Tumbler V-ZUG AdoraDry V4000"
    },
    short: {
      it: "Asciugatrice a pompa di calore 7 kg, programmi tessuto e app V-ZUG.",
      de: "7-kg-Wärmepumpen-Tumbler mit Textilprogrammen und V-ZUG-App."
    },
    illustration: "dryer",
    sourceUrl: "https://www.vzug.com/ch/en/products/laundry-room/dryers/for-home-use/adoradry-v4000--p1203200000"
  },
  {
    id: "wash-bosch-wgb25606ch",
    category: "laundry",
    brand: "Bosch",
    model: "Serie 8 WGB25606CH",
    priceChf: 1190,
    featured: false,
    offer: true,
    filter: { capacityKg: 10 },
    specs: {
      it: [
        { label: "Capacità", value: "10 kg" },
        { label: "Velocità centrifuga", value: "1600 giri/min" },
        { label: "Serie", value: "Serie 8" },
        { label: "Caricamento", value: "Frontale" }
      ],
      de: [
        { label: "Fassungsvermögen", value: "10 kg" },
        { label: "Schleuderdrehzahl", value: "1600 U/min" },
        { label: "Serie", value: "Serie 8" },
        { label: "Beladung", value: "Frontlader" }
      ]
    },
    name: {
      it: "Lavatrice Bosch Serie 8 WGB25606CH",
      de: "Waschmaschine Bosch Serie 8 WGB25606CH"
    },
    short: {
      it: "Frontale 10 kg, fino a 1600 giri — ideale per famiglie numerose.",
      de: "Frontlader 10 kg, bis 1600 U/min — ideal für grosse Haushalte."
    },
    illustration: "washer",
    sourceUrl: "https://www.bosch-home.com/ch/de/category/waschen-und-trocknen/waschmaschinen"
  },
  {
    id: "dw-bosch-spv6emx09e",
    category: "dishwashers",
    brand: "Bosch",
    model: "Serie 6 SPV6EMX09E",
    priceChf: 980,
    featured: true,
    offer: true,
    filter: { widthCm: 45 },
    specs: {
      it: [
        { label: "Larghezza", value: "45 cm" },
        { label: "Coperti", value: "10" },
        { label: "Rumore", value: "44 dB(A)" },
        { label: "Classe energetica", value: "B" }
      ],
      de: [
        { label: "Breite", value: "45 cm" },
        { label: "Massgedecke", value: "10" },
        { label: "Geräusch", value: "44 dB(A)" },
        { label: "Energieeffizienz", value: "B" }
      ]
    },
    name: {
      it: "Lavastoviglie Bosch Serie 6 SPV6EMX09E",
      de: "Geschirrspüler Bosch Serie 6 SPV6EMX09E"
    },
    short: {
      it: "Incasso slim 45 cm, Home Connect, EfficientDry.",
      de: "Vollintegriert slim 45 cm, Home Connect, EfficientDry."
    },
    illustration: "dishwasher",
    sourceUrl: "https://www.bosch-home.com/ch/de/product/geschirrspuelgeraet/einbau-geschirrspueler/vollintegrierte-geschirrspueler-45-cm/SPV6EMX09E"
  },
  {
    id: "dw-miele-g17650",
    category: "dishwashers",
    brand: "Miele",
    model: "G 17650-60 SCVi AutoDos",
    priceChf: 2490,
    featured: true,
    offer: false,
    filter: { widthCm: 60 },
    specs: {
      it: [
        { label: "Larghezza", value: "60 cm" },
        { label: "Dosaggio", value: "AutoDos PowerDisk" },
        { label: "Installazione", value: "Totale integrazione" },
        { label: "Connettività", value: "Miele@home" }
      ],
      de: [
        { label: "Breite", value: "60 cm" },
        { label: "Dosierung", value: "AutoDos PowerDisk" },
        { label: "Einbau", value: "Vollintegriert" },
        { label: "Konnektivität", value: "Miele@home" }
      ]
    },
    name: {
      it: "Lavastoviglie Miele G 17650-60 SCVi AutoDos",
      de: "Geschirrspüler Miele G 17650-60 SCVi AutoDos"
    },
    short: {
      it: "60 cm con dosaggio automatico PowerDisk e display a testo.",
      de: "60 cm mit AutoDos PowerDisk und Klartextdisplay."
    },
    illustration: "dishwasher",
    sourceUrl: "https://www.miele.ch/de/product/12420710/vollintegrierter-geschirrspueler-g-17650-60-scvi-autodos-obsidianschwarz"
  },
  {
    id: "dw-siemens-sn65yx02ch",
    category: "dishwashers",
    brand: "Siemens",
    model: "iQ500 SN65YX02CH",
    priceChf: 1179,
    featured: false,
    offer: false,
    filter: { widthCm: 60 },
    specs: {
      it: [
        { label: "Larghezza", value: "60 cm" },
        { label: "Coperti", value: "14" },
        { label: "Rumore", value: "40 dB(A)" },
        { label: "Asciugatura", value: "Zeolith" }
      ],
      de: [
        { label: "Breite", value: "60 cm" },
        { label: "Massgedecke", value: "14" },
        { label: "Geräusch", value: "40 dB(A)" },
        { label: "Trocknung", value: "Zeolith" }
      ]
    },
    name: {
      it: "Lavastoviglie Siemens iQ500 SN65YX02CH",
      de: "Geschirrspüler Siemens iQ500 SN65YX02CH"
    },
    short: {
      it: "60 cm iQ500, asciugatura Zeolith e Home Connect.",
      de: "60 cm iQ500 mit Zeolith-Trocknung und Home Connect."
    },
    illustration: "dishwasher",
    sourceUrl: "https://sanigroup.ch/siemens-iq500-vollintegrierter-geschirrspueler-60-cm-sn65yx02ch/"
  },
  {
    id: "cool-liebherr-cbnsdc765i",
    category: "cooling",
    brand: "Liebherr",
    model: "CBNsdc 765i Prime",
    priceChf: 2790,
    featured: true,
    offer: true,
    filter: { type: "combo", heightCm: 186 },
    specs: {
      it: [
        { label: "Tipo", value: "Combinato" },
        { label: "Altezza", value: "185,5 cm" },
        { label: "Volume", value: "423 l" },
        { label: "Funzioni", value: "BioFresh, NoFrost" }
      ],
      de: [
        { label: "Typ", value: "Kühl-Gefrierkombination" },
        { label: "Höhe", value: "185,5 cm" },
        { label: "Volumen", value: "423 l" },
        { label: "Funktionen", value: "BioFresh, NoFrost" }
      ]
    },
    name: {
      it: "Combinato Liebherr CBNsdc 765i Prime",
      de: "Kühl-Gefrierkombination Liebherr CBNsdc 765i Prime"
    },
    short: {
      it: "Combinato libre installation con BioFresh e NoFrost.",
      de: "Freistehende Kombination mit BioFresh und NoFrost."
    },
    illustration: "fridge",
    sourceUrl: "https://www.liebherr.com/de-ch/p/cbnsdc-765i-3069004"
  },
  {
    id: "cool-liebherr-irbbi5150",
    category: "cooling",
    brand: "Liebherr",
    model: "IRBbi 5150 Prime",
    priceChf: 2490,
    featured: false,
    offer: false,
    filter: { type: "fridge", heightCm: 178 },
    specs: {
      it: [
        { label: "Tipo", value: "Frigorifero da incasso" },
        { label: "Nicho altezza", value: "177,2–178,8 cm" },
        { label: "Volume", value: "296 l" },
        { label: "Rumore", value: "29 dB(A)" }
      ],
      de: [
        { label: "Typ", value: "Einbaukühlschrank" },
        { label: "Nischenhöhe", value: "177,2–178,8 cm" },
        { label: "Volumen", value: "296 l" },
        { label: "Geräusch", value: "29 dB(A)" }
      ]
    },
    name: {
      it: "Frigorifero Liebherr IRBbi 5150 Prime",
      de: "Einbaukühlschrank Liebherr IRBbi 5150 Prime"
    },
    short: {
      it: "Incasso BioFresh UltraSilent, nicchia circa 178 cm.",
      de: "Einbau mit BioFresh UltraSilent, Nische ca. 178 cm."
    },
    illustration: "fridge",
    sourceUrl: "https://www.liebherr.com/de-ch/gefrier-kuehlschraenke/serien-einbaugeraete-3069282"
  },
  {
    id: "cool-bosch-kgn39ocaf",
    category: "cooling",
    brand: "Bosch",
    model: "Serie 4 KGN39OCAF",
    priceChf: 1890,
    featured: false,
    offer: false,
    filter: { type: "combo", heightCm: 203 },
    specs: {
      it: [
        { label: "Tipo", value: "Combinato" },
        { label: "Altezza", value: "203 cm" },
        { label: "Volume", value: "363 l" },
        { label: "Classe energetica", value: "A" }
      ],
      de: [
        { label: "Typ", value: "Kühl-Gefrierkombination" },
        { label: "Höhe", value: "203 cm" },
        { label: "Volumen", value: "363 l" },
        { label: "Energieeffizienz", value: "A" }
      ]
    },
    name: {
      it: "Combinato Bosch Serie 4 KGN39OCAF",
      de: "Kühl-Gefrierkombination Bosch Serie 4 KGN39OCAF"
    },
    short: {
      it: "Combinato 203 cm Total NoFrost, classe A.",
      de: "203-cm-Kombination Total NoFrost, Klasse A."
    },
    illustration: "fridge",
    sourceUrl: "https://www.bosch-home.com/ch/fr/product/refrigerateurs-et-congelateurs/refrigerateurs-congelateurs/refrigerateur-congelateur-combine-pose-libre/KGN39OCAF"
  },
  {
    id: "cook-vzug-combair-v4000",
    category: "cooking",
    brand: "V-ZUG",
    model: "Combair V4000 7UP",
    priceChf: 3290,
    featured: true,
    offer: false,
    filter: { type: "oven" },
    specs: {
      it: [
        { label: "Tipo", value: "Forno" },
        { label: "Funzioni", value: "EasyCook, sonda 3 punti" },
        { label: "Pulizia", value: "Pirolisi (opzionale)" },
        { label: "Design", value: "Excellence Line" }
      ],
      de: [
        { label: "Typ", value: "Backofen" },
        { label: "Funktionen", value: "EasyCook, 3-Punkt-Fühler" },
        { label: "Reinigung", value: "Pyrolyse (optional)" },
        { label: "Design", value: "Excellence Line" }
      ]
    },
    name: {
      it: "Forno V-ZUG Combair V4000 7UP",
      de: "Backofen V-ZUG Combair V4000 7UP"
    },
    short: {
      it: "Forno Excellence Line con EasyCook e sonda a 3 punti.",
      de: "Excellence-Line-Backofen mit EasyCook und 3-Punkt-Fühler."
    },
    illustration: "oven",
    sourceUrl: "https://www.vzug.com/ch/en/products/kitchen/ovens/ovens/combair-v4000-7up--p2108700001"
  },
  {
    id: "cook-vzug-cooktop-i604",
    category: "cooking",
    brand: "V-ZUG",
    model: "CookTop V4000 I604",
    priceChf: 2490,
    featured: false,
    offer: true,
    filter: { type: "hob" },
    specs: {
      it: [
        { label: "Tipo", value: "Piano cottura a induzione" },
        { label: "Zone", value: "4" },
        { label: "Larghezza tipica", value: "60 cm" },
        { label: "Comandi", value: "Multi-Slider" }
      ],
      de: [
        { label: "Typ", value: "Induktionskochfeld" },
        { label: "Zonen", value: "4" },
        { label: "Typische Breite", value: "60 cm" },
        { label: "Bedienung", value: "Multi-Slider" }
      ]
    },
    name: {
      it: "Piano cottura V-ZUG CookTop V4000 I604",
      de: "Kochfeld V-ZUG CookTop V4000 I604"
    },
    short: {
      it: "Induzione 60 cm con PowerPlus e rilevamento pentole.",
      de: "60-cm-Induktion mit PowerPlus und Topferkennung."
    },
    illustration: "hob",
    sourceUrl: "https://www.vzug.com/ch/en/products/kitchen/cooktops/induction-hobs/cooktop-v4000-i604--p3111500006"
  },
  {
    id: "cook-bosch-pue611bb5e",
    category: "cooking",
    brand: "Bosch",
    model: "Serie 4 PUE611BB5E",
    priceChf: 690,
    featured: false,
    offer: false,
    filter: { type: "hob" },
    specs: {
      it: [
        { label: "Tipo", value: "Piano cottura a induzione" },
        { label: "Zone", value: "4" },
        { label: "Larghezza", value: "60 cm" },
        { label: "Serie", value: "Serie 4" }
      ],
      de: [
        { label: "Typ", value: "Induktionskochfeld" },
        { label: "Zonen", value: "4" },
        { label: "Breite", value: "60 cm" },
        { label: "Serie", value: "Serie 4" }
      ]
    },
    name: {
      it: "Piano cottura Bosch Serie 4 PUE611BB5E",
      de: "Kochfeld Bosch Serie 4 PUE611BB5E"
    },
    short: {
      it: "Induzione 60 cm Serie 4, comandi touch.",
      de: "60-cm-Induktion Serie 4 mit Touch-Bedienung."
    },
    illustration: "hob",
    sourceUrl: "https://media3.bosch-home.com/Documents/specsheet/fr-FR/PUE611BB5E.pdf"
  },
  {
    id: "small-jura-e8",
    category: "small",
    brand: "Jura",
    model: "E8",
    priceChf: 1150,
    featured: true,
    offer: true,
    filter: { type: "coffee" },
    specs: {
      it: [
        { label: "Tipo", value: "Macchina da caffè automatica" },
        { label: "Specialità", value: "27" },
        { label: "Serbatoio acqua", value: "1,9 l" },
        { label: "Macinacaffè", value: "P.A.G.2" }
      ],
      de: [
        { label: "Typ", value: "Kaffeevollautomat" },
        { label: "Spezialitäten", value: "27" },
        { label: "Wassertank", value: "1,9 l" },
        { label: "Mahlwerk", value: "P.A.G.2" }
      ]
    },
    name: {
      it: "Macchina da caffè Jura E8",
      de: "Kaffeevollautomat Jura E8"
    },
    short: {
      it: "Vollautomat con 27 specialità, Hot / Light / Sweet Foam.",
      de: "Vollautomat mit 27 Spezialitäten, Hot / Light / Sweet Foam."
    },
    illustration: "coffee",
    sourceUrl: "https://ch.jura.com/de/produkte-haushalt/vorfuehrgeraete/e8-midnight-silver-sd-s1-15713"
  },
  {
    id: "small-delonghi-magnifica-evo",
    category: "small",
    brand: "De'Longhi",
    model: "Magnifica Evo ECAM 290.81.TB",
    priceChf: 449,
    featured: false,
    offer: false,
    filter: { type: "coffee" },
    specs: {
      it: [
        { label: "Tipo", value: "Macchina da caffè automatica" },
        { label: "Pressione", value: "15 bar" },
        { label: "Serbatoio acqua", value: "1,8 l" },
        { label: "Gruppo infusione", value: "Estraibile lavabile" }
      ],
      de: [
        { label: "Typ", value: "Kaffeevollautomat" },
        { label: "Druck", value: "15 bar" },
        { label: "Wassertank", value: "1,8 l" },
        { label: "Brüheinheit", value: "Herausnehmbar, waschbar" }
      ]
    },
    name: {
      it: "Macchina da caffè De'Longhi Magnifica Evo",
      de: "Kaffeevollautomat De'Longhi Magnifica Evo"
    },
    short: {
      it: "Magnifica Evo con lattecrema e serbatoio 1,8 l.",
      de: "Magnifica Evo mit LatteCrema und 1,8-l-Wassertank."
    },
    illustration: "coffee",
    sourceUrl: "https://www.toppreise.ch/preisvergleich/Vollautomaten/DELONGHI-ECAM-290-81-TB-Magnifica-Evo-p692814"
  },
  {
    id: "small-kitchenaid-5ksm175",
    category: "small",
    brand: "KitchenAid",
    model: "Artisan 5KSM175",
    priceChf: 639,
    featured: false,
    offer: false,
    filter: { type: "mixer" },
    specs: {
      it: [
        { label: "Tipo", value: "Planetaria" },
        { label: "Ciottola", value: "4,7–4,8 l + 3 l" },
        { label: "Velocità", value: "10" },
        { label: "Garanzia", value: "5 anni" }
      ],
      de: [
        { label: "Typ", value: "Küchenmaschine" },
        { label: "Schüssel", value: "4,7–4,8 l + 3 l" },
        { label: "Geschwindigkeiten", value: "10" },
        { label: "Garantie", value: "5 Jahre" }
      ]
    },
    name: {
      it: "Impastatrice KitchenAid Artisan 5KSM175",
      de: "Küchenmaschine KitchenAid Artisan 5KSM175"
    },
    short: {
      it: "Artisan a testa inclinabile, movimento planetario, 10 velocità.",
      de: "Artisan mit neigbarem Kopf, Planetenrührwerk, 10 Geschwindigkeiten."
    },
    illustration: "mixer",
    sourceUrl: "https://www.kitchenaid.ch/fr_CH/robots-patissiers/medium/859701516000/robot-patissier-a-tete-inclinable-47-l-artisan-avec-accessoires-5ksm175-creme"
  }
];
