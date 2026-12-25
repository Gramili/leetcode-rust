---
title: Rerooting
serbian: Premeštanje korena
summary: Odgovor za svaki mogući koren stabla iz samo dva prolaza. Kad koren pređe na susedni čvor, menja se samo jedna veza, pa se nov odgovor izračuna iz starog.
related: centar-stabla, od-dece-ka-roditelju, dinamicko-programiranje, skidanje-listova, graf, prefiksni-proizvodi, dva-prolaza-u-suprotnim-smerovima, dp-na-stablu
---
## Čemu služi

Dato je stablo bez korena, i za **svaki** čvor treba neki podatak o celom stablu gledanom iz njega: koliko je daleko najdalji čvor, koliki je zbir udaljenosti do svih ostalih, koliko ima čvorova na svakoj strani.

Za jedan koren je to običan obilazak, O(n). Za svaki posebno je O(n²). Premeštanje korena daje sve odgovore za O(n).

## Ideja

Uzmi privremeno bilo koji koren. Iz ugla čvora v, stablo ima dva dela:

- ono **ispod** v, preko njegove dece;
- ono **iznad** v, preko roditelja.

Prvi deo se računa [od dece ka roditelju](pojam:od-dece-ka-roditelju). Drugi se računa obrnuto, odozgo naniže: roditelj p zna sve o svim svojim stranama, i detetu v javi šta vidi na svima **osim na strani v**.

To „osim jedne strane“ je srž cele tehnike. Isto pitanje, na običnom nizu, rešavaju [prefiksni proizvodi](pojam:prefiksni-proizvodi).

## Kako se izostavi jedna strana

Zavisi od toga šta se računa.

- **Zbir:** oduzme se ono što je stiglo od v. Zbir ima obrnutu radnju, pa je to jedan korak.
- **Najveća vrednost:** oduzimanja nema. Zato se pamte **dve najveće**, sa dve različite strane. Ako je najveća došla baš od v, uzme se druga.
- **Ostalo:** vrednosti svih suseda, sa zbirom sleva i zbirom zdesna, kao kod prefiksnih proizvoda.

## Primer: visina za svaki koren

Uz čvor stoje dva najduža puta, kroz dva različita suseda. Za lanac 0 – 1 – 2 – 3, sa privremenim korenom 0:

```niz
prvi broj posle prolaza naviše  | [3]:0 2:1 1:2 0:3
prvi broj posle prolaza naniže  | 3:0 {2}:1 {2}:2 3:3
```

Ceo postupak korak po korak je u zadatku [Minimum Height Trees](problem:0310#premestanje-korena).

## Primer: zbir udaljenosti

Kad koren pređe sa p na dete v, svi čvorovi ispod v postanu za jedan korak bliži, a svi ostali za jedan dalji. Ako je ispod v, računajući i njega, `size[v]` čvorova od ukupno n, onda je

`zbir[v] = zbir[p] - size[v] + (n - size[v])`

```rust
/// Za svaki čvor zbir udaljenosti do svih ostalih.
fn distance_sums(next: &[Vec<usize>]) -> Vec<usize> {
    let n = next.len();
    // Redosled u kom je roditelj uvek ispred dece.
    let mut parent = vec![usize::MAX; n];
    let mut order = vec![0];
    for i in 0..n {
        let here = order[i];
        for &to in &next[here] {
            if to != parent[here] {
                parent[to] = here;
                order.push(to);
            }
        }
    }
    // Naviše: veličina dela ispod čvora i zbir za privremeni koren.
    let mut size = vec![1; n];
    let mut sum = vec![0; n];
    for &v in order[1..].iter().rev() {
        size[parent[v]] += size[v];
        sum[0] += size[v]; // vezu iznad v prelazi svako ispod nje
    }
    // Naniže: jedni su korak bliži, a drugi korak dalji.
    for &v in &order[1..] {
        sum[v] = sum[parent[v]] + n - 2 * size[v];
    }
    sum
}

// Lanac 0 - 1 - 2 - 3, i još 4 kao drugi sused čvora 1.
let next = [vec![1], vec![0, 2, 4], vec![1, 3], vec![2], vec![1]];
assert_eq!(distance_sums(&next), [8, 5, 6, 9, 8]);
```

## Zašto je tačno

Prolaz naviše ide redom u kom su deca pre roditelja, pa kad čvor dođe na red, svi delovi ispod njega su gotovi. Prolaz naniže ide obrnuto, pa je kod roditelja gotovo **sve**, i ispod i iznad. Dete od njega dobije jedinu stranu koja mu nedostaje. Posle toga i dete zna sve svoje strane, i može da javlja svojoj deci.

## Bez rekurzije

Oba prolaza se obično pišu kao dve rekurzivne funkcije. Dubina poziva je tada visina stabla, a kod lanca je to n. Sigurnije je jednom napraviti redosled obilaska i zapisati ga u niz. Čitan unazad daje prolaz naviše, a unapred prolaz naniže, kao u kodu iznad.

## Kada ne pomaže

- **Treba samo jedan koren.** Dovoljan je prvi prolaz.
- **Treba samo najbolji koren po visini.** [Centar stabla](pojam:centar-stabla) se nađe jednostavnije i brže, [skidanjem listova](pojam:skidanje-listova).
- **Graf ima krugove.** Tada nema jasnog „ispod“ i „iznad“, i ista strana bi se brojala više puta.

## Zamke

- **Put tamo i nazad.** Ako roditelj detetu javi svoj najduži put, a on ide baš kroz to dete, dobije se put koji istu vezu prelazi dvaput. Zato postoji drugi broj.
- **Upis pre čitanja.** U prolazu naniže se od deteta čita ono što je javilo naviše, i to pre nego što se njegov broj promeni.
- **Vrednost samog čvora.** Kad čvorovi imaju težine, ne sme da se izgubi ni da se doda dvaput; najlakše je brojati samo veze.

## Složenost

Vreme O(n): svaka veza se pređe jednom naviše i jednom naniže. Memorija O(n) za redosled, roditelje i po nekoliko brojeva za svaki čvor.
