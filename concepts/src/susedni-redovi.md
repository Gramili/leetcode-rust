---
title: Adjacent rows
serbian: Susedni redovi
summary: Poređenje reda sa prethodnim ili sledećim, gde „sledeći“ postoji tek kad se zada redosled.
related: prozorska-funkcija, rangiranje, samospajanje, grupisanje-uzastopnih, null-u-sql, baze-podataka, klizni-prozor
---
## Čemu služi

Dnevnici, merenja i cene se čitaju redom. Pitanja su zato često o susedima: da li je danas toplije nego juče, koliko je prošlo od prethodne prijave, da li se ista greška javila tri puta zaredom.

Nad nizom je to `a[i]` i `a[i + 1]`. U tabeli nema mesta `i`: ona je skup redova **bez redosleda**. Sused nastaje tek kad se kaže po čemu se redovi ređaju.

Primeri rade nad tabelom `Logs`. Red sa `id = 7` je obrisan:

| id | num |
|---|---|
| 4 | 7 |
| 5 | 5 |
| 6 | 5 |
| 8 | 5 |

## LAG i LEAD

`LAG(x, k)` donosi vrednost iz reda koji je k mesta **pre**, a `LEAD(x, k)` iz reda k mesta **posle**. Bez broja, k je 1.

```sql
SELECT id, num,
  LAG(num)  OVER (ORDER BY id) AS pre,
  LEAD(num) OVER (ORDER BY id) AS posle
FROM Logs
ORDER BY id;
-- 4 7 NULL 5
-- 5 5 7    5
-- 6 5 5    5
-- 8 5 5    NULL
```

Posle toga su obe vrednosti u istom redu, pa se porede kao i bilo koje dve kolone. U tome je cela zamisao: pitanje o više redova se pretvori u pitanje o jednom. Na delu je u zadatku [Consecutive Numbers](problem:0180#prozor), a sa datumima u zadatku [Rising Temperature](problem:0197#lag).

## Sledeći red nije isto što i id + 1

Pre prozorskih funkcija sused se tražio spojem tabele sa samom sobom ([samospajanje](pojam:samospajanje)):

```sql
SELECT a.id, b.id AS sledeci
FROM Logs AS a
JOIN Logs AS b ON b.id = a.id + 1
ORDER BY a.id;
-- 4 5
-- 5 6
```

Par 6 i 8 nedostaje, iako su to susedni redovi. Uslov je pitao za **vrednost** 7, a ne za sledeći red.

```niz
po redovima | 4 5 [6] -> [8]
po vrednosti | 4 5 [6] (7?) ~8
```

Nijedno od ta dva čitanja nije uvek pravo. Autoinkrement nema značenje, pa obrisan red ne treba da prekine niz. Ali ako je kolona datum, preskočen dan je važan: „dva dana zaredom“ nije isto što i „dva merenja zaredom“. Tada se uz `LAG` proverava i razlika datuma.

## Niz bilo koje dužine

`LEAD` gleda unapred zadat broj redova. Kad je dužina velika ili nepoznata, koristi se postupak poznat kao **gaps and islands**: svaki neprekidan niz dobije oznaku, pa se grupiše po njoj.

Oznaka je razlika dva redna broja: mesta u celoj tabeli i mesta među istim vrednostima. Ta razlika kaže koliko redova iznad nosi neku **drugu** vrednost. Unutar niza se zato ne menja, a posle svakog prekida poraste.

```niz
num | 7 5 7 7 5 5 5 5
mesto u tabeli | 1 2 3 4 5 6 7 8
koji put taj broj | 1 1 2 3 2 3 4 5
razlika | 0 (1) (1) (1) {3} {3} {3} {3}
```

Razlika 1 se javlja i kod petice i kod sedmica, pa se grupiše po paru (broj, razlika), a ne samo po razlici.

```sql
WITH numbered AS (
  SELECT id, num,
    ROW_NUMBER() OVER (ORDER BY id) AS place,
    ROW_NUMBER() OVER (PARTITION BY num ORDER BY id) AS nth
  FROM Logs
)
SELECT num, MIN(id) AS od, MAX(id) AS do_id, COUNT(*) AS redova
FROM numbered
GROUP BY num, place - nth
ORDER BY od;
-- 7 4 4 1
-- 5 5 8 3
```

Isti upit daje i početak, i kraj, i dužinu. Korak po korak: [Ostrva](problem:0180#ostrva). Nad nizom u memoriji je to [grupisanje uzastopnih](pojam:grupisanje-uzastopnih), gde je dovoljan jedan prolaz i poređenje sa prethodnim.

## Složenost

`LAG` i `LEAD` traže da se redovi urede, O(n log n), pa jedan prolaz. Ako postoji ključ ili indeks po koloni iz `ORDER BY`, baza redove može da čita već uređene. Spoj po `id + 1` uz indeks radi jedno traženje po redu, ukupno O(n log n). Podupit koji za svaki red traži „najveći manji id“ je uz indeks isto toliko, a bez njega O(n²).

## Zamke

- **Krajevi su `NULL`.** Prvi red nema prethodni, a poslednji nema sledeći. Poređenje sa [NULL](pojam:null-u-sql) nije tačno, pa takav red ispadne iz `WHERE`. To je obično dobro, ali pri računanju razlike cela razlika postane `NULL`. Treći argument daje zamenu: `LAG(num, 1, 0)`.
- **Bez `PARTITION BY` se mešaju grupe.** Kod više korisnika u istoj tabeli, prethodni red je možda tuđ. Treba `PARTITION BY korisnik ORDER BY vreme`.
- **Redosled koji nije jednoznačan.** Ako dva reda imaju isto vreme, nije određeno koji je prvi. Dodaj `id` kao drugu kolonu.
- **Uslov u `WHERE` istog upita.** Prozor se računa kasnije, pa se filtrira u spoljnom upitu. A redovi izbačeni pre prozora više nisu ničiji susedi.
- **Niz od tri traži dva suseda.** Jedno poređenje nalazi samo parove.

## Kada ne pomaže

Kad se ne pita za susedni red, nego za **neki** raniji koji ispunjava uslov, na primer za poslednju uspešnu prijavu pre ove. Broj mesta unazad tada nije poznat, pa `LAG` ne ume da ga nađe; treba spoj ili podupit. Za prosek ili zbir poslednjih nekoliko redova služi okvir [prozorske funkcije](pojam:prozorska-funkcija), što je isto što i [klizni prozor](pojam:klizni-prozor) nad nizom.
