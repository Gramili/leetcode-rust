---
title: Palindrome
serbian: Palindrom
summary: Niz koji se isto čita sleva nadesno i zdesna nalevo.
related: tekst, dva-pokazivaca, matematika, manacherov-algoritam, dp-po-intervalima, parnost
---
## Šta je palindrom

Reč „kapak“ se sa obe strane čita isto. Isto važi i za broj 12321. Takav niz se zove palindrom. Prvi element je jednak poslednjem, drugi pretposlednjem, i tako do sredine.

```niz
neparna dužina | [k] (a) {p} (a) [k]
parna dužina | [a] (b) (b) [a]
```

Kod neparne dužine postoji srednji element, koji nema para i može da bude bilo šta. Kod parne dužine sredina je **između** dva elementa. Na tu razliku se lako zaboravi, a oba slučaja moraju da rade.

## Provera

Porede se krajevi, pa se ide ka sredini. Čim se jedan par razlikuje, odgovor je poznat:

```rust
fn is_palindrome(s: &[u8]) -> bool {
    let n = s.len();
    (0..n / 2).all(|i| s[i] == s[n - 1 - i])
}

assert!(is_palindrome(b"kapak"));
assert!(is_palindrome(b"abba"));
assert!(!is_palindrome(b"kaput"));
assert!(is_palindrome(b"")); // nema para koji bi se razlikovao
```

Provera traje O(n), a dodatna memorija nije potrebna. [Povezana lista](pojam:povezana-lista) ne može da se čita od kraja, pa se tu jedna polovina [okrene u mestu](problem:0234#polovina). Obrtanje celog niza i poređenje sa originalom je kraće za pisanje, ali pravi kopiju:

```rust
let word = "kapak";
let reversed: String = word.chars().rev().collect();
assert_eq!(word, reversed);
```

## Osobina na kojoj se sve zasniva

Kad se palindromu skinu oba kraja, i ostatak je palindrom. Važi i obrnuto: ako se palindromu na oba kraja doda **isti** element, opet se dobija palindrom.

```niz
sredina | _ _ {p} _ _
dodat par a | _ (a) {p} (a) _
dodat par k | [k] (a) {p} (a) [k]
```

Iz prvog smera se dobija provera od krajeva ka sredini. Iz drugog se dobija traženje od sredine ka krajevima, koje odjednom nalazi sve palindrome sa istom sredinom.

## Palindrom od zadatih slova

Sve što nije u sredini dolazi u paru. Zato se od datih slova palindrom može složiti tačno kad je najviše jedno od njih neparno, a za to je dovoljna [parnost](pojam:parnost), bez tačnih brojeva. Vidi [Palindrome Permutation](problem:0266#zadatak).

Leva polovina uz to određuje desnu. Ko nabraja sve palindrome, nabraja samo redoslede polovine: za 16 slova najviše 40.320, umesto milijardi. Vidi [Palindrome Permutation II](problem:0267#polovina).

## Palindrom od dve reči

Kad je spoj dve reči palindrom, duža nosi kraću pročitanu unazad, a ono što joj preostane je u sredini i mora i samo da bude palindrom: „sll“ + „s“ je „s“, „ll“, „s“. Zato za izabrano mesto sečenja postoji najviše jedan partner, i ne mora da se isprobava svaka reč sa svakom. Vidi [Palindrome Pairs](problem:0336#zadatak).

## Broj kao palindrom

Broj se može pretvoriti u tekst, ali i ne mora. Cifre se skidaju sa kraja deljenjem sa 10, pa se od njih gradi obrnut broj. Dovoljno je obrnuti polovinu cifara i uporediti je sa drugom polovinom.

Negativan broj po dogovoru nije palindrom, jer se znak minus nalazi samo sa jedne strane. To se vidi u zadatku sa LeetCode-a broj 9.

## Na šta paziti

- **Podniska ili podniz.** „Najduža palindromska podniska“ mora da bude neprekidna, a podniz ne mora. To su dva različita zadatka, sa različitim rešenjima.
- **Velika i mala slova, razmaci i znaci.** Neki zadaci traže da se zanemare. Tada se preskaču tokom poređenja.
- **Prazan niz i jedan element** jesu palindromi.
