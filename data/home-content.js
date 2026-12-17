/**
 * ============================================================================
 * HOMEPAGE CONTENT — edit this ONE file for all homepage copy (IT + DE).
 *
 * Owner: Swiss Domestica / Romano Dorsa (or website editor)
 *
 * What you can change here:
 *  - hero.title / hero.lead / hero.cta
 *  - featuredProductIds  → product ids from data/products.js shown as “top products”
 *  - news[]              → short news items (detail opens on the same page)
 *  - offerProductIds     → products highlighted as special offers (demo prices)
 *
 * Do NOT put real prices here — product demo prices live in products.js.
 * ============================================================================
 */
window.SD_HOME = {
  /* Product IDs from data/products.js — order = display order */
  featuredProductIds: [
    "dw-bosch-spv6emx09e",
    "wash-vzug-adorawash-v4000",
    "cool-liebherr-cbnsdc765i",
    "small-jura-e8"
  ],

  /* Special-offer strip — must also have offer:true on the product (or we still show them) */
  offerProductIds: [
    "dw-bosch-spv6emx09e",
    "wash-bosch-wgb25606ch",
    "cook-vzug-cooktop-i604",
    "small-jura-e8"
  ],

  hero: {
    it: {
      title: "Elettrodomestici\nper la tua casa\nin montagna.",
      lead: "Valposchiavo e Engadina — catalogo e preventivo su richiesta.",
      cta: "Apri il catalogo"
    },
    de: {
      title: "Hausgeräte\nfür Ihr Zuhause\nin den Bergen.",
      lead: "Valposchiavo und Engadin — Katalog und Offerte auf Anfrage.",
      cta: "Katalog öffnen"
    }
  },

  news: [
    {
      id: "news-service",
      it: {
        title: "Assistenza dopo l’acquisto",
        summary:
          "Il punto di forza è il servizio post-vendita locale: riparazioni e supporto senza lasciarvi soli.",
        body:
          "Secondo le informazioni pubbliche (local.ch / search.ch), SwissDomestica di Romano Dorsa si occupa di riparazione, consulenza e vendita di elettrodomestici, nonché di interventi elettrici generali (concessione limitata art. 15). Il territorio ristretto permette flessibilità e tempi di intervento più rapidi. Dettagli su indirizzo e telefono: vedi OPEN_QUESTIONS.md — in questo mockup restano placeholder."
      },
      de: {
        title: "Service nach dem Kauf",
        summary:
          "Lokaler After-Sales: Reparatur und Unterstützung, damit Sie nicht allein gelassen werden.",
        body:
          "Laut öffentlichen Angaben (local.ch / search.ch) kümmert sich SwissDomestica di Romano Dorsa um Reparatur, Beratung und Verkauf von Hausgeräten sowie um allgemeine Elektroarbeiten (beschränkte Konzession Art. 15). Das engere Einsatzgebiet ermöglicht Flexibilität und schnellere Interventionen. Adresse/Telefon: siehe OPEN_QUESTIONS.md — im Mockup bleiben Platzhalter."
      }
    },
    {
      id: "news-light",
      it: {
        title: "Studio Dorsa: pianificazione della luce",
        summary:
          "Sezione interna dedicata a consulenza e progettazione illuminotecnica.",
        body:
          "Nelle schede pubbliche è descritta una sezione «Studio Dorsa: Pianificazione della luce / Lichtplanung», con consulenza, vendita di apparecchi e sistemi su misura. Progetto in crescita — verificare contenuti ufficiali prima di una pubblicazione reale."
      },
      de: {
        title: "Studio Dorsa: Lichtplanung",
        summary:
          "Interner Bereich für Beratung und lichttechnische Planung.",
        body:
          "Öffentliche Einträge beschreiben den Bereich «Studio Dorsa: Lichtplanung / Light Design» mit Beratung, Leuchtenverkauf und massgeschneiderten Systemen. Vor einer echten Veröffentlichung Inhalte mit dem Betrieb abstimmen."
      }
    },
    {
      id: "news-brands",
      it: {
        title: "Marchi in catalogo (demo)",
        summary:
          "Selezione dimostrativa: V-ZUG, Miele, Bosch, Siemens, Liebherr, Jura e altri.",
        body:
          "I modelli del mockup sono reali (vedi SOURCES.md), ma disponibilità, esposizione e prezzi commerciali vanno confermati con Swiss Domestica. I prezzi mostrati sono solo demo."
      },
      de: {
        title: "Marken im Katalog (Demo)",
        summary:
          "Demo-Auswahl: V-ZUG, Miele, Bosch, Siemens, Liebherr, Jura und weitere.",
        body:
          "Die Modelle im Mockup sind echt (siehe SOURCES.md); Verfügbarkeit, Ausstellung und Handelspreise sind mit Swiss Domestica zu klären. Angezeigte Preise sind nur Demo."
      }
    }
  ]
};
