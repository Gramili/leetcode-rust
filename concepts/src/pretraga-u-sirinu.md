---
title: Breadth-first search
serbian: Pretraga u širinu
summary: Obilazi sve što je na jedan korak, pa sve na dva, pa na tri. Prvi dolazak na cilj je zato i najkraći.
related: vecdeque, graf, dvosmerna-pretraga-u-sirinu, pohlepni-izbor, vracanje-unazad, rekurzija, dinamicko-programiranje, hashset, dajkstrin-algoritam, kretanje-po-mrezi, rastojanje-izmene, pretraga-u-dubinu, obilazak-po-nivoima, popunjavanje-oblasti, pretraga-iz-vise-izvora
---
## Ideja

Traži se najmanji broj koraka od početka do cilja, a iz svakog stanja može da se pređe u nekoliko drugih. Pretraga u širinu (engleski: *breadth-first search*, BFS) ne prati jedan put do kraja. Ona se širi ravnomerno, kao krug na vodi:

- sloj 0 je samo početak;
- sloj 1 je sve do čega se stiže jednim korakom;
- sloj 2 je sve novo do čega se stiže iz sloja 1, i tako dalje.

Sloj u kom se cilj prvi put pojavi je najmanji broj koraka.

## Red umesto slojeva

Slojeve ne treba držati odvojeno. Dovoljan je **red**, struktura u kojoj prvo izlazi ono što je prvo ušlo. Iz njega se uzima jedno stanje, a na kraj se dodaju svi njegovi novi susedi:

```niz
početak u redu        | [A]:0
izlazi A, ulaze B i C | (A):0 [B]:1 [C]:1
izlazi B, ulazi D     | (B):1 C:1 [D]:2
izlazi C, ulazi E     | (C):1 D:2 [E]:2
```

Brojevi ispod su broj koraka. U redu su uvek najviše dve različite udaljenosti, i manja je napred. Zato nijedno stanje ne može da dođe na red pre bližeg.

```rust
use std::collections::VecDeque;

/// `next[i]` su stanja u koja se prelazi iz stanja i.
fn fewest_steps(next: &[Vec<usize>], start: usize, goal: usize) -> Option<u32> {
    let mut seen = vec![false; next.len()];
    let mut queue = VecDeque::from([(start, 0)]);
    seen[start] = true;

    while let Some((state, steps)) = queue.pop_front() {
        if state == goal {
            return Some(steps);
        }
        for &other in &next[state] {
            if !seen[other] {
                seen[other] = true;
                queue.push_back((other, steps + 1));
            }
        }
    }
    None
}

let roads = vec![vec![1, 2], vec![3], vec![3, 4], vec![5], vec![], vec![]];
assert_eq!(fewest_steps(&roads, 0, 5), Some(3));
assert_eq!(fewest_steps(&roads, 4, 0), None);
```

Tip [VecDeque](pojam:vecdeque) je pravi izbor za red: dodaje na kraj i skida sa početka, oba brzo.

## Red čuva i redosled izbora

Ako se iz svakog stanja susedi dodaju uvek istim redom, recimo po abecedi naziva koraka, i stanja u istom sloju stoje po abecedi svojih puteva. Prvi dolazak je tada i najkraći i prvi po abecedi, bez ijednog poređenja puteva.

Isto pomaže i kad veze nemaju istu dužinu, a dužine su mali celi brojevi: veza dužine pet se podeli na pet koraka po jedan. U zadatku [The Maze III](problem:0499#polje_po_polje) kuglica se tako pomera polje po polje, i gomila nije potrebna.

## Zašto se pamti šta je viđeno

Bez toga bi se u mreži sa krugom vrtelo zauvek, a i bez kruga bi se isto stanje obrađivalo za svaki put koji do njega vodi. Pošto je prvi dolazak najkraći, svaki kasniji je suvišan i sme da se odbaci.

Stanje se označava kad **ulazi** u red, a ne kad izlazi. Inače isto stanje uđe više puta pre nego što prvi put dođe na red. Odgovor je i tada tačan, ali red ume da naraste mnogostruko.

Kad su stanja redni brojevi, dovoljan je niz logičkih vrednosti. Kad nisu, na primer tekst ili raspored na tabli, koristi se [HashSet](pojam:hashset).

## Kad mreža nije zapisana

Veze obično ne postoje kao podatak, nego se računaju iz pravila zadatka. U zadatku [Perfect Squares](problem:0279#slojevi) su stanja brojevi, a korak je oduzimanje jednog kvadrata. U zadatku [Jump Game II](problem:0045#red) su stanja mesta u nizu, a veze su dozvoljeni skokovi. Tamo se vidi i kako osobine zadatka pojednostavljuju opšti postupak: viđena mesta su uvek od početka do neke granice, pa umesto tabele dovoljan je jedan broj. U [izabranom rešenju](problem:0045#slojevi) otpada i red, jer je ceo sloj neprekidan deo niza.

## Poređenje sa obilaskom u dubinu

Obilazak u dubinu ide jednim putem dok može, pa se vraća. Najlakše se piše [rekurzijom](pojam:rekurzija), a tako radi i [vraćanje unazad](pojam:vracanje-unazad).

| | U širinu | U dubinu |
|---|---|---|
| Šta čuva | ceo sloj koji čeka | samo put do sadašnjeg stanja |
| Prvi nađen put | najkraći | bilo koji |
| Dobar za | najmanji broj koraka | sve mogućnosti, proveru da li put postoji |

Razlika u memoriji se lepo vidi u zadatku [Restore IP Addresses](problem:0093#deo_po_deo). Jedno rešenje čuva sve započete adrese odjednom, a drugo, sa [vraćanjem unazad](pojam:vracanje-unazad), samo jednu. U zadatku [Same Tree](problem:0100#nivoi) se po nivoima obilaze dva stabla uporedo.

## Složenost

Svako stanje jednom uđe u red, a svaka veza se jednom pogleda. Za n stanja i m veza vreme je O(n + m), a memorija O(n).

Broj stanja je ono na šta treba paziti. Kod slagalica i igara ume da bude ogroman, pa pretraga stane zbog memorije mnogo pre nego zbog vremena.

## Na šta paziti

- **Svi koraci moraju da vrede isto.** Ako jedan put košta 1, a drugi 5, manje koraka ne znači i manju cenu. Tada treba postupak koji uvek uzima najjeftinije stanje, sa [hipom](pojam:binaryheap) umesto reda.
- **Stek umesto reda.** `pop_back` ili `pop` umesto `pop_front` daje obilazak u dubinu. Program i dalje nađe cilj, samo broj koraka više nije najmanji.
- **Više početaka.** Ne treba posebna pretraga za svaki: svi uđu u red na početku. Vidi [pretragu iz više izvora](pojam:pretraga-iz-vise-izvora).
- **Početak je ujedno cilj.** Odgovor je tada 0. Provera pri izlasku iz reda to obrađuje sama.
