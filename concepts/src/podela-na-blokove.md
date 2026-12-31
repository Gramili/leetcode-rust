---
title: Square root decomposition
serbian: Podela na blokove
summary: Niz se podeli na oko √n blokova i uz svaki se čuva gotov odgovor. Pitanje uzme cele blokove, a ivice pređe element po element.
related: fenvikovo-stablo, segmentno-stablo, prefiksni-zbirovi, chunks, sabiranje-po-blokovima, kante-po-vrednosti, partition-point, gruba-sila, niz
---
## Ideja

Između „ne pamti ništa“ i „pamti sve“ postoji sredina: podeli niz na blokove i za svaki zapamti samo jedan odgovor. Deo niza se tada raspada na tri komada: početak nepotpunog bloka, nekoliko celih, i ostatak poslednjeg.

```niz
niz, blokovi po 4    | 4 [-2] [7] [3] (5) (1) (-6) (8) [2] 6
zbirovi blokova      | 12 {8} 8
```

Zbir označenog dela je 8 iz tabele, i još četiri broja sa ivica: −2, 7, 3 i 2. Nijedan broj iz srednjeg bloka nije pročitan.

Ovo nije najbrža tehnika za čist zbir. Njena vrednost je što **za blok može da se zapamti skoro bilo šta**, a kod ostaje nekoliko petlji.

## Zašto baš koren

Neka je u bloku s elemenata. Pitanje pređe najviše dve ivice, svaka kraća od s, i najviše n/s celih blokova. Kad s raste, prvi deo posla raste, a drugi opada. Izjednače se kad je s oko √n, i tada su oba O(√n).

Ne mora da bude tačno koren. Ako su ivice skupe, a blokovi jeftini, uzmu se manji blokovi. Ako uz svaki blok stoji mnogo memorije, uzmu se veći. Svaka dužina daje tačan odgovor, pa se najbolja može naći merenjem.

## Kad stabla zapnu: broj manjih od x u delu

Koliko porudžbina od mesta a do mesta b vredi manje od x, uz izmene? Iz odgovora za dve polovine se odgovor lako sabere, ali ga čvor ne može imati spremnog, jer x nije unapred poznat. Blok može da čuva **svoje elemente uređene**, i na pitanje odgovori polovljenjem:

```rust
struct Blocks {
    items: Vec<i32>,
    sorted: Vec<i32>, // isti brojevi, uređeni unutar svakog bloka
    size: usize,
}

impl Blocks {
    fn new(items: Vec<i32>, size: usize) -> Self {
        let mut sorted = items.clone();
        sorted.chunks_mut(size).for_each(|block| block.sort_unstable());
        Blocks { items, sorted, size }
    }
    fn set(&mut self, at: usize, value: i32) {
        self.items[at] = value;
        // Uređuje se iznova samo jedan blok.
        let from = at / self.size * self.size;
        let to = (from + self.size).min(self.items.len());
        self.sorted[from..to].copy_from_slice(&self.items[from..to]);
        self.sorted[from..to].sort_unstable();
    }
    /// Koliko ih je manjih od `x` na mestima od `from` do `to`, bez `to`.
    fn below(&self, from: usize, to: usize, x: i32) -> usize {
        let loose = |part: &[i32]| part.iter().filter(|&&v| v < x).count();
        let (first, last) = (from.div_ceil(self.size), to / self.size);
        if first >= last {
            return loose(&self.items[from..to]);
        }
        let (start, end) = (first * self.size, last * self.size);
        let whole: usize = self.sorted[start..end]
            .chunks(self.size)
            .map(|block| block.partition_point(|&v| v < x))
            .sum();
        loose(&self.items[from..start]) + whole + loose(&self.items[end..to])
    }
}

let mut orders = Blocks::new(vec![40, 15, 70, 25, 90, 10, 55, 30, 65], 3);
assert_eq!(orders.below(1, 8, 50), 4); // 15, 25, 10 i 30
orders.set(4, 20);
assert_eq!(orders.below(1, 8, 50), 5);
assert_eq!(orders.below(4, 5, 50), 1); // nijedan ceo blok
```

Isto rade i podaci na disku: uz svaki veći komad fajla stoji najmanja i najveća vrednost, pa se ceo komad preskoči kad ne može da sadrži traženo.

## Blokovi u vremenu

Podeliti se mogu i **izmene**. Gotovi [prefiksni zbirovi](pojam:prefiksni-zbirovi) se ne diraju posle svake, nego se izmene slažu na spisak. Pitanje uzme zbir iz gotovih i ispravi ga prema spisku. Kad spisak naraste, zbirovi se naprave iznova:

```rust
struct Delayed {
    sums: Vec<i64>,
    waiting: Vec<(usize, i64)>, // (mesto, za koliko)
    limit: usize,
}

impl Delayed {
    fn add(&mut self, at: usize, delta: i64) {
        self.waiting.push((at, delta));
        if self.waiting.len() < self.limit {
            return;
        }
        let mut change = vec![0; self.sums.len()];
        for (at, delta) in self.waiting.drain(..) {
            change[at + 1] += delta;
        }
        let mut total = 0;
        for (sum, delta) in self.sums.iter_mut().zip(change) {
            total += delta;
            *sum += total;
        }
    }
    fn sum(&self, from: usize, to: usize) -> i64 {
        let late = self.waiting.iter().filter(|(at, _)| (from..to).contains(at));
        self.sums[to] - self.sums[from] + late.map(|(_, delta)| delta).sum::<i64>()
    }
}

// Niz 5 3 8 2, i najviše dve izmene na čekanju.
let mut d = Delayed { sums: vec![0, 5, 8, 16, 18], waiting: vec![], limit: 2 };
d.add(1, 10);
assert_eq!(d.sum(0, 2), 18); // 8 iz gotovih, 10 sa spiska
d.add(3, -2);
assert!(d.waiting.is_empty()); // zbirovi su napravljeni iznova
assert_eq!(d.sum(1, 4), 21);
```

Ovo je čest oblik i van zadataka: veliki uređen deo koji se retko prepravlja, i uz njega mali spisak novih promena.

## Kad su sva pitanja poznata unapred

Pitanja mogu da se urede tako da se od jednog do drugog stiže malim pomeranjem ivica: prvo po bloku u kom počinju, a unutar bloka po kraju. Odgovor se onda samo dopunjava za element koji uđe i ispravlja za onaj koji izađe. To je poznato kao Moov algoritam (*Mo's algorithm*). Koristi se za broj različitih u delu, koji nijedno stablo ne može da spoji od polovina. Niz pri tom ne sme da se menja.

## Prema stablima

| | Izmena | Pitanje | Šta traži od problema |
|---|---|---|---|
| [Fenvikovo stablo](pojam:fenvikovo-stablo) | O(log n) | O(log n) | da može da se oduzme |
| [segmentno stablo](pojam:segmentno-stablo) | O(log n) | O(log n) | da se dva dela spoje |
| blokovi | O(1) za zbir | O(√n) | da blok odgovori sam za sebe |

U merenju uz zadatak [Range Sum Query - Mutable](problem:0307#poredjenje) blokovi su od hiljadu brojeva naviše brži od segmentnog stabla, iako imaju goru složenost: ivice i zbirovi se čitaju redom. Od Fenvikovog stabla gube kad se pozivi smenjuju, a pobeđuju kad izmena ima mnogo više. Kako tri komada izgledaju na nizu, vidi se u [istom zadatku](problem:0307#blokovi).

## Na šta paziti

- **Deo bez ijednog celog bloka.** Tada ivice ne smeju da se računaju odvojeno, jer bi se neki elementi uzeli dvaput. To je uslov `first >= last` u kodu.
- **Poslednji blok je kraći.** Kraj bloka je manji od `(b + 1) * s` i dužine niza.
- **Zapamćen odgovor zastareva.** Svaka izmena elementa mora da dotakne i njegov blok. Dva niza menja uvek ista funkcija.
- **√n nije malo.** Za milion elemenata je hiljadu, prema dvadesetak kod stabla. Za čist zbir uz mnogo pitanja uzmi Fenvikovo stablo.

Posao u kom su blokovi izabrani, brojanje manjih od x uz izmene, i merenje dužine bloka pokazuje posebna stranica [Sqrt decomposition](celina:data_structures/sqrt_decomposition).
