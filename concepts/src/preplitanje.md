---
title: Interleaving
serbian: Preplitanje
summary: Dva niza se pomešaju u jedan, a svaki zadrži svoj redosled. Broj načina je binomni koeficijent, a svaki način je put kroz mrežu.
related: kretanje-po-mrezi, spajanje-sortiranih-nizova, binomni-koeficijenti, dinamicko-programiranje, tekst, jedan-red-tabele, zip, kruzni-raspored
---
## O čemu je reč

Dva špila karata se promešaju jednim potezom: karte se izmešaju, ali su karte iz istog špila i dalje u starom redosledu. To je **preplitanje**. U njemu važe dva pravila:

- svaki član oba niza se upotrebi tačno jednom;
- članovi istog niza ostaju u redosledu u kom su bili.

Koliko se članova uzme zaredom iz istog niza nije ograničeno. Uzimanje naizmenično, jedan pa jedan, samo je jedan od mnogih načina.

```niz
prvi niz | [a] [b]
drugi niz | (x) (y) (z)
jedno preplitanje | (x) [a] (y) (z) [b]
nije preplitanje | (x) [b] (y) (z) [a]
```

U poslednjem redu je b ispred a, a u prvom nizu je bilo obrnuto.

## Preplitanje je put kroz mrežu

Stanje u toku preplitanja opisuju dva broja: koliko je uzeto iz prvog niza i koliko iz drugog. Uzeti iz prvog je korak nadole, a iz drugog korak udesno. Celo preplitanje je onda put od gornjeg levog do donjeg desnog ugla tabele, i svakom putu odgovara tačno jedan redosled uzimanja.

Zbog toga se zadaci o preplitanju rešavaju kao [kretanje po mreži](pojam:kretanje-po-mrezi). Dužina složenog dela nije treći podatak: ona je zbir prva dva broja. Ko to previdi, napravi tabelu sa jednom dimenzijom viška.

## Koliko ih ima

Od m + n mesta treba izabrati m za članove prvog niza. Ostalo je određeno, pa je broj načina [binomni koeficijent](pojam:binomni-koeficijenti):

```rust
fn interleavings(m: u128, n: u128) -> u128 {
    // Posle svakog koraka je all binomni koeficijent, pa je deljenje tačno.
    (1..=m).fold(1, |all, k| all * (n + k) / k)
}

assert_eq!(interleavings(2, 3), 10);
assert_eq!(interleavings(10, 10), 184_756);
assert_eq!(interleavings(30, 30), 118_264_581_564_861_424);
```

Ovo broji redoslede uzimanja. Kad u nizovima ima istih članova, različiti redosledi daju isti rezultat, pa različitih reči ima manje. Od `aa` i `a` se na tri načina dobije ista reč `aaa`.

## Sva preplitanja

Kad ih treba ispisati, dovoljna je [rekurzija](pojam:rekurzija): prvi član rezultata je ili prvi član jednog, ili prvi član drugog niza.

```rust
fn all(a: &[u8], b: &[u8], done: &mut Vec<u8>, out: &mut Vec<String>) {
    if a.is_empty() && b.is_empty() {
        out.push(String::from_utf8(done.clone()).unwrap());
    }
    if let Some((&first, rest)) = a.split_first() {
        done.push(first);
        all(rest, b, done, out);
        done.pop(); // vrati stanje pre druge mogućnosti
    }
    if let Some((&first, rest)) = b.split_first() {
        done.push(first);
        all(a, rest, done, out);
        done.pop();
    }
}

let mut out = Vec::new();
all(b"ab", b"xy", &mut Vec::new(), &mut out);
assert_eq!(out, ["abxy", "axby", "axyb", "xaby", "xayb", "xyab"]);
```

Za proveru da li je nešto preplitanje ovo je preskupo. Dva niza od po 30 članova imaju više od sto miliona milijardi redosleda.

## Provera: da li je reč preplitanje druge dve

To je zadatak [Interleaving String](problem:0097). Kad obe reči nude isto slovo, unapred se ne zna iz koje ga treba uzeti, pa pohlepan izbor ume da promaši:

```rust
/// Uzima iz prve reči kad god može. Deluje razumno, a nije tačno.
fn greedy(a: &str, b: &str, c: &str) -> bool {
    let (mut a, mut b) = (a.chars().peekable(), b.chars().peekable());
    c.chars().all(|letter| {
        a.next_if_eq(&letter).is_some() || b.next_if_eq(&letter).is_some()
    })
}

assert!(greedy("ab", "cd", "acbd"));
// a a (a a c) b jeste preplitanje, ali pohlepan izbor potroši
// oba slova a iz prve reči, i c ostane zarobljeno.
assert!(!greedy("aab", "aac", "aaacab"));
```

Ispravno rešenje prati sva moguća stanja. Posle k pročitanih slova to je skup brojeva i, gde je i broj slova uzetih iz prve reči. Jedan bit po stanju je dovoljan, pa cela provera ima nekoliko operacija po slovu: [dijagonale kao bitovi](problem:0097#bitovi). Uobičajeno rešenje je tabela, svedena na [jedan red](problem:0097#jedan_red).

## Kad je izbor očigledan

Nije svako preplitanje težak zadatak. Pri [spajanju sortiranih nizova](pojam:spajanje-sortiranih-nizova) se traži samo jedno, i to sortirano. Tu pohlepan izbor jeste ispravan: uvek se uzme manji od dva prva člana. Kad su jednaki, oba izbora daju isti niz vrednosti. Tako rade [Merge Two Sorted Lists](problem:0021) i [Merge Sorted Array](problem:0088).

Razlika je u tome ko određuje redosled. Pri spajanju ga određuju same vrednosti, pa je sledeći član uvek poznat. Pri proveri ga zadaje treća reč, a ona ne kaže iz kog je niza koje slovo.

## Naizmenično, jedan pa jedan

Najprostije preplitanje ne bira ništa: uzima se po jedan član iz svakog niza, ukrug, a ko se potroši ispada. Redosled određuje samo položaj. Prvo idu svi prvi članovi, pa svi drugi, i tako dalje. To je [kružni raspored](pojam:kruzni-raspored).

```niz
prvi niz | [1] [2]
drugi niz | (3) (4) (5) (6)
naizmenično | [1] (3) [2] (4) (5) (6)
```

Zadatak [Zigzag Iterator](problem:0281) traži baš to, kao iterator koji staje posle svakog člana, i to za bilo koliko nizova. Teškoća je u kraćim nizovima: ko ih obilazi i kad su prazni, za svaki broj plaća onoliko koliko ima nizova.

U biblioteci je najbliži [zip](pojam:zip), ali on staje kod kraćeg niza i ostatak dužeg ostavi:

```rust
let (a, b) = ([1, 2], [3, 4, 5, 6]);
let pairs: Vec<i32> = a.iter().zip(&b).flat_map(|(&x, &y)| [x, y]).collect();
assert_eq!(pairs, [1, 3, 2, 4]); // brojeva 5 i 6 nema
```

## Gde se još sreće

- **Uporedan rad dve niti.** Svaka izvršava svoje naredbe redom, a računar ih prepliće kako stigne. Greška koja se javlja „ponekad“ je obično greška u jednom od ogromnog broja preplitanja.
- **Spajanje dnevnika** sa dva servera, gde je redosled unutar svakog pouzdan.
- **Mešanje karata** i verovatnoća da se posle nekoliko mešanja dobije zadati redosled.

## Na šta paziti

- **Prvo dužine.** Ako zbir nije jednak dužini trećeg niza, odgovor je odmah ne. Bez te provere indeks i + j izlazi iz reči.
- **Podniz nije dovoljan.** To što se oba niza mogu naći u trećem, svaki za sebe, ne znači da se mogu naći **istovremeno**, bez zajedničkih slova.
- **Ista slova nisu dovoljna.** Prebrojavanje otkriva samo neke pogrešne reči, jer ne vidi redosled.
- **Prazan niz je dozvoljen.** Preplitanje sa praznim nizom je sam onaj drugi.
