---
title: Length prefix
serbian: Dužina ispred podatka
summary: Ispred podatka piše koliko je dug, pa se njegov kraj zna pre čitanja, a sadržaj sme da bude bilo šta.
related: utf-8, escaping, citanje-u-delovima, tekst, string, split-at, from-be-bytes-i-to-be-bytes, rastavljanje-po-gramatici
---
## Čemu služi

Kad se više podataka nadoveže u jedan niz bajtova, negde mora da piše gde koji prestaje. Razdvajač to kaže tek kad se do njega stigne, i samo ako se isti znak ne javlja u sadržaju. Dužina ispred kaže unapred:

```niz
poruka | (4) (#) 2 # a b (0) (#) (3) (#) c / ;
prvi tekst | ~4 ~# {2} {#} {a} {b} 0 # 3 # c / ;
```

Prvi tekst je `2#ab`. I u njemu ima taraba, ali je čitač ne gleda: pročitao je 4, pa uzima četiri bajta, ma šta u njima bilo. Ista poruka, korak po korak, je u zadatku [Encode and Decode Strings](problem:0271#duzina_ispred).

## Kako radi

Pisanje: dužina, znak da je broj gotov, pa sam podatak. Čitanje: broj do tog znaka, pa toliko bajtova odjednom.

```rust
fn encode(items: &[&str]) -> String {
    items.iter().map(|s| format!("{}#{s}", s.len())).collect()
}

/// `None` za neispravnu poruku: loš broj, ili manje bajtova nego što piše.
fn decode(mut rest: &str) -> Option<Vec<&str>> {
    let mut out = Vec::new();
    while !rest.is_empty() {
        let (digits, tail) = rest.split_once('#')?;
        let len: usize = digits.parse().ok()?;
        out.push(tail.get(..len)?);
        rest = &tail[len..];
    }
    Some(out)
}

let message = encode(&["2#ab", "", "c/;"]);
assert_eq!(message, "4#2#ab0#3#c/;");
assert_eq!(decode(&message), Some(vec!["2#ab", "", "c/;"]));

assert_eq!(decode("9#abc"), None); // obećano devet, a ima tri
assert_eq!(decode("x#abc"), None);
assert_eq!(decode(""), Some(vec![]));
```

## Zašto je tačno

Čitač je uvek na jednom od dva mesta: na početku neke dužine ili na kraju poruke. Na početku rada to važi. Ako važi pre jednog podatka, pročitani broj tačno kaže gde se taj podatak završava, pa čitač posle njega opet stoji na početku sledeće dužine ili na kraju.

U tom obrazloženju se nigde ne pominje **šta** piše u podatku. Zato metoda radi za tekst, sliku, šifrovane bajtove, pa i za drugu poruku istog oblika. Poruke mogu da se stavljaju jedna u drugu bez ikakve izmene:

```rust
let frame = |s: &str| format!("{}#{s}", s.len());
let inner = frame("ab") + &frame("c");
assert_eq!(inner, "2#ab1#c");
assert_eq!(frame(&inner), "7#2#ab1#c");
```

## Kako se piše sama dužina

I ona mora negde da se završi. Tri su uobičajena načina:

- **Cifre i znak posle njih**, kao gore. Čitljivo, i nema najveće dužine.
- **Stalna širina**, najčešće četiri bajta. Nema traženja, ali postoji najveća dužina, i obe strane moraju da se slože oko [redosleda bajtova](pojam:from-be-bytes-i-to-be-bytes).
- **Promenljiva širina**: u svakom bajtu je sedam bitova broja, a osmi kaže da li sledi još jedan. Male dužine tada staju u jedan bajt.

```rust
let mut message = Vec::new();
for item in [&b"da"[..], b"", b"\0\xff"] {
    message.extend_from_slice(&(item.len() as u32).to_be_bytes());
    message.extend_from_slice(item);
}
assert_eq!(message, b"\0\0\0\x02da\0\0\0\0\0\0\0\x02\0\xff");
```

## Kada ne pomaže

- **Dužina se ne zna pre slanja.** Podatak koji tek nastaje mora prvo ceo da se skupi, ili da se pošalje u komadima od kojih svaki ima svoju dužinu.
- **Zapis menja čovek.** Jedno dodato slovo pokvari broj ispred. Za takve fajlove je bolji [znak za izuzetak](pojam:escaping).
- **Prenos sa oštećenjima.** Posle jednog pogrešnog broja čitač više ne zna gde je, i sve dalje je izgubljeno. Razdvajač bi se našao ponovo.

## Na šta paziti

- **Jedinica.** Dužina je u bajtovima ili u znakovima, ali ista na obe strane. U Rustu `len()` broji bajtove, i toliko i treba pisati:

```rust
let word = "café";
assert_eq!((word.len(), word.chars().count()), (5, 4));
assert!(!word.is_char_boundary(4)); // rez na 4 pada usred slova é
```

- **Tuđa dužina je tuđ podatak.** Pre nego što se za nju zauzme memorija, uporedi je sa najvećom dozvoljenom. Bez toga jedna kratka lažna poruka traži gigabajte.
- **Prekinuta poruka.** Kad podataka ima manje nego što piše, to je greška, a ne kraj. Kraj je uredan samo tačno između dva podatka.
- **Podaci stižu u delovima.** I dužina može da bude presečena na pola. O tome je [čitanje u delovima](pojam:citanje-u-delovima).
