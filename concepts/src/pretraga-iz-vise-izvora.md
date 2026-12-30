---
title: Multi-source BFS
serbian: Pretraga u širinu iz više izvora
summary: U red se na početku stave svi izvori odjednom, pa svako polje u jednoj pretrazi dobije udaljenost do najbližeg od njih.
related: pretraga-u-sirinu, kretanje-po-mrezi, popunjavanje-oblasti, graf, dajkstrin-algoritam, topolosko-sortiranje, dva-prolaza-u-suprotnim-smerovima
---
## Čemu služi

Pitanje je „koliko je svako mesto daleko od **najbližeg** od nekoliko zadatih mesta“. Zadata mesta se zovu izvori:

- koliko koraka ima od svake sobe do najbližih vrata;
- koliko je svaka kuća daleko od najbliže stanice, kad se ide ulicama;
- za koliko minuta će požar, koji je počeo na tri mesta, stići do svakog polja;
- koliko je svaki server u mreži udaljen od najbliže kopije podataka.

Koji je izvor najbliži, unapred se ne zna. Prva pomisao je zato posebna pretraga za svako mesto, ili za svaki izvor. Nijedno nije potrebno.

## Ideja

To je obična [pretraga u širinu](pojam:pretraga-u-sirinu), sa jednom razlikom: **pre prvog koraka u redu su svi izvori**, svaki sa udaljenošću 0. Od tada se svi talasi šire zajedno, za po jedan korak.

```niz
izvori na mestima 1 i 6 | _ {0} _ _ _ _ {0} _
posle prvog koraka | [1] 0 [1] _ _ [1] 0 [1]
posle drugog koraka | 1 0 1 [2] [2] 1 0 1
```

Mesto dobija broj kad prvi talas stigne do njega. Drugi talas ga nađe popunjenog i tu staje.

```rust
use std::collections::VecDeque;

/// Udaljenost do najbližeg izvora; `None` kad se ne može stići.
fn nearest(next: &[Vec<usize>], sources: &[usize]) -> Vec<Option<u32>> {
    let mut steps = vec![None; next.len()];
    let mut queue = VecDeque::new();
    for &source in sources {
        // isti izvor naveden dvaput ulazi samo jednom
        if steps[source].replace(0).is_none() {
            queue.push_back((source, 0));
        }
    }
    while let Some((at, far)) = queue.pop_front() {
        for &other in &next[at] {
            if steps[other].is_none() {
                steps[other] = Some(far + 1);
                queue.push_back((other, far + 1));
            }
        }
    }
    steps
}

// 0 - 1 - 2 - 3 - 4, a mesto 5 je odvojeno
let roads = vec![vec![1], vec![0, 2], vec![1, 3], vec![2, 4], vec![3], vec![]];
let steps = nearest(&roads, &[0, 4]);
assert_eq!(steps, [Some(0), Some(1), Some(2), Some(1), Some(0), None]);
```

## Zašto je tačno

Zamisli jedno dodatno mesto, spojeno sa svim izvorima. Od njega je do svakog izvora jedan korak, a do svakog drugog mesta tačno za jedan više nego od najbližeg izvora. Obična pretraga od tog mesta posle prvog koraka u redu ima baš sve izvore. Zato sve što važi za pretragu sa jednim početkom važi i ovde, a dodatno mesto ne mora ni da postoji.

Isto se vidi i iz reda. Na početku su u njemu samo nule. Svaki korak skine mesto sa udaljenošću d i doda mesta sa d + 1. Zato su u redu uvek najviše dve udaljenosti, i manja je napred. Mesto dobija broj od najbližeg suseda, i niko kasnije ne može da ponudi manje.

## Koliko se štedi

Neka je n mesta, m veza i k izvora:

| Postupak | Vreme |
|---|---|
| posebna pretraga iz svakog mesta | O(n · (n + m)) |
| posebna pretraga od svakog izvora | O(k · (n + m)) |
| svi izvori odjednom | O(n + m) |

U poslednjem redu nema k. Sa više izvora posao je isti, a talasi se samo ranije sretnu.

U zadatku [Walls and Gates](problem:0286#sva_vrata) se sva tri vide na istoj tabeli. [Pretraga od svakih vrata](problem:0286#od_vrata) mora da popravlja brojeve koje su upisala prethodna, a zajednička nikad ne menja upisano.

## Koji je izvor najbliži

Često uz broj treba i odgovor „čije je ovo mesto“. Izvor pri ulasku u red nosi svoje ime, a svako novo mesto prepiše ime od onoga ko ga je našao:

```rust
fn owners(width: usize, sources: &[usize]) -> Vec<usize> {
    const FREE: usize = usize::MAX;
    let mut owner = vec![FREE; width];
    let mut queue = Vec::from(sources);
    for (name, &at) in sources.iter().enumerate() {
        owner[at] = name;
    }
    let mut head = 0;
    while let Some(&at) = queue.get(head) {
        head += 1;
        for next in [at.wrapping_sub(1), at + 1] {
            if owner.get(next) == Some(&FREE) {
                owner[next] = owner[at];
                queue.push(next);
            }
        }
    }
    owner
}

assert_eq!(owners(8, &[1, 6]), [0, 0, 0, 0, 1, 1, 1, 1]);
```

Tako se cela mreža podeli na područja, svako oko svog izvora. Kad su dva izvora jednako blizu, dobija onaj čiji talas prvi dođe na red, dakle zavisi od redosleda izvora. Ako to nije u redu, za izjednačene treba posebno pravilo.

## Srodni postupci

- **Bez udaljenosti.** Kad se pita samo šta je sa izvorima povezano, svi izvori odjednom idu i na stek. To je [popunjavanje oblasti](pojam:popunjavanje-oblasti), a u zadatku [Surrounded Regions](problem:0130) su izvori sva polja na ivici.
- **Topološko sortiranje.** I Kanov postupak u red prvo stavi sve poslove koji ništa ne čekaju. Razlika je u tome kad novi ulazi: tek kad su gotovi svi njegovi prethodnici. Vidi [topološko sortiranje](pojam:topolosko-sortiranje).
- **Koraci različite cene.** Ista ideja radi i u [Dajkstrinom algoritmu](pojam:dajkstrin-algoritam): svi izvori na početku uđu u hip, sa cenom 0.
- **Mreža bez prepreka.** Tada su dovoljna [dva prolaza](pojam:dva-prolaza-u-suprotnim-smerovima), bez ikakvog reda. Sa zidovima ih treba [mnogo više](problem:0286#prolazi).

## Obrnuto pitanje

Nekad je zadato mnogo početaka i jedan cilj, na primer „koja je od pet ekipa najbliža kvaru“. Tada je jednostavnije krenuti od cilja, i stati na prvoj ekipi. Kad veze imaju smer, pri tome se ide **uz** njih, a ne niz njih. U zadatku [Pacific Atlantic Water Flow](problem:0417#od_obala) voda teče naniže, a pretraga kreće od obale i penje se.

## Na šta paziti

- **Svi izvori ulaze pre početka.** Ako drugi uđe tek kad se red isprazni, prvi dolazak više nije najkraći, pa brojevi moraju da se popravljaju.
- **Oznaka pri ulasku u red**, a ne pri izlasku. Važi i za same izvore, inače isti izvor zadat dvaput uđe dvaput.
- **Bez izvora** nema ni jednog broja. Mesta ostaju neoznačena, i to treba razlikovati od nule.
- **Najbliži od svih, a ne zbir.** Ako se traži mesto sa najmanjim ukupnim putem do svih izvora, talasi ne smeju da se spoje. Tada ide [posebna pretraga od svakog izvora](problem:0317#od_zgrada).
