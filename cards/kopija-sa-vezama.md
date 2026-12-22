---
title: Kopija zapisa sa vezama među njima
when: Duplira se skup povezanih zapisa (projekat sa zadacima i zavisnostima, dokument sa unakrsnim vezama, redovi sa stranim ključevima), a veze u kopiji moraju da vode na kopije.
signals: duboka kopija, dupliraj projekat, kopiraj sa svim vezama, klon, novi id za kopije, strani ključevi u kopiji, unakrsne veze, šablon projekta, kopija grafa, veze vode na original, deep copy, clone graph, duplicate with references, remap ids, copy subgraph, foreign keys, template instantiation, cyclic references
code: copy_with_links
problems: 0133, 0138
---
**Prvo proveri**
- Jesu li veze indeksi u jedan `Vec` (ili ključevi lokalni za taj skup)? Tada je `clone()` cele strukture već ispravna kopija i ništa od ovoga ne treba.
- Jesu li zapisi u bazi? Kopiraj ih u transakciji: `INSERT ... SELECT` sa privremenom tabelom parova (stari id, novi id), pa ažuriraj strane ključeve preko nje.
- Koje veze vode **van** skupa koji se kopira (vlasnik, kategorija)? One ostaju na originalu; odluči to unapred.

**Uzmi**
- `duplicate`: dva prolaza. Prvo svaki zapis dobije novi ključ (mapa stari → novi), pa se tek onda prevode sve veze kroz mapu. Redosled zapisa i krugovi u vezama nisu važni.
- zapisi su u nizu, a veze su indeksi u isti niz, i kopija ide u isti niz: `duplicate_indexed`, novi indeks je stari plus pomak, bez mape.

**Drugačije ako**
- ključevi su mali uzastopni brojevi: niz umesto mape (zadatak 133).
- skup je mali (do oko hiljadu zapisa): uređen niz parova (stari, novi) i binarna pretraga je brži od `HashMap`. Za velike skupove je sporiji, pa tada ostaje mapa.
- struktura je u `Rc<RefCell<_>>` čvorovima (graf objekata): mapa po adresi (`Rc::as_ptr`), uz istu ideju od dva prolaza; krugovi `Rc` ne nestaju sami, pa ih raskini ili koristi `Weak` (zadaci 133 i 138).
- lista sa jednom dodatnom vezom, uz O(1) dodatne memorije: preplitanje kopija iza originala, pa razdvajanje (zadatak 138). Retko vredi van takvog ograničenja.

**Zamka:** plitka kopija (`Rc::clone`, kopiran id) ostavlja vezu na originalu, i greška se vidi tek kad se original izmeni. Kod kopiranja u jednom prolazu, novi zapis mora u mapu **pre** obrade njegovih veza, inače krug vrti kopiranje u beskraj. Rekurzivno kopiranje dugog lanca prepuni stack.
