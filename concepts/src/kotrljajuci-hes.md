---
title: Rolling hash
serbian: Kotrljajući heš
summary: Heš prozora koji se pri pomeranju popravi u stalnom broju koraka, umesto da se računa iznova.
related: hes-tabela, klizni-prozor, kmp, cifra-po-cifra, tekst, gruba-sila
---
## Čemu služi

Treba uporediti mnogo delova teksta iste dužine sa jednom reči, ili međusobno. Svako poređenje ide slovo po slovo i može da bude skupo. Ako se svaki deo zameni **jednim brojem**, poređenje postaje jedan korak.

Običan heš ne pomaže, jer bi se za svaki deo računao od početka. Kotrljajući heš koristi to što se susedni delovi razlikuju samo u dva slova: jedno izađe, jedno uđe. Pretraga teksta na ovaj način zove se **Rabin-Karpov algoritam**.

## Tekst kao broj

Slova se gledaju kao cifre broja. Sa običnim ciframa i osnovom 10 prozor od tri cifre klizi preko `31415` ovako:

```niz
314 | [3] [1] [4] 1 5
141 | ~3 [1] [4] [1] 5
415 | ~3 ~1 [4] [1] [5]
```

Od 314 do 141 se stiže u dva koraka: oduzmi 3 · 100, pa pomnoži sa 10 i dodaj 1. Broj cifara u prozoru nije bitan, uvek su to ista dva koraka.

## Zašto ostatak

Za reč od sto slova broj bi bio ogroman. Zato se posle svakog koraka pamti samo ostatak pri deljenju nekim velikim brojem. Sabiranje i množenje se slažu sa ostatkom, pa račun i dalje važi.

```rust
const BASE: u64 = 31;
const MOD: u64 = 1_000_000_007;

fn add(hash: u64, byte: u8) -> u64 {
    (hash * BASE + u64::from(byte)) % MOD
}

/// Heš svakog dela dužine m. Pretpostavlja 1 <= m <= text.len().
fn hashes(text: &[u8], m: usize) -> Vec<u64> {
    let top = (1..m).fold(1, |power, _| power * BASE % MOD);
    let mut hash = text[..m].iter().fold(0, |h, &b| add(h, b));
    let mut all = vec![hash];
    for (out, &new) in text.iter().zip(&text[m..]) {
        // + MOD čuva razliku od odlaska ispod nule.
        let without = (hash + MOD - u64::from(*out) * top % MOD) % MOD;
        hash = add(without, new);
        all.push(hash);
    }
    all
}

let all = hashes(b"abcab", 2);
assert_eq!(all.len(), 4);
assert_eq!(all[0], all[3]);   // "ab" na početku i na kraju
assert_ne!(all[0], all[1]);   // "ab" i "bc"
```

`top` je vrednost prvog mesta u prozoru, kao stotina u primeru iznad. Računa se jednom.

## Isti heš ne znači isti tekst

Mogućih tekstova ima više nego ostataka, pa neki moraju da dele isti. To se zove **sudar**:

```rust
let hash = |word: &str| {
    word.bytes()
        .fold(0_u64, |h, b| (h * 31 + u64::from(b)) % 1_000_000_007)
};
assert_eq!(hash("telosak"), hash("sanumis"));
```

Zaključak je siguran samo u jednom smeru:

| Heševi | Tekstovi |
|---|---|
| različiti | sigurno različiti |
| isti | verovatno isti, **mora da se proveri** |

Provera se radi samo kad se heševi poklope, pa retko košta. Bez nje bi rešenje bilo samo verovatno tačno.

## Izbor osnove i modula

- **Osnova** treba da bude veća od broja različitih slova, da dve kratke reči ne bi dobile isti broj. Za mala engleska slova se često uzima 31.
- **Modul** treba da bude velik i prost, a da proizvod dva ostatka staje u tip. Sa modulom oko milijarde proizvod staje u `u64`.
- **Modul 2⁶⁴**, odnosno samo prelivanje, je najbrži, jer nema deljenja. Ali za njega postoje poznati tekstovi koji prave sudare za svaku osnovu.
- Kad tekst šalje neko kome se ne veruje, osnova se bira **nasumično** pri pokretanju.

## Složenost

Priprema i pomeranja zajedno su O(m + n) u proseku. Ako bi se heš lažno poklapao na svakom mestu, svaki put bi se proveravalo m slova, pa je najgore O(m · n). Dodatna memorija je O(1), ako se heševi ne čuvaju.

## Kad ostatak uopšte ne smeta

Ako su tražene vrednosti manje od modula, ostatak je sam broj i sudara nema. U zadatku [Additive Number](problem:0306#poceci) su „slova“ zaista cifre, osnova je 10, a modul 2⁶⁴. Svaki broj iz teksta ima manje od 20 cifara, pa je razlika dva heša tačna vrednost tog broja, bez ikakve provere.

## Kada se isplati

Za jednu reč postoje brža rešenja, što se vidi u [poređenju uz zadatak 28](problem:0028#poredjenje). Prednost dolazi kad se **mnogo** delova poredi:

- više reči iste dužine traži se jednim prolazom, sa skupom njihovih heševa;
- najduži deo koji se ponavlja nalazi se [binarnom pretragom](pojam:binarna-pretraga) dužine, gde se za svaku dužinu heševi svih delova stave u skup;
- isti delovi se pronalaze u dva velika dokumenta.

## Kotrljanje preko reči

Isti princip radi i kad elementi nisu slova. U zadatku [Substring with Concatenation](problem:0030#otisci) prozor se pomera za celu reč, a heš prozora je **zbir** otisaka. Zbir ne zavisi od redosleda, što je tamo baš potrebno. Ovde bi to bila greška: `ab` i `ba` ne smeju da imaju isti heš, pa se svako mesto množi drugim stepenom osnove.

## Na šta paziti

- **Oduzimanje bez znaka.** Razlika dva ostatka može da bude negativna. Zato se prvo doda modul.
- **Zaboravljen ostatak** posle množenja dovodi do prekoračenja tek na dužim tekstovima, pa mali primeri prođu.
- **Dužina prozora je stalna.** Za reči različitih dužina potreban je poseban prolaz za svaku dužinu.

Korak po korak, uključujući i sudar: [rešenje u zadatku 28](problem:0028#hes).

Tekst može da se čita i sa oba kraja: ako su heš unapred i heš unazad jednaki, verovatno je palindrom. Oba se produže jednim slovom u stalnom broju koraka, kao u [zadatku 214](problem:0214#hes).

Heš celog dela umesto samog dela poredi i [Merkle tree](celina:data_structures/merkle_tree): tamo se heševi slažu u stablo, pa se nađe gde se dva velika skupa podataka razlikuju.

Mnogo reči iste dužine jednim prolazom, sa prostim modulom i nasumičnom osnovom, i izmereno prema heš tabeli i `str::find`: [Rabin-Karp](celina:algorithms/rabin_karp).
