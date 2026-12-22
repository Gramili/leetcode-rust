---
title: Poređenje i uređivanje brojeva verzija
when: Treba uporediti dve verzije oblika 1.10.2 (da li je instalirana dovoljno nova, koja je novija) ili urediti spisak izdanja, build-ova ili revizija.
signals: koja je verzija novija, poređenje verzija, minimalna verzija, da li je instalirana dovoljno nova, sortiranje izdanja, najnovije izdanje, broj build-a, 1.10 manje od 1.9, nadogradnja, version compare, compare version numbers, semver, minimum version, version sort, latest release, natural sort of versions
code: compare_versions
problems: 0165
---
**Prvo proveri**
- Da li su to pravi semver brojevi sa `-beta.1` ili `+build`? Tada uzmi biblioteku `semver` (nije meren ovde), jer ona zna da je `1.0.0-beta` starije od `1.0.0`. Ovde su samo brojevi i tačke.
- Da li verzije dolaze iz baze? Uređivanje teksta tamo daje `1.10` pre `1.9`. Čuvaj delove u posebnim brojčanim kolonama ili kao niz brojeva, pa uređuj po njima.
- Da li je `1.0` isto što i `1`? Ovde jeste: deo koji nedostaje vredi 0. Ako za tebe nije, poredi i broj delova.

**Uzmi**
- jedno ili nekoliko poređenja („da li je instalirana ≥ potrebne“): `compare_versions(a, b)`. Ide kroz bajtove sa dva indeksa i ništa ne pravi.
- dug spisak za uređivanje: `sort_versions`. Svaka verzija se pretvori u ključ (`version_key`, delovi kao brojevi bez nula na kraju) samo jednom, preko `sort_by_cached_key`.
- kratak spisak: `sort_by(|a, b| compare_versions(a, b))`. Ne zauzima memoriju za ključeve, a na malom spisku je brže od pravljenja ključeva.

**Drugačije ako**
- deo verzije je duži od 19 cifara (datum i vreme kao revizija): `version_key` vraća `None`, a `compare_versions` i dalje radi, jer poredi dužinu bez vodećih nula, pa cifre.
- ista verzija se poredi sa mnogo drugih (filtriranje spiska prema minimalnoj): napravi `version_key` granice jednom i poredi ključeve.
- verzije imaju slova u delovima (`2.0a`, `1.2rc1`): to nije ova kartica; treba prirodno uređivanje teksta ili pravila tog projekta.

**Zamka:** poređenje teksta (`"1.10" < "1.9"` je tačno kao tekst). Pretvaranje celog dela u `u32` prekorači kod dugih revizija. Ključ u `sort_by_key` ili `sort_by` se pravi pri svakom poređenju, dakle oko n log n puta umesto n puta. I `"1.0"` i `"1"` moraju da dobiju isti ključ, inače se iste verzije pojave dvaput posle `dedup`.
