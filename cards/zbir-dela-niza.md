---
title: Zbir za deo niza ili tabele, za mnogo pitanja
when: Nad istim brojevima stalno se pita koliko je ukupno od–do (promet između dva datuma, poruke po minutima, visina redova u spisku, zbir u označenom pravougaoniku), a podaci miruju ili se povremeno menjaju.
signals: zbir od do, ukupno za period, promet između datuma, kumulativni zbir, tekući zbir, zbir dela niza, zbir kolone za opseg, zbir pravougaonika, zbir označenih polja, stanje do datuma, položaj reda u dugom spisku, prosek za period, prefix sum, cumulative sum, running total, range sum, range sum query, sum between, partial sums, summed area table, integral image, Fenwick tree, binary indexed tree, segment tree, virtual scroll offset
code: range_sum
problems: 0303, 0304, 0307, 0308
---
**Prvo proveri**
- Jesu li podaci u bazi? Tamo je to `SUM` uz uslov i indeks, a tekući zbir je `SUM(...) OVER (ORDER BY ...)`. Za česta pitanja nad starim danima pomaže tabela dnevnih zbirova.
- Koliko je pitanja? Za jedno ili nekoliko uzmi `iter().sum()` nad isečkom: priprema se isplati tek kad se pita mnogo puta.
- Menjaju li se brojevi posle pripreme? To odlučuje između dva oblika ispod.

**Uzmi**
- podaci miruju, ili se samo dopisuju na kraj: `PrefixSums`. Pitanje je jedno oduzimanje.
- podaci se menjaju između pitanja: `ChangingSums` (Fenwick tree), sa `add`, `set` i `sum`. Ima dva niza dužine ulaza.
- tabela koja miruje, a pita se za pravougaonik: `TableSums`.

Opseg je svuda `od..do`, bez kraja. Kad se pita po datumu, prvo nađi mesta sa `partition_point`, kartica `opseg-u-uredjenom`.

**Drugačije ako**
- niz ima do stotinak brojeva: običan niz i sabiranje, i kad se menja.
- izmene stižu u retkim, velikim grupama: menjaj običan niz, pa posle grupe napravi `PrefixSums` iznova.
- izmena je mnogo više nego pitanja: blokovi od oko √n brojeva, gde izmena dira samo dva broja (zadatak 307).
- traži se **najveći ili najmanji** u delu, a ne zbir: oduzimanje ne radi. Za prozor koji klizi je kartica `maksimum-u-prozoru`, inače segment tree (zadatak 307 i stranica u `data_structures`).
- cela oblast dobija isti dodatak, a čita se jedno mesto: isti Fenwick tree, ali nad razlikama suseda.
- tabela se menja: zbirovi u svakom redu dok je mala, a Fenwick tree u dve ose kad je velika (zadatak 308).
- brojevi stižu kroz vreme i treba samo zbir poslednjih N: drži jedan zbir, dodaj nov i oduzmi onaj koji ispada.

**Zamka:** zbir raste brže od članova, pa `i32` prekorači i kad su svi brojevi mali; ovde je `i64`. Kod `f64` oduzimanje dva velika zbira izgubi cifre, a svaka izmena doda još malo greške, pa novac drži u celim parama. Ako se menja polazni niz, a ne i pripremljeni zbirovi, odgovor je star i ništa ne prijavi grešku. U tabeli se gornji levi ugao oduzme dvaput i mora da se vrati.
