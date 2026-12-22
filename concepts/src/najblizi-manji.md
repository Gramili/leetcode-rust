---
title: Nearest smaller element
serbian: Najbliži manji
summary: Za svaki element se nađe prvi manji levo i prvi manji desno. Između njih je opseg u kom je baš taj element najmanji.
related: monotoni-stek, histogram, stek, podeli-pa-vladaj, prefiksni-maksimumi, dinamicko-programiranje, rev
---
## Ideja

Za svaki broj u nizu pitaj: koliko daleko mogu levo i desno, a da on ostane najmanji? Opseg se prekida na prvom manjem sa svake strane. Ta dva mesta su **najbliži manji**.

```niz
niz                  | 2 1 4 5 [3] 3 2
najbliži manji levo  | 2 {1} 4 5 [3] 3 2
najbliži manji desno | 2 1 4 5 [3] 3 {2}
opseg za broj 3      | 2 1 (4) (5) [3] (3) 2
```

Opseg između dva kraja ima četiri broja, i u njemu ništa nije manje od 3.

## Čemu služi

Mnoga pitanja o svim podnizovima zavise samo od najmanjeg broja u podnizu. Podnizova ima oko n²/2, ali je u svakom najmanji neki od n elemenata. Zato se podnizovi grupišu po tome ko je u njima najmanji, i za svaki element se cela grupa reši odjednom.

U zadatku [Largest Rectangle in Histogram](problem:0084#najblizi) je grupa „svi pravougaonici visine ovog stuba“. Najveći od njih ide od kraja do kraja opsega, pa je površina visina puta dužina opsega.

## Doslovno, pa skokovima

Doslovno traženje ide element po element i u najgorem slučaju je O(n²), na primer kad su svi brojevi jednaki. Ali odgovori suseda mogu da se iskoriste:

```rust
/// Za svako i vraća početak opsega u kom je numbers[i] najmanji.
fn starts(numbers: &[i32]) -> Vec<usize> {
    let mut start = vec![0; numbers.len()];
    for i in 0..numbers.len() {
        let mut from = i;
        // Sused nije manji, pa nije ni ništa što je on već prešao.
        while from > 0 && numbers[from - 1] >= numbers[i] {
            from = start[from - 1];
        }
        start[i] = from;
    }
    start
}

assert_eq!(starts(&[2, 1, 4, 5, 3, 3, 2]), [0, 0, 2, 3, 2, 2, 2]);
```

Broj 3 na mestu 4 prvo pogleda peticu. Nije manja, pa se skače na njen početak, mesto 3. Odatle se pogleda četvorka, pa se skače na mesto 2. Pre njega je jedinica, manja od 3, i tu se staje.

**Zašto je skok dozvoljen.** Sve između početka suseda i samog suseda je bar toliko veliko kao sused, a sused je bar toliko kao tekući broj. Zato ništa preskočeno ne može da bude manje.

**Zašto je ukupno O(n).** Preskočeno mesto više niko ne pogleda. Kasniji elementi stanu na onog ko ga je preskočio, pa skoče na njegov početak. Skokova ima manje od n.

## Isto, pomoću steka

Elementi na koje još može da se stane čine uređen niz, i mogu da se čuvaju na [monotonom steku](pojam:monotoni-stek). Tada se oba kraja saznaju u jednom prolazu: kad manji broj skine element sa steka, on mu je najbliži manji desno, a levi kraj je već zapisan.

```rust
/// Za svaki element opseg from..to u kom je najmanji.
fn ranges(numbers: &[i32]) -> Vec<(usize, usize)> {
    let mut result = vec![(0, numbers.len()); numbers.len()];
    let mut open: Vec<usize> = Vec::new();
    for (i, &x) in numbers.iter().enumerate() {
        while let Some(&top) = open.last() {
            if numbers[top] <= x {
                break;
            }
            result[top].1 = i; // prvi manji desno
            open.pop();
        }
        // Ispod je poslednji koji nije veći od x.
        result[i].0 = open.last().map_or(0, |&p| p + 1);
        open.push(i);
    }
    result
}

assert_eq!(ranges(&[4, 5, 3]), [(0, 2), (1, 2), (0, 3)]);
```

Obrati pažnju na uslov. Ovde se jednak broj ne skida, pa levi kraj staje i na **jednakom**, a ne samo na manjem. Od više jednakih pun opseg dobije samo prvi. Za „najveći“ je to dovoljno, jer ga nađe bar jedan.

## Jednaki elementi

Izbor između `<` i `<=` zavisi od toga šta se radi sa opsezima:

| Cilj | Levo staje na | Desno staje na |
|---|---|---|
| najveći ili najduži opseg | manjem | manjem |
| isto, uz jednostavan stek | manjem ili jednakom | manjem |
| zbir po svim podnizovima | manjem ili jednakom | manjem |

Kod zbira svaki podniz sme da se uračuna tačno jednom, pa strane moraju da budu različite. Ako su obe stroge, podnizovi sa dva jednaka najmanja se broje dvaput:

```rust
/// Zbir najmanjih brojeva svih podnizova.
fn sum_of_minimums(a: &[i32]) -> i32 {
    (0..a.len())
        .map(|i| {
            // Levo staje na manjem ili jednakom, a desno samo na manjem.
            let left = a[..i].iter().rev().take_while(|&&x| x > a[i]).count();
            let right = a[i + 1..].iter().take_while(|&&x| x >= a[i]).count();
            a[i] * ((left + 1) * (right + 1)) as i32
        })
        .sum()
}

// [2] [2] [2, 2]: svaki podniz ima najmanji 2, a ima ih tri.
assert_eq!(sum_of_minimums(&[2, 2]), 6);
assert_eq!(sum_of_minimums(&[3, 1, 2]), 3 + 1 + 2 + 1 + 1 + 1);
```

Ovaj primer radi jasnoće traži krajeve doslovno, pa je kvadratan. Skokovi ili stek ga svedu na O(n).

## Kad ne pomaže

- **Traži se zbir u opsegu, a ne najmanji.** Za to služe [prefiksni zbirovi](pojam:prefiksni-zbirovi).
- **Opseg je zadat unapred**, pa se pita za najmanji u njemu. Tada treba tabela najmanjih za dužine 1, 2, 4, 8 i tako dalje.
- **Traži se najmanji ukupno do nekog mesta**, a ne prvi manji. Dovoljan je jedan broj koji se usput dopunjava, kao kod [prefiksnih maksimuma](pojam:prefiksni-maksimumi).

## Na šta paziti

- **Kad manjeg nema.** Levo je tada kraj 0, a desno dužina niza. Ako se umesto toga koristi −1, u Rustu je potreban tip sa znakom.
- **Desna strana ide od kraja.** Skokovi na desno koriste odgovore desnih suseda, pa oni moraju da budu poznati ranije.
- **Na steku su mesta, a ne vrednosti.** Bez mesta se ne može izračunati dužina opsega.
