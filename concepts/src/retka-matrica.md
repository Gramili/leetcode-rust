---
title: Sparse matrix
serbian: Retka matrica
summary: Tabela u kojoj su skoro sva polja nule, zapisana tako da se čuvaju samo popunjena, red po red.
related: matrica, vec, isecak, prefiksni-zbirovi, hashmap, transponovanje, graf, spajanje-tabela
---
## Čemu služi

Tabela „korisnik × film“ sa ocenama ima red za svakog korisnika i kolonu za svaki film. Sa milion korisnika i sto hiljada filmova to je sto milijardi polja, a svaki korisnik je ocenio možda pedeset filmova. Popunjeno je manje od jednog polja u hiljadu.

Takva tabela se zove **retka**. Ona sa malo nula se zove **gusta**. Kod retke se dve stvari rade uzalud ako se čuva kao obična [matrica](pojam:matrica): nule zauzimaju memoriju, i svaki prolaz ih čita. Rešenje je da se zapišu samo popunjena polja, uz podatak gde stoje.

## Tri zapisa

Ista tabela, 4 × 3:

```niz
red 0 | {3} ~0 ~0
red 1 | ~0 ~0 {5}
red 2 | ~0 ~0 ~0
red 3 | {-2} ~0 {1}
```

- **Spisak trojki** (red, kolona, broj): `(0, 0, 3), (1, 2, 5), (3, 0, -2), (3, 2, 1)`. Najlakše se pravi i dopunjava. Na engleskom se zove COO.
- **Heš mapa** sa ključem (red, kolona). Brzo odgovara na pitanje o jednom polju i lako se menja. Ceo red ne može da se pročita bez dodatnog spiska. Zove se DOK.
- **Sažeti redovi**: sva popunjena polja u jednom nizu, red za redom, i drugi niz koji kaže gde koji red počinje. Zove se CSR, i najbrži je za čitanje i računanje.

## Sažeti redovi

Broj reda se ne piše uz svako polje, jer sva polja istog reda stoje zajedno. Dovoljno je znati gde red počinje, a kraj mu je početak sledećeg.

```niz
mesto          | 0 1 2 3
kolona i broj  | 0:3 2:5 0:-2 2:1
starts         | 0 1 (2) (2) 4
```

Red 1 su mesta od 1 do 2, bez poslednjeg, dakle samo mesto 1. Red 2 je od 2 do 2: prazan, i to bez posebnog pravila.

```rust
struct Sparse {
    starts: Vec<usize>,
    entries: Vec<(usize, i32)>, // (kolona, broj)
}

impl Sparse {
    fn new(table: &[Vec<i32>]) -> Self {
        let (mut starts, mut entries) = (vec![0], Vec::new());
        for row in table {
            let filled = row.iter().copied().enumerate().filter(|&(_, x)| x != 0);
            entries.extend(filled);
            starts.push(entries.len());
        }
        Sparse { starts, entries }
    }

    fn row(&self, r: usize) -> &[(usize, i32)] {
        &self.entries[self.starts[r]..self.starts[r + 1]]
    }
}

let table = vec![vec![3, 0, 0], vec![0, 0, 5], vec![0, 0, 0], vec![-2, 0, 1]];
let sparse = Sparse::new(&table);
assert_eq!(sparse.starts, [0, 1, 2, 2, 4]);
assert_eq!(sparse.row(3), [(0, -2), (2, 1)]);
assert!(sparse.row(2).is_empty());
```

`starts` ima **jedan član više** nego što ima redova. Bez njega bi poslednji red tražio poseban slučaj. To su u stvari [prefiksni zbirovi](pojam:prefiksni-zbirovi) broja popunjenih polja po redu.

## Iz trojki u sažete redove

Podaci obično stižu kao trojke, izmešane. Dva prolaza su dovoljna, bez sortiranja: prvi prebroji koliko polja ima svaki red, a drugi svako polje stavi na njegovo mesto.

```rust
type Compressed = (Vec<usize>, Vec<(usize, i32)>);

fn compress(rows: usize, cells: &[(usize, usize, i32)]) -> Compressed {
    let mut starts = vec![0; rows + 1];
    for &(r, _, _) in cells {
        starts[r + 1] += 1;
    }
    for r in 0..rows {
        starts[r + 1] += starts[r];
    }
    // sledeće slobodno mesto svakog reda; na početku je to početak reda
    let mut free = starts.clone();
    let mut entries = vec![(0, 0); cells.len()];
    for &(r, c, x) in cells {
        entries[free[r]] = (c, x);
        free[r] += 1;
    }
    (starts, entries)
}

let cells = [(3, 2, 1), (0, 0, 3), (3, 0, -2), (1, 2, 5)];
let (starts, entries) = compress(4, &cells);
assert_eq!(starts, [0, 1, 2, 2, 4]);
// unutar reda ostaje redosled u kom su trojke stigle
assert_eq!(entries, [(0, 3), (2, 5), (2, 1), (0, -2)]);
```

## Računanje

**Tabela puta niz.** Za svaki red se saberu samo popunjena polja. Posao je srazmeran broju popunjenih polja, a ne veličini tabele:

```rust
fn times(starts: &[usize], entries: &[(usize, i32)], x: &[i32]) -> Vec<i32> {
    let rows = starts.windows(2).map(|w| &entries[w[0]..w[1]]);
    rows.map(|row| row.iter().map(|&(c, v)| v * x[c]).sum()).collect()
}

let starts = [0, 1, 2, 2, 4];
let entries = [(0, 3), (2, 5), (0, -2), (2, 1)];
assert_eq!(times(&starts, &entries, &[1, 10, 100]), [3, 500, 0, 98]);
```

**Tabela puta tabela.** Broj na mestu (i, k) prve množi red k druge, i dodaje se redu i rezultata. Baš zato je zapis po redovima pogodan: red k je jedan isečak. Korak po korak: [Sparse Matrix Multiplication](problem:0311#sazeti_redovi).

## Kada se ne isplati

- **Kad tabela nije dovoljno retka.** Uz svaki broj se čuva i kolona, pa zapis sa parovima `(usize, i32)` zauzima 16 bajtova po polju, a obična tabela 4. Memorija se štedi tek kad je popunjeno manje od četvrtine polja. Sa kolonom u `u32` je granica polovina.
- **Kad je tabela mala.** Red od sto susednih brojeva procesor pomnoži sa nekoliko desetina naredbi. Priprema sažetog zapisa ume da traje duže od uštede, i to se vidi [u poređenju](problem:0311#poredjenje) istog zadatka.
- **Kad se tabela stalno menja.** Novo polje u sredini znači pomeranje svega iza njega. Tada se izmene skupljaju kao trojke ili u heš mapi, pa se povremeno sažmu.
- **Kad treba čitati po kolonama.** Kolona je u ovom zapisu razbacana. Isti zapis po kolonama (CSC) se dobija kad se tabela [transponuje](pojam:transponovanje).

## Isti raspored na drugim mestima

[Graf](pojam:graf) je retka tabela: red je čvor, a popunjena polja su susedi. Kad se graf ne menja, njegovi susedi mogu da stoje u jednom nizu sa početcima, umesto u posebnom nizu za svaki čvor. Isto važi za svaki „spisak spiskova“ koji se jednom napravi, pa samo čita: jedno zauzimanje memorije umesto hiljadu, i susedni podaci jedni do drugih.

## Zamke

- **Zapisana nula.** Zbir dva popunjena polja može da bude nula, na primer 6 − 6. Tada polje ostaje zapisano, iako mu je vrednost nula. Rezultat je tačan, ali poređenje dve tabele zapis po zapis tada kaže da nisu iste.
- **Ista pozicija dvaput.** U spisku trojki sme da se ponovi, i obično znači „saberi“. Pre sažimanja to mora da se dogovori.
- **Redosled kolona.** Gornja funkcija `compress` ne uređuje kolone unutar reda. Ako kasniji kod traži kolonu binarnom pretragom ili spaja dva reda uporedo, red mora da bude uređen.
