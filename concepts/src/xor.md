---
title: XOR
summary: Isključivo ili: bit je 1 kad su dva bita različita. Broj sam sa sobom daje nulu, pa se parovi poništavaju.
related: operacije-nad-bitovima, bitmaska, pomeranje-bitova, brojanje-bitova-po-mestu, konacni-automat, grejov-kod, fold, wrapping-neg, parnost, sprag-grandi
---
## Čemu služi

XOR (isključivo ili, u Rustu `^`) poredi dva broja bit po bit. Bit rezultata je 1 kad su bitovi **različiti**, a 0 kad su isti. Na prvi pogled je to samo još jedna operacija nad bitovima. Ali ima osobine koje nema nijedna druga, i zbog njih rešava zadatke koji bi inače tražili tabelu:

- naći jedini broj bez para, bez ikakve dodatne memorije;
- zameniti ili obrnuti odabrane bitove jednom naredbom;
- uporediti dva stanja i dobiti tačno mesta na kojima se razlikuju.

```niz
a       | 1 1 0 0
b       | 1 0 1 0
a ^ b   | ~0 {1} {1} ~0
```

## Četiri osobine

```rust
let (a, b, c) = (0b1100_u8, 0b1010_u8, 0b0110_u8);

assert_eq!(a ^ a, 0);               // broj sam sa sobom se poništi
assert_eq!(a ^ 0, a);               // nula ne menja ništa
assert_eq!(a ^ b, b ^ a);           // redosled nije bitan
assert_eq!((a ^ b) ^ c, a ^ (b ^ c)); // ni grupisanje
```

Iz poslednje dve sledi da XOR celog niza ne zavisi od redosleda brojeva. Niz sme u mislima da se preuredi kako god je zgodno, na primer tako da članovi svakog para stoje zajedno. Iz prve dve onda sledi da svaki par nestane.

Još jedna posledica: XOR je **sam svoj inverz**. Ako je `c = a ^ b`, onda je `c ^ b = a`. Isti korak i dodaje i uklanja.

```rust
let secret = 0b1011_0110_u8;
let key = 0b0101_1100_u8;
let hidden = secret ^ key;
assert_eq!(hidden ^ key, secret); // ponovo isti ključ vraća original
```

## Usamljen broj

Ako se svaki broj u nizu javlja dvaput, osim jednog, XOR svih brojeva je baš taj jedan. To je rešenje zadatka [Single Number](problem:0136#xor):

```rust
let nums = [5, 0, -3, 5, 7, -3, 0];
assert_eq!(nums.iter().fold(0, |acc, &x| acc ^ x), 7);
```

**Zašto je tačno, bit po bit.** Uzmi jedno mesto, na primer bit 3. Bit 3 rezultata je 1 tačno kad je broj jedinica na tom mestu, u celom nizu, **neparan**. Svaki par donosi na to mesto 0 ili 2 jedinice, dakle paran broj. Neparnost zato zavisi samo od usamljenog broja. To važi za svako mesto, pa se rezultat i usamljen broj slažu u svim bitovima.

Drugim rečima: XOR je sabiranje bez prenosa, sabiranje po modulu 2 na svakom mestu posebno. Kad se brojevi ponavljaju triput, isti postupak se radi po modulu 3; vidi [Brojanje bitova po mestu](pojam:brojanje-bitova-po-mestu). Šta se sve može zaključiti samo iz parnog i neparnog, opisuje stranica [Parity](pojam:parnost).

Parovi ne moraju da postoje u ulazu, mogu i da se naprave. Kad iz brojeva od 0 do n nedostaje jedan, uz svaki broj se u XOR doda i njegovo mesto. Tada je bez para samo onaj koji nedostaje: [Missing Number](problem:0268#xor).

Isto važi i za dva spiska: ako su u drugom isti članovi u drugom redu, i još jedan, XOR oba spiska zajedno je taj jedan. Tako se nalazi dodato slovo u zadatku [Find the Difference](problem:0389#xor), i kad je dodato slovo koje je već postojalo.

```rust
let nums = [3, 0, 5, 1, 6, 2];
let n = nums.len() as i32; // broj n nema svoje mesto, pa se dodaje
let acc = nums.iter().zip(0..).fold(n, |acc, (&x, i)| acc ^ i ^ x);
assert_eq!(acc, 4);
```

## Obrtanje odabranih bitova

`x ^ maska` obrne tačno bitove gde maska ima jedinicu, a ostale ostavi:

```rust
let flags = 0b0000_1111_u8;
assert_eq!(flags ^ 0b0000_0101, 0b0000_1010); // obrnuti bitovi 0 i 2
assert_eq!(flags ^ 0b1111_1111, !flags);      // sve jedinice: isto što i !
```

U skupu zapisanom kao [bitmaska](pojam:bitmaska) to znači „ako je unutra izbaci, inače dodaj“.

## Gde se razlikuju

`a ^ b` ima jedinice tačno na mestima gde se a i b razlikuju. Broj tih jedinica je Hemingovo rastojanje, a najniža od njih je prvo mesto razlike:

```rust
let (a, b) = (0b1011_0010_u8, 0b1001_0110_u8);
let diff = a ^ b;
assert_eq!(diff, 0b0010_0100);
assert_eq!(diff.count_ones(), 2);      // razlikuju se na dva mesta
assert_eq!(diff.trailing_zeros(), 2);  // prvo mesto razlike je bit 2
```

Najviša jedinica je prvo mesto razlike gledano **sleva**. Iznad nje je početak koji je obojici zajednički, i na tome stoji izabrano rešenje zadatka [Bitwise AND of Numbers Range](problem:0201#razlika).

Susedni brojevi u [Grejovom kodu](pojam:grejov-kod) se razlikuju u jednom bitu, a nalaze se baš ovako: `i ^ (i >> 1)`.

## Dva usamljena broja

Kad par nemaju dva broja, XOR celog niza je njihova razlika `a ^ b`. Bilo koja njena jedinica deli niz na dve strane: članovi para su uvek na istoj, a dva tražena broja na različitim. Na jednoj strani zato ostaje samo jedan od njih, a drugi se dobija iz razlike:

```rust
let nums = [1, 2, 1, 3, 2, 5];
let diff = nums.iter().fold(0_i32, |acc, &x| acc ^ x);
assert_eq!(diff, 3 ^ 5);

let bit = diff & diff.wrapping_neg(); // najniža jedinica razlike
let a = nums.iter().filter(|&&x| x & bit != 0).fold(0, |acc, &x| acc ^ x);
assert_eq!((a, diff ^ a), (3, 5));
```

Korak po korak: [Single Number III](problem:0260#podela). Zašto stoji [wrapping_neg](pojam:wrapping-neg), a ne običan minus, piše na njegovoj stranici.

## Kada ne pomaže

- **Broj se javlja triput.** Neparan broj ponavljanja se ne poništava. Tri jednaka broja daju taj broj, pa XOR celog niza meša usamljen broj sa svim trojkama.
- **Dva usamljena broja.** Rezultat je njihov XOR, a ne jedan od njih. Treba još jedan korak: podeliti niz po bitu u kom se razlikuju. Vidi ispod.
- **Stavke nisu brojevi.** Za tekst ili zapise treba skup ili mapa.

## Zamke

- **Redosled operacija.** U Rustu operatori nad bitovima imaju prednost pred poređenjem, pa se `a ^ b == 0` čita kao `(a ^ b) == 0`. U C-u je obrnuto, pa prepisan kod vredi dopuniti zagradama.
- **`^` nije stepen.** `2 ^ 3` je 1, a ne 8. Stepen je `2_i32.pow(3)`.
- **Zamena bez pomoćne promenljive** (`a ^= b; b ^= a; a ^= b;`) je poznata caka, ali pokvari vrednost kad su a i b ista promenljiva, i nije brža. U Rustu se piše `std::mem::swap`.

```rust
assert_eq!(2 ^ 3, 1);
assert_eq!(2_i32.pow(3), 8);
assert!(0b0110 ^ 0b0110 == 0);
```
