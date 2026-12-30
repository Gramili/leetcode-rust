---
title: Task scheduling
serbian: Raspored sa razmakom
summary: Isti posao sme ponovo tek posle zadatog razmaka. Da li može, i koliko najmanje traje, određuje samo onaj posao kog ima najviše.
related: pohlepni-izbor, kruzni-raspored, prebrojavanje, klizni-prozor, binaryheap, red, vecdeque, golubiji-princip, simulacija
---
## Čemu služi

Dat je skup poslova, neki se ponavljaju, i pravilo: **između dva ista mora da prođe bar k koraka.** Traži se redosled koji to poštuje. Ista stvar se sreće kao:

- program koji preuzima strane sa mnogo sajtova, a isti sajt ne sme da pita češće nego na svakih nekoliko sekundi;
- spisak pesama u kom dve pesme istog izvođača ne idu blizu jedna drugoj;
- mašina koja posle iste operacije mora da se ohladi;
- reklame, od kojih se ista ne ponavlja u istom bloku.

Pitanje ima dva oblika. U prvom su pauze **zabranjene**, i redosled ili postoji ili ne postoji. To je zadatak [Rearrange String k Distance Apart](problem:0358). U drugom su pauze dozvoljene, i traži se najkraće trajanje.

## Ključno zapažanje

Sve odlučuje posao kog ima najviše. Neka se javlja m puta. Između njegovih pojavljivanja ima m − 1 razmaka, svaki bar k:

```niz
k = 3, posao A tri puta | [A]:0 _ _ [A]:3 _ _ [A]:6
i B tri puta | [A]:0 (B):1 _ [A]:3 (B):4 _ [A]:6 (B):7
ostali u praznine | [A]:0 (B):1 {C}:2 [A]:3 (B):4 {D}:5 [A]:6 (B):7
```

Neka se toliko puta, m, javlja c različitih poslova. Tada je potrebno bar **(m − 1) · k + c** mesta. Poslova ima n, pa sledi:

- **bez pauza** raspored postoji tačno kada je (m − 1) · k + c ≤ n;
- **sa pauzama** je najkraće trajanje veći od brojeva n i (m − 1) · k + c.

Izraz važi za k ≥ 1. Kad je k 0 ili 1, svaki redosled je dobar.

```rust
/// Najmanji broj koraka kad su pauze dozvoljene; `gap` je bar 1.
fn shortest(tasks: &str, gap: usize) -> usize {
    let mut count = [0_usize; 26];
    tasks.bytes().for_each(|b| count[(b - b'a') as usize] += 1);
    let most = *count.iter().max().unwrap();
    if most == 0 {
        return 0;
    }
    let tops = count.iter().filter(|&&c| c == most).count();
    ((most - 1) * gap + tops).max(tasks.len())
}

// a _ _ a _ _ a: četiri pauze, od kojih b i c popune dve
assert_eq!(shortest("aaabc", 3), 7);
// staje bez pauza
assert_eq!(shortest("aabbcc", 3), 6);
assert_eq!(shortest("aaabc", 1), 5);
```

U zadacima se razmak zadaje na dva načina. „Bar k mesta jedno od drugog“ znači k − 1 drugih između. „Bar k koraka hlađenja **između**“ znači da je razmak k + 1. Pre računanja proveri koji je.

## Raspored korak po korak

Kad redosled treba i napraviti, pravilo je [pohlepno](pojam:pohlepni-izbor): od poslova koji trenutno smeju uzmi onaj kog je ostalo najviše. [Gomila](pojam:binaryheap) drži one koji smeju, a [red](pojam:vecdeque) one koji čekaju. Svi čekaju isto dugo, pa iz reda izlaze istim redom kojim su ušli.

```rust
use std::collections::{BinaryHeap, VecDeque};

/// `None` je pauza. Razmak mora da bude bar 1.
fn schedule(jobs: &[(&'static str, u32)], gap: usize) -> Vec<Option<&'static str>> {
    let mut ready: BinaryHeap<(u32, &str)> =
        jobs.iter().filter(|j| j.1 > 0).map(|&(name, n)| (n, name)).collect();
    // trenutak od kog posao opet sme, i koliko ga je ostalo
    let mut waiting: VecDeque<(usize, u32, &str)> = VecDeque::new();
    let mut plan = Vec::new();
    while !ready.is_empty() || !waiting.is_empty() {
        let now = plan.len();
        if waiting.front().is_some_and(|w| w.0 <= now) {
            let (_, left, name) = waiting.pop_front().unwrap();
            ready.push((left, name));
        }
        let next = ready.pop();
        if let Some((left, name)) = next
            && left > 1
        {
            waiting.push_back((now + gap, left - 1, name));
        }
        plan.push(next.map(|(_, name)| name));
    }
    plan
}

let plan = schedule(&[("a", 3), ("b", 1), ("c", 1)], 3);
let text: Vec<_> = plan.iter().map(|p| p.unwrap_or("-")).collect();
assert_eq!(text.concat(), "acba--a");
```

Kad su pauze zabranjene, prvo `None` znači da raspored ne postoji. Zašto je izbor najčešćeg bezbedan, dokazano je zamenom slova u zadatku [358](problem:0358#najbolje_slovo), a oblik sa redom je prikazan [korak po korak](problem:0358#gomila).

## Raspored bez biranja

Ako su svi poslovi poznati unapred, mesta mogu da se izračunaju. Najčešći poslovi otvaraju m − 1 blokova, a ostali se dele po blokovima [ukrug](pojam:kruzni-raspored). Svaki posao u jedan blok uđe najviše jednom, pa je razmak bar dužina bloka. Bitno je samo da poslovi sa m − 1 pojavljivanja krenu od prvog bloka; ostali mogu bilo kojim redom. To je [izabrano rešenje](problem:0358#blokovi) istog zadatka: O(n), bez gomile.

## Kada ne pomaže

- **Razmak je drugačiji za svaki posao.** Formula tada ne važi, a red više nije dovoljan, jer ko kasnije uđe može ranije da izađe. Umesto reda dolazi druga gomila, uređena po trenutku kad posao opet sme. Pohlepni izbor tada više nije ni sigurno najbolji.
- **Poslovi zavise jedan od drugog.** To je [topološko uređivanje](pojam:topolosko-sortiranje). Sa zavisnostima i razmakom zajedno problem je u opštem slučaju težak, i koriste se približna pravila.
- **Cilj je pravednost, a ne razmak.** Kad niko ne sme dugo da čeka, dovoljan je [kružni raspored](pojam:kruzni-raspored). On razmak ne garantuje: kad ostane samo jedan učesnik, njegovi poslovi idu jedan za drugim.

## Zamke

- **Uzimanje „prvog koji sme“** umesto najčešćeg. Radi na lakim primerima, a zapne kad je mesta taman koliko treba. U zadatku [358](problem:0358#zadatak) to pokazuje već početni primer.
- **Zaboravljeno c.** Izraz (m − 1) · k + 1 je tačan samo kad je najčešći posao jedan.
- **Zaboravljeno n.** Kad ima mnogo različitih poslova, (m − 1) · k + c je manje od broja poslova, a trajanje ne može da bude kraće od n.
- **k = 0.** Red dužine nula se nikad ne „napuni“, a deljenje sa k prekine program. Najlakše je taj slučaj odvojiti na početku.
- **Prelivanje.** Proizvod (m − 1) · k raste kao kvadrat dužine ulaza, i lako pređe 32 bita.

## Složenost

Formula je O(n) za [prebrojavanje](pojam:prebrojavanje). Raspored sa gomilom je O(n log σ) za σ različitih poslova, a i svaka pauza je po jedan korak. Raspored po blokovima je O(n).
