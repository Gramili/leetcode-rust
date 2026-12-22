---
title: Escaping
serbian: Znak za izuzetak
summary: Znak koji inače ima posebno značenje piše se drugačije kad je deo sadržaja, pa čitač nikad ne mora da pogađa.
related: prefiks-duzine, tekst, string, rastavljanje-po-gramatici, konacni-automat, split, mem-take
---
## Čemu služi

Čim neki znak u tekstu dobije posebnu ulogu, na primer razdvajač ili navodnik, postavlja se pitanje kako da se on napiše kao **običan**. Odgovor je dogovor: ispred njega ide znak za izuzetak. U Rustu je to obrnuta kosa crta:

```rust
let text = "rekao je \"da\"";
assert_eq!(text.chars().filter(|c| *c == '"').count(), 2);
```

Isti dogovor pod drugim imenom imaju JSON, CSV (navodnik se udvoji), HTML (`&lt;`) i adrese na internetu (`%20`).

## Kako radi

Neka `/;` znači kraj teksta. Tada kosa crta iz samog teksta mora da se zaštiti, i to tako što se udvoji. Od `c/;` nastaje `c//;`, pa oznaka kraja:

```niz
tekst | c / ;
poruka | c (/) / ; [/] [;]
čitanje | {c} {/}:od_dve ~/ {;} ~/ ~;
```

Čitač ide sleva. Kad naiđe na crtu, uzima **i sledeći znak**, i tek taj par nešto znači:

```rust
fn encode(items: &[&str]) -> String {
    items.iter().map(|s| s.replace('/', "//") + "/;").collect()
}

fn decode(message: &str) -> Option<Vec<String>> {
    let (mut out, mut text) = (Vec::new(), String::new());
    let mut chars = message.chars();
    while let Some(c) = chars.next() {
        match c {
            '/' => match chars.next()? {
                '/' => text.push('/'),
                ';' => out.push(std::mem::take(&mut text)),
                _ => return None, // ovakav par se nikad ne piše
            },
            c => text.push(c),
        }
    }
    text.is_empty().then_some(out) // ostatak znači da nema kraja
}

let items = ["2#ab", "", "c/;"];
assert_eq!(encode(&items), "2#ab/;/;c//;/;");
assert_eq!(decode(&encode(&items)).unwrap(), items);
assert_eq!(decode("ab"), None);
assert_eq!(decode("a/x"), None);
```

Ceo postupak, znak po znak, je u zadatku [Encode and Decode Strings](problem:0271#izuzetak).

## Zašto je tačno

Posle crte koja počinje par stoji jedan od dogovorenih znakova, i svaki ima jedno značenje. Čitač zato u svakom trenutku zna da li gleda sadržaj ili oznaku. Dva različita spiska ne mogu da daju istu poruku, jer bi ih isti čitač iz nje pročitao isto.

Dovoljno je zaštititi znak za izuzetak i ono što bi bez njega imalo ulogu. Ovde je to samo crta: `;` nema značenje kad stoji sam.

## Kada ne pomaže

- **Dug sadržaj koji se samo prenosi.** Mora da se pogleda svaki znak, i pri pisanju i pri čitanju. [Dužina ispred](pojam:prefiks-duzine) dozvoljava kopiranje u komadu.
- **Sadržaj pun posebnih znakova.** U najgorem slučaju se udvoji svaki. Kod više slojeva se to množi: crta u JSON tekstu unutar drugog JSON teksta se piše sa četiri znaka.
- **Bajtovi koji nisu tekst.** Slika ili šifrovan sadržaj obično idu uz dužinu.

## Na šta paziti

- **Zaštiti i sam znak za izuzetak.** To se najčešće zaboravi. Bez udvajanja crte tekst `a/` ispred kraja daje `a//;`, i kraj se pročita kao sadržaj.
- **Redosled zamena.** Kad se štiti više znakova uzastopnim `replace` pozivima, znak za izuzetak ide **prvi**. Inače se udvoje i crte koje je dodala prethodna zamena:

```rust
let text = "a;b";
let good = text.replace('/', "//").replace(';', "/;");
let bad = text.replace(';', "/;").replace('/', "//");
assert_eq!(good, "a/;b");
assert_eq!(bad, "a//;b"); // čita se kao: a, prava crta, pa obično ;
```

- **Ne traži oznaku bilo gde.** U `c//;/;` se prvi `/;` nalazi na pogrešnom mestu, jer njegova crta pripada paru ispred. Parovi se broje od početka:

```rust
assert_eq!("c//;/;".find("/;"), Some(2)); // a kraj je na mestu 4
```

- **Ne piši svoju zaštitu za tuđi jezik.** Za SQL postoje parametri upita, a za HTML i komandnu liniju gotove funkcije. Izostavljen jedan slučaj tu nije greška u prikazu, nego bezbednosni propust.
