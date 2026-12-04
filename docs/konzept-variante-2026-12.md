# Konzept: Startseiten-Variante „Eine Aufgabe“ (Dezember 2026)

Stand 05.12.2026. Zweig `variant-2026-12`, Worktree `C:\dev\web\remindery-site-variant`.
Die Variante liegt unter `/next/` und ändert an der bestehenden Seite nichts (einzige Zugabe außerhalb:
`dogfood/icon.png`). GitHub Pages baut nur `main` – solange der Zweig nicht gemergt ist, ist nichts öffentlich.

Vorschau:
`python -m http.server 8791 --bind 127.0.0.1 --directory C:\dev\web\remindery-site-variant` → http://127.0.0.1:8791/next/
(zum Vergleich die heutige Seite: http://127.0.0.1:8791/)

## 1 · Kritische Analyse der heutigen Startseite

Was gut ist (bleibt): schnell, keine Fremd-Ressourcen, echte Store-Badges, echter Gründer mit Foto,
saubere Barrierefreiheit (Überschriften, Alt-Texte), gutes Fairness-Versprechen.

Was nicht trägt:

| # | Befund | Folge |
|---|---|---|
| 1 | **Die Seite sagt nicht, was Remindery ist.** Der H1 („Wie ein guter Lehrer …“) beschreibt eine Vision (Lern-Coach), die die meisten Apps noch nicht einlösen. | Besucher von außen verstehen in 5 s weder Studio noch Angebot. |
| 2 | **Positionierung passt nicht mehr zum Portfolio.** „Lern-Apps für die Schulzeit“ – live sind aber auch Einkaufsliste, Geburtstagskalender und **Napfmaß** (Hundefutter); Geldgeschenke falten, Grandi (60+) und AEVO Trainer (Erwachsene) kommen. | Jede neue Nicht-Lern-App wirkt wie ein Fremdkörper; die Familien-Apps stehen heute als Anhang „Zwei Apps für den Alltag“. |
| 3 | **Napfmaß fehlt ganz** – live bei Google Play seit 23.11.2026, auf remindery.de nicht zu finden. | Verschenkte Auffindbarkeit und Querverweise. |
| 4 | **Kein Preis vor dem Store-Klick.** Das Fairness-Versprechen ist abstrakt; was gratis ist und was es danach kostet, steht nur auf den Unterseiten. | Die wichtigste Frage vor dem Download bleibt offen; das stärkste Unterscheidungsmerkmal bleibt unsichtbar. |
| 5 | **Ubo-Bühne** dominiert die Startseite, obwohl Ubo (laut Kennzahlen) die wenigsten Käufe und die höchsten laufenden Kosten hat. | Erste Bühne geht an die schwächste Conversion. |
| 6 | **Zahlen ohne Beleg im Text**: „+800 % Downloads ggü. Vormonat“ und „0 % Crash Rate“ sind Momentaufnahmen, die veralten und von außen nicht prüfbar sind. | Wirkt nach Startup-Pitch statt nach Vertrauen. |
| 7 | **Versprechen gilt nur für „Lern-Apps“** und ist nicht für jede App wahr (Ubo hat ein optionales Abo, die Einkaufsliste einen Werbebanner). | Wer genau liest, findet den Widerspruch selbst. |
| 8 | **Keine Führung zwischen verwandten Apps.** Wer wegen der Uhr kommt, sieht nicht, dass Kalender lernen das natürliche Nächste ist. | Cross-Sell (laut Strategie „zweites Kind, nächstes Schuljahr“) findet nicht statt. |

## 2 · Positionierung – Empfehlung mit Vor- und Nachteilen

**Achtung, das ist eine grundlegende Änderung:** Am 27.10.2026 hat der PO entschieden, die Marke sei
„Lernen für die Schulzeit“, Erwachsenen-Werkzeuge gehören nicht dazu
(`hq/ventures/remindery/purpose-vision-strategie.md`). Der Brief zu dieser Variante sagt ausdrücklich das
Gegenteil („keine reine Lern-App-Marke“). Seitdem sind Napfmaß, Geldgeschenke falten, Grandi und AEVO
Trainer entstanden – die Wirklichkeit ist dem Brief schon gefolgt.

**Meine Empfehlung: Remindery = Herausgeber kleiner Apps mit genau einer Aufgabe. Lernen bleibt der größte
Bereich, ist aber nicht die Marke.** Die Marke verspricht eine *Art*, Apps zu machen, keine Zielgruppe.

| | Offen („eine Aufgabe“) – empfohlen | Lern-Marke (Stand 27.10.) |
|---|---|---|
| Passt zum Portfolio | Ja, jede künftige App hat einen Platz | Nein, 3 von 10 Apps live passen heute nicht |
| Vertrauen bei Eltern | Etwas schwächer: „Hundefutter neben Leselernen“ wirkt weniger spezialisiert | Stärker, klarer Expertenstatus |
| Cross-Sell | Breiter (Familie kauft für Kind, Hund, Einkauf) | Tiefer (Kind wächst durch die Reihe) |
| SEO | Neutral – Auffindbarkeit kommt ohnehin über jede App-Seite und ihr Titelwort, nicht über die Marke | Neutral |
| Coach-Vision | Bleibt möglich – als eigene Produktlinie unter Remindery (so schon im Strategiepapier für Stufe 3 vorgesehen) | Trägt die ganze Marke |

Abfederung des Nachteils: Die Startseite **gruppiert nach Lebensbereich**, Schule & Lernen zuerst und am
größten. Eltern sehen zuerst „ihre“ Apps; die übrigen Bereiche lesen sich als Beleg, dass das Versprechen
überall gilt.

## 3 · Markenbotschaft

- **Claim / H1:** „Eine Aufgabe. Eine App, die sie löst.“
  Abgeleitet aus „Eine Aufgabe. Eine gute Lösung.“ – „Lösung“ ist ein Prospektwort; „eine App, die sie löst“
  ist konkreter und sagt nebenbei, dass hier Apps verkauft werden.
- **Versprechen (Unterzeile):** „Remindery macht kleine Apps für Schule, Familie und Alltag. Jede kann genau
  eine Sache – und begleitet dich Schritt für Schritt, bis sie erledigt ist.“
- **Fairness in drei Wörtern:** „Erst ausprobieren. Einmal bezahlen. Fertig.“
- „Kleine Apps. Große Hilfe.“ verworfen: eingängig, aber austauschbar (wird vielfach verwendet) und sagt
  nichts über Preis oder Haltung.

## 4 · Seitenstruktur (`/next/`)

1. **Kopf** – Marke, Navigation (Apps · So bezahlst du · Studio · Lernmaterial).
2. **Hero** – H1, Versprechen, zwei Knöpfe („Passende App finden“, „So bezahlst du“), drei belegbare Fakten:
   *10 Apps live* · *bei Google Play, Amazon und im App Store* · *jede zuerst gratis testen*.
   Bild: die echten App-Icons als Raster, kein Stockfoto, keine KI-Illustration.
3. **App-Finder + Übersicht** – Filter „Wofür suchst du eine App?“ (Alle · Schule & Lernen · Familie &
   Alltag · Hund). Einheitliche Karten: Store-Grafik, Für wen, Name, ein Satz Nutzen, **Preiszeile
   („Gratis: … · danach einmalig X €“)**, Store-Badges, „Passt dazu“-Verweis auf die verwandte App.
4. **Philosophie** – drei Sätze: Eine Aufgabe · Schritt für Schritt · Fertig heißt fertig.
5. **So bezahlst du** – drei Schritte (laden → ausprobieren → einmal freischalten) und **„Offen gesagt“**:
   die zwei Ausnahmen (Ubo-Abo optional, Einkaufsliste mit abschaltbarem Banner) stehen ausdrücklich da.
6. **Studio** – Gründer, Foto, AI-first in zwei Sätzen als Hintergrundgeschichte, Links zu Über uns/Methode.
7. **Fragen vor dem Download** – Kosten, Konto, Werbung, Daten, Geräte, wer dahintersteht (aufklappbar).
8. **Fuß** – Kontakt (hello@remindery.de), Impressum, Datenschutz, alle Apps, Lernmaterial.

## 5 · Designrichtung

- **Basis bleibt erkennbar:** warmes Papierweiß, Terrakotta-Akzent, Serifen-Überschriften, Systemschriften
  (keine Webfonts → schnell und ohne Dritte). Kein Bruch mit den App-Unterseiten.
- **Neu:** ruhigere, größere Typo-Hierarchie, mehr Weißraum, ein einheitliches Kartensystem (gleiches
  Bildformat 1024:500 = die Store-Grafik jeder App), Preiszeile als eigenes, hervorgehobenes Element.
- Bewegung nur als Hover-Anhebung und Fokus-Ring; `prefers-reduced-motion` respektiert. Dunkelmodus.
- Mobile-first: einspaltig, Filter als waagerecht wischbare Chips, Badges 40 px hoch, Tippziele ≥ 44 px.

## 6 · Conversion – was ein Besucher vor dem Store-Klick braucht

| Frage | Antwort auf der Variante |
|---|---|
| Ist das die richtige App für *mein* Problem? | Filter nach Bereich, „Für wen“ (Klasse/Alter), ein Satz Nutzen |
| Was kostet es? | Preiszeile auf jeder Karte + Abschnitt „So bezahlst du“ |
| Muss ich etwas riskieren? | „Gratis testen“ mit konkretem Umfang (z. B. „104 Rätsel“) |
| Wer steckt dahinter? | Name, Foto, Ort, Impressum, Kontakt-Mail |
| Was passiert mit meinen Daten? | FAQ + Fairness-Abschnitt, verlinkt auf Datenschutz je App |
| Gibt es das für mein Gerät? | Badges je Store, nur wo die App wirklich live ist |

**Erwartete Wirkung (Hypothesen, nicht gemessen):** höhere Klickrate Startseite → Store, weil Preis und
Gratisumfang die Unsicherheit vor dem Klick senken; weniger Absprünge bei Nicht-Eltern (Hund, Haushalt);
mehr Klicks auf zweite Apps über „Passt dazu“. **Messbar machen:** die Seite hat bewusst kein Tracking.
Messung daher über Play Console → *Store listing acquisitions* nach Quelle „Third-party referrers“
(remindery.de) vier Wochen vor und nach dem Wechsel; Amazon/Apple analog, soweit verfügbar.

## 7 · SEO

- Startseite: `title` „Remindery – kleine Apps für Schule, Familie und Alltag“, eine H1, strukturierte Daten
  `Organization` + `ItemList` aus `MobileApplication` (Name, Betriebssystem, Kategorie, Preis des
  Einstiegs = 0). **Keine** `aggregateRating`, keine erfundenen Zahlen.
- Ranking kommt über die **App-Unterseiten** mit ihrem Titelwort (Lehre aus `brand-learnings.md`:
  Kategorie-Wort schlägt Marke). Die Startseite verteilt Linkkraft über Karten, „Passt dazu“ und Fuß.
- Suchbegriffe je App (Kandidaten – **unbestätigt, Volumen mit dem Keyword-Planer prüfen**,
  `hq/operations/keyword-planner/`):

| App | Hauptbegriff | Longtail |
|---|---|---|
| Silben Lesen | silben lesen app | lesen lernen app 1. klasse, silbenmethode |
| Uhr lesen lernen | uhr lesen lernen app | uhrzeit lernen kinder, uhr lernen 2. klasse |
| Einmaleins | einmaleins app | 1x1 lernen app, einmaleins üben kinder |
| Kalender lernen | wochentage lernen kinder | monate lernen app, kalender lernen vorschule |
| Rätselheft | rätselheft 1. klasse | rätsel app kinder ohne werbung |
| Fahrradprüfung | fahrradprüfung üben | fahrradprüfung 4. klasse app, radfahrprüfung fragen |
| Ubo | vokabeltrainer app foto | vokabeln abfotografieren, vokabeltrainer latein |
| Einkaufsliste | einkaufsliste app teilen | gemeinsame einkaufsliste ohne anmeldung |
| Geburtstagskalender | geburtstagskalender app | geburtstagskalender ohne werbung |
| Napfmaß | hundefutter rechner | futtermenge hund berechnen, welpe futtermenge |

- **Nächster SEO-Schritt (nicht in dieser Variante):** eine eigene Unterseite `/dogfood/` für Napfmaß
  („Hundefutter-Rechner“) – heute führt die Karte direkt zu Google Play.

## 8 · Was die Variante bewusst nicht tut

- Kein Umbau der App-Unterseiten, keine englische Fassung (folgt, wenn die Richtung gewählt ist).
- Keine Apps, die nicht live sind (Geldgeschenke falten ist in Prüfung, Grandi/AEVO/Gute-Nacht noch nicht im
  Store) – die Bereiche sind so angelegt, dass sie ohne Umbau dazukommen.
- Kein Tracking, keine Webfonts, keine Animationen über Hover/Fokus hinaus.

## 9 · Offene Entscheidungen für den PO

1. **Positionierung offen statt Lern-Marke?** (Abschnitt 2) – davon hängt alles andere ab.
2. **H1** „Eine Aufgabe. Eine App, die sie löst.“ – oder doch „Eine Aufgabe. Eine gute Lösung.“?
3. **Go-live-Weg:** (a) Variante ersetzt nach Go die Startseite `/` (dann EN-Fassung nachziehen, Sitemap,
   `google-site-verification` mitnehmen!) oder (b) zuerst als `/next/` (noindex) online stellen und zeigen.

## Änderungsprotokoll

- 05.12.2026 – Analyse, Konzept, Umsetzung `/next/index.html` + `/next/next.css` + `/next/next.js`,
  Store-Grafiken als WebP unter `/next/img/`, `dogfood/icon.png` (aus `apps/dog-food`, Icon v10).
