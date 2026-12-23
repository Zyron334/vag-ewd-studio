# VAG EWD Studio

Aplicație web interactivă în stil **Bimma EWD** pentru explorarea schemelor electrice auto (*Stromlaufplan*) ale grupului VAG (**Volkswagen, Audi, Škoda, SEAT, CUPRA, Porsche, Bentley, Lamborghini**).

## Funcționalități
- **8 mărci VAG** cu modele, generații, coduri de șasiu, platforme (`PQ`, `MQB`, `MQB-Evo`, `MLB`, `MLB-Evo`, `MSB`, `MEB`, `PPE`, `J1`) și motorizări.
- **9 sisteme electrice**: Lighting (Halogen / Bi-Xenon / LED), Engine (TSI / TDI / EV), Power, CAN / OBD-II, HVAC / Climatronic, ABS / ESC, Doors / Comfort, SRS / Cluster, EV / HV (400V / 800V).
- **Vizualizator SVG interactiv** cu culori reale DIN 47002, zoom/pan, fullscreen, export SVG, mod **Dark** și **Print erWin**.
- **Simulare live** a circuitelor (KL 15, lumini, proiectoare ceață, semnalizări, avarii, motor pornit, frână, A/C, încărcare CCS) și simulare de defecte.
- **Tablouri siguranțe SA/SB/SC** cu coduri de culoare ATO/Mini și căutare rapidă.
- **Dicționar DIN** (culori fire, borne, prefixe componente).
- **Import local erWin** (PDF / SVG / PNG) salvat privat în IndexedDB.

## Rulare locală
```bash
npm install
npm run dev
```

## Notă despre date
Schemele oficiale complete per VIN din fabrică (*erWin / ElsaWin*) sunt proprietare și protejate prin drepturi de autor. Aplicația marchează clar diferența dintre referințele cu siguranțe/mufe verificate (ex. VW Golf 7 MQB) și schemele de referință pe platformă. Pentru pini exacți pe VIN, folosiți funcția **Import erWin**.
