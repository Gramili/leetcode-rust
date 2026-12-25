---
title: Directed acyclic graph
serbian: Usmeren graf bez krugova
summary: Graf čije grane imaju smer, a nijednim putem se ne može vratiti na početak. Zato postoji redosled u kom je sve što je potrebno već izračunato.
related: graf, topolosko-sortiranje, kanov-algoritam, dfs-sa-tri-boje, dinamicko-programiranje, memoizacija, obilazak-po-nivoima
---
## Šta je

[Graf](pojam:graf) je usmeren kad svaka grana ima smer: iz a se može u b, a obrnuto samo ako postoji i druga grana. Bez krugova je kad ne postoji put koji se vraća na mesto sa kog je krenuo. Oba svojstva zajedno se skraćeno pišu **DAG** (*directed acyclic graph*), i taj naziv se sreće i u srpskom tekstu.

Primeri iz prakse:

- poslovi i njihove zavisnosti: posao ne može da čeka samog sebe;
- izmene u git-u: svaka pokazuje na prethodne, nikad na buduće;
- formule u tabeli koje čitaju druge ćelije;
- koraci obrade podataka, gde izlaz jednog ulazi u naredni.

## Kako se prepoznaje

Često ga niko ne nacrta, nego se krije u pravilu. Najsigurniji znak je **veličina koja se na svakom koraku menja u istom smeru**. Ako svaka grana vodi ka većem broju, kasnijem datumu ili kraćem tekstu, povratka nema.

U zadatku [Longest Increasing Path in a Matrix](problem:0329#zadatak) se sa polja prelazi samo na veći broj. Nije potrebna nikakva provera kruga: put koji bi se vratio morao bi da dođe do broja većeg od samog sebe.

```niz
može: svaki korak raste | [2] -> [3] -> [4] -> [6] -> [8] -> [9]
ne može: povratak na 2  | [2] -> [3] -> [4] -> (2)
```

Dovoljno je da strogost popusti („veći ili jednak“), i svojstvo nestaje: između dva jednaka polja bi se moglo ići tamo i nazad.

## Šta se time dobija

**Redosled postoji.** Čvorovi mogu da se poređaju tako da sve grane idu udesno. To je [topološko sortiranje](pojam:topolosko-sortiranje), i postoji tačno onda kad kruga nema.

**Ne treba pamtiti kuda se prošlo.** U običnom grafu obilazak mora da označava posećene čvorove da se ne bi vrteo. Ovde se svaki hod sam završi.

**Odgovor za čvor zavisi samo od njega.** Šta se može dalje, ne zavisi od toga kako se do čvora stiglo. Zato sme da se zapamti i koristi ponovo. Baš na tome stoje [memoizacija](pojam:memoizacija) i [dinamičko programiranje](pojam:dinamicko-programiranje): pitanja su čvorovi, a grana ide od pitanja ka onima koja su mu potrebna. Kad bi tu bio krug, odgovor bi zavisio od samog sebe.

## Najduži put

U grafu sa krugovima je najduži put bez ponavljanja čvorova težak: nije poznat postupak koji bi za svaki graf bio bitno brži od isprobavanja. Bez krugova je dovoljan jedan prolaz:

> najduže do čvora = 1 + najveće od svih koji u njega ulaze

```rust
/// Koliko čvorova ima najduži put; `None` ako graf ima krug.
fn longest_path(n: usize, arrows: &[(usize, usize)]) -> Option<usize> {
    let mut next = vec![Vec::new(); n];
    let mut waits = vec![0; n];
    for &(from, to) in arrows {
        next[from].push(to);
        waits[to] += 1;
    }
    let mut order: Vec<usize> = (0..n).filter(|&v| waits[v] == 0).collect();
    let mut length = vec![1; n];
    let mut head = 0;
    while head < order.len() {
        let here = order[head];
        head += 1;
        for &to in &next[here] {
            length[to] = length[to].max(length[here] + 1);
            waits[to] -= 1;
            if waits[to] == 0 {
                order.push(to); // svi pre njega su gotovi
            }
        }
    }
    // Ko nije stigao na red, čeka na krug.
    (order.len() == n).then(|| length.into_iter().max().unwrap_or(0))
}

// 0 -> 1 -> 2 -> 4, i kraće: 0 -> 3 -> 4
let arrows = [(0, 1), (1, 2), (2, 4), (0, 3), (3, 4)];
assert_eq!(longest_path(5, &arrows), Some(4));
assert_eq!(longest_path(3, &[]), Some(1));
assert_eq!(longest_path(2, &[(0, 1), (1, 0)]), None);
```

Kad se čvorovi skidaju **sloj po sloj**, dužine ne moraju ni da se pišu: broj slojeva je dužina najdužeg puta. Tako radi [izabrano rešenje](problem:0329#slojevi) istog zadatka. Druga dva načina su [rekurzija sa pamćenjem](problem:0329#pamcenje) i obrada [redom po veličini](problem:0329#po_velicini).

## Kritični put

Kad čvorovi traju, umesto „plus jedan“ dodaje se trajanje. Najveći zbir je **kritični put**: za kraće od toga sve ne može da bude gotovo, ma koliko radnika bilo.

```rust
/// (trajanje, koga čeka); svaki čeka samo ranije u spisku.
fn shortest_schedule(jobs: &[(u32, &[usize])]) -> u32 {
    let mut done: Vec<u32> = Vec::new();
    for (time, after) in jobs {
        let start = after.iter().map(|&j| done[j]).max().unwrap_or(0);
        done.push(start + time);
    }
    done.into_iter().max().unwrap_or(0)
}

// prevođenje 5, testovi 8 i provera stila 2 posle njega, pa objava 1
let jobs: [(u32, &[usize]); 4] = [(5, &[]), (8, &[0]), (2, &[0]), (1, &[1, 2])];
assert_eq!(shortest_schedule(&jobs), 14); // 5 + 8 + 1, a ne 16
```

Skraćivanje posla koji nije na kritičnom putu ne pomaže ništa. Ovde provera stila može da traje i 8, a kraj ostaje isti.

## Koliko puteva ima

Broj puteva ume da raste eksponencijalno i kad je graf mali. U tabeli 10 × 10 u kojoj se ide samo dole i desno ima 48.620 puteva od ugla do ugla, kroz samo 100 polja. Zato se putevi ne nabrajaju, nego se za svaki čvor čuva jedan broj: najveća dužina, najmanja cena ili broj puteva. Šta se dogodi bez toga, vidi se u [prvom rešenju](problem:0329#svi_putevi).

## Zamke

- **„Nema kruga“ je pretpostavka dok se ne proveri.** Kad veze upisuje korisnik, krug će se pre ili kasnije pojaviti. [Kanov algoritam](pojam:kanov-algoritam) ga primeti sam, jer neki čvorovi nikad ne dođu na red. Rekurzija bez provere se tada vrti dok ne prepuni stack.
- **Nije isto što i stablo.** U čvor sme da uđe više grana. Ko DAG obilazi kao stablo, isti deo obradi onoliko puta koliko puteva do njega vodi.
- **Duboka rekurzija.** Najduži put može da ima koliko i čvorova. Kad veličina nije ograničena, uzmi postupak sa redom umesto rekurzije.
- **Zanemaren smer vara.** Kad se smer grana zanemari, isti graf može da ima krug: 0 → 1, 0 → 2, 1 → 3, 2 → 3 je DAG.
