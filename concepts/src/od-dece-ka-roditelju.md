---
title: Bottom-up tree recursion
serbian: Od dece ka roditelju
summary: Dete izračuna svoj podatak i vrati ga roditelju, pa se svaki čvor obradi jednom umesto više puta.
related: obilazak-stabla, pretraga-u-dubinu, rekurzija, binarno-stablo, memoizacija, dinamicko-programiranje, operator-upitnik, podeli-pa-vladaj, dp-na-stablu
---
## Ideja

Mnoga pitanja o čvoru zavise samo od onoga što je **ispod** njega: koliko je podstablo visoko, koliko ima čvorova, koliki mu je zbir. Odgovor za roditelja se tada pravi od dva gotova odgovora, levog i desnog.

Zato se stablo obilazi tako da deca dođu na red pre roditelja. Taj redosled se zove *postorder*: levo, desno, pa čvor. Svaki poziv vrati svoj podatak naviše, a roditelj ga iskoristi i ne silazi ponovo.

Primer je visina. Stablo ima koren 1, decu 2 i 3, a čvor 2 ima levo dete 4:

```niz
red obrade          | 4 2 3 {1}
visina deteta levo  | 0 1 0 2
visina deteta desno | 0 0 0 1
vraća roditelju     | {1} {2} {1} {3}
```

Svaki broj u poslednjem redu je veći od dva broja iznad njega, uvećan za jedan. Ništa se ne računa dvaput.

## Zašto ne od vrha

Isti posao može da se zapiše i prirodnijim redom: za svaki čvor pitaj funkciju kolika je visina levo, a kolika desno, pa pređi na decu. Kod izgleda čisto, ali krije ponavljanje. Funkcija za visinu prođe kroz celo podstablo. Kad se zatim pređe na dete, ona kroz isto to podstablo prolazi ponovo.

Ovde se broji koliko puta se čvor poseti na oba načina. Pitanje je: koliko najviše iznosi razlika visina kod nekog čvora?

```rust
struct Node {
    left: Option<Box<Node>>,
    right: Option<Box<Node>>,
}
type Spot = Option<Box<Node>>;

fn height(spot: &Spot, visits: &mut u32) -> u32 {
    let Some(node) = spot else { return 0 };
    *visits += 1;
    1 + height(&node.left, visits).max(height(&node.right, visits))
}

/// Od vrha: u svakom čvoru izmeri obe strane iz početka.
fn gap_from_top(spot: &Spot, visits: &mut u32) -> u32 {
    let Some(node) = spot else { return 0 };
    *visits += 1;
    let here = height(&node.left, visits).abs_diff(height(&node.right, visits));
    here.max(gap_from_top(&node.left, visits))
        .max(gap_from_top(&node.right, visits))
}

/// Od dece: vrati (visina, najveća razlika u podstablu).
fn gap_from_children(spot: &Spot, visits: &mut u32) -> (u32, u32) {
    let Some(node) = spot else { return (0, 0) };
    *visits += 1;
    let (left, left_gap) = gap_from_children(&node.left, visits);
    let (right, right_gap) = gap_from_children(&node.right, visits);
    let here = left.abs_diff(right);
    (1 + left.max(right), here.max(left_gap).max(right_gap))
}

// Lanac od 100 čvorova, svaki ima samo levo dete.
let chain = (0..100).fold(None, |left, _| Some(Box::new(Node { left, right: None })));

let (mut top, mut bottom) = (0, 0);
assert_eq!(gap_from_top(&chain, &mut top), 99);
assert_eq!(gap_from_children(&chain, &mut bottom).1, 99);
assert_eq!((top, bottom), (5050, 100));
```

Za lanac je to 1 + 2 + ... + n poseta prema n, dakle O(n²) prema O(n). Za potpuno uravnoteženo stablo je razlika manja, O(n log n) prema O(n), jer se svaki čvor meri po jednom za svakog pretka, a predaka ima najviše log₂ n.

## Šta dete treba da vrati

Ovo je jedina odluka u celoj tehnici. Dete vraća **sve što roditelju treba**, a to često nije samo ono što se traži na kraju.

| Pitanje | Dete vraća | Roditelj pravi |
|---|---|---|
| visina | visinu | 1 + veća od dve |
| broj čvorova | broj | 1 + zbir |
| da li je uravnoteženo | visinu i da li je u redu | poredi visine |
| da li je stablo pretrage | najmanju i najveću vrednost, i da li je u redu | poredi sa svojom |
| najduži put između dva čvora | visinu i najduži put u podstablu | zbir dve visine, ili bolji od dva |

U trećem redu se vidi zašto je to važno. Roditelj iz dva odgovora „u redu je“ ne može da zaključi ništa o sebi, jer ne zna visine. Zato dete uz odgovor šalje i visinu.

Dobra provera: napiši šta vraća prazno mesto i kako se od dva odgovora pravi treći. Ako za to treba još nešto, dodaj ga u povratnu vrednost.

Dete ne mora da vrati broj. U zadatku [Lowest Common Ancestor of a Binary Tree](problem:0236#javljanja) vraća sam čvor koji je našlo, a roditelj kome se jave obe strane zna da je odgovor on.

Kad se u čvoru nešto **bira**, dete vraća po jedan broj za svaku svoju odluku. U zadatku [House Robber III](problem:0337#dva_zbira) su to najveći zbir bez svoje kuće i najveći sa njom. Ta vrsta ima svoju stranicu, [DP na stablu](pojam:dp-na-stablu).

## Loša vest bez posebnog polja

Kad je odgovor „nije u redu“, visina više nikome ne treba. Dve vrednosti tada mogu da stanu u jednu: `Some(visina)` ili `None`. Znak [?](pojam:operator-upitnik) prosleđuje `None` pravo do vrha, i usput preskače sve što nije pregledano.

```rust
# struct Node { left: Option<Box<Node>>, right: Option<Box<Node>> }
/// Visina, ili None ako neki čvor ispod nije uravnotežen.
fn balanced_height(spot: &Option<Box<Node>>) -> Option<u32> {
    let Some(node) = spot else { return Some(0) };
    let left = balanced_height(&node.left)?;
    let right = balanced_height(&node.right)?; // samo ako je levo u redu
    (left.abs_diff(right) <= 1).then_some(1 + left.max(right))
}

let node = |left, right| Some(Box::new(Node { left, right }));
assert_eq!(balanced_height(&node(node(None, None), None)), Some(2));
assert_eq!(balanced_height(&node(node(node(None, None), None), None)), None);
assert_eq!(balanced_height(&None), Some(0));
```

U jezicima bez ovakvog tipa se često vraća −1. To radi, ali niko ne sprečava da se −1 greškom uračuna u visinu. `Option` to ne dozvoljava: dok se ne pogleda da li vrednost postoji, sa njom ne može da se računa.

Tako radi izabrano rešenje zadatka [Balanced Binary Tree](problem:0110#od_dece). Najjednostavniji oblik iste tehnike je [Maximum Depth](problem:0104#rekurzija), gde dete vraća samo visinu.

Dete sme da vrati i ceo niz. U zadatku [Binary Tree Right Side View](problem:0199#spajanje) svako podstablo vrati svoj pogled sa desne strane, a roditelj od dva napravi jedan. Vidi se i zašto to ne mora da bude skupo: za svaki prepisan broj je po jedan odbačen, pa je prepisivanja ukupno O(n).

## Bez rekurzije

Potreban je samo redosled u kom su deca pre roditelja. Najlakše se dobija iz spiska u kom su roditelji pre dece: pročita se **unazad**. Takav spisak pravi obilazak po nivoima, ali i prosta tabela u kojoj svaki red zna svog roditelja, ako se roditelj uvek upisuje pre dece.

```rust
// Folderi: svaki zna roditelja, i roditelj je uvek ranije na spisku.
let parent = [0, 0, 0, 1, 1, 2];
let mut size = [5, 10, 20, 1, 2, 4]; // samo fajlovi u tom folderu

for i in (1..parent.len()).rev() {
    size[parent[i]] += size[i]; // dete je gotovo, jer su svi iza njega obrađeni
}
assert_eq!(size, [42, 13, 24, 1, 2, 4]); // sada sa svim podfolderima
```

Ovo je vrlo čest oblik u stvarnim programima: veličine foldera, zbirovi po kategorijama, broj odgovora u razgovoru. Jedna petlja zamenjuje rekurziju, i dubina nije važna. Na stablu od čvorova se vidi u [drugom rešenju zadatka 110](problem:0110#unazad).

## Suprotan smer

Neki podaci ne zavise od dece, nego od **predaka**: dubina čvora, putanja do njega, dozvoljene granice vrednosti. Oni putuju naniže, kao parametar poziva, i čvor se obrađuje pre dece.

Pitanje koje odlučuje: *ko zna odgovor?* Ako ga zna ono što je ispod, podatak ide naviše kao povratna vrednost. Ako ga zna ono što je iznad, ide naniže kao parametar. Dubina stabla može i jednim i drugim putem, i oba su u zadatku [Maximum Depth](problem:0104#poredjenje). Ako je potrebno oboje, ista funkcija prima parametar i vraća vrednost. U zadatku [Nested List Weight Sum](problem:0339#rekurzija) se vide oba smera u istoj funkciji: dubina ide naniže, a zbir naviše. Šta se sve nosi naniže i kada se proverava, piše na stranici [Put od korena do lista](pojam:put-od-korena-do-lista).

## Veza sa drugim tehnikama

- [Memoizacija](pojam:memoizacija) rešava isto ponavljanje drugačije: visine se zapišu u mapu. To radi i kad je redosled nezgodan, ali troši memoriju i vreme za mapu. Redosled od dece ka roditelju daje isto, a ne pamti ništa što više ne treba.
- [Dinamičko programiranje](pojam:dinamicko-programiranje) od manjih zadataka ka većim je ista misao, samo što su zadaci u tabeli, a ne u stablu.
- [Podeli pa vladaj](pojam:podeli-pa-vladaj) deli niz na dva dela i spaja dva odgovora. Pozivi tada čine stablo, a odgovori se spajaju od listova ka korenu.

## Na šta paziti

- **Pogrešan podatak za prazno mesto.** Visina praznog je nula. Najmanja vrednost praznog podstabla nije nula, nego „nema je“, pa za nju treba `Option` ili najveći mogući broj.
- **Krajnji odgovor nije uvek ono što vraća koren.** Najduži put između dva čvora može da leži ceo u levom podstablu. Tada se uz visinu vraća i najbolji do sada.
- **Dubina.** Rekurzija otvori onoliko poziva koliko je stablo visoko. Za vrlo duboka stabla koristi spisak koji se čita unazad.
- **Skraćeno `&&`.** Kad poziv usput i broji, `f(levo) && f(desno)` posle lošeg levog odgovora desnu stranu ne obiđe, i broj ispadne premali. Prvo oba poziva u dve promenljive, pa onda `&&`. Vidi se u zadatku [Count Univalue Subtrees](problem:0250#od_dece).
- **Upitnik odmah iza poziva.** Isto važi za `f(levo)?` kad se usput traži najbolji: loša leva strana prekine funkciju pre nego što se desna pregleda. Prvo oba poziva, pa upitnik, kao u zadatku [Largest BST Subtree](problem:0333#od_dece).
- **Rani prekid.** Ko vraća par `(visina, u_redu)`, a ne proveri drugo polje, obiđe celo stablo i kad je odgovor već poznat. Rezultat je tačan, samo je posao suvišan.

## Složenost

Vreme je O(n): svaki čvor se obradi jednom, i nad njim se uradi stalan broj koraka. Memorija je O(h), za pozive od korena do tekućeg čvora, gde je h visina. Kod spiska po nivoima je O(n).
