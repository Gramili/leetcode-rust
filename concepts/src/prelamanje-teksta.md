---
title: Text wrapping
serbian: Prelamanje teksta
summary: Kako se reči raspoređuju u redove ograničene širine, i šta se radi sa razmacima koji preostanu.
related: tekst, pohlepni-izbor, dinamicko-programiranje, prefiksni-zbirovi, join-i-concat, split-whitespace
---
## Šta spada ovde

Dat je niz reči i najveća širina reda. Reči idu redom i ne dele se, pa se odlučuje samo **iza koje reči se prelazi u nov red**. To radi svaki program koji prikazuje tekst: pregledač, terminal, program za pisanje.

Posle toga dolazi drugo pitanje: šta sa praznim mestom na kraju reda. Može da ostane (tekst uz levu ivicu), ili da se raspodeli između reči (tekst poravnat sa obe strane).

## Pohlepno: koliko staje

Najjednostavnije pravilo je da u red ide svaka reč koja staje:

```rust
fn wrap(text: &str, width: usize) -> Vec<String> {
    let mut lines: Vec<String> = Vec::new();
    for word in text.split_whitespace() {
        match lines.last_mut() {
            Some(line) if line.len() + 1 + word.len() <= width => {
                line.push(' ');
                line.push_str(word);
            }
            _ => lines.push(word.to_string()), // nov red
        }
    }
    lines
}

let lines = wrap("This is an example of text", 10);
assert_eq!(lines, ["This is an", "example of", "text"]);
```

Uslov ima `+ 1` zbog razmaka ispred nove reči. Red koji je tačno pun je ispravan, pa je poređenje `<=`.

## Zašto je to najmanji broj redova

Ovo je [pohlepni izbor](pojam:pohlepni-izbor), i za broj redova je dokazano najbolji. Posle svakog reda pohlepni postupak je potrošio bar onoliko reči koliko i bilo koji drugi raspored. Ako je drugi raspored posle r redova stigao do neke reči, pohlepni je stigao do nje ili dalje. Zato ne može da završi kasnije.

## Raspodela razmaka

Neka red ima g praznina i s razmaka koje treba podeliti. Količnik `s / g` dobija svaka praznina, a ostatak `s % g` je broj onih koje dobijaju još po jedan:

```rust
fn gaps(spaces: usize, count: usize) -> Vec<usize> {
    let (each, wider) = (spaces / count, spaces % count);
    (0..count).map(|k| each + usize::from(k < wider)).collect()
}

assert_eq!(gaps(8, 2), [4, 4]);
assert_eq!(gaps(5, 2), [3, 2]);
assert_eq!(gaps(14, 4), [4, 4, 3, 3]);
```

```niz
red širine 9 | a (·) (·) b (·) (·) c (·) d
```

U zadatku [Text Justification](problem:0068#deljenje) je izabrano baš to. Isti rezultat daje i [deljenje u krug](problem:0068#u_krug), razmak po razmak.

Posebno se obrađuju:

- **red sa jednom reči**, jer je broj praznina nula;
- **poslednji red**, koji se po pravilu ne širi, inače bi dve reči mogle da završe na suprotnim ivicama.

## Najmanje redova nije uvek najlepše

Pohlepni postupak ne gleda unapred. Može da napravi dva puna reda, a između njih jedan skoro prazan. Lepši pasus ima **ravnomerne** redove. Uobičajena mera je zbir kvadrata praznih mesta, jer kvadrat jedan veoma prazan red kažnjava više nego nekoliko pomalo praznih.

Takav raspored traži [dinamičko programiranje](pojam:dinamicko-programiranje): najbolja cena od i-te reči do kraja dobija se tako što se isproba svaki mogući kraj prvog reda.

```rust
/// Najmanji zbir kvadrata praznih mesta; poslednji red se ne računa.
fn best_cost(words: &[&str], width: usize) -> usize {
    let n = words.len();
    let mut best = vec![0; n + 1]; // best[i]: od reči i do kraja
    for i in (0..n).rev() {
        best[i] = usize::MAX;
        let mut length = 0;
        for j in i..n {
            length += words[j].len() + usize::from(j > i);
            if length > width {
                break;
            }
            let empty = if j + 1 == n { 0 } else { (width - length).pow(2) };
            best[i] = best[i].min(empty + best[j + 1]);
        }
    }
    best[0]
}

// Pohlepno: "aaa bb" | "cc" | "ddddd", prazno 0 i 4, dakle 16.
// Bolje:    "aaa" | "bb cc" | "ddddd", prazno 3 i 1, dakle 10.
assert_eq!(best_cost(&["aaa", "bb", "cc", "ddddd"], 6), 10);
```

Oba rasporeda imaju tri reda, a drugi je ravnomerniji. Ovakvu ideju, sa mnogo bogatijom merom, koristi program TeX za slaganje knjiga. Pregledači podrazumevano idu red po red.

Zadatak 68 traži pohlepan raspored, pa tamo ovo ne bi dalo prihvaćen odgovor.

## Kad se širina često menja

Kod promene veličine prozora isti tekst se prelama iznova. Dužine reči se tada ne sabiraju svaki put, nego se jednom naprave [prefiksni zbirovi](pojam:prefiksni-zbirovi). Kraj reda se nađe [binarnom pretragom](pojam:binarna-pretraga). Primer je rešenje [Mesta reči](problem:0068#mesta).

## Na šta paziti

- **Reč duža od reda.** Zadatak 68 je isključuje. U stvarnom programu mora da se odluči: da viri, ili da se preseče.
- **Dužina u bajtovima.** `len()` za „žaba“ daje 5. Za naša slova treba `chars().count()`, a za prikaz na ekranu ni to nije uvek dovoljno, jer neki znakovi zauzimaju dva mesta.
- **Razmaci na kraju reda.** Nekad su deo rezultata, a nekad ih treba izostaviti. Proveri šta se traži.
- **Slova različite širine.** U većini fontova i nije uže od m, pa se sabiraju stvarne širine, a ne broj slova.

## Složenost

Pohlepno prelamanje je O(n) za n znakova teksta. Najravnomerniji raspored je O(k · n), gde je n broj reči, a k najveći broj reči u redu.

Kad se ista rečenica ispisuje mnogo puta, i to može brže. Red zavisi samo od reči kojom počinje, pa se redovi posle nekog vremena ponavljaju. Vidi [Sentence Screen Fitting](problem:0418#ponavljanje).
