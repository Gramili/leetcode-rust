---
title: Poravnanje dugova sa malo plaćanja
when: Više ljudi ili firmi duguje jedni drugima (zajednički troškovi, međusobne fakture), a treba kratak spisak plaćanja posle kog su svi na nuli.
signals: ko kome duguje, zajednički troškovi, podela računa, podela troškova putovanja, prebijanje dugova, kompenzacija, multilateralna kompenzacija, poravnanje među firmama, saldo po učesniku, ko kome da uplati, settle up, split expenses, split the bill, debt simplification, simplify debts, netting, minimum transactions, who owes whom
code: settle_up
problems: 0465
bench: poravnanje-dugova, poravnanje-tacno
---
**Prvo proveri**
- Iznosi su celi brojevi u najmanjoj jedinici (pare, centi) i u jednoj valuti. Sa `f64` zbir salda skoro nikad nije tačno nula.
- Sme li svako da plati svakome? Ako sme, važna su samo salda, a ne ko je kome prvobitno dugovao. Među firmama to traži saglasnost svih strana.
- Ako su salda već u bazi, prvi korak je običan `GROUP BY` po učesniku.

**Uzmi**
- `balances(zapisi)`, pa `settle(&salda)`: saldo po učesniku, spajanje tačno suprotnih salda, pa najveći dužnik plaća najvećem poveriocu. Najviše n − 1 plaćanja za n učesnika.

**Drugačije ako**
- treba tačno najmanje plaćanja, a učesnika je do dvadesetak: `fewest(&salda)`. Vraća `None` kad ih posle spajanja parova ostane više od 20, pa tada ostani na `settle`. Vreme i memorija se udvostruče sa svakim učesnikom, vidi tabelu.
- plaćanje sme samo između određenih strana (ugovor, država, banka): salda nisu dovoljna, to je najjeftiniji tok kroz mrežu.
- važan je samo ukupan prebačen iznos: svako poravnanje u kom dužnici samo plaćaju, a poverioci samo primaju prebacuje isti iznos, pa je `settle` već najbolje.
- tražiš stavke koje zajedno daju jedan zadat iznos (uplata i više faktura): kartica `izbor-do-zbira`.

**Zamka:** „najveći najvećem“ nije uvek najmanje plaćanja, iako tako izgleda na malim primerima; kad je iznosa malo različitih, a učesnika desetak, često je jedno više. Druga: podela 100 na troje ostavlja paru viška. Dodeli je nekome pri upisu, inače zbir nije nula i `settle` vraća `None`.
