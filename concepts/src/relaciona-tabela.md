---
title: Relational table
serbian: Relaciona tabela
summary: Skup redova istog oblika, bez redosleda; veza između dve tabele je jednaka vrednost, a ne pokazivač.
related: baze-podataka, spajanje-tabela, podupit, samospajanje, hes-tabela
---
## Ideja

Tabela ima zadate kolone, svaku sa imenom i tipom, i bilo koliko redova. Jedan red je jedna činjenica: „osoba 2 se zove Bob Stojic“. U Rustu bi to bio `struct`, a tabela skup takvih vrednosti.

Dve osobine je razlikuju od niza struktura. **Redosleda nema**: pitanje „koji je treći red“ nema odgovor dok se ne kaže po čemu se uređuje. A **veza ka drugoj tabeli nije pokazivač**, nego obična vrednost koja stoji na oba mesta.

## Ključ

**Primarni ključ** je kolona, ili više njih, čija se vrednost ne ponavlja i nije `NULL`. Po njemu se red prepoznaje. Baza sama odbija red koji bi ga ponovio.

**Strani ključ** je kolona u kojoj stoji tuđ primarni ključ. `Address.personId` kaže čija je adresa:

```niz
Person: | 1:Ana 2:Bob 3:Mila
Address.personId: | [2]:Nis (4):Split [3]:Rim
```

Broj 4 nema para u `Person`. Baza to dozvoljava, osim ako je strani ključ proglašen kao ograničenje (`FOREIGN KEY`). Tada takav red ne može ni da se upiše.

## Šta znači jedinstveno

Za svaku kolonu koja se koristi za spajanje vredi pitati: da li se ponavlja? Od toga zavisi koliko redova izlazi.

```sql
CREATE TABLE Address (
  addressId INTEGER PRIMARY KEY,  -- ne ponavlja se
  personId INTEGER,               -- ništa ne obećava
  city TEXT
);
INSERT INTO Address VALUES (1, 2, 'Nis'), (2, 2, 'Beograd');

SELECT COUNT(*), COUNT(DISTINCT personId) FROM Address;  -- 2, 1
```

Jedinstven je `addressId`, pa osoba 2 sme da ima dve adrese. Upit koji računa sa jednom adresom po osobi ovde ili dobija dva reda, ili prijavi grešku. Ako pravilo „jedna adresa po osobi“ važi u stvarnosti, treba ga zapisati: `UNIQUE (personId)`. Inače važi samo dok neko ne unese drugu. O tome govori scena [Podupit po redu](problem:0175#podupit).

## Zašto više tabela, a ne jedna

Adresa bi mogla da stoji u tabeli osoba, kao još dve kolone. Dok osoba ima tačno jednu adresu, to je i jednostavnije. Posebna tabela ima prednost kad:

- adresa **može da nedostaje** ili ih ima **više**;
- istu činjenicu inače pominje mnogo redova. Naziv odeljenja upisan kod svakog zaposlenog mora pri promeni da se ispravi svuda, i jednog dana neće biti.

Cena je što se za prikaz tabele ponovo [spajaju](pojam:spajanje-tabela). Rezultat spajanja je opet tabela, pa može da se filtrira, grupiše i spaja dalje.

## Kako je složena ispod

Redovi se na disku čuvaju u stranicama. Bez pomoći, svako pitanje je čitanje svih redova, O(n). Pomoć je **indeks**, uređeno stablo po nekoj koloni, u kom se vrednost nalazi u O(log n) koraka. Primarni ključ ga ima uvek; za ostale kolone se pravi po potrebi.

Uređen indeks pomaže i kad se ne traži tačna vrednost: najveća plata je na njegovom kraju, pa `MAX` ne mora da čita ostalo. Scena [MAX ispod MAX](problem:0176#max_ispod_max) radi bez indeksa, a tekst uz nju kaže šta se sa njim menja.

## Tabela kao rezultat

I odgovor na upit je tabela, čak i kad je to jedan broj. Zato postoje dva različita „ništa“: tabela bez redova, i tabela sa jednim redom u kom je [NULL](pojam:null-u-sql). Zadaci [176](problem:0176#zadatak) i [177](problem:0177#zadatak) traže drugu.

## Zamke

- **Oslanjanje na redosled upisa.** `SELECT` bez `ORDER BY` sme da vrati redove bilo kojim redom.
- **Jednaki redovi.** Tabela bez ključa može da ima dva potpuno ista reda, i tada nema načina da se obriše samo jedan po vrednosti.
- **Ključ sa značenjem.** Matični broj ili e-adresa kao primarni ključ deluju zgodno, dok se ne promene ili isprave. Običan broj nema taj problem.
- **`id` nije redni broj.** Posle brisanja ostaju rupe, pa „sledeći red“ nije `id + 1`. To je bitno kad se traže [susedni redovi](pojam:susedni-redovi).
