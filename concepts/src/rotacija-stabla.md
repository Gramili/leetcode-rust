---
title: Tree rotation
serbian: Rotacija stabla
summary: Izmena tri veze kojom dete i roditelj zamene mesta. Visina se promeni, a redosled vrednosti ostaje isti.
related: uravnotezeno-stablo, binarno-stablo-pretrage, binarno-stablo, rc-i-refcell, take
---
## Problem

Iste vrednosti u istom redosledu mogu da stoje u stablima različite visine. Kad se stablo nagne na jednu stranu, treba ga ispraviti, ali tako da i dalje bude [stablo pretrage](pojam:binarno-stablo-pretrage), i bez pravljenja iz početka.

**Rotacija** radi baš to: jedan čvor digne za nivo, njegovog roditelja spusti, i pri tom promeni samo tri veze.

## Kako izgleda

Leva rotacija oko čvora `low`, čije je desno dete `high`:

```rust
//    low                    high
//    /  \                   /   \
//   A   high      ->      low    C
//       /  \              /  \
//      B    C            A    B
```

A, B i C su cela podstabla, i svako sme da bude prazno. Menjaju se tačno tri veze:

1. `B` prelazi sa leve strane čvora `high` na desnu stranu čvora `low`;
2. `low` postaje levo dete čvora `high`;
3. ko je pokazivao na `low`, sada pokazuje na `high`.

Desna rotacija je isto to u ogledalu, i poništava levu.

## Zašto redosled ostaje isti

Obilazak levo, čvor, desno pre rotacije daje A, low, B, high, C. Posle rotacije daje opet A, low, B, high, C. Zato se uslov stabla pretrage ne može pokvariti. Podstablo B je jedino koje menja roditelja, a njegove vrednosti su između `low` i `high`, pa mu je mesto između njih i pre i posle.

```niz
pre    | A (low) B [high] C
posle  | A (low) B [high] C
```

## Šta se menja

- `C` je za nivo više, zajedno sa `high`.
- `A` je za nivo niže, zajedno sa `low`.
- `B` ostaje na istoj dubini.

Iz toga se vidi i kada rotacija pomaže: kad je preduboko `C`, dakle spoljna strana. Ako je preduboko `B`, jedna rotacija ga samo premesti na drugu stranu. Tada se prvo rotira `high` udesno, pa tek onda `low` ulevo. To je **dvostruka rotacija**.

## U Rustu

Sa `Box`, gde svaki čvor ima jednog vlasnika, cela rotacija je premeštanje vlasništva:

```rust
struct Node {
    val: i32,
    left: Option<Box<Node>>,
    right: Option<Box<Node>>,
}

/// Leva rotacija. Ako desnog deteta nema, ne menja ništa.
fn rotate_left(spot: &mut Option<Box<Node>>) {
    let Some(mut low) = spot.take() else { return };
    let Some(mut high) = low.right.take() else {
        *spot = Some(low);
        return;
    };
    low.right = high.left.take(); // B
    high.left = Some(low);
    *spot = Some(high);
}

fn inorder(spot: &Option<Box<Node>>, out: &mut Vec<i32>) {
    if let Some(node) = spot {
        inorder(&node.left, out);
        out.push(node.val);
        inorder(&node.right, out);
    }
}

let node = |val, left, right| Some(Box::new(Node { val, left, right }));
//  2              4
//   \            / \
//    4    ->    2   5
//   / \          \
//  3   5          3
let mut root = node(2, None, node(4, node(3, None, None), node(5, None, None)));
rotate_left(&mut root);

assert_eq!(root.as_ref().unwrap().val, 4);
let mut order = Vec::new();
inorder(&root, &mut order);
assert_eq!(order, [2, 3, 4, 5]);
```

Funkcija prima **mesto**, `&mut Option<...>`, a ne čvor. Zato treća veza, ona odozgo, ne traži posebnu obradu, i rotacija radi isto za koren i za bilo koji drugi čvor. Više o tome je na stranici [&mut Option](pojam:mut-option).

## Gde se koristi

**Popravka posle svake izmene.** AVL i crveno-crna stabla posle dodavanja ili brisanja idu naviše i rotiraju čvor koji se previše nagnuo. Kad se brojevi dodaju rastućim redom, uvek je dovoljna jedna leva rotacija, i to se vidi u [prvom rešenju zadatka 108](problem:0108#rotacije).

**Skraćivanje lanca.** Lanac udesno od n čvorova može da se pretvori u najniže stablo bez ikakve dodatne memorije. Kroz lanac se prođe i digne svaki drugi čvor, pa se isto ponovi samo sa dignutim čvorovima. Krugova ima oko log₂ n, ali je svaki upola kraći, pa je rotacija ukupno manje od n. Postupak se zove Dej-Staut-Voren (engleski: *Day–Stout–Warren*), i na delu je u zadatku [109](problem:0109#rotacije).

## Zamke

- **Redosled koraka.** `B` mora da se skine pre nego što `low` stane na njegovo mesto. Inače se celo podstablo izgubi, a u Rustu odmah i oslobodi.
- **Zaboravljena veza odozgo.** Ako roditelj i dalje pokazuje na `low`, čvor `high` i podstablo `C` više nisu u stablu.
- **Visine.** Ako se u čvoru pamti visina, posle rotacije se prvo popravlja `low`, pa tek onda `high`, jer je `low` sada ispod.
- **Rotacija nije cilj za sebe.** Pogrešno izabrana može da poveća visinu. Uvek joj prethodi poređenje visina, ili unapred poznat oblik kao kod lanca.
