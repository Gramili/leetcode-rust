---
title: Subsequence and subarray
serbian: Podniz i neprekidan deo
summary: Ono što ostane kad se iz niza ili teksta obrišu neki članovi, a ostali zadrže redosled. Ne mora da bude neprekidan.
related: tekst, podskupovi, dva-pokazivaca, dinamicko-programiranje, jedan-red-tabele, binomni-koeficijenti, preplitanje, rastojanje-izmene, wrapping-add, klizni-prozor, najduzi-rastuci-podniz
---
## Šta je

Iz niza se obriše koliko god članova, od nijednog do svih. Ono što ostane, u istom redosledu, jeste **podniz**.

```niz
ceo tekst          | k o l e n o
podniz „klo“       | [k] ~o [l] ~e ~n [o]
podniska „len“     | ~k ~o {l} {e} {n} ~o
nije podniz „lok“  | (k) ~o [l] ~e ~n [o]
```

U poslednjem redu su sva tri slova tu, ali k stoji ispred l, pa se „lok“ ne može dobiti samo brisanjem.

## Podniz i podniska

Ova dva pojma se najčešće brkaju, a vode do sasvim različitih postupaka.

| | Podniz | Podniska, odnosno neprekidan deo |
|---|---|---|
| Na engleskom | subsequence | substring, subarray |
| Sme da preskače članove | da | ne |
| Koliko ih ima u nizu od n članova | 2ⁿ, računajući i prazan | n · (n + 1) / 2 bez praznog |
| Uobičajen postupak | dva pokazivača, dinamičko programiranje | [klizni prozor](pojam:klizni-prozor), pretraga teksta |

Za nizove brojeva se i neprekidan deo često zove „podniz“. Zato u svakom zadatku prvo treba proveriti da li je preskakanje dozvoljeno.

Razlika od [podskupa](pojam:podskupovi) je manja: i podniz je izbor članova, ali je bitan redosled u kom stoje. Svakom izboru **mesta** odgovara jedan podniz, pa ih je 2ⁿ. Ako se članovi ponavljaju, više izbora mesta daje isti podniz.

## Da li je nešto podniz

Za to je dovoljan jedan prolaz sa [dva pokazivača](pojam:dva-pokazivaca). Svaki traženi član se uzme **čim** se pojavi:

```rust
fn is_subsequence(short: &str, long: &str) -> bool {
    let mut rest = long.chars();
    // any troši iterator: sledeće slovo se traži od mesta gde se stalo.
    short.chars().all(|wanted| rest.any(|letter| letter == wanted))
}

assert!(is_subsequence("klo", "koleno"));
assert!(!is_subsequence("lok", "koleno"));
assert!(is_subsequence("", "koleno"));
```

To je zadatak [Is Subsequence](problem:0392#dva_pokazivaca). Ovde je [pohlepni izbor](pojam:pohlepni-izbor) ispravan. Ako se prvo slovo uzme što ranije, za ostala ostaje najduži mogući ostatak. Ko god je uspeo sa kasnijim slovom, uspeo bi i sa ranijim. [Slika dokaza](problem:0392#zadatak) premešta slovo po slovo.

Kad se nad istim dugim tekstom pita mnogo puta, isplati se priprema: [tabela sledećih pojava](problem:0392#tabela) ili [spisak mesta](problem:0392#spiskovi) za svako slovo.

## Na koliko načina

Kad se umesto „da li“ pita „na koliko načina“, najraniji izbor više nije dovoljan: broje se **svi** izbori mesta. To je zadatak [Distinct Subsequences](problem:0115). Za svako slovo dužeg teksta postoje dve mogućnosti, uzeti ga ili preskočiti, a broj načina zavisi samo od toga koliko je kog teksta ostalo. Zato pomaže [dinamičko programiranje](pojam:dinamicko-programiranje):

```rust
fn ways(long: &str, short: &str) -> u64 {
    let short = short.as_bytes();
    let mut ways = vec![0; short.len() + 1];
    ways[0] = 1; // prazan podniz: sve se obriše
    for letter in long.bytes() {
        // otpozadi, da isto slovo ne posluži dvaput
        for j in (0..short.len()).rev() {
            if short[j] == letter {
                ways[j + 1] += ways[j];
            }
        }
    }
    ways[short.len()]
}

assert_eq!(ways("rabbbit", "rabbit"), 3);
assert_eq!(ways("aaaaa", "aa"), 10); // izbor 2 mesta od 5
```

Drugi primer pokazuje vezu sa [binomnim koeficijentima](pojam:binomni-koeficijenti): kad su sva slova ista, svaki izbor mesta uspeva. Zbog toga brojevi rastu veoma brzo, pa i međurezultati mogu da prerastu tip iako odgovor staje. Šta se tada radi piše na stranici [wrapping_add](pojam:wrapping-add).

## Najduži zajednički podniz

Za dva teksta se traži najduži podniz koji imaju oba. Ako su poslednja slova ista, oba ulaze u rešenje. Ako nisu, bar jedno od njih sme da se zanemari.

```rust
fn longest_common(a: &str, b: &str) -> usize {
    let b = b.as_bytes();
    let mut row = vec![0; b.len() + 1];
    for x in a.bytes() {
        let mut corner = 0; // polje gore levo
        for (j, &y) in b.iter().enumerate() {
            let above = row[j + 1];
            row[j + 1] = if x == y { corner + 1 } else { above.max(row[j]) };
            corner = above;
        }
    }
    row[b.len()]
}

assert_eq!(longest_common("koleno", "kolona"), 4); // „koln“
assert_eq!(longest_common("abc", "xyz"), 0);
```

Na ovome počivaju alati koji porede dve verzije datoteke: zajednički redovi su podniz, a sve ostalo je dodato ili obrisano. Sa dozvoljenom zamenom slova isti račun postaje [rastojanje izmene](pojam:rastojanje-izmene).

## Najduži rastući podniz

Umesto jednog zadatog teksta može da se traži osobina: da svaki član podniza bude veći od prethodnog. To je [najduži rastući podniz](pojam:najduzi-rastuci-podniz), i ima rešenje u O(n log n).

Druga takva osobina je stalan korak: razlika od svakog člana do sledećeg je ista. Koliko takvih podnizova ima broji [zadatak 446](problem:0446#tabela_koraka). Kad preskakanje nije dozvoljeno, isto pitanje je mnogo lakše, [zadatak 413](problem:0413#zavrsava_se_ovde).

## Koliko ima različitih podnizova

Iz „aa“ se brisanjem dobiju samo tri različita teksta: prazan, „a“ i „aa“, mada su izbora mesta četiri. Ako se broje tekstovi, a ne načini, svako slovo udvostruči broj, pa se oduzme ono što je isto slovo već jednom napravilo:

```rust
fn different(text: &str) -> u64 {
    let mut all = 1; // prazan
    let mut made = [0_u64; 256]; // koliko ih se završava tim slovom
    for letter in text.bytes() {
        let before = made[usize::from(letter)];
        made[usize::from(letter)] = all;
        all = 2 * all - before;
    }
    all
}

assert_eq!(different("abc"), 8);
assert_eq!(different("aa"), 3);
```

Za **neprekidne** delove je isto pitanje drugačije: svaki je određen svojim krajem i dužinom. Kad uz to moraju da slede zadat redosled, kao azbuku u zadatku [Unique Substrings in Wraparound String](problem:0467#zavrsno_slovo), dovoljno je poslednje slovo i dužina. Zato se ništa ne nabraja: za svako slovo se pamti samo najveća dužina.

Ime zadatka „Distinct Subsequences“ zbog toga ume da prevari: tamo se broje različiti **izbori mesta**, a ne različiti tekstovi.

## Na šta paziti

- **Redosled.** Ista slova u istom broju nisu dovoljna. Prebrojavanje slova može samo da kaže „sigurno nije“.
- **Prazan podniz** postoji uvek, i to na tačno jedan način. Kad se zaboravi, sve vrednosti u tabeli ostanu nula.
- **Nabrajanje svih** je moguće do dvadesetak članova. Preko toga se broji ili traži najbolji, a ne ispisuje.
- **Dva podniza nisu nezavisna.** To što se oba nalaze u trećem tekstu ne znači da se tu nalaze istovremeno, bez zajedničkih slova. To je pitanje [preplitanja](pojam:preplitanje).
