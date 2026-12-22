---
title: Prvih k po grupi
when: Iz svake grupe treba samo najbolji, najnoviji ili prvih k zapisa (poslednja porudžbina svakog kupca, tri najprodavanija proizvoda po kategoriji, deset najsporijih zahteva po servisu).
signals: prvih k po grupi, najbolji po grupi, poslednji po kupcu, najnovija verzija svakog paketa, najnoviji zapis za svaki id, poslednje stanje uređaja, tri najprodavanija po kategoriji, najviša plata po odeljenju, najsporiji zahtevi po servisu, top po kategoriji, top n per group, greatest n per group, latest per customer, latest record per key, last event per device, max per group, best per category, row_number partition by, arg max by key, distinct on
code: top_per_group
problems: 0184, 0185
---
**Prvo proveri**
- Jesu li podaci u bazi? Onda to radi upit. Za k = 1: `GROUP BY` sa `MAX`, pa spoj nazad na tabelu (zadatak 184). Za k > 1: prozorska funkcija sa `PARTITION BY`, pa uslov na rang u spoljnom upitu (zadatak 185).
- Treba li ceo zapis, ili samo najveća vrednost? Za samu vrednost je dovoljna mapa ključ → maksimum.
- Šta biva sa jednakima? Odluči pre pisanja: tačno k zapisa, ili svi koji dele k najboljih vrednosti. To su dva različita poziva.

**Uzmi**
- k = 1: `best_per_group`. Jedan prolaz i mapa ključ → najbolji zapis, O(n). Za najnoviji zapis rang je vreme.
- k > 1, ulaz je tok ili grupa ima malo: `top_per_group`. Za svaku grupu gomila od k, O(n log k), a u memoriji najviše k zapisa po grupi.

**Drugačije ako**
- svi zapisi su već u memoriji i smeju da se preurede, a grupa ima mnogo ili je ulaz mali: `top_in_place`. Uredi po (grupa, rang), pa uzmi početak svake grupe. Grupe izlaze uređene po ključu. Kad je grupa malo, a zapisa mnogo, gomila je brža, jer većina zapisa nikad ne uđe u nju.
- broje se različite vrednosti, pa svi sa istom vrednošću ulaze zajedno (tri najveće **plate**, ma koliko ljudi ih primalo): `top_distinct_in_place`, isto što i `DENSE_RANK() <= k`.
- traže se najmanji ili najstariji: isti pozivi, a rang je `std::cmp::Reverse(vrednost)`.
- nema grupa, traži se prvih k od svega: kartica „K-ti najveći element“.
- zapisi već stižu uređeni po grupi i rangu: samo `chunk_by` i prvih k, bez ičega drugog.

**Zamka:** „prva tri“ ima tri značenja. Za plate 90, 85, 85, 70 tri zapisa su 90, 85, 85, a tri različite plate vraćaju sva četiri. Greška se ne vidi dok nema jednakih vrednosti. Kod jednakih ovde prednost ima zapis koji je ranije u ulazu; ako to nije svejedno, dodaj u rang još jedno polje (na primer id). Redosled grupa iz `HashMap` je svaki put drugačiji. `f64` nije `Ord`, pa za decimalne vrednosti uzmi ceo broj (cena u parama) ili omotač sa `total_cmp`.
