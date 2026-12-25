---
title: Subsets
serbian: Podskupovi
summary: Svi izbori iz skupa od n elemenata, bez obzira na veličinu. Ima ih 2ⁿ, jer se za svaki element odlučuje posebno.
related: kombinacije, bitmaska, gosperov-postupak, vracanje-unazad, udvostrucavanje, binomni-koeficijenti, problem-ranca, grejov-kod, preskakanje-duplikata
---
## Šta je

Podskup je bilo koji izbor elemenata iz skupa. Redosled nije bitan, a veličina može da bude bilo koja: od praznog podskupa, u kom nema ničeg, do celog skupa.

```niz
skup         | [2] [5] [9]
jedan        | {2} ~5 {9}
prazan       | ~2 ~5 ~9
ceo          | {2} {5} {9}
```

Razlika prema [kombinacijama](pojam:kombinacije) je samo u veličini. Kombinacije od k elemenata su podskupovi **te** veličine, a svi podskupovi su kombinacije svih veličina zajedno.

## Zašto ih je 2ⁿ

Za svaki element postoje dve mogućnosti, uzet ili nije, i ne zavise jedna od druge. Za n elemenata je to 2 · 2 · … · 2.

Isti broj se dobija i kad se saberu po veličinama, pa važi poznata jednakost sa [binomnim koeficijentima](pojam:binomni-koeficijenti):

```rust
fn choose(n: u64, k: u64) -> u64 {
    (0..k).fold(1, |c, i| c * (n - i) / (i + 1))
}

// Veličine 0, 1, 2, 3 i 4: 1 + 4 + 6 + 4 + 1
let by_size: Vec<u64> = (0..=4).map(|k| choose(4, k)).collect();
assert_eq!(by_size, [1, 4, 6, 4, 1]);
assert_eq!(by_size.iter().sum::<u64>(), 1 << 4);
```

Broj raste brzo. Za 10 elemenata ima 1.024 podskupa, za 20 preko milion, a za 30 preko milijarde. Zato je prvo pitanje uvek koliko je n. Nabrajanje je razumno do dvadesetak elemenata.

## Način prvi: udvostručavanje

Ako su poznati podskupovi prvih nekoliko elemenata, sledeći element udvostruči spisak: svaki stari ostaje, i dobija kopiju sa novim elementom.

```niz
na početku | {∅}
posle 2    | ∅ {2}
posle 5    | ∅ 2 {5} {2,5}
posle 9    | ∅ 2 5 2,5 {9} {2,9} {5,9} {2,5,9}
```

```rust
fn subsets(items: &[i32]) -> Vec<Vec<i32>> {
    let mut found = vec![vec![]];
    for &x in items {
        // Dužina se čita jednom, pre nego što spisak počne da raste.
        for i in 0..found.len() {
            let mut longer = found[i].clone();
            longer.push(x);
            found.push(longer);
        }
    }
    found
}

assert_eq!(subsets(&[2, 5]), [vec![], vec![2], vec![5], vec![2, 5]]);
assert_eq!(subsets(&[2, 5, 9]).len(), 8);
```

Ovo je izabrano rešenje u zadatku [Subsets](problem:0078#udvostrucavanje).

## Način drugi: brojanje

Odluke za n elemenata staju u n bitova, pa je podskup isto što i broj između 0 i 2ⁿ − 1. Takav broj se zove [bitmaska](pojam:bitmaska), a nabrajanje podskupova je obična petlja.

```rust
let items = [2, 5, 9];
let mask = 0b101_u32; // bit i kaže da li je uzet items[i]

let mut subset = Vec::new();
let mut rest = mask;
while rest != 0 {
    subset.push(items[rest.trailing_zeros() as usize]);
    rest &= rest - 1; // ugasi najnižu jedinicu
}
assert_eq!(subset, [2, 9]);
```

Prednost je što se do podskupa stiže po rednom broju, bez ostalih. Ne mora ni da se napravi: zbir ili provera mogu da se izračunaju pravo iz maske.

## Način treći: vraćanje unazad

Podskup se gradi dodavanjem elemenata koji su desno od poslednjeg dodatog. Svaki poziv je jedan podskup:

```rust
fn extend(rest: &[i32], chosen: &mut Vec<i32>, found: &mut Vec<Vec<i32>>) {
    found.push(chosen.clone());
    for (i, &x) in rest.iter().enumerate() {
        chosen.push(x);
        extend(&rest[i + 1..], chosen, found);
        chosen.pop();
    }
}

let mut found = Vec::new();
extend(&[2, 5, 9], &mut Vec::new(), &mut found);
assert_eq!(found.len(), 8);
assert_eq!(found[1..4], [vec![2], vec![2, 5], vec![2, 5, 9]]);
```

Jedino ovaj način ume da **preskoči** deo posla. Ako se traže podskupovi sa zbirom najviše 10, grana se napušta čim je zbir veći, i svi njeni nastavci otpadaju zajedno. Više na stranicama [Vraćanje unazad](pojam:vracanje-unazad) i [Odsecanje](pojam:odsecanje).

## Koji način kada

| Potreba | Način |
|---|---|
| svi podskupovi, u memoriji | udvostručavanje |
| jedan po jedan, bez čuvanja | brojanje |
| podskup kao indeks u tabeli | brojanje |
| pravilo koje rano odbacuje izbor | vraćanje unazad |
| samo određena veličina | [Gosperov postupak](pojam:gosperov-postupak) ili sledeća kombinacija |

## Kada podskupove ne treba nabrajati

Mnogi zadaci pitaju „postoji li podskup za koji važi…“ ili „koliko ih ima“. To **nije** poziv na nabrajanje. Ako je odgovor određen nekim malim brojem, na primer zbirom, dovoljno je pamtiti koji su zbirovi dostižni:

```rust
/// Da li neki podskup ima dati zbir? Bez pravljenja ijednog podskupa.
fn has_sum(items: &[usize], target: usize) -> bool {
    let mut reachable = vec![false; target + 1];
    reachable[0] = true; // prazan podskup
    for &x in items {
        for s in (x..=target).rev() {
            reachable[s] |= reachable[s - x];
        }
    }
    reachable[target]
}

// Četrdeset elemenata: podskupova ima preko hiljadu milijardi.
let items: Vec<usize> = (1..=40).collect();
assert!(has_sum(&items, 819));
assert!(!has_sum(&items, 821)); // zbir svih je 820
```

Ovo je [problem ranca](pojam:problem-ranca). Krug po elementu ima onoliko koraka koliki je zbir, a ne koliko ima podskupova.

## Zamke

- **Zaboravljen prazan podskup.** On postoji uvek, čak i za prazan skup, koji zato ima tačno jedan podskup. Broj podskupova nikad nije nula.
- **Jednaki elementi.** Iz niza 1, 1 se broj 1 može uzeti na dva načina, a rezultat je isti. Formula 2ⁿ tada broji izbore mesta, a ne različite podskupove. Lek je na stranici [Preskakanje duplikata](pojam:preskakanje-duplikata), a zadatak [Subsets II](problem:0090#zadatak) ga primenjuje na sva tri načina odavde.
- **Spisak koji raste dok se prelazi.** Kod udvostručavanja se prelaze samo podskupovi koji su postojali na početku kruga.
- **Preuzak tip.** `1_u32 << n` za n = 32 prekida program. Do toga u praksi ne dolazi, jer bi nabrajanje i pre toga trajalo predugo.

## Gde se vidi na delu

U zadatku [Generalized Abbreviation](problem:0320#zadatak) podskup su slova koja se sakrivaju, pa ista tri načina prave sve skraćenice jedne reči. U zadatku [Subsets](problem:0078#zadatak) su sva tri načina jedan pored drugog, a [poređenje](problem:0078#poredjenje) pokazuje zašto su po brzini skoro jednaki. Zadatak [Combinations](problem:0077#sve_maske) od svih podskupova zadržava samo one sa k članova, i vidi se koliko to košta.
