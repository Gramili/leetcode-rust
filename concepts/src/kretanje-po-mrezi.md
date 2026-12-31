---
title: Grid traversal
serbian: Kretanje po mreži
summary: Zadaci u kojima se ide sa polja na susedno polje tabele: koliko ima puteva, koji je najjeftiniji, dokle se stiže.
related: matrica, dinamicko-programiranje, jedan-red-tabele, binomni-koeficijenti, dajkstrin-algoritam, pretraga-u-sirinu, vracanje-unazad, pretraga-u-dubinu, preplitanje, pretraga-iz-vise-izvora
---
## O čemu je reč

Data je tabela, i sa svakog polja se može preći na neko od susednih. Pitanja su uvek slična:

- **Koliko** ima različitih puteva od jednog ugla do drugog?
- Koji put je **najjeftiniji**, ako svako polje ima cenu?
- **Da li** se do cilja uopšte može stići, i za koliko koraka?

Pre izbora postupka treba odgovoriti na jedno: **u kojim smerovima se sme ići?** Od toga zavisi skoro sve.

## Samo udesno i nadole

Ovde nazad nema, pa nijedan put ne može da se vrti u krug. Zato postoji redosled u kom su svi prethodnici nekog polja obrađeni pre njega: red po red, sleva nadesno. Rešenje je tada obična petlja.

U polje (r, c) se stiže samo iz (r − 1, c) i iz (r, c − 1). Sve ostalo je pitanje šta se sa ta dva odgovora radi:

| Pitanje | Pravilo za polje | Na ivici, gde suseda nema |
|---|---|---|
| Broj puteva | gornji + levi | 0 |
| Najmanji zbir cena | min(gornji, levi) + cena | beskonačno |
| Da li je dostižno | gornji ili levi | ne |

```rust
/// Spaja dva suseda po zadatom pravilu; `outside` važi van tabele.
fn fill(
    cost: &[Vec<i64>],
    outside: i64,
    start: i64,
    rule: fn(i64, i64, i64) -> i64,
) -> i64 {
    let mut row = vec![outside; cost[0].len()];
    row[0] = start; // ulaz u tabelu, iznad prvog polja
    for line in cost {
        let mut left = outside;
        for (above, &here) in row.iter_mut().zip(line) {
            left = rule(*above, left, here);
            *above = left;
        }
    }
    row[row.len() - 1]
}

let grid = vec![vec![1, 3, 1], vec![1, 5, 1], vec![4, 2, 1]];
let paths = fill(&grid, 0, 1, |up, left, _| up + left);
let cheapest = fill(&grid, i64::MAX, 0, |up, left, cost| up.min(left) + cost);
assert_eq!((paths, cheapest), (6, 7));
```

Ista petlja, dva zadatka. Broj puteva je [Unique Paths](problem:0062#jedan_red), a najmanji zbir [Minimum Path Sum](problem:0064#jedan_red). Zašto je dovoljan jedan red piše na stranici [Jedan red tabele](pojam:jedan-red-tabele).

## Vrednost van tabele

Poslednja kolona u tabeli iznad je mesto gde se najviše greši. Polje koje ne postoji mora da dobije vrednost koja **ništa ne menja**: nulu kad se sabira, a beskonačno kad se traži minimum. Nula u minimumu bi bila najbolji sused, i svi putevi bi „ulazili“ kroz ivicu.

```niz
broj puteva: van tabele 0 | _ 0:gore (4):levo -> {4}
najmanji zbir: van tabele ∞ | _ ∞:gore (4):levo -> {4+cena}
```

Mreža ne mora da bude pravougaona. U zadatku [Triangle](problem:0120) je svaki red za jedan duži od prethodnog. Ako se tabela popunjava od dna, oba suseda uvek postoje i vrednost van tabele nije ni potrebna.

## Prepreke

Polje na koje se ne sme ne traži nov postupak. Za brojanje puteva dobija 0, za najmanji zbir beskonačno. Susedi to pročitaju kao i svaki drugi broj. U zadatku [Unique Paths II](problem:0063#jedan_red) se tako rešavaju i prepreke na samoj ivici, koje prekidaju ceo red ili kolonu iza sebe.

Prepreke prave i **ćorsokake**, polja do kojih se može stići, ali sa njih nikud. Broj puteva do njih ume da bude ogroman, mada u odgovor ne ulazi. Zbog toga je tamo potreban [wrapping_add](pojam:wrapping-add).

Nekad nije zatvoreno polje, nego pojedinačan **korak**. U zadatku [Interleaving String](problem:0097#jedan_red) se nadole ili udesno sme samo ako se slovo slaže.

## Sva četiri smera

Čim se sme i nazad, redosled „red po red“ više ne važi: gornji sused može da zavisi od donjeg. Petlja bi čitala polja koja nisu gotova. Tada se bira drugačije:

- **Svaki korak vredi isto:** [pretraga u širinu](pojam:pretraga-u-sirinu).
- **Traži se udaljenost do najbližeg od više mesta:** [pretraga iz više izvora](pojam:pretraga-iz-vise-izvora), kao u zadatku [Walls and Gates](problem:0286#sva_vrata).
- **Polja imaju cene koje nisu negativne:** [Dajkstrin algoritam](pojam:dajkstrin-algoritam). Kad je cilj jedan, isti posao uz procenu preostalog puta radi [A* search](celina:algorithms/astar).
- **Traži se samo šta je povezano**, ili koliko ima odvojenih delova: [popunjavanje oblasti](pojam:popunjavanje-oblasti), kao u zadatku [Number of Islands](problem:0200#poplava).
- **Traže se svi putevi, ili put bez ponavljanja polja:** [vraćanje unazad](pojam:vracanje-unazad). Broj takvih puteva raste eksponencijalno.

## Kad sused nije susedno polje

Dva zadatka menjaju ono što se inače podrazumeva, da se sa polja prelazi na jedno od četiri okolna, i to besplatno:

- **Prelaz je dugačak.** U zadatku [The Maze](problem:0490#oznake) kuglica se kotrlja do zida i samo tu može da skrene. Čvorovi pretrage su mesta gde staje, a polja preko kojih pređe se ne broje kao posećena. Dovoljno je zapamtiti u kom smeru je preko polja već prošla. Kad se traži i najkraći put, u zadatku [The Maze III](problem:0499#polje_po_polje), korak je opet jedno polje, a stanje je polje zajedno sa smerom.
- **Mreža se ne vidi, a hod košta.** U zadatku [Robot Room Cleaner](problem:0489#povratak) robot ne može da skoči na polje sa steka, nego mora do njega da se vrati. Mapa nastaje usput, u koordinatama računatim od polaznog polja.

## Susedi u kodu

Za četiri smera se susedi obično obilaze kroz spisak pomeraja. Indeksi su `usize`, pa oduzimanje na nultom redu ne sme da se uradi običnim minusom. Pomaže [checked_add_signed](pojam:checked-add-signed):

```rust
fn neighbours(at: (usize, usize), rows: usize, cols: usize) -> Vec<(usize, usize)> {
    [(0, 1), (1, 0), (0, -1), (-1, 0)]
        .into_iter()
        .filter_map(|(dr, dc)| {
            let r = at.0.checked_add_signed(dr)?; // None iznad tabele
            let c = at.1.checked_add_signed(dc)?; // None levo od nje
            (r < rows && c < cols).then_some((r, c))
        })
        .collect()
}

assert_eq!(neighbours((0, 0), 3, 3), [(0, 1), (1, 0)]);
assert_eq!(neighbours((1, 1), 3, 3).len(), 4);
assert!(neighbours((0, 0), 1, 1).is_empty());
```

Kad se ide samo udesno i nadole, ovo nije potrebno: dovoljne su provere `r + 1 < rows` i `c + 1 < cols`.

## Okvir oko mreže

Provera ivice može i da nestane. Mreža se prepiše u jedan niz, sa po jednim redom neprolaznih polja iznad i ispod i jednim takvim poljem ispred svakog reda. Tada svako pravo polje ima sva četiri suseda, a oni sa druge strane ivice prosto nisu prolazni:

```rust
let rows = ["110", "011"];
let width = 3 + 1; // polje okvira, pa tri prava
let mut open = vec![false; (rows.len() + 2) * width];
for (r, row) in rows.iter().enumerate() {
    for (c, cell) in row.bytes().enumerate() {
        open[(r + 1) * width + c + 1] = cell == b'1';
    }
}
let around = |at: usize| [at - width, at + width, at - 1, at + 1];
let free = |at: usize| around(at).into_iter().filter(|&next| open[next]).count();
assert_eq!(free(width + 1), 1); // ugao (0, 0): samo desni sused
assert_eq!(free(2 * width + 3), 1); // ugao (1, 2): samo levi
```

Desno od poslednje kolone okvir nije potreban: iza kraja reda u nizu odmah dolazi početno polje sledećeg, a ono je već neprolazno. Cena je kopija mreže. Tako radi [izabrano rešenje](problem:0200#poplava) zadatka 200.

## Koliko puteva ima

Bez prepreka, i samo udesno i nadole, put je izbor mesta za korake nadole. Broj puteva je [binomni koeficijent](pojam:binomni-koeficijenti), i tabela uopšte ne treba. To je [izabrano rešenje](problem:0062#formula) zadatka Unique Paths.

Broj raste veoma brzo: 6 puteva za 3 × 3, 48.620 za 10 × 10, a oko 600 miliona za 17 × 17. Zato rešenje koje obilazi puteve jedan po jedan otpada već za male tabele.

## Na šta paziti

- **Broj koraka je za jedan manji od broja polja.** Kroz m redova se prolazi sa m − 1 koraka.
- **Pohlepan korak ne valja.** Jeftiniji sused ume da vodi u skup deo tabele. Primer: [zadatak 64](problem:0064#zadatak).
- **Start i cilj su obična polja.** Mogu da budu prepreke, mogu da imaju cenu, i mogu da budu isto polje.
- **Redovi i kolone.** Prvi indeks je red, dakle y, a ne x. Ako je tabela kvadratna, zamena se ne vidi u testovima, pa probaj i sa 2 × 5.
