---
title: Recursive descent parsing
serbian: Rastavljanje po gramatici
summary: Pravila zapisa se pretvore u funkcije, po jedna za svaki deo, i svaka zove one od kojih se taj deo sastoji.
related: konacni-automat, split-once, strip-prefix, rekurzija, parse, tekst, stek
---
## Ideja

Pravila po kojima je nešto napisano najčešće se opisuju preko manjih delova. Datum je dan, tačka, mesec, tačka, godina. Decimalan broj je ceo broj, tačka, cifre. Takav spisak pravila se zove **gramatika**.

Rastavljanje po gramatici prepiše spisak u program: **svako pravilo postane jedna funkcija**, a kad se u pravilu pominje drugi deo, funkcija pozove funkciju tog dela. Engleski naziv za ovaj način pisanja je *recursive descent*.

## Primer: broj sa izložiocem

Pravila iz zadatka [Valid Number](problem:0065#definicija):

| Deo | Sastoji se od |
|---|---|
| broj | decimalan, pa po želji `e` i ceo |
| decimalan | znak po želji, pa cifre, po želji tačka i cifre |
| ceo | znak po želji, pa bar jedna cifra |

```niz
broj | [-] [4] [.] [7] (e) {+} {2} {5}
delovi | osnova: [-4.7] -> izložilac: {+25}
```

Deo „ceo“ se pojavljuje kao izložilac, ali i kao poseban slučaj osnove. Umesto da se isti uslovi pišu dvaput, napiše se jedna funkcija:

```rust
fn integer(text: &str) -> bool {
    let digits = text.strip_prefix(['+', '-']).unwrap_or(text);
    !digits.is_empty() && digits.bytes().all(|b| b.is_ascii_digit())
}

assert!(integer("+25"));
assert!(!integer("+"));
assert!(!integer("2.5"));
```

## Dva načina da se deli tekst

**Sečenjem.** Kad između delova stoji jasan razdvajač, tekst se preseče sa [split_once](pojam:split-once), pa svaka funkcija dobije tačno svoj deo. Kod je kratak. Radi samo ako se razdvajač ne može pojaviti i unutar nekog dela.

**Skidanjem sa početka.** Svaka funkcija pročita koliko joj pripada i vrati ostatak. To radi uvek, pa i kad delovi mogu da budu jedan u drugom:

```rust
/// Skine cifre sa početka; vrati ih zajedno sa ostatkom.
fn digits(text: &str) -> Option<(&str, &str)> {
    let end = text.find(|c: char| !c.is_ascii_digit()).unwrap_or(text.len());
    (end > 0).then(|| text.split_at(end))
}

assert_eq!(digits("42+7"), Some(("42", "+7")));
assert_eq!(digits("+7"), None);
```

## Kad se pravilo pominje u samom sebi

Prava snaga se vidi kad su delovi ugnežđeni. Račun sa sabiranjem i zagradama:

| Deo | Sastoji se od |
|---|---|
| zbir | član, pa bilo koliko puta `+` i član |
| član | broj, ili `(` zbir `)` |

Zbir se sastoji od članova, a član može da bude ceo nov zbir. Funkcije zato zovu jedna drugu, što je [rekurzija](pojam:rekurzija):

```rust
fn sum(text: &str) -> Option<(u32, &str)> {
    let (mut total, mut rest) = term(text)?;
    while let Some(after) = rest.strip_prefix('+') {
        let (value, next) = term(after)?;
        total += value;
        rest = next;
    }
    Some((total, rest))
}

fn term(text: &str) -> Option<(u32, &str)> {
    if let Some(inside) = text.strip_prefix('(') {
        let (value, rest) = sum(inside)?;
        return Some((value, rest.strip_prefix(')')?));
    }
    let end = text.find(|c: char| !c.is_ascii_digit()).unwrap_or(text.len());
    Some((text[..end].parse().ok()?, &text[end..]))
}

assert_eq!(sum("1+(2+3)+4"), Some((10, "")));
assert_eq!(sum("((5))"), Some((5, "")));
assert_eq!(sum("(1+2"), None); // zagrada nije zatvorena
assert_eq!(sum("1+2)"), Some((3, ")"))); // ostatak nije prazan
```

Poslednji red je važan. Funkcija je pročitala ispravan početak i vratila ono što nije umela. Da je **ceo** tekst ispravan, zna se tek kad je ostatak prazan.

Pravilo ne mora da ima zagrade da bi bilo ugnežđeno. U zadatku [Ternary Expression Parser](problem:0439#rekurzija) je izraz jedan znak, ili uslov, `?`, izraz, `:`, izraz. Granice delova se tamo ne vide, a čitanje je ipak jednoznačno. Dokaz je na sceni [Zadatak](problem:0439#zadatak).

## Veza sa konačnim automatom

[Konačni automat](pojam:konacni-automat) čita znak po znak i pamti samo stanje. Dovoljan je kad delovi idu jedan za drugim, kao kod broja. U istom zadatku postoje [oba rešenja](problem:0065#tabela), pa mogu da se uporede.

| | Po gramatici | Automat |
|---|---|---|
| Liči na | tekst pravila | crtež sa strelicama |
| Ugnežđene zagrade | da | ne |
| Prolaza kroz tekst | jedan ili nekoliko | tačno jedan |
| Novo pravilo | nova funkcija | nova stanja i prelazi |

Za ugnežđene delove automat nije dovoljan, jer bi mu za svaku dubinu trebalo novo stanje. Rekurzija dubinu pamti na stack-u poziva. Isto može i sa sopstvenim [stekom](pojam:stek). U zadatku [Mini Parser](problem:0385#stek) se oba oblika vide nad istim ugnježdenim spiskom, zajedno sa izmerenom potrošnjom stack-a za 25.000 nivoa.

## Kako se pravi

1. Napiši pravila kao spisak, od najvećeg dela ka najmanjem.
2. Za svaki deo napiši funkciju. Odluči da li vraća samo da ili ne, ili i vrednost i ostatak.
3. Razdvoji slučajeve po prvom znaku. Ako po njemu ne može da se odluči koje pravilo važi, preuredi pravila.
4. Na vrhu proveri da ništa nije ostalo nepročitano.

## Na šta paziti

- **Prazan deo.** Uslov „sve su cifre“ važi i za prazan tekst. Reci izričito da li deo sme da bude prazan.
- **Pravilo koje počinje samim sobom.** Da je zbir opisan kao „zbir, plus, član“, funkcija `sum` bi odmah pozvala samu sebe sa istim tekstom i nikad ne bi stala. Zato se piše kao član, pa petlja.
- **Dubina.** Svaka otvorena zagrada je jedan poziv više. Za tekst sa stotinama hiljada zagrada stek može da se potroši, kao u zadatku [Basic Calculator](problem:0224#rekurzija), gde se vidi i poziv po zagradi.
- **Zaboravljen ostatak.** Bez provere na kraju prolazi i tekst sa viškom.

## Složenost

Kad se iz prvog znaka zna koje pravilo važi, svaki znak se pročita mali broj puta, pa je vreme O(n). Memorija je srazmerna dubini ugnežđenja, a bez ugnežđenja O(1).
