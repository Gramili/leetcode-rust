---
title: Parity
serbian: Parnost
summary: Umesto celog broja pamti se samo da li je paran ili neparan. To je jedan bit, i često je dovoljan za odgovor.
related: xor, prebrojavanje, bitmaska, modularna-aritmetika, palindrom, operacije-nad-bitovima
---
## Ideja

Parnost broja je odgovor na jedno pitanje: da li se može podeliti u parove bez ostatka. Kad zadatak pita „da li sve ima svog para“, „da li je prekidač na kraju uključen“ ili „može li ovo ikako da se izvede“, tačan broj često nije bitan. Dovoljno je znati da li je paran.

```niz
slovo | a c r
koliko puta | 3 2 2
parnost | {1} ~0 ~0
```

Od broja se tako zadrži samo poslednji bit. Manje se pamti, a ponekad se iz parnosti odmah vidi i da rešenje **ne postoji**.

## Računanje sa parnostima

Parnost zbira zavisi samo od parnosti sabiraka. Isto i isto daje parno, različito daje neparno. To je tačno operacija [XOR](pojam:xor) nad jednim bitom:

```rust
for a in 0..20_u32 {
    for b in 0..20_u32 {
        assert_eq!((a + b) % 2, (a % 2) ^ (b % 2));
    }
}
```

Zato brojač nikad ne mora ni da postoji. Dovoljan je bit koji se kod svakog pojavljivanja obrne:

```rust
let mut odd = false;
for _ in 0..7 {
    odd = !odd;
}
assert!(odd); // sedam obrtanja: neparno
```

Kad se prekidač pritiska više puta, stanje na kraju zavisi samo od parnosti broja pritisaka. U zadatku [Bulb Switcher](problem:0319#delioci) je taj broj jednak broju delilaca, a on je neparan samo kod kvadrata. Zato cela simulacija može da se zameni [jednim korenom](problem:0319#koren).

## Dvadeset šest parnosti odjednom

Kad se prati parnost više stvari, svaka dobije svoj bit u [maski](pojam:bitmaska). XOR sa `1 << k` obrne samo bit k, a ostale ne dira:

```rust
/// Bit slova je 1 kad se ono javlja neparan broj puta.
fn odd_letters(word: &str) -> u32 {
    word.bytes().fold(0, |odd, letter| odd ^ 1 << (letter - b'a'))
}

assert_eq!(odd_letters("abab"), 0);
assert_eq!(odd_letters("aaab"), 0b11);         // a triput, b jednom
assert_eq!(odd_letters("caaracr"), 0b1);       // samo a
```

Od slova reči može da se složi [palindrom](pojam:palindrom) tačno kad je u toj maski najviše jedna jedinica. To je izabrano rešenje zadatka [Palindrome Permutation](problem:0266#maska). Ista maska u [sledećem zadatku](problem:0267#polovina) kaže i **kada** je par potpun: bit se tada vrati na nulu.

## Parnost dela teksta

Parnosti se mogu i oduzimati, a oduzimanje je opet XOR. Ako se zna maska za svaki početak reči, maska dela od i do j je XOR dve maske. Radi isto kao [prefiksni zbirovi](pojam:prefiksni-zbirovi):

```rust
let word = "xabbay";
let mut prefix = vec![0_u32];
for letter in word.bytes() {
    let last = prefix[prefix.len() - 1];
    prefix.push(last ^ 1 << (letter - b'a'));
}

// Deo „abba“, od mesta 1 do mesta 5: sva slova su u parovima.
assert_eq!(prefix[5] ^ prefix[1], 0);
// Deo „abb“: bez para je samo a.
assert_eq!(prefix[4] ^ prefix[1], 0b1);
```

## Parnost kao dokaz da ne može

Ako svaki dozvoljen potez čuva neku parnost, stanje sa drugom parnošću je nedostižno, ma koliko se poteza napravilo. Ne mora ništa da se pretražuje.

Primer: na tablu su napisani brojevi, a potez briše dva i upisuje njihovu razliku. Parnost zbira se pri tome ne menja, jer su a + b i a − b iste parnosti. Od brojeva 1 do 10, čiji je zbir 55, zato nikad ne može da ostane nula:

```rust
let mut board: Vec<i32> = (1..=10).collect();
let before = board.iter().sum::<i32>() % 2;
while board.len() > 1 {
    let (a, b) = (board.pop().unwrap(), board.pop().unwrap());
    board.push((a - b).abs());
    assert_eq!(board.iter().sum::<i32>() % 2, before);
}
assert_eq!(board[0] % 2, 1); // neparan, dakle nije nula
```

Ista vrsta dokaza kod slova glasi: zbir svih pojavljivanja je dužina reči. Kad je dužina parna, neparnih slova ima paran broj. Tačno jedno neparno slovo se tada ne može ni desiti.

Ista boja može da bude i **strategija**. U zadatku [Predict the Winner](problem:0486#jedan_red) se uzima broj sa kraja reda. Na parnom broju polja krajevi su različite boje, a posle svakog poteza prvog su oba kraja iste, druge boje. Prvi zato pokupi celu boju koju izabere.

Isto važi i za znakove: promena plusa u minus menja zbir za dvostruku vrednost broja. Zato u zadatku [Target Sum](problem:0494#zadatak) cilj druge parnosti od ukupnog zbira ne može da se dobije, ma kako se znakovi rasporedili.

## Parnost temena

Slika od pravougaonika ima lepo svojstvo: broj temena u nekoj tački iste je parnosti kao zbir pokrivenosti četiri polja oko nje. Pravougaonik taj zbir uveća za 1 ako mu je tu teme, za 2 ako mu je tu ivica, a za 4 ako je tačka unutra. Zato temena koja se javljaju neparan broj puta određuju koja su polja pokrivena neparan broj puta.

U zadatku [Perfect Rectangle](problem:0391#temena) odatle sledi da rupe nema čim su neparna samo četiri spoljna ugla. Parnost ipak ne razlikuje jedan od tri, pa višak mora da isključi površina. Dokaz slikom je u sceni [Zadatak](problem:0391#zadatak).

## Bit parnosti kod prenosa podataka

Uz svaki bajt može da se pošalje još jedan bit, takav da ukupan broj jedinica bude paran. Ako se u prenosu obrne jedan bit, broj postane neparan i greška se primeti:

```rust
let byte = 0b0110_1001_u8;
let check = byte.count_ones() % 2; // bit koji se šalje uz bajt
assert_eq!((byte.count_ones() + check) % 2, 0);

let damaged = byte ^ 0b0000_1000; // jedan bit se pokvario
assert_eq!((damaged.count_ones() + check) % 2, 1); // primećeno

let twice = byte ^ 0b0001_1000; // pokvarila su se dva
assert_eq!((twice.count_ones() + check) % 2, 0); // nije primećeno
```

Poslednji red pokazuje i granicu: dve greške se ponište, baš kao dva ista slova.

## Kada nije dovoljna

- **Traži se koliko, a ne da li ima para.** Parnost ne razlikuje dva od četiri. Za to služi [prebrojavanje](pojam:prebrojavanje).
- **„Nijednom“ i „dvaput“ izgledaju isto.** Oba su parna. Ako je razlika bitna, treba još jedan bit: da li se uopšte pojavilo.
- **Grupe nisu parovi, nego trojke.** Tada se računa po modulu 3; vidi [Modularna aritmetika](pojam:modularna-aritmetika).

## Zamke

**Neparno nije isto što i jednom.** Slovo koje se javlja tri puta je neparno, a ima i par. U zadatku sa svim palindromima baš na tome padaju rešenja koja neparno slovo stave samo u sredinu.

**Ostatak negativnog broja.** U Rustu je `-3 % 2` jednako −1, a ne 1. Provera `x % 2 == 1` zato za negativne neparne brojeve ne radi. Ispravno je `x % 2 != 0`, ili `x & 1 == 1`:

```rust
assert_eq!(-3 % 2, -1);
assert!(-3 % 2 != 0);
assert_eq!(-3 & 1, 1);
```

**Odgovor se ne zna pre kraja.** Dok ima nepročitanih elemenata, svaki može nekom da bude par. Zbog toga petlja koja prati parnost po pravilu mora da stigne do kraja ulaza.

## Složenost

O(n) vremena, jedna laka operacija po elementu. Memorija je jedan bit po vrsti elementa, pa cela engleska azbuka staje u jedan `u32`.
