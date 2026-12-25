---
title: Memoization
serbian: Memoizacija
summary: Funkcija zapamti odgovor na svako pitanje, pa ga drugi put samo pročita.
related: rekurzija, dinamicko-programiranje, hashmap, matrica, fibonacijevi-brojevi, dp-po-intervalima, teorija-igara, dp-na-stablu
---
## Ideja

Rekurzija koja se grana često više puta postavi isto pitanje. Ako odgovor zavisi samo od parametara, ponovno računanje je čist gubitak. Memoizacija dodaje dve stvari:

1. pre računanja pogledaj da li je odgovor već zapisan;
2. posle računanja ga zapiši.

Pravilo po kom se računa ostaje isto. Zato je ovo najlakši način da se spora rekurzija ubrza.

```niz
pitanja za fib(5), bez pamćenja | 5 4 3 2 1 0 (1) (2) (1) (0) (3) (2) (1) (0) (1)
sa pamćenjem | 5 4 3 2 1 0 {1} {2} {3}
```

U prvom redu su narandžasta polja ponovljena pitanja. U drugom se na zelena odgovara odmah, bez novih poziva.

## Kod

```rust
fn fib(n: usize, memo: &mut Vec<Option<u64>>) -> u64 {
    if n < 2 {
        return n as u64;
    }
    if let Some(known) = memo[n] {
        return known; // već izračunato
    }
    let value = fib(n - 1, memo) + fib(n - 2, memo);
    memo[n] = Some(value);
    value
}

let mut memo = vec![None; 91];
assert_eq!(fib(90, &mut memo), 2_880_067_194_370_816_120);
```

Bez pamćenja bi broj poziva za n = 90 bio veći od samog rezultata.

## Gde se odgovori čuvaju

| Parametri | Skladište |
|---|---|
| Mali celi brojevi, jedan | `Vec<Option<T>>` |
| Mali celi brojevi, dva | Matrica, `Vec<Vec<Option<T>>>` |
| Nešto drugo, ili su vrednosti vrlo razbacane | `HashMap<ključ, T>` |

Niz je brži od mape, jer je parametar odmah i indeks. Mapa se isplati kad bi niz bio ogroman, a uglavnom prazan:

```rust
use std::collections::HashMap;

/// Koliko koraka do broja 1: paran se prepolovi, neparan ide na 3n + 1.
fn steps(n: u64, memo: &mut HashMap<u64, u32>) -> u32 {
    if n == 1 {
        return 0;
    }
    if let Some(&known) = memo.get(&n) {
        return known;
    }
    let next = if n % 2 == 0 { n / 2 } else { 3 * n + 1 };
    let value = steps(next, memo) + 1;
    memo.insert(n, value);
    value
}

let mut memo = HashMap::new();
assert_eq!(steps(6, &mut memo), 8); // 6, 3, 10, 5, 16, 8, 4, 2, 1
assert_eq!(steps(12, &mut memo), 9); // jedan korak, pa poznato
```

## „Nije poznato“ nije isto što i „ne“

Kad je odgovor `bool` ili broj, mora da postoji i treća mogućnost, da pitanje još nije rešeno. Zato se čuva `Option`. Uobičajena greška je niz ispunjen sa `false`, u kom se neuspešna pitanja ne razlikuju od nepostavljenih. Ona se onda rešavaju ponovo, i ubrzanja nema.

## Kada se sme pamtiti

Odgovor mora da zavisi **samo** od onoga po čemu se pamti. Ako funkcija koristi i nešto što se usput menja, na primer skup već posećenih mesta, isti parametri mogu da daju različit odgovor, a zapamćena vrednost bude pogrešna. Tada to stanje mora da postane deo ključa.

## Složenost

Vreme je broj **različitih** pitanja puta posao za jedno. Kod Fibonačijevih brojeva je to O(n), umesto broja koji raste eksponencijalno. Memorija je isto toliko, i još dubina rekurzije.

## Memoizacija ili petlja

Oba načina spadaju u [dinamičko programiranje](pojam:dinamicko-programiranje). Memoizacija računa samo pitanja do kojih se stigne i ne traži da se unapred smisli redosled. Petlja ne troši stack i lakše se svodi na manje memorije.

Dobar redosled rada je: obična rekurzija, zatim pamćenje, pa petlja ako je potrebna. Tim putem se ide u zadacima [Regular Expression Matching](problem:0010#pamcenje) i [Climbing Stairs](problem:0070#pamcenje). U zadatku [Scramble String](problem:0087#pamcenje) pitanje određuju tri broja, pa tabela ima tri dimenzije.

## Na šta paziti

- Pamćenje ne pomaže ako se pitanja ne ponavljaju. Tada samo troši memoriju.
- U Rustu se tabela prosleđuje kao `&mut` parametar. Unutrašnja funkcija (`fn`) ne vidi promenljive spoljašnje.
- Vrlo duboka rekurzija i dalje može da prepuni stack, iako je broj poziva mali.

Ne isplati se kad se stanja retko ponavljaju: u zadatku [N-Queens II](problem:0052#pamcenje) je za n = 9 iz mape pročitano samo 545 od 8.394 poziva.

Od izbora ključa zavisi koliko se pitanja ponavlja. U zadatku [Flip Game II](problem:0294#duzine_delova) je umesto celog teksta dovoljan uređen spisak dužina, i tek sa njim najveći ulaz stiže do kraja.

Kad nula sme da znači „nije računato“, a kad ne sme: uporedi [Unique Paths](problem:0062#pamcenje) i [Unique Paths II](problem:0063#pamcenje). Kad ne sme, pomaže `Option`, kao u zadatku [Decode Ways](problem:0091#pamcenje).
