---
title: DP on trees
serbian: DP na stablu
summary: Za svaki čvor se izračuna po jedan najbolji rezultat za svako njegovo stanje, na primer „izabran“ i „nije izabran“, i to iz istih brojeva njegove dece.
related: od-dece-ka-roditelju, dp-sa-stanjima, dinamicko-programiranje, premestanje-korena, memoizacija, binarno-stablo, pohlepni-izbor
---
## Čemu služi

Mnoga pitanja o stablu traže **izbor**: koje čvorove uzeti, kako ih obojiti, gde postaviti stražu. Izbor u jednom čvoru ograničava susedne, a mogućih izbora je eksponencijalno mnogo.

Stablo ima osobinu koja to spasava. Sve što je ispod čvora v spojeno je sa ostatkom samo preko v. Kad se zna šta je odlučeno **u samom v**, ono ispod i ono iznad mogu da se reše odvojeno.

## Ideja

Za svako podstablo se ne pamti jedan odgovor, nego po jedan **za svako stanje njegovog korena**. Primer: brojevi su u čvorovima, a roditelj i dete ne smeju oba da budu izabrani. Traži se najveći zbir. Stanja su dva:

- `skip`: najviše iz podstabla kad čvor **nije** izabran;
- `take`: najviše iz podstabla kad **jeste**.

Pravila slede iz zabrane:

- `take(v) = vrednost(v)` + zbir `skip` za svu decu, jer nijedno ne sme;
- `skip(v)` = zbir većeg od `skip` i `take` za svako dete, jer svako sme, a ne mora.

Koren 4 ima decu 1 i 5, a čvor 1 ima dete 7. Redom kojim se računa:

```niz
čvor          | 7 1 5 4
bez njega     | 0 (7) (0) {12}
sa njim       | (7) 1 (5) 11
```

Za koren je `skip` = 7 + 5 = 12, a `take` = 4 + 7 + 0 = 11. Bolje je 12: čvorovi 7 i 5.

## Kako se postavlja

1. **Šta roditelj mora da zna o detetu?** To su stanja. Ako roditelja zanima samo da li je dete izabrano, dovoljna su dva.
2. **Kako se od brojeva dece pravi broj čvora?** Posebno za svako stanje. Doprinosi dece se obično sabiraju ili množe, jer su deca nezavisna.
3. **Šta vraća prazno mesto, ili list?** Najčešća greška. Za stanje koje je nemoguće vrednost nije 0, nego „nema“.
4. **Šta je odgovor na kraju?** Najbolje od dozvoljenih stanja korena.

Redosled je uvek isti, [od dece ka roditelju](pojam:od-dece-ka-roditelju).

## Kod

Kod čvorova sa vezama je to jedna rekurzivna funkcija koja vraća par:

```rust
struct Node {
    val: i32,
    kids: Vec<Node>,
}

/// (najviše bez ovog čvora, najviše sa njim)
fn sums(node: &Node) -> (i32, i32) {
    let (mut skip, mut take) = (0, node.val);
    for kid in &node.kids {
        let (kid_skip, kid_take) = sums(kid);
        skip += kid_skip.max(kid_take); // dete sme, a ne mora
        take += kid_skip; // dete ne sme
    }
    (skip, take)
}

let leaf = |val| Node { val, kids: vec![] };
let one = Node { val: 1, kids: vec![leaf(7)] };
let root = Node { val: 4, kids: vec![one, leaf(5)] };
assert_eq!(sums(&root), (12, 11));
```

Broj dece nije važan, pa isto radi za binarno stablo, folder ili organizaciju. Na delu, za binarno stablo: [House Robber III](problem:0337#dva_zbira).

## Zašto je tačno

Neka su brojevi za svu decu tačni. Kad je stanje čvora v izabrano, za svako dete se zna koja su mu stanja dozvoljena. Izbor u jednom detetu ne utiče na drugo, jer ih spaja samo v. Zato je najbolji zbir jednak zbiru najboljih, svako za sebe. Listovi nemaju decu i njihovi brojevi su očigledni, pa tačnost ide redom naviše do korena.

Ovde se vidi i zašto jedan broj nije dovoljan. Kad bi dete vratilo samo „najviše 7“, roditelj ne bi znao da li je u tom zbiru i samo dete, pa ne bi znao ni da li sme da uzme sebe.

## Koji su čvorovi izabrani

Brojevi daju samo zbir. Za spisak treba sačuvati oba broja svakog čvora, pa sići od korena i na svakom mestu ponoviti odluku. Stablo je ovde zapisano kao niz roditelja, u kome je roditelj uvek ispred dece:

```rust
/// Najveći zbir, i mesta izabranih čvorova. parent[0] se ne koristi.
fn choose(parent: &[usize], val: &[i32]) -> (i32, Vec<usize>) {
    let n = val.len();
    let (mut skip, mut take) = (vec![0; n], val.to_vec());
    // Otpozadi: svako dete je gotovo pre roditelja.
    for v in (1..n).rev() {
        skip[parent[v]] += skip[v].max(take[v]);
        take[parent[v]] += skip[v];
    }
    // Od korena: uzima se ko sme i kome se isplati.
    let mut chosen = vec![false; n];
    for v in 0..n {
        let free = v == 0 || !chosen[parent[v]];
        chosen[v] = free && take[v] > skip[v];
    }
    let list = (0..n).filter(|&v| chosen[v]).collect();
    (skip[0].max(take[0]), list)
}

// 4 ima decu 1 i 5, a 1 ima dete 7.
let (best, list) = choose(&[0, 0, 0, 1], &[4, 1, 5, 7]);
assert_eq!(best, 12);
assert_eq!(list, [2, 3]); // čvorovi 5 i 7
```

Prvi prolaz je bez rekurzije, pa dubina nije važna. Isti oblik, korak po korak: [niz, pa otpozadi](problem:0337#otpozadi).

## Drugačija stanja, isti postupak

Najmanje straža tako da svaka **grana** ima stražu bar na jednom kraju:

```rust
/// (straža bez čuvara u ovom čvoru, straža sa njim)
fn guards(kids: &[Vec<usize>], v: usize) -> (u32, u32) {
    let (mut without, mut with) = (0, 1);
    for &kid in &kids[v] {
        let (kid_without, kid_with) = guards(kids, kid);
        without += kid_with; // granu mora da čuva dete
        with += kid_without.min(kid_with); // granu već čuva ovaj čvor
    }
    (without, with)
}

// Lanac 0 - 1 - 2 - 3 i još jedno dete, 4, kod čvora 1.
let kids = [vec![1], vec![2, 4], vec![3], vec![], vec![]];
let (without, with) = guards(&kids, 0);
assert_eq!(without.min(with), 2); // čvorovi 1 i 2
```

Promenila su se samo pravila za spajanje. Još primera:

| Pitanje | Stanja čvora |
|---|---|
| najveći zbir bez susednih | izabran, nije |
| najmanje čuvara za sve grane | ima čuvara, nema |
| na koliko načina se boji sa k boja | boja čvora, dakle k brojeva |
| najviše čvorova uz ograničen ukupan trošak | potrošeno do sada, dakle red [ranca](pojam:problem-ranca) |
| najduži put između dva čvora | najduži krak naniže; najbolji put se beleži usput |

Poslednji red je zadatak [Binary Tree Maximum Path Sum](problem:0124#rekurzija). Tamo se naviše šalje jedan broj, a odgovor se skuplja sa strane.

## Odnos prema srodnim tehnikama

- **[Od dece ka roditelju](pojam:od-dece-ka-roditelju)** je redosled obilaska. DP na stablu je ono što se u tom redosledu računa kad postoji izbor. Visina ili broj čvorova nemaju šta da biraju.
- **[DP sa stanjima](pojam:dp-sa-stanjima)** radi isto na nizu. Lanac je stablo u kome svaki čvor ima jedno dete, pa je [House Robber](problem:0198#zadatak) poseban slučaj primera sa ove stranice.
- **[Memoizacija](pojam:memoizacija)** daje istu složenost: pita se za unuke i odgovori se pamte u mapi. Kad dete odmah vrati sva stanja, mapa ne treba.
- **[Premeštanje korena](pojam:premestanje-korena)** dodaje i drugi prolaz, odozgo naniže, kad odgovor treba za svaki čvor kao koren.

## Kada ne pomaže

- **Kad graf ima krugove.** Čvor tada ne odvaja ono ispod od onoga iznad. Isti problem izbora je u opštem grafu težak, i za njega se ne zna brz tačan postupak.
- **Kad stanje mora da opiše mnogo.** Ako roditelj mora da zna ceo skup izabranih čvorova ispod, stanja je eksponencijalno mnogo.
- **Kad izbora nema.** Za zbir ili visinu je dovoljan jedan broj po čvoru.

## Zamke

- **`skip` nije zbir `take` za decu.** Kad čvor nije izabran, dete sme da bude izabrano, ali ne mora.
- **Svaki drugi nivo.** Zvuči isto, a nije: najbolji izbor sme da preskoči i dva čvora zaredom.
- **Dubina.** Rekurzija otvara onoliko poziva koliko je stablo visoko. Za duboko stablo koristi niz roditelja i prolaz otpozadi.
- **Nemoguće stanje.** Ako list ne sme da bude u nekom stanju, vrati `None` ili dovoljno lošu vrednost, a ne 0.

## Složenost

Vreme je O(n · s²) za s stanja po čvoru, a često i O(n · s), jer se svaka grana obradi jednom. Sa dva stanja je to O(n). Memorija je O(h) za rekurziju, gde je h visina, ili O(n) kad se svi brojevi čuvaju.
