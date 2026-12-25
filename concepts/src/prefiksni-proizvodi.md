---
title: Prefix products
serbian: Prefiksni proizvodi
summary: Proizvod svega levo i svega desno od svakog mesta. Zajedno daju rezultat „svih osim ovog“ bez deljenja, i rade za svaku operaciju, i onu koja se ne poništava.
related: prefiksni-zbirovi, prefiksni-maksimumi, dva-prolaza-u-suprotnim-smerovima, najveci-zajednicki-delilac, wrapping-add, izmena-u-mestu, niz
---
## Čemu služi

Za svako mesto niza treba rezultat **svih ostalih**: proizvod bez tog broja, zajednički delilac bez tog broja, prava korisnika bez te uloge. Ako se svaki put kreće ispočetka, za n mesta je to n² koraka.

Izostavljeno mesto preseče niz na dva cela dela. Levi delovi susednih mesta se razlikuju za jedan broj, a desni takođe:

```niz
niz, mesto 2 se izostavlja | 3 2 ~4 5 2
levo od mesta 2            | [3] [2] _ _ _
desno od mesta 2           | _ _ _ (5) (2)
```

Zato su dovoljna dva prolaza. Jedan ide sleva i za svako mesto zna proizvod svega pre njega, a drugi zdesna i zna proizvod svega posle njega:

```niz
niz             | 3 2 4 5 2
proizvod levo   | 1 3 [6] 24 120
proizvod desno  | 80 40 (10) 2 1
levo · desno    | 80 120 {60} 48 120
```

Na mestu 2 je 6 · 10 = 60, a to je 3 · 2 · 5 · 2. Broj 4 nije ni u jednom od ta dva.

## Kako radi

Levi proizvodi mogu odmah da se upišu u rezultat. Desni se u drugom prolazu čitaju redom, pa je umesto niza dovoljan jedan broj:

```rust
fn product_except_self(nums: &[i64]) -> Vec<i64> {
    let mut result = Vec::with_capacity(nums.len());
    let mut left = 1;
    for &x in nums {
        result.push(left); // prvo upis
        left *= x;         // pa tek onda sam broj
    }
    let mut right = 1;
    for (slot, &x) in result.iter_mut().zip(nums).rev() {
        *slot *= right;
        right *= x;
    }
    result
}

assert_eq!(product_except_self(&[3, 2, 4, 5, 2]), [80, 120, 60, 48, 120]);
assert_eq!(product_except_self(&[2, 0, 5]), [0, 10, 0]);
assert_eq!(product_except_self(&[2, 0, 5, 0]), [0, 0, 0, 0]);
```

Nule ne traže poseban slučaj. Korak po korak je to prikazano u zadatku [Product of Array Except Self](problem:0238#u_mestu), a oblik sa oba sačuvana niza [pored njega](problem:0238#dva_niza).

## Veza sa prefiksnim zbirovima

Kod [prefiksnih zbirova](pojam:prefiksni-zbirovi) je dovoljan jedan smer. Zbir dela se dobije tako što se od većeg zbira **oduzme** početak, a zbir svih osim jednog je ukupan zbir minus taj broj. Drugi prolaz nije potreban, jer oduzimanje poništava sabiranje.

Isti postupak za proizvod glasi: umesto oduzimanja, deljenje. Proizvod od mesta a do pre mesta b je `P[b] / P[a]`:

```rust
let nums = [3, 2, 4, 5, 2];
let mut p = vec![1];
for x in nums {
    p.push(p[p.len() - 1] * x);
}
assert_eq!(p, [1, 3, 6, 24, 120, 240]);
assert_eq!(p[4] / p[1], 2 * 4 * 5);
```

To radi sve dok u nizu nema nule.

## Zašto je nula problem

Oduzimanje poništava dodavanje **svakog** broja. Deljenje poništava množenje svakog broja **osim nule**. Kad se jednom pomnoži nulom, ono pre nje je izgubljeno: i 6 · 0 i 7 · 0 su 0, pa se iz nule ne vidi da li je bilo 6 ili 7.

```niz
niz | 3 2 (0) 5 2
P   | 1 3 6 (0) (0) (0)
```

Za deo `5, 2` bi trebalo izračunati 0 / 0. Proizvod je 10, ali u `P` ga više nema.

Ako deljenje jeste dozvoljeno, nule mogu da se broje odvojeno, a množi se samo ostalo:

```rust
/// Za svaki početak: proizvod brojeva koji nisu nula, i broj nula.
fn prefixes(nums: &[i64]) -> Vec<(i64, usize)> {
    let mut all = vec![(1, 0)];
    for &x in nums {
        let (product, zeros) = all[all.len() - 1];
        all.push(if x == 0 { (product, zeros + 1) } else { (product * x, zeros) });
    }
    all
}

fn range(all: &[(i64, usize)], from: usize, to: usize) -> i64 {
    let ((p, a), (q, b)) = (all[from], all[to]);
    if a == b { q / p } else { 0 } // nula u delu odlučuje sama
}

let all = prefixes(&[3, 2, 0, 5, 2]);
assert_eq!(range(&all, 3, 5), 10);
assert_eq!(range(&all, 0, 2), 6);
assert_eq!(range(&all, 1, 4), 0);
```

Deljenje ima još dve mane. Ukupan proizvod mora da stane u tip, iako se traže samo manji delovi. Kod decimalnih brojeva se uz to rezultat zaokruži i pri množenju i pri deljenju.

## Operacije bez obrnute

Za mnogo operacija obrnuta ne postoji ni za jednu vrednost. Iz najvećeg broja se ne vidi drugi po veličini, iz unije skupova se ne vidi ko je šta doneo, a iz spojenih podešavanja se ne vidi šta je koji sloj prepisao. Kod svih njih „sve, pa poništi jedan“ ne može ni da se zapiše, a „sve levo, pa sve desno“ radi bez izmene. Potrebna su samo dva uslova:

- **grupisanje ne menja rezultat**: `(a · b) · c` je isto što i `a · (b · c)`;
- **postoji prazna vrednost** koja ne menja ništa: 1 za proizvod, 0 za zajednički delilac, prazan skup za uniju.

Redosled **ne mora** da bude slobodan, jer se uvek spaja ono levo sa onim desno, pravim redom.

```rust
fn all_except_each<T: Clone>(
    items: &[T],
    empty: T,
    join: impl Fn(&T, &T) -> T,
) -> Vec<T> {
    let mut result = Vec::with_capacity(items.len());
    let mut left = empty.clone();
    for x in items {
        result.push(left.clone());
        left = join(&left, x);
    }
    let mut right = empty;
    for (slot, x) in result.iter_mut().zip(items).rev() {
        *slot = join(slot, &right);
        right = join(x, &right); // x stoji levo od onog što je već spojeno
    }
    result
}

// Najveći zajednički delilac svih osim jednog.
fn gcd(a: &u32, b: &u32) -> u32 {
    if *b == 0 { *a } else { gcd(b, &(a % b)) }
}
assert_eq!(all_except_each(&[12, 18, 7, 24], 0, gcd), [1, 1, 6, 1]);

// Prava iz uloga, kao bitovi: šta korisniku ostaje bez jedne uloge?
let roles = [0b0011, 0b0110, 0b1000_u32];
assert_eq!(all_except_each(&roles, 0, |a, b| a | b), [0b1110, 0b1011, 0b0111]);

// Redosled je sačuvan: tekst bez jednog dela.
let parts = ["a", "b", "c"].map(String::from);
let without = all_except_each(&parts, String::new(), |a, b| format!("{a}{b}"));
assert_eq!(without, ["bc", "ac", "ab"]);
```

Prvi primer odmah kaže i koji broj kvari delilac: bez broja 7 je 6, a sa njim 1.

U poslednjem primeru je broj spajanja linearan, ali svako kopira sve duži tekst. Zato ukupno vreme nije O(n). To važi za svaku vrednost koja spajanjem raste.

## Kada postoji nešto jednostavnije

- **Zbir, isključivo ili, brojanje.** Obrnuta operacija postoji za svaku vrednost: `ukupno - x` ili `ukupno ^ x`. Jedan prolaz i bez drugog niza.
- **Najveći ili najmanji osim ovog.** Dovoljne su dve najveće vrednosti celog niza. Odgovor je najveća, osim na mestu gde ona stoji, a tamo druga.
- **„Da li svi ostali ispunjavaju uslov“.** Broji se koliko ih ne ispunjava. Kad je taj broj 0, ili je 1 i to baš ovaj, odgovor je da.
- **Treba samo jedno mesto.** Običan prolaz koji ga preskoči.

```rust
fn max_except_each(nums: &[i32]) -> Vec<i32> {
    let (mut first, mut second) = (i32::MIN, i32::MIN);
    for &x in nums {
        if x > first {
            (first, second) = (x, first);
        } else {
            second = second.max(x); // i jednak najvećem je drugi po redu
        }
    }
    nums.iter().map(|&x| if x == first { second } else { first }).collect()
}

assert_eq!(max_except_each(&[4, 9, 2, 7]), [9, 7, 9, 9]);
assert_eq!(max_except_each(&[5, 5, 1]), [5, 5, 5]);
```

## Kada ne pomaže

- **Izostavlja se proizvoljan deo, a ne jedno mesto.** Za „sve osim od a do b“ su potrebna oba sačuvana niza: levo od a, desno od b. Jedan niz i jedan broj nisu dovoljni.
- **Pitanje o proizvoljnom delu, bez obrnute operacije.** Prefiks i sufiks znaju samo delove koji dodiruju ivicu. Tada se koristi [segmentno stablo](pojam:segmentno-stablo), ili tabela delova čija je dužina stepen dvojke.
- **Niz se menja između pitanja.** Promena na jednom mestu kvari leve proizvode svih mesta posle njega i desne svih pre njega. Segmentno stablo promenu obradi u O(log n).

## Zamke

- **Početna vrednost je prazna vrednost operacije.** Za proizvod 1, a ne 0: nula bi poništila sve.
- **Prvo iskoristi, pa dodaj.** Obrnut redosled ubaci broj u njegov sopstveni rezultat.
- **Prekoračenje usput.** Rezultat za svako mesto može da staje, a proizvod celog niza ne. Kod celih brojeva pomaže [wrapping_mul](pojam:wrapping-add): računa ostatak pri deljenju sa 2³², a on je na kraju tačan ako tačan rezultat staje. Deljenje prelivenog proizvoda tu osobinu nema.

```rust
let nums = [2_i32; 31];
// svih 31 je 2^31 i ne staje, a bez jednog je 2^30 i staje
let all = nums.iter().fold(1_i32, |p, x| p.wrapping_mul(*x));
assert_eq!(all, i32::MIN);
assert_eq!(all / 2, -(1 << 30)); // pogrešan znak
assert_eq!(nums[1..].iter().product::<i32>(), 1 << 30);
```

## Složenost

Dva prolaza, dakle **O(n)** spajanja. Dodatna memorija je jedna vrednost kad se levi deo upisuje u sam rezultat, a dva niza kad oba dela treba sačuvati. Koliko to vredi na merenju, piše u poređenju kod zadatka [238](problem:0238#poredjenje).
