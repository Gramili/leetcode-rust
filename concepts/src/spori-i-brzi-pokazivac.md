---
title: Slow and fast pointers
serbian: Spori i brzi pokazivač
summary: Dva pokazivača idu istim putem, a razlika među njima govori ono što jedan ne može da sazna.
related: dva-pokazivaca, povezana-lista, as-mut-i-as-ref, ciklus-i-korak
---
## Ideja

Povezana lista ne zna svoju dužinu i ne može se čitati unazad. Ko stoji na jednom čvoru, ne zna ni koliko je odmakao od početka ni koliko ima do kraja. Ali ako istim putem idu **dva** pokazivača, drugi može da služi kao merilo prvom.

Postoje dva oblika:

| Oblik | Kako se kreću | Šta se saznaje |
|---|---|---|
| Stalan razmak | Brzi krene n koraka ranije, pa idu istom brzinom | N-ti element od kraja |
| Dvostruka brzina | Brzi pravi dva koraka dok spori pravi jedan | Sredina liste, i da li postoji krug |

Od običnih [dva pokazivača](pojam:dva-pokazivaca) se razlikuje po tome što oba idu u **istom** smeru, i što je bitan njihov odnos, a ne elementi na kojima stoje. Zove se i „kornjača i zec“.

## Stalan razmak: n-ti od kraja

Brzi pokazivač odmakne n koraka. Zatim idu zajedno. Razmak se ne menja, pa kad brzi izađe iz liste, spori je tačno n mesta od kraja. Za n = 2:

```niz
brzi odmakao 2 | [4]:spori 7 (1):brzi 3 9 _
oba za jedan | 4 [7]:spori 1 (3):brzi 9 _
oba za jedan | 4 7 [1]:spori 3 (9):brzi _
brzi je na kraju | 4 7 1 {3}:spori 9 _:brzi
```

```rust
use leetcode_types::{ListNode, list_from};

/// Vrednost n-tog čvora od kraja; poslednji je prvi od kraja.
fn nth_from_end(head: &Option<Box<ListNode>>, n: usize) -> Option<i32> {
    let mut fast = head;
    for _ in 0..n {
        // Ako lista nema n čvorova, odgovora nema.
        fast = &fast.as_ref()?.next;
    }
    let mut slow = head;
    while let Some(node) = fast {
        fast = &node.next;
        slow = &slow.as_ref()?.next;
    }
    slow.as_ref().map(|node| node.val)
}

let list = list_from(&[4, 7, 1, 3, 9]);
assert_eq!(nth_from_end(&list, 2), Some(3));
assert_eq!(nth_from_end(&list, 5), Some(4)); // prvi čvor
assert_eq!(nth_from_end(&list, 6), None);
```

## Dvostruka brzina: sredina liste

Kad brzi pravi dva koraka, on pređe ceo put dok spori pređe pola (LeetCode 876).

```niz
početak | [4]:spori 7 1 3 9
posle 1 kruga | 4 [7]:spori (1):brzi 3 9
posle 2 kruga | 4 7 {1}:spori 3 (9):brzi
```

```rust
use leetcode_types::{ListNode, list_from};

fn middle(head: &Option<Box<ListNode>>) -> Option<i32> {
    let (mut slow, mut fast) = (head, head);
    // Brzi mora da ima oba koraka pred sobom.
    while let Some(next) = fast.as_ref().and_then(|node| node.next.as_ref()) {
        fast = &next.next;
        slow = &slow.as_ref()?.next;
    }
    slow.as_ref().map(|node| node.val)
}

assert_eq!(middle(&list_from(&[4, 7, 1, 3, 9])), Some(1));
assert_eq!(middle(&list_from(&[4, 7, 1, 3])), Some(1)); // druga od dve sredine
assert_eq!(middle(&None), None);
```

## Dvostruka brzina: ima li kruga

Ako poslednji čvor pokazuje nazad na neki raniji, lista nema kraj, pa je brojanje beskonačno (LeetCode 141). Dva pokazivača to otkriju bez ikakvog pamćenja ([na sceni](problem:0141#flojd)):

- bez kruga brzi stigne do kraja;
- sa krugom oba pre ili kasnije uđu u njega. Brzi se tada u svakom koraku približi sporom za jedno mesto, pa ga sigurno stigne, i ne može da ga preskoči.

Isti postupak radi i bez liste, gde god svaka vrednost vodi do tačno jedne sledeće. U ovom primeru sledeći broj je zbir kvadrata cifara ([LeetCode 202](problem:0202#flojd)):

```rust
fn next(mut n: u32) -> u32 {
    let mut sum = 0;
    while n > 0 {
        sum += (n % 10) * (n % 10);
        n /= 10;
    }
    sum
}

/// Da li niz stigne do 1, ili se vrti u krug?
fn is_happy(n: u32) -> bool {
    let (mut slow, mut fast) = (n, next(n));
    while slow != fast {
        slow = next(slow);
        fast = next(next(fast));
    }
    slow == 1 // i jedinica je krug: iz nje se stiže u nju samu
}

assert!(is_happy(19));
assert!(!is_happy(2));
```

Druga mogućnost je skup već viđenih vrednosti. On je jednostavniji, ali traži O(n) memorije, a dva pokazivača O(1).

## Gde počinje krug

Susret sporog i brzog kaže da krug postoji, ali mesto susreta nije početak kruga. Do početka vodi druga faza (LeetCode 142): jedan pokazivač se vrati na početak, drugi ostane na mestu susreta, i oba idu **po jedan** korak. Sretnu se tačno na početku kruga.

Zašto: neka je rep dug a, krug c, a susret je b koraka iza početka kruga. Spori je prešao a + b, brzi 2(a + b), a razlika a + b je ceo broj krugova. Ko sa mesta susreta napravi a koraka, stoji a + b = k·c iza početka kruga, dakle baš na njemu. Toliko koraka treba i pokazivaču iz glave.

```niz
susret na #5 | 3 2 0 -4 2 [7]:susret
druga faza | [3]:glava 2 0 -4 2 (7):susret
posle 1 koraka | 3 {2}:oba 0 -4 2 7
```

Ni lista nije potrebna. Kad su brojevi u nizu ispravna mesta u njemu, `i -> nums[i]` je lanac, a na ponovljen broj vode dva mesta, pa je on ulaz u krug ([Find the Duplicate Number](problem:0287#flojd)).

Kad se krug traži sa **svakog** mesta u nizu, dva pokazivača sama nisu dovoljna: isti neuspešan put bi se prolazio iznova. Zato se posle neuspeha ceo put obriše ([Circular Array Loop](problem:0457#spori_brzi)).

Isto važi za svaki niz u kome svaka vrednost vodi na tačno jednu sledeću. Ovde je to `x -> (x * x + 1) % 255`, od 3:

```rust
fn next(x: u32) -> u32 {
    (x * x + 1) % 255
}

/// (dužina repa, dužina kruga) za niz koji kreće od `start`.
fn cycle(start: u32) -> (usize, usize) {
    let (mut slow, mut fast) = (next(start), next(next(start)));
    while slow != fast {
        slow = next(slow);
        fast = next(next(fast));
    }
    // Druga faza: iz početka i sa susreta, po jedan korak.
    let (mut a, mut from_start) = (0, start);
    while from_start != slow {
        from_start = next(from_start);
        slow = next(slow);
        a += 1;
    }
    // Dužina kruga: jedan obilazak od njegovog početka.
    let (mut c, mut at) = (1, next(slow));
    while at != slow {
        at = next(at);
        c += 1;
    }
    (a, c)
}

// Provera grubom silom: indeks prvog ponavljanja.
let mut seen = vec![3u32];
while !seen.contains(&next(*seen.last().unwrap())) {
    seen.push(next(*seen.last().unwrap()));
}
let first = seen.iter().position(|&x| x == next(*seen.last().unwrap()));
let (a, c) = cycle(3);
assert_eq!(Some(a), first);
assert_eq!(a + c, seen.len());
```

**Brentov postupak** je druga mogućnost: kornjača stoji, zec ide sam, a kornjača skače do zeca posle 1, 2, 4, 8… koraka. Broj koraka od poslednjeg skoka do susreta je dužina kruga, a početak se zatim nađe sa dva pokazivača na tom razmaku. Čita manje čvorova, ali nije uvek brži: u [zadatku 141](problem:0141#brent) je kad kruga nema brži od Flojdovog, a kad je cela lista krug sporiji, jer dva nezavisna pokazivača procesor čita uporedo. Obe faze na listi: [Flojd](problem:0142#flojd) i [Brent](problem:0142#brent).

## Šta Rust dozvoljava, a šta ne

Dok oba pokazivača samo **čitaju**, problema nema: običnih referenci sme da bude koliko god treba. Svi primeri iznad su takvi.

Nevolja nastaje kad spori treba nešto da **promeni**. Tada mu je potrebna promenljiva referenca, a dok ona postoji, ne sme da postoji nijedna druga na istu listu:

```rust,compile_fail
use leetcode_types::list_from;

let mut head = list_from(&[1, 2, 3]);
let fast = &head; // čita
let slow = &mut head; // greška: fast je još u upotrebi
*slow = None;
println!("{:?}", fast);
```

Zabrana ima smisla: da se program preveo, `fast` bi pokazivao na oslobođenu listu. Izlazi su redom:

1. **Prvo sve pročitaj, pa tek onda menjaj.** Referencom za čitanje se sazna koliko koraka treba, a zatim se tamo dođe promenljivom referencom. Bez dodatne memorije.
2. **Kopija liste** za brzi pokazivač. Kratko, ali se plaća vremenom i memorijom.
3. **`unsafe`** i obični pokazivači. Kompajler tada više ne čuva ispravnost.

Prvi i drugi izlaz se mogu uporediti u zadatku 19: [dva prolaza](problem:0019#dva_prolaza) i [spori i brzi pokazivač](problem:0019#spori_brzi).

## Da li je to zaista brže

Često se kaže da je ovaj postupak bolji jer listu pređe jednom. Ali koraci se broje za oba pokazivača. Kod stalnog razmaka n u listi dužine L, brzi pravi L, a spori L − n koraka. Tačno toliko prave i dva odvojena prolaza: prvi da izbroji, drugi da stigne do mesta.

Prava korist je negde drugde:

- dužina ne može da se sazna, jer lista ima krug;
- podaci stižu redom i mogu da se pročitaju samo jednom;
- traži se odnos, na primer sredina, a dužina sama po sebi nije potrebna.

## Zamke

- **Provera pre dvostrukog koraka.** Brzi preskače jedan čvor, pa treba proveriti i njega i sledeći.
- **Pomeraj za jedan.** Da li spori treba da stane **na** traženom čvoru ili **ispred** njega? Za uklanjanje treba mesto ispred, ili [&mut Option](pojam:mut-option), koji je baš to mesto.
- **Dve sredine.** Kod parnog broja čvorova postoje dve, a uslov petlje određuje koja se dobija.
