---
title: UTF-8
serbian: Zapis UTF-8
summary: Kako se znakovi zapisuju bajtovima: jedan do četiri po znaku, a početak svakog bajta kaže koja mu je uloga.
related: tekst, string, from-utf8, as-bytes, char-from, prefiks-duzine, konacni-automat, citanje-u-delovima, binarni-zapis, operacije-nad-bitovima
---
## Čemu služi

Računar čuva bajtove, a ne slova. Zato mora da postoji dogovor koji bajtovi znače koji znak. Dogovor ima dva dela, i često se mešaju:

- **Unicode** svakom znaku daje broj. Slovo `A` je 65, `š` je 353, znak evra 8364. Piše se heksadecimalno, na primer U+0161;
- **UTF-8** kaže kako se taj broj zapisuje bajtovima.

Brojeva ima preko milion, pa jedan bajt nije dovoljan. Četiri bajta po znaku bi bila dovoljna, ali bi običan engleski tekst bio četiri puta duži. UTF-8 zato troši onoliko koliko broj traži:

```rust
assert_eq!("A".len(), 1);
assert_eq!("š".len(), 2);
assert_eq!("€".len(), 3);
assert_eq!("😀".len(), 4);
assert_eq!(u32::from('š'), 0x161);
```

## Četiri oblika

Svaki bajt na početku nosi oznaku, a ostatak su bitovi broja, na mestima `x`:

| Brojevi | Bajtovi | Bitova za broj |
|---|---|---|
| do U+007F | `0xxxxxxx` | 7 |
| do U+07FF | `110xxxxx 10xxxxxx` | 11 |
| do U+FFFF | `1110xxxx 10xxxxxx 10xxxxxx` | 16 |
| do U+10FFFF | `11110xxx 10xxxxxx 10xxxxxx 10xxxxxx` | 21 |

Vodeće jedinice prvog bajta kažu koliko bajtova znak ima. Izuzetak su kratki: znak od jednog bajta počinje nulom, a jedna jedinica pa nula znači **nastavak**, dakle bajt usred znaka.

Za `š` je broj 353, binarno `101 100001`. Poslednjih šest bitova ide u nastavak, a ostali u prvi bajt:

```niz
broj 353, 11 bitova | 0 0 (1) (0) (1) [1] [0] [0] [0] [0] [1]
prvi bajt           | ~1 ~1 ~0 0 0 (1) (0) (1)
nastavak            | ~1 ~0 [1] [0] [0] [0] [0] [1]
```

Bleda polja su oznake. Isto to u kodu, u oba smera:

```rust
let point = u32::from('š');
let bytes = [0b1100_0000 | (point >> 6) as u8, 0b1000_0000 | (point & 0b11_1111) as u8];
assert_eq!(bytes, [197, 161]);
assert_eq!("š".as_bytes(), bytes);

let back = u32::from(bytes[0] & 0b1_1111) << 6 | u32::from(bytes[1] & 0b11_1111);
assert_eq!(char::from_u32(back), Some('š'));
```

U programu se to ne piše ručno. Za jedan znak postoji `encode_utf8`, a tekst je u Rustu ionako uvek u tom zapisu.

## Zašto baš ovakav oblik

**Stari tekst ostaje ispravan.** Prvih 128 brojeva je isto što i ASCII, i zauzimaju po jedan bajt. Svaka ASCII datoteka je već UTF-8.

**ASCII znak se nikad ne pojavljuje usred drugog znaka.** Svi bajtovi dužih znakova su od 128 naviše. Zato zarez, razmak ili novi red mogu da se traže bajt po bajt, bez razumevanja ostatka:

```rust
let line = "šećer,čaj";
let comma = line.bytes().position(|b| b == b',').unwrap();
assert_eq!(&line[..comma], "šećer");
```

**Granica znaka se nađe sa svakog mesta.** Ko se zatekne usred teksta, vraća se dok god vidi nastavak, najviše tri bajta:

```rust
fn start_of_char(bytes: &[u8], mut at: usize) -> usize {
    while bytes[at] & 0b1100_0000 == 0b1000_0000 {
        at -= 1;
    }
    at
}

let bytes = "a€b".as_bytes(); // znak evra je na mestima 1, 2 i 3
assert_eq!(start_of_char(bytes, 3), 1);
assert_eq!(start_of_char(bytes, 1), 1);
assert_eq!(start_of_char(bytes, 4), 4);
```

Za `&str` to isto pita metoda `is_char_boundary`.

**Poređenje bajtova daje isti redosled kao poređenje brojeva znakova.** To nije abecedni redosled jezika: `č` dolazi posle `z`.

```rust
assert!("z" < "č");
assert!("č" < "€");
```

## Provera oblika

Da bi bajtovi bili UTF-8, moraju da se podele na cele znakove. Tri greške se vide već iz početaka bajtova:

- **usamljen nastavak:** `10xxxxxx` tamo gde treba da počne nov znak;
- **prekinut znak:** početak najavi više nastavaka nego što ih ima;
- **pet i više vodećih jedinica:** takav početak ne postoji.

Zadatak [UTF-8 Validation](problem:0393) traži baš to. Može da se [broji koliko nastavaka nedostaje](problem:0393#brojac), da se prelazi upišu u [tabelu](problem:0393#stanja), ili da se za svako mesto pogledaju [tri bajta unazad](problem:0393#pravilo).

## Ispravan oblik nije dovoljan

Pravila imaju i drugi deo, koji se iz oblika ne vidi. Odbija se i:

- **predugačak zapis.** Broj 47, kosa crta, staje u jedan bajt, a oblik dozvoljava i dva: 192, 175. Važi samo najkraći. Inače bi isti tekst imao više zapisa, i provera koja traži bajt 47 bi neke propustila;
- **surogat,** broj od U+D800 do U+DFFF. Ti brojevi su odvojeni za zapis UTF-16 i nisu znakovi;
- **broj iznad U+10FFFF.** Četiri bajta mogu da zapišu i veće, ali takvih znakova nema.

```rust
let ok = |bytes: &[u8]| std::str::from_utf8(bytes).is_ok();

assert!(ok(&[47]));
assert!(!ok(&[0xC0, 0xAF])); // kosa crta u dva bajta
assert!(!ok(&[0xED, 0xA0, 0x80])); // surogat U+D800
assert!(!ok(&[0xF4, 0x90, 0x80, 0x80])); // U+110000
assert!(ok(&[0xF4, 0x8F, 0xBF, 0xBF])); // U+10FFFF, poslednji dozvoljen
```

Zato proveru u programu uvek radi `std::str::from_utf8`, a ne sopstveni kod. Opisana je na stranici [String::from_utf8](pojam:from-utf8).

## Tekst koji stiže u komadima

Mreža i datoteke daju bajtove, i komad može da se završi usred slova. To nije greška, nego nedovršen znak. Greška iz `from_utf8` ume da razlikuje ta dva slučaja: `error_len` je `None` kad je tekst samo prekinut na kraju.

```rust
/// Dopiše ispravan deo u `text`, a nedovršen znak ostavi u `rest`.
fn feed(
    text: &mut String,
    rest: &mut Vec<u8>,
    piece: &[u8],
) -> Result<(), &'static str> {
    rest.extend_from_slice(piece);
    let good = match std::str::from_utf8(rest) {
        Ok(all) => all.len(),
        Err(e) if e.error_len().is_none() => e.valid_up_to(),
        Err(_) => return Err("bajtovi nisu UTF-8"),
    };
    text.push_str(std::str::from_utf8(&rest[..good]).unwrap());
    rest.drain(..good);
    Ok(())
}

let (mut text, mut rest) = (String::new(), Vec::new());
let bytes = "kuća €5".as_bytes();
for piece in bytes.chunks(3) {
    feed(&mut text, &mut rest, piece).unwrap();
    assert!(rest.len() <= 3); // najviše tri bajta čekaju
}
assert!(rest.is_empty()); // na kraju mora da bude prazan
assert_eq!(text, "kuća €5");
```

Uobičajena greška je pretvaranje svakog komada posebno, sa `from_utf8_lossy`. Tada od presečenog slova ostanu znakovi zamene:

```rust
let bytes = "kuća".as_bytes(); // 5 bajtova, ć je na mestima 2 i 3
let (left, right) = bytes.split_at(3);
let wrong = String::from_utf8_lossy(left) + String::from_utf8_lossy(right);
assert_eq!(wrong, "ku\u{FFFD}\u{FFFD}a");
```

Vidi i [Chunked reading](pojam:citanje-u-delovima).

## Na šta paziti

- **Tri različite dužine.** Broj bajtova je `len()`, broj Unicode znakova je `chars().count()`, a ono što čovek vidi kao jedno slovo može da bude i više znakova. Slovo `š` može da se zapiše i kao `s` i poseban znak za kvačicu:

```rust
assert_eq!("š", "\u{161}");
assert_eq!("s\u{30C}".chars().count(), 2); // izgleda isto, a nije jednako
assert_ne!("š", "s\u{30C}");
```

- **Sečenje na n bajtova** može da padne usred znaka, i `&s[..n]` tada prekida program. Prvo se vrati do granice, kao u primeru iznad.
- **Bajt nije znak.** `byte as char` je tačno samo za ASCII. Za ostalo vidi [char::from](pojam:char-from).
- **Oznaka na početku datoteke.** Neki programi ispred teksta upišu bajtove 239, 187, 191. To je znak U+FEFF. Ispravan je UTF-8, nevidljiv je, i kvari poređenje prve reči.

## Cena

Provera i čitanje su jedan prolaz, O(n), bez dodatne memorije. Do n-tog znaka se ne može skočiti, jer znakovi nemaju istu dužinu: mora da se prođe kroz sve pre njega. Zato [String](pojam:string) nema pristup po rednom broju znaka.
