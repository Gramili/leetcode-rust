---
title: Expand around center
serbian: Širenje iz centra
summary: Umesto da se biraju krajevi, bira se sredina, pa se deo širi na obe strane dok uslov važi.
related: palindrom, dva-pokazivaca, gruba-sila, dinamicko-programiranje, manacherov-algoritam
---
## Ideja

Kad se traži neprekidan deo niza, prirodno je isprobati sve početke i sve krajeve. To je oko n² / 2 delova, a svaki još treba proveriti. Ako je deo **simetričan**, postoji bolji način: simetričan deo je određen svojom sredinom. Dovoljno je isprobati sredine i od svake ići ka spolja.

```niz
sredina | a b [c] b x
jednaki susedi, širi se | a (b) [c] (b) x
a i x se razlikuju, kraj | {a}:≠ b c b {x}:≠
```

Prva razlika odmah završava posao za tu sredinu. Svaki duži deo sa istom sredinom morao bi da sadrži isti nejednak par.

## Dve vrste sredina

Deo neparne dužine ima element u sredini. Kod parne dužine sredina je **između** dva elementa:

```niz
neparna | b [a] b
parna | b [a] [a] b
```

Za n elemenata postoji n sredina prve i n − 1 sredina druge vrste. Ko zaboravi drugu vrstu, nikad neće naći `baab`.

## Kod

Najlakše je da obe vrste obradi ista funkcija. Deo se pamti kao poluotvoren opseg `l..r`, pa parna sredina počinje praznim delom, `i..i`:

```rust
/// Širi l..r dok su elementi sa obe strane jednaki.
fn expand(t: &[u8], mut l: usize, mut r: usize) -> (usize, usize) {
    while l > 0 && r < t.len() && t[l - 1] == t[r] {
        l -= 1;
        r += 1;
    }
    (l, r)
}

let t = b"xbaaby";
assert_eq!(expand(t, 2, 3), (2, 3)); // sredina je prvo a: ništa više
assert_eq!(expand(t, 3, 3), (1, 5)); // između dva a: "baab"
```

Redosled uslova je važan. Provere ivica moraju da budu ispred poređenja, jer se `t[l - 1]` za `l = 0` ne sme ni izračunati.

## Zašto se ništa ne propušta

Svaki palindrom ima tačno jednu sredinu, a isprobavaju se sve. Od prave sredine širenje ne može da stane pre krajeva palindroma, jer su mu svi parovi jednaki. Zato se najduži sigurno nađe.

## Ista ideja, drugo pitanje

Svako uspešno širenje je jedan palindrom više. Zato se ista petlja koristi i za prebrojavanje (LeetCode 647):

```rust
fn count_palindromes(t: &[u8]) -> usize {
    let mut count = 0;
    for i in 0..t.len() {
        for (from, to) in [(i, i + 1), (i, i)] {
            let (mut l, mut r) = (from, to);
            count += r - l; // samo slovo je već palindrom
            while l > 0 && r < t.len() && t[l - 1] == t[r] {
                l -= 1;
                r += 1;
                count += 1;
            }
        }
    }
    count
}

assert_eq!(count_palindromes(b"abc"), 3);
assert_eq!(count_palindromes(b"aaa"), 6); // a, a, a, aa, aa, aaa
```

## Složenost

Sredina ima 2n − 1, a svaka se širi najviše n / 2 koraka, pa je vreme **O(n²)** u najgorem slučaju. On nastaje kad su svi elementi jednaki. Na običnom tekstu većina sredina stane odmah, pa je posla mnogo manje. Dodatna memorija je **O(1)**.

Najgori slučaj može i da se ukloni. [Manacherov algoritam](pojam:manacherov-algoritam) širi iz istih sredina, ali koristi ono što je već saznao, pa je uvek O(n).

Poređenje sa drugim rešenjima, sa merenjima, nalazi se uz zadatak [Longest Palindromic Substring](problem:0005#poredjenje).

## Kada ne pomaže

- Uslov nije simetričan. Za „najduži deo bez ponavljanja“ sredina ne znači ništa, i tu služi [klizni prozor](pojam:klizni-prozor).
- Elementi smeju da se preskaču. Najduži palindromski **podniz** nema neprekidnu sredinu od koje bi se širilo, pa se rešava [dinamičkim programiranjem](pojam:dinamicko-programiranje).
- Potreban je odgovor za mnogo delova istog teksta. Tada je bolje jednom popuniti tabelu.

Korak po korak: [rešenje sa širenjem](problem:0005#sirenje).
