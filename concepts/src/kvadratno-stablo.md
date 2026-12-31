---
title: Quadtree
serbian: Kvadratno stablo
summary: Stablo u kom svaki čvor pokriva kvadrat, a njegovo četvoro dece četiri četvrtine tog kvadrata. Gde se ništa ne menja, dovoljan je jedan čvor za celu oblast.
related: podeli-pa-vladaj, matrica, prefiksni-zbirovi-u-tabeli, od-dece-ka-roditelju, option-box, segmentno-stablo, pakovanje-u-bite, rekurzija
---
## Šta je kvadratno stablo

Koren pokriva celu tabelu. Ako je u njoj sve isto, on je **list** i nosi tu jednu vrednost. Ako nije, tabela se podeli na četiri jednaka kvadrata, svaki dobije svoje dete, i pravilo se ponavlja.

```niz
red 0 | 1 1 (0) (1)
red 1 | 1 1 (1) (1)
red 2 | 0 0 1 1
red 3 | 0 0 1 1
```

Ovde koren ima četvoro dece. Tri su listovi: gore levo 1, dole levo 0, dole desno 1. Četvrto, gore desno, ima jednu nulu, pa se deli na četiri polja. Čvorova je ukupno 9, a polja 16.

Redosled dece je stvar dogovora, i mora svuda da bude isti. U zadatku [427](problem:0427#zadatak) je to gore levo, gore desno, dole levo, dole desno.

## Po čemu se prepoznaje kada pomaže

- Podaci su raspoređeni po **ravni**: slika, mapa, tabla, raspored predmeta u igri.
- Vrednosti su **grudvaste**: velike oblasti su iste, a promene su samo uz granice.
- Pitanja su o oblastima, a ne o pojedinačnim poljima: „šta je u ovom pravougaoniku“, „da li je ovde sve slobodno“.

Granica između dve boje je linija, a ne površina. Zato broj čvorova za sliku sa jednostavnim oblicima raste otprilike kao dužina granica, a ne kao broj polja.

## Koliko čvorova ima

Za tabelu n × n, gde je n stepen dvojke, nivoa ima najviše log₂ n + 1.

| Tabela 64 × 64 | listova | svih čvorova |
|---|---|---|
| jedne boje | 1 | 1 |
| jedno polje druge boje | 19 | 25 |
| šahovska | 4.096 | 5.461 |

Drugi red: na svakom od šest nivoa se deli samo jedan kvadrat, i svaka podela doda četiri čvora, dakle 6 · 4 + 1. Treći red je najgori slučaj: 4.096 + 1.024 + 256 + 64 + 16 + 4 + 1. To je za trećinu više čvorova nego polja, a svaki čvor je mnogo veći od jednog polja. Kod šarenih podataka stablo zato ne štedi, nego troši.

## Pravljenje odozdo

Dete se izračuna prvo, a roditelj odlučuje samo na osnovu četiri odgovora. To je [račun od dece ka roditelju](pojam:od-dece-ka-roditelju):

```rust
#[derive(Debug, PartialEq)]
enum Quad {
    Leaf(u8),
    Split(Box<[Quad; 4]>),
}

fn build(grid: &[Vec<u8>], r: usize, c: usize, size: usize) -> Quad {
    if size == 1 {
        return Quad::Leaf(grid[r][c]);
    }
    let h = size / 2;
    let parts = [(0, 0), (0, h), (h, 0), (h, h)]
        .map(|(dr, dc)| build(grid, r + dr, c + dc, h));
    match parts {
        // Četiri lista iste boje postaju jedan.
        [Quad::Leaf(a), Quad::Leaf(b), Quad::Leaf(c), Quad::Leaf(d)]
            if a == b && b == c && c == d =>
        {
            Quad::Leaf(a)
        }
        parts => Quad::Split(Box::new(parts)),
    }
}

fn count(node: &Quad) -> usize {
    match node {
        Quad::Leaf(_) => 1,
        Quad::Split(parts) => 1 + parts.iter().map(count).sum::<usize>(),
    }
}

let grid = vec![
    vec![1, 1, 0, 1],
    vec![1, 1, 1, 1],
    vec![0, 0, 1, 1],
    vec![0, 0, 1, 1],
];
let root = build(&grid, 0, 0, 4);
assert_eq!(count(&root), 9);
assert_eq!(build(&vec![vec![7; 8]; 8], 0, 0, 8), Quad::Leaf(7));
```

[enum](pojam:enum) ovde vredi više od polja `is_leaf`: list ne može da ima decu, a podeljen čvor ne može da ima vrednost koja ništa ne znači.

Drugi način ide odozgo i za svaki kvadrat prvo pita da li je jednobojan. Tada je važno koliko to pitanje košta: pregled svih polja, [prefiksni zbirovi](pojam:prefiksni-zbirovi-u-tabeli) ili [redovi spakovani u bite](pojam:pakovanje-u-bite). Sva tri su, uz pravljenje odozdo, izmerena u zadatku [427](problem:0427#poredjenje).

## Čitanje jednog polja

Na svakom nivou se vidi u kojoj je četvrtini traženo polje, i silazi se samo u nju:

```rust
enum Quad {
    Leaf(u8),
    Split(Box<[Quad; 4]>),
}

fn get(mut node: &Quad, mut r: usize, mut c: usize, mut size: usize) -> u8 {
    loop {
        match node {
            Quad::Leaf(value) => return *value,
            Quad::Split(parts) => {
                size /= 2;
                // Donja polovina dodaje 2, desna 1: isti red kao pri pravljenju.
                node = &parts[2 * (r / size) + c / size];
                r %= size;
                c %= size;
            }
        }
    }
}

let corner = [0, 1, 1, 1].map(Quad::Leaf);
let root = Quad::Split(Box::new([
    Quad::Leaf(1),
    Quad::Split(Box::new(corner)),
    Quad::Leaf(0),
    Quad::Leaf(1),
]));
assert_eq!(get(&root, 0, 2, 4), 0);
assert_eq!(get(&root, 0, 3, 4), 1);
assert_eq!(get(&root, 3, 0, 4), 0);
```

To je O(log n), dakle sporije od `grid[r][c]`. Stablo se ne pravi zbog čitanja pojedinačnih polja, nego zato što se cela oblast rešava jednim čvorom.

## Druga vrsta: stablo za tačke

Isto ime nosi i stablo koje čuva **tačke**, a ne boje. Kvadrat se deli kad u njemu ima više tačaka od zadate granice. Pitanje „šta je blizu“ tada preskače sve kvadrate koji traženu oblast ne dodiruju. Srodna struktura koja deli po jednoj osi, i to na mestu srednje tačke, je [k-d tree](celina:data_structures/kd_tree). Ona ostaje uravnotežena i kad su tačke zbijene, dok kvadratno stablo deli uvek na pola, pa ume da postane duboko. Napravljeno je i izmereno na stranici [Quadtree](celina:data_structures/quadtree).

U tri dimenzije kocka ima osam osmina, i stablo se zove *octree*.

## Gde se sreće

- **Mape na internetu.** Svaka pločica se pri uvećanju deli na četiri. Pločicu u kojoj je samo more ne treba deliti.
- **Skupovi oblasti.** Četiri susedne ćelije sa istim svojstvom se zamenjuju jednom većom, pa spisak postaje kraći.
- **Sažimanje slika.** List sme da bude i „skoro jednobojan“, uz dozvoljenu grešku.
- **Sudari u igrama i simulacijama.** Predmeti se porede samo sa onima iz iste oblasti.

Ista zamisao u jednoj dimenziji, sa dvoje dece umesto četvoro, je spajanje susednih opsega adresa: dva susedna bloka iste veličine, sa istim roditeljem, postaju jedan dvostruko veći.

## Zamke

- **Stranica koja nije stepen dvojke.** Četvrtine tada nisu jednake. Obično se tabela dopuni do prvog većeg stepena, vrednošću koja znači „izvan“.
- **Nespojeni listovi.** Stablo sa četiri ista lista ispod istog čvora i dalje opisuje istu tabelu, ali nije najmanje. Dve iste tabele tada mogu da imaju različita stabla, pa poređenje stabala prestaje da važi.
- **Vrednost podeljenog čvora.** Ako čvor ima i `is_leaf` i `val`, `val` kod podeljenog ne znači ništa, i ne sme da učestvuje u odluci o spajanju.
- **Izmena.** Upis jednog polja može da podeli list na svakom nivou do dna, a sledeći upis da sve to opet spoji.
