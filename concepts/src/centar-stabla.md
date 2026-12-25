---
title: Tree center
serbian: Centar stabla
summary: Čvor od kog je najdalji čvor najbliži. Leži na sredini najdužeg puta, pa ih u svakom stablu ima jedan ili dva.
related: skidanje-listova, premestanje-korena, pretraga-u-sirinu, graf, obilazak-po-nivoima, spori-i-brzi-pokazivac
---
## Čemu služi

Stablo je [graf](pojam:graf) u kom je sve povezano, a kruga nema. Koren mu nije zadat, i svaki čvor može to da bude. Od izbora zavisi koliko je stablo visoko, dakle koliko je koraka do najdaljeg čvora.

**Centar** je čvor za koji je taj broj najmanji. Pitanje se javlja kad treba izabrati mesto od kog se do svih stiže što brže: odakle poslati poruku kroz mrežu, gde postaviti zajednički uređaj, koji čvor uzeti za koren da obilazak ne ide preduboko.

## Najduži put i njegova sredina

Najduži put u stablu se zove **prečnik**. Neka ima D veza. Važi dvoje:

- **Ni od jednog čvora se ne može bolje od D / 2.** Zbir udaljenosti od čvora do dva kraja prečnika je bar D, jer je D njihovo međusobno rastojanje. Bar jedan kraj je zato na bar pola puta.
- **Sredina prečnika to i postiže.** Kad bi neki čvor od sredine bio dalji od D / 2, od njega bi preko sredine do daljeg kraja išao put duži od najdužeg.

Za put od šest čvorova, ispod svakog je udaljenost do daljeg kraja:

```niz
paran broj čvorova, dva centra    | 0:5 1:4 {2}:3 {3}:3 4:4 5:5
neparan broj čvorova, jedan       | 0:4 1:3 {2}:2 3:3 4:4
```

Čvor van prečnika ne može da bude centar. Da bi stigao do daljeg kraja, mora prvo da izađe na prečnik, a to je bar jedan korak više nego sa mesta na koje izlazi.

Otuda najvažnija osobina: **centar je jedan ili su dva, i tada su susedi**. Stablo može da ima više najdužih puteva, ali svi prolaze kroz isti centar.

## Kako se nalazi

**Skidanjem listova u krugovima.** Svi listovi se skinu odjednom, pa svi novi, dok ne ostanu najviše dva čvora. U svakom krugu se visina svakog preostalog korena smanji za tačno jedan, pa najbolji ostaje najbolji. Najbrže je u merenju, i vidi se korak po korak u [izabranom rešenju](problem:0310#listovi) zadatka Minimum Height Trees. Osnovni postupak je na stranici [Leaf peeling](pojam:skidanje-listova).

**Iz dva obilaska.** Od bilo kog čvora [pretragom u širinu](pojam:pretraga-u-sirinu) nađi najdalji, pa od njega opet najdalji. Između njih je prečnik, a centar je na sredini. Ovo je [drugi način](problem:0310#najduzi-put), i jedini od dva koji usput daje i sam prečnik.

**Iz visina svih korena.** [Premeštanje korena](pojam:premestanje-korena) izračuna visinu za svaki čvor, pa se uzme najmanja. Vredi kad visine trebaju i za nešto drugo.

```rust
/// Koraci od `from` do svakog čvora stabla.
fn steps(next: &[Vec<usize>], from: usize) -> Vec<usize> {
    let mut far = vec![usize::MAX; next.len()];
    far[from] = 0;
    let mut queue = vec![from];
    let mut head = 0;
    while head < queue.len() {
        let here = queue[head];
        head += 1;
        for &to in &next[here] {
            if far[to] == usize::MAX {
                far[to] = far[here] + 1;
                queue.push(to);
            }
        }
    }
    far
}

fn farthest(far: &[usize]) -> usize {
    (0..far.len()).max_by_key(|&v| far[v]).unwrap()
}

/// Centar: čvorovi čiji je dalji kraj prečnika najbliži.
fn center(next: &[Vec<usize>]) -> Vec<usize> {
    let one = farthest(&steps(next, 0));
    let from_one = steps(next, one);
    let other = farthest(&from_one);
    let from_other = steps(next, other);
    let half = from_one[other].div_ceil(2);
    (0..next.len())
        .filter(|&v| from_one[v].max(from_other[v]) == half)
        .collect()
}

// Čvor 1 ima najviše suseda (0, 2, 3, 4), a lanac 4, 5, 6, 7 vuče centar.
let edges = [(1, 0), (1, 2), (1, 3), (1, 4), (4, 5), (5, 6), (6, 7)];
let mut next = vec![Vec::new(); 8];
for (a, b) in edges {
    next[a].push(b);
    next[b].push(a);
}
assert_eq!(center(&next), [4, 5]);
```

Uslov u poslednjem koraku se oslanja na to da je od svakog čvora stabla najdalji baš jedan od dva kraja prečnika. Zato je dovoljno gledati samo njih.

## Centar nije težište

Lako se zamene, a odgovaraju na različita pitanja:

| | centar | težište |
|---|---|---|
| šta je najmanje | udaljenost do najdaljeg čvora | veličina najvećeg dela kad se čvor izbaci |
| šta ga vuče | jedna dugačka grana | grana sa mnogo čvorova |
| gde leži | na sredini prečnika | gde i zbir svih udaljenosti ima najmanju vrednost |

Zvezda sa sto listova i lancem od deset čvorova ima težište u sredini zvezde, a centar negde na lancu. Ako se do svakog mesta ide jednako često, pravo pitanje je težište. Ako je važan najgori slučaj, pravo je centar.

## Kada ne pomaže

- **Graf ima krugove.** Dva obilaska tada mogu da daju premalo, a skidanje listova stane čim ostane krug. Mora da se meri iz svakog čvora.
- **Veze imaju različite dužine.** Dva obilaska rade i dalje, sa zbirom dužina umesto broja koraka. Skidanje u krugovima ne radi, a sredina može da padne i usred veze.
- **Broji se zbir udaljenosti, a ne najveća.** To je težište.

## Zamke

- **Čvor sa najviše suseda nije centar.** U primeru iznad je to 1, a do 7 ima četiri koraka.
- **Listovi se skidaju svi odjednom.** Kad se odmah nastavi od novog lista, jedna grana nestane pre nego što se druga načne, i ostane pogrešan čvor.
- **Stablo od jednog čvora** nema nijedan list, pa petlja koja traži listove ne nađe ništa. Centar je taj čvor.

## Isti trik kod povezane liste

Lista je stablo bez grananja. Njena sredina se traži [sporim i brzim pokazivačem](pojam:spori-i-brzi-pokazivac), jer se kroz nju ide samo u jednom smeru. I tamo paran broj čvorova ima dve sredine, i mora da se odluči koja se uzima.

## Složenost

Sva tri načina su O(n) vremena i O(n) memorije. Merenje iz svakog čvora je O(n²).
