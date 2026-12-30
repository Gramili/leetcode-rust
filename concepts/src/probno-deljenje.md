---
title: Trial division
serbian: Probno deljenje
summary: Delioci broja se traže isprobavanjem redom, ali samo do korena, jer svaki veći delilac ima manjeg para.
related: sito, matematika, odsecanje, najveci-zajednicki-delilac, vracanje-unazad, gruba-sila, checked-mul
---
## Ideja

Da li je broj prost? Koji sve brojevi ga dele? Od kojih prostih činilaca je sastavljen? Sva tri pitanja imaju isti najjednostavniji odgovor: probaj redom 2, 3, 4… i gledaj ostatak pri deljenju.

Ono što postupak čini upotrebljivim je mesto na kom se staje. Delioci idu u parovima, čiji je proizvod n:

```niz
delioci broja 100 | [2] [4] [5] {10} 20 25 50
njihov par        | 50 25 20 {10} 5 4 2
```

Levo od sredine su manji iz parova, desno veći. Kad bi oba iz para bila veća od korena, proizvod bi bio veći od n. Zato **manji nikad ne prelazi √n**, i dovoljno je ići dotle. Za deset miliona je to 3.162 broja, a ne deset miliona.

Prosti činioci pomažu i kad se ne radi o brojevima: da li je tekst sastavljen od jednakih delova, dovoljno je proveriti samo za [proste brojeve delova](problem:0459#prosti).

## Tri pitanja, jedna petlja

Da li je broj prost:

```rust
fn is_prime(n: u32) -> bool {
    n > 1 && (2..).take_while(|d| d * d <= n).all(|d| n % d != 0)
}

assert!(is_prime(2));
assert!(is_prime(9_973));
assert!(!is_prime(1));
assert!(!is_prime(49)); // 7 · 7: jednakost u uslovu je važna
```

Svi parovi. Kvadrat ima jedan par od dva ista broja, i pri nabrajanju delilaca se on uzima jednom:

```rust
fn divisors(n: u32) -> Vec<u32> {
    let mut small = Vec::new();
    let mut large = Vec::new();
    let mut d = 1;
    while d * d <= n {
        if n % d == 0 {
            small.push(d);
            if d != n / d {
                large.push(n / d);
            }
        }
        d += 1;
    }
    // manji su rasli, pa njihovi parovi opadaju
    small.extend(large.into_iter().rev());
    small
}

assert_eq!(divisors(100), [1, 2, 4, 5, 10, 20, 25, 50, 100]);
assert_eq!(divisors(7), [1, 7]);
```

Prosti činioci. Kad se nađe delilac, broj se njime odmah podeli, i to dok god može:

```rust
fn prime_factors(mut n: u32) -> Vec<u32> {
    let mut factors = Vec::new();
    let mut d = 2;
    while d * d <= n {
        while n % d == 0 {
            factors.push(d);
            n /= d; // i granica se time smanji
        }
        d += 1;
    }
    if n > 1 {
        factors.push(n); // ostao je jedan prost, veći od korena
    }
    factors
}

assert_eq!(prime_factors(360), [2, 2, 2, 3, 3, 5]);
assert_eq!(prime_factors(97), [97]);
assert_eq!(prime_factors(1), []);
assert_eq!(prime_factors(9_999_360).last(), Some(&31));
```

Nigde se ne proverava da li je `d` prost, a ipak se u rezultatu nađu samo prosti. Kad petlja stigne do 4, sve dvojke su već izvađene, pa 4 više ne može da deli ostatak.

## Granica koja se pomera

U poslednjem primeru se n smanjuje, a sa njim i koren do kog se ide. Za 9.999.360 petlja stane već kod broja 8, umesto kod 3.163: kad se izvade 2, 3, 5 i 7, ostane samo 31. Najgori slučaj je i dalje prost broj: ništa se ne izvadi, i ide se do kraja. Kako se od tako nađenih činilaca sastavi najveći delilac do korena, pokazuje [Construct the Rectangle](problem:0492#prosti_cinioci).

U zadatku [Factor Combinations](problem:0254#do_korena) isto to radi rekurzija: svaki poziv ide do korena **svog** ostatka, a ne početnog broja.

## Isprobavaj samo ono što ima smisla

Broj koji ne deli n ne deli ni ostatak posle deljenja. Ako se isti n rastavlja mnogo puta, delioci se zato nađu jednom, a posle se bira samo među njima. U [istom zadatku](problem:0254#samo_delioci) od 3.161 kandidata tako ostane najviše 224.

Broj proba može da se smanji i kod jednog prolaza. Parni posle dvojke ne trebaju, pa se ide 2, 3, 5, 7, 9…, i proba je upola manje. Ako su prosti brojevi do √n već poznati, dovoljno je probati samo njih.

```rust
fn is_prime(n: u32) -> bool {
    if n < 4 {
        return n > 1;
    }
    n % 2 != 0 && (3..).step_by(2).take_while(|d| d * d <= n).all(|d| n % d != 0)
}

let count = (0..1_000).filter(|&n| is_prime(n)).count();
assert_eq!(count, 168);
```

## Kada uzeti nešto drugo

- **Dozvoljeni činioci su poznati unapred.** Tada se skidaju samo oni i pogleda se ostatak, bez hoda do korena: [Ugly Number](problem:0263#skidanje), i stranica [Smooth numbers](pojam:glatki-brojevi).
- **Treba za sve brojeve do granice.** Probno deljenje svakog posebno ponavlja isti posao. [Sito](pojam:sito) ih obradi zajedno; razlika se vidi u zadatku [Count Primes](problem:0204#sito).
- **Treba samo zajednički delilac dva broja.** [Euklidov postupak](pojam:najveci-zajednicki-delilac) ga nađe bez ijednog činioca, i mnogo brže.
- **Broj ima dvadeset i više cifara.** Koren je tada deset milijardi. Za proveru prostosti i za rastavljanje velikih brojeva koriste se drugi postupci, iz gotove biblioteke.

## Zamke

- **Stroga nejednakost.** Sa `d * d < n` se kvadrat prostog broja proglasi prostim: 9, 25, 49.
- **Prekoračenje.** `d * d` za n blizu granice tipa ne staje. Uslov `d <= n / d` znači isto, a ne može da se prelije. Alternativa je širi tip, ili [checked_mul](pojam:checked-mul).
- **Decimalni koren.** `(n as f64).sqrt() as u64` je za velike brojeve zaokružen, pa ume da promaši za jedan. Poređenje kvadrata u celim brojevima nema taj problem.
- **Zaboravljen ostatak.** Kod prostih činilaca posle petlje može da ostane jedan veliki. Bez poslednjeg `if` bi za 14 rezultat bio samo 2.
- **Brojevi 0 i 1.** Jedinica nije prost broj i nema prostih činilaca. Nulu dele svi brojevi, pa `prime_factors(0)` traži poseban uslov ako takav ulaz može da stigne.

```rust
// Isti uslov, bez opasnosti od prelivanja.
fn is_prime(n: u32) -> bool {
    n > 1 && (2..).take_while(|&d| d <= n / d).all(|d| n % d != 0)
}

assert!(is_prime(4_294_967_291)); // najveći prost u u32
assert_eq!(65_536_u32.checked_mul(65_536), None);
```

## Složenost

**O(√n)** deljenja za jedan broj, i **O(1)** memorije pored rezultata. Koren raste sporo u odnosu na n, ali u odnosu na **broj cifara** raste naglo: dve cifre više znače deset puta više posla.
