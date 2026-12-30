---
title: Stablo iz teksta sa uvlačenjem
when: Redovi nose samo dubinu (uvlačenje, nivo naslova, kolona „nivo“), a treba roditelj svakog reda, pun put ili ugnježden ispis.
signals: uvlačenje, uvučen tekst, tabulatori na početku reda, spisak sa podstavkama, sadržaj dokumenta, naslovi h1 h2 h3, table of contents, sastavnica sa nivoima, kolona nivo, ispis foldera, pun put iz uvučenog spiska, roditelj iz dubine, indentation, indented text, outline, nested list from flat levels, headings to tree, bill of materials level, depth to parent, level column
code: indented
problems: 0388
---
**Prvo proveri**
- Je li to poznat format? YAML, Markdown i HTML čita gotova biblioteka; naslove uzmi iz nje, pa ovde samo poveži nivoe.
- Ima li red već `parent_id`? Tada ovo ne treba: kartica `stablo`.
- Jesu li redovi još u početnom redosledu? Dubina bez redosleda ne kaže ko je kome roditelj. Iz baze ih čitaj uz `ORDER BY` po rednom broju.

**Uzmi**
- `parents`: jedan prolaz koji pamti poslednji red na svakoj dubini, a vraća roditelja za svaki red. Preskočen nivo je greška sa indeksom reda, pa korisniku može da se kaže gde je.

**Drugačije ako**
- preskočen nivo je dozvoljen (h3 odmah ispod h1), ili se zna samo broj razmaka, a ne i nivo: `parents_by_width`. Roditelj je najbliži raniji red sa manjom širinom. Ne prijavljuje ništa, pa pogrešno uvučen red tiho dobije nekog roditelja.
- treba dalje raditi sa stablom: roditelj je u ulazu uvek pre deteta, pa je za zbir naviše dovoljan prolaz otpozadi (prvo proveri da red grupe već ne nosi svoj međuzbir, inače se sve sabere dvaput), a za vrednost koja se nosi naniže prolaz od početka. Sve ispod jednog reda je neprekidan blok: redovi posle njega dok im je dubina veća, pa se za otvaranje i zatvaranje grupe pamti samo kraj bloka. Za ostalo pogledaj karticu `stablo`.
- treba pun put svakog reda: niz imena, `truncate(dubina)`, pa `push(ime)`. Ceo tekst spoji samo za redove koji se koriste.
- treba samo dužina puta ili neki zbir naniže: umesto imena po dubini čuvaj broj (zadatak 388).

**Šta provera ne hvata:** `parents` prijavljuje samo red koji je više od jednog nivoa dublji od prethodnog. Pogrešno uvučen red iza dubljeg reda prolazi i dobije pogrešnog roditelja, pa sumnjive redove i dalje mora da pogleda čovek. Vraća se prva greška; za spisak svih sam uporedi dubinu svakog reda sa prethodnim.

**Zamka:** zastareo red iz zatvorene grane. Kad se niz po dubini ne skrati pri povratku, red koji preskače nivo dobije roditelja iz tuđe grane, bez ikakve greške. Pazi i na mešavinu tabulatora i razmaka, na `\r` na kraju reda, na prazne redove (preskoči ih pre računanja), i na `trim()`, koji skida i razmake iz samog imena.
