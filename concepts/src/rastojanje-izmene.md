---
title: Edit distance
serbian: Rastojanje izmene
summary: Najmanji broj dodavanja, brisanja i zamena slova od jednog teksta do drugog; mera sličnosti dva teksta.
related: tekst, dinamicko-programiranje, jedan-red-tabele, majersov-postupak, pretraga-u-sirinu, kretanje-po-mrezi, dzokeri-u-obrascu, string
---
## Šta meri

Koliko se razlikuju dva teksta? Poređenje slova na istim mestima je loša mera. Reči `programer` i `pogramer` se razlikuju za jedno ispušteno slovo, a skoro sva mesta iza njega su drugačija.

Rastojanje izmene zato broji **izmene**: koliko najmanje puta treba dodati, obrisati ili zameniti jedno slovo da prvi tekst postane drugi. Zove se i Levenštajnovo rastojanje, po Vladimiru Levenštajnu, koji ga je opisao 1965. godine.

```niz
prva reč | p (r) o g r a m e r
druga reč | p _ o g r a m e r
```

Ovde je dovoljno jedno brisanje, pa je rastojanje 1.

## Kao prava udaljenost

Ima sve osobine koje očekujemo od udaljenosti:

- nula je samo kad su tekstovi isti;
- ista je u oba smera, jer se dodavanje unazad čita kao brisanje;
- obilazak preko trećeg teksta nije kraći: od a do c ne treba više izmena nego od a do b pa od b do c.

Uz to važe i dve granice. Rastojanje nije veće od dužine dužeg teksta, a nije manje od razlike dužina. Druga je korisna u praksi: ako se dužine razlikuju za 10, a zanimaju nas samo tekstovi na rastojanju do 2, tabela se i ne računa.

## Kako se računa

Gledaju se poslednja slova dva početka. Postoje tri mogućnosti, i svaka vodi na manji par početaka:

| Šta se uradi | Odakle se dolazi | Cena |
|---|---|---|
| upare se poslednja slova | oba početka kraća za jedno | 0 ako su ista, inače 1 |
| obriše se slovo prve reči | prvi početak kraći za jedno | 1 |
| doda se slovo druge reči | drugi početak kraći za jedno | 1 |

Svih parova početaka je (m + 1) · (n + 1), pa se rešenja upišu u tabelu. To je [dinamičko programiranje](pojam:dinamicko-programiranje):

```rust
fn table(a: &str, b: &str) -> Vec<Vec<usize>> {
    let (a, b) = (a.as_bytes(), b.as_bytes());
    let mut t = vec![vec![0; b.len() + 1]; a.len() + 1];
    for i in 0..=a.len() {
        for j in 0..=b.len() {
            t[i][j] = if i == 0 || j == 0 {
                i + j // jedna strana je prazna
            } else {
                let pair = t[i - 1][j - 1] + usize::from(a[i - 1] != b[j - 1]);
                pair.min(t[i - 1][j] + 1).min(t[i][j - 1] + 1)
            };
        }
    }
    t
}

assert_eq!(table("horse", "ros")[5][3], 3);
assert_eq!(table("obala", "balon")[5][5], 3);
assert_eq!(table("", "abc")[0][3], 3);
```

Za sam broj je dovoljan [jedan red tabele](pojam:jedan-red-tabele). Na delu: [Edit Distance](problem:0072#jedan_red).

## Koje su to izmene

Ako treba i spisak izmena, od donjeg desnog ugla se ide unazad, svaki put na suseda iz kog je polje dobijeno. Ovako je potrebna cela tabela (Hiršbergov postupak isti spisak dobija i uz O(n) memorije, ali računa oko dvaput više polja):

```rust
# fn table(a: &str, b: &str) -> Vec<Vec<usize>> {
#     let (a, b) = (a.as_bytes(), b.as_bytes());
#     let mut t = vec![vec![0; b.len() + 1]; a.len() + 1];
#     for i in 0..=a.len() {
#         for j in 0..=b.len() {
#             t[i][j] = if i == 0 || j == 0 {
#                 i + j
#             } else {
#                 let pair = t[i - 1][j - 1] + usize::from(a[i - 1] != b[j - 1]);
#                 pair.min(t[i - 1][j] + 1).min(t[i][j - 1] + 1)
#             };
#         }
#     }
#     t
# }
fn edits(a: &str, b: &str) -> Vec<String> {
    let t = table(a, b);
    let (x, y) = (a.as_bytes(), b.as_bytes());
    let (mut i, mut j) = (x.len(), y.len());
    let mut out = Vec::new();
    while i > 0 || j > 0 {
        let same = i > 0 && j > 0 && x[i - 1] == y[j - 1];
        if same && t[i][j] == t[i - 1][j - 1] {
            (i, j) = (i - 1, j - 1);
        } else if i > 0 && j > 0 && t[i][j] == t[i - 1][j - 1] + 1 {
            (i, j) = (i - 1, j - 1);
            out.push(format!("{} u {}", x[i] as char, y[j] as char));
        } else if i > 0 && t[i][j] == t[i - 1][j] + 1 {
            i -= 1;
            out.push(format!("obriši {}", x[i] as char));
        } else {
            j -= 1;
            out.push(format!("dodaj {}", y[j] as char));
        }
    }
    out.reverse(); // skupljano je od kraja
    out
}

assert_eq!(edits("mast", "most"), ["a u o"]);
assert_eq!(edits("programer", "pogramer"), ["obriši r"]);
```

Najkraćih spiskova obično ima više. Koji će ispasti, zavisi od redosleda provera.

## Kad može brže

- **Tekstovi su slični.** Ako je rastojanje d malo, dovoljno je gledati uzak pojas oko dijagonale, ili talase po dijagonalama. Vreme je O(n · d). Na delu: [talasi po dijagonalama](problem:0072#dijagonale).
- **Bilo kakvi tekstovi, jednake cene.** [Majersov postupak](pojam:majersov-postupak) računa 64 polja tabele odjednom.
- **Pitanje je samo „da li je rastojanje najviše k“.** Tada se staje čim ceo red pređe k.

## Srodne mere

| Mera | Dozvoljene izmene |
|---|---|
| Hemingovo rastojanje | samo zamena, pa dužine moraju da budu iste |
| najduži zajednički podniz | samo dodavanje i brisanje |
| Damerau-Levenštajn | još i zamena mesta dva susedna slova |

Za poslednju je `ab` od `ba` na rastojanju 1, a za Levenštajnovu na 2. Kod grešaka u kucanju to ima smisla, jer se susedna slova često zamene.

## Na šta paziti

- **Bajt nije slovo.** Za tekst sa č, š ili ć poredi `chars`, a ne bajtove. Inače se jedno slovo broji kao dva.
- **Dužina utiče na značenje.** Rastojanje 2 je malo za rečenicu, a ogromno za reč od tri slova. Za poređenje različitih parova se zato često deli sa dužinom dužeg teksta.
- **Sličan zapis nije slično značenje.** Reči `most` i `post` su na rastojanju 1.
- Za traženje najbliže reči u velikom rečniku računanje sa svakom rečju je sporo. Pomaže [trie](pojam:trie), kroz koji se prenosi jedan red tabele.
- Kad zamena nije dozvoljena, nego samo brisanje i umetanje celih redova, kao u pregledu izmena fajla, posao radi [Myers diff](celina:algorithms/myers_diff).
