---
title: Spajanje izmešanih deonica u neprekidan put
when: Deonice (od, do) stižu bez reda, a treba ih nadovezati u jedan put ili u više odvojenih lanaca (etape pošiljke ili putovanja, linije iz crteža ili mape, delovi obrisa).
signals: etape puta bez reda, karte od i do u pravi redosled, nadovezivanje deonica, spajanje linija u poliliniju, delovi obrisa u zatvorenu konturu, putanja plotera ili CNC bez podizanja, istorija prelaza stanja bez vremena, lanac premeštanja pošiljke, eulerian path, reconstruct itinerary, stitch segments, join line segments into polyline, merge linestrings, chain edges, contour from edges, order legs of a trip
code: chain_segments
problems: 0332
---
**Prvo proveri**
- Ima li deonica vreme, redni broj ili id prethodne? Tada je dovoljno sortiranje, a nadovezivanje je samo provera.
- Radi li to već biblioteka ili baza? PostGIS ima `ST_LineMerge`, a većina biblioteka za geometriju sličnu funkciju (nije mereno ovde).
- Jesu li tačke zaista jednake? Koordinate u `f64` prvo zaokruži na ceo broj koraka mreže, pa njih koristi kao ključ.
- Ima li deonica smer? Obe funkcije ispod ga podrazumevaju.

**Uzmi**
- iz svake tačke polazi najviše jedna deonica i u svaku najviše jedna stiže: `separate_chains`. Vraća sve lance i zatvorene krugove, a `None` kad se negde grana.
- kroz istu tačku se prolazi više puta, a sve deonice moraju u jedan put: `one_path`. Vraća `None` kad takav put ne postoji. Kad se put završava tamo gde je i počeo, kreće od prve deonice sa ulaza: ako je polazna tačka poznata, zarotiraj rezultat (`rotate_left`) do deonice koja iz nje polazi. Kad put nije kružan, početak je jedini mogući, pa ga samo uporedi sa poznatim.

**Drugačije ako**
- traži se baš određen redosled među mogućim putevima (najmanji po abecedi): polaske iz svake tačke prvo uredi, zadatak 332.
- deonice nemaju smer: svaka se upiše kod oba kraja, a pri prolasku se označi kao iskorišćena; uslov je da najviše dve tačke imaju neparan broj deonica.
- ne moraju sve deonice da se iskoriste, nego treba stići od jedne tačke do druge: to je najkraći put, kartica `najmanje-koraka` ili `najjeftiniji-put`.
- treba proći kroz svaku **tačku** jednom, a ne kroz svaku deonicu: to je drugi, mnogo teži problem.
- deonice su vremenski termini koji se preklapaju: to je spajanje intervala, a ne nadovezivanje.

**Zamka:** ići redom i uzimati bilo koju slobodnu deonicu ume da uđe u slepu ulicu, a da ostale ostanu neiskorišćene. I kad se u svakoj tački broj dolazaka i polazaka slaže, deonice mogu da budu u dva odvojena kruga; zato se na kraju poredi broj upisanih sa brojem ulaznih. Put često nije jedini: ako je važno kojim se redom zaista išlo, bez vremena se to ne može znati.
