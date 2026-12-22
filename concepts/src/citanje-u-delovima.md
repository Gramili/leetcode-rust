---
title: Chunked reading
serbian: Čitanje u delovima
summary: Izvor daje podatke u komadima svoje veličine, a program iz njih sastavlja tačno onoliko koliko mu treba, i čuva ostatak za sledeći put.
related: simulacija, copy-from-slice, niz, vecdeque, impl-fn, impl-i-metode, extend, prefiks-duzine
---
## Čemu služi

Gotovo nijedan izvor podataka ne daje tačno onoliko koliko program traži. Disk čita blokove, mreža donosi pakete, API vraća stranice od po sto zapisa, a dekompresor izbacuje komad po komad. Program, s druge strane, hoće „sledeća 4 bajta dužine“, „ceo red“ ili „sledećih n znakova“.

Između ta dva sveta stoji sloj koji komade izvora pretvara u komade koje program traži. Mora da zna tri stvari:

- **koliko još fali** do traženog,
- **da li je izvor gotov** (kratak ili prazan komad),
- **šta je ostalo** od poslednjeg komada, kad je on bio veći od onoga što je trebalo.

Zadaci [Read N Characters Given Read4](problem:0157#direktno) i [njegov nastavak sa više poziva](problem:0158#direktno) su baš to, sa izvorom koji uvek daje po 4 znaka.

## Kako izgleda na delu

Izvor daje po 4 znaka, a traže se prvo 3, pa 6:

```niz
fajl | a b c d e f g h i j
prvi read4 | [a] [b] [c] (d)
posle prvog poziva | {a} {b} {c} -> d:ostatak
drugi poziv | {d} [e] [f] [g] [h] {i}
```

Prvi poziv dobije četiri znaka, a uzme tri. `d` je već izašao iz izvora i ne može da se vrati, pa mora da sačeka u baferu. Drugi poziv prvo uzima njega, pa tek onda traži nove komade.

## Tri pravila

```rust
// Izvor koji uvek daje najviše 4 bajta, kao read4.
fn read4(file: &[u8], pos: &mut usize, buf4: &mut [u8; 4]) -> usize {
    let got = (file.len() - *pos).min(4);
    buf4[..got].copy_from_slice(&file[*pos..*pos + got]);
    *pos += got;
    got
}

// Sastavi tačno n bajtova (ili manje, ako izvor presuši).
fn read(file: &[u8], pos: &mut usize, buf: &mut [u8], n: usize) -> usize {
    let mut buf4 = [0u8; 4];
    let mut total = 0;
    while total < n {
        let got = read4(file, pos, &mut buf4);
        let take = got.min(n - total); // 1. ne više nego što fali
        buf[total..total + take].copy_from_slice(&buf4[..take]);
        total += take;
        if got < 4 {
            break; // 2. kratak komad je kraj izvora
        }
    }
    total
}

let file = b"abcdefghij";
let mut pos = 0;
let mut buf = [0u8; 8];
assert_eq!(read(file, &mut pos, &mut buf, 7), 7);
assert_eq!(&buf[..7], b"abcdefg");
// 3. ovde se ostatak izgubio: izvor je već dao i `h`.
assert_eq!(pos, 8);
```

Treće pravilo, čuvanje ostatka, ovde namerno fali. Za jedan poziv nije ni potrebno, ali drugi poziv bi počeo od `i` i preskočio `h`. U zadatku 158 bafer zato prelazi iz lokalne promenljive u strukturu, da preživi između poziva.

## U standardnoj biblioteci

Rust za ovo ima osobinu `std::io::Read`. Njen `read` vraća koliko je bajtova upisao, i to **sme** da bude manje od traženog, čak i kad izvor nije gotov. Nula znači kraj.

```rust
use std::io::Read;

// Izvor koji, kao read4, nikad ne da više od 4 bajta odjednom.
struct Four<'a>(&'a [u8]);

impl Read for Four<'_> {
    fn read(&mut self, buf: &mut [u8]) -> std::io::Result<usize> {
        let got = buf.len().min(4).min(self.0.len());
        buf[..got].copy_from_slice(&self.0[..got]);
        self.0 = &self.0[got..];
        Ok(got)
    }
}

let mut src = Four(b"abcdefghij");
let mut buf = [0u8; 7];
// Jedan read daje samo 4, iako je traženo 7.
assert_eq!(src.read(&mut buf).unwrap(), 4);

// read_exact ponavlja read dok ne skupi sve.
let mut src = Four(b"abcdefghij");
src.read_exact(&mut buf).unwrap();
assert_eq!(&buf, b"abcdefg");
```

`read_exact` je prvo i drugo pravilo zajedno. Kad izvor presuši pre vremena, vraća grešku `UnexpectedEof`, a ne kraći rezultat.

Treće pravilo radi `BufReader`: drži svoj bafer, puni ga velikim komadima, i daje iz njega koliko se traži. Ostatak čeka sledeći poziv.

```rust
use std::io::{BufRead, BufReader, Read};

let mut reader = BufReader::new(&b"prvi red\ndrugi red\n"[..]);
let mut line = String::new();
reader.read_line(&mut line).unwrap();
assert_eq!(line, "prvi red\n");
// Ostatak prvog komada nije izgubljen.
let mut rest = String::new();
reader.read_to_string(&mut rest).unwrap();
assert_eq!(rest, "drugi red\n");
```

## Kada pomaže

- **Protokol sa dužinom na početku**: pročitaj tačno 4 bajta dužine, pa tačno toliko bajtova poruke. To je `read_exact` dvaput.
- **Mnogo malih čitanja** (bajt po bajt, red po red) iz fajla ili mreže. Svako sistemsko čitanje je skupo, pa `BufReader` uzme veliki komad jednom, a mala čitanja služi iz memorije.
- **Stranice API-ja**: ista ideja, samo je komad stranica zapisa, a „ostatak“ su zapisi sa stranice koji još nisu predati.

## Kada ne pomaže

- **Ceo izvor staje u memoriju i svakako treba ceo.** `std::fs::read` ili `read_to_end` su jednostavniji; sve iz ovog odeljka je tada suvišno.
- **Čitanje već ide velikim komadima** u odredište koje ima mesta. Bafer između tada samo dodaje jedno kopiranje, kao u drugom rešenju [zadatka 157](problem:0157#bafer).

## Zamke

- **Pretpostavka da `read` napuni ceo bafer.** Na fajlu to često i bude tako, pa greška prođe testove, a na mreži ili cevi ne bude.
- **Izgubljen ostatak.** Ono što je izvor dao, a poziv nije predao, mora negde da ostane. Lokalna promenljiva nestaje sa krajem funkcije.
- **Pisanje preko granice.** Izvor uvek sme da da pun komad; ako odredište nema toliko mesta, komad ide prvo u bafer.
- **Kraj izvora.** Kratak komad (ili nula) se mora proveriti, inače petlja čeka zauvek ili poziva izvor uzalud.

## Složenost

Za n traženih bajtova i komade veličine k: najviše ⌈n/k⌉ + 1 poziva izvora i O(n) kopiranja. Bafer zauzima k bajtova, nezavisno od n i od veličine izvora.
