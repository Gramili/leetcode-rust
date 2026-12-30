---
title: Leaf peeling
serbian: Skidanje listova
summary: Iz neusmerenog grafa se skida čvor po čvor koji ima samo jednu vezu. Stablo tako nestane celo, a ono što ostane sadrži krug.
related: kanov-algoritam, od-dece-ka-roditelju, graf, disjunktni-skupovi, xor, pretraga-u-dubinu, topolosko-sortiranje, centar-stabla, premestanje-korena
---
## Ideja

U neusmerenom [grafu](pojam:graf) je **list** čvor sa tačno jednom vezom. On ne može da bude deo kruga, jer se u krugu u svaki čvor uđe jednom vezom, a izađe drugom. Zato sme da se skine, zajedno sa svojom vezom, i pitanje o krugu ostaje isto.

Kad se list skine, njegovom susedu je jedna veza manje. Možda je sad i on list. Postupak se ponavlja dok listova ima.

Za graf sa vezama 0–1, 1–2, 2–3, 3–1, gde su 1, 2 i 3 u krugu:

```niz
broj veza na početku | [1]:0 3:1 2:2 2:3
skinut 0             | ~0:0 (2):1 2:2 2:3
```

Gore je broj veza, a ispod broj čvora. Posle prvog koraka više nijedan čvor nema samo jednu vezu, pa se staje. Preostale tri veze su krug.

## Zašto je tačno

**Krug ostaje.** Svaki njegov član ima u krugu dva suseda. Da bi se neko od njih skinuo, morao bi prvo da ostane sa jednom vezom, a to može tek pošto se skine njegov sused iz kruga. Pošto to važi za svakog člana, niko ne može da bude prvi.

**Bez kruga ne ostane ništa.** Kreni od bilo kog čvora sa vezom i idi dalje, nikad odmah nazad istom vezom. Kad kruga nema, nijedan čvor se ne ponovi, a čvorova je konačno mnogo, pa se put završi. Završava se u čvoru iz kog nema druge veze, dakle u listu. Dok god ima veza, ima i lista.

## Veza sa Kanovim algoritmom

[Kanov algoritam](pojam:kanov-algoritam) radi isto to na usmerenom grafu: skida čvor u koji ne ulazi nijedna strelica. Razlika je samo u broju koji se gleda.

| | usmeren graf | neusmeren graf |
|---|---|---|
| skida se kad je broj | 0 strelica koje ulaze | 1 veza |
| red skidanja znači | redosled poslova | od ivice ka sredini |
| ostatak | krug i sve iza njega | krugovi i putevi između njih |

## Bez spiska suseda

Skidanje lista traži samo jedan podatak o susedima: ko je onaj poslednji. Za to ne treba spisak. Dovoljan je [XOR](pojam:xor) brojeva svih suseda. Skinuti sused se izbaci tako što se njegov broj još jednom primeni, a kad ostane jedan, XOR je baš njegov broj.

```rust
/// Koliko veza ostane kad se skinu svi listovi. Nula znači da kruga nema.
fn left_after_peeling(n: usize, edges: &[(usize, usize)]) -> usize {
    let mut nodes = vec![(0, 0); n]; // broj veza, XOR suseda
    for &(a, b) in edges {
        for (here, there) in [(a, b), (b, a)] {
            nodes[here].0 += 1;
            nodes[here].1 ^= there;
        }
    }
    let mut left = edges.len();
    for start in 0..n {
        let mut leaf = start;
        while let (1, next) = nodes[leaf] {
            nodes[leaf].0 = 0;
            nodes[next].0 -= 1;
            nodes[next].1 ^= leaf;
            left -= 1;
            leaf = next; // samo je on mogao da postane list
        }
    }
    left
}

assert_eq!(left_after_peeling(4, &[(0, 1), (1, 2), (1, 3)]), 0);
assert_eq!(left_after_peeling(4, &[(0, 1), (1, 2), (2, 3), (3, 1)]), 3);
```

Ni red čekanja ne treba. Skidanje menja samo jednog suseda, pa novi list može da bude jedino on, i petlja odmah nastavlja od njega. Korak po korak je to prikazano u zadatku [Graph Valid Tree](problem:0261#listovi).

## Šta još daje

- **Sredina stabla.** Kad se listovi skidaju u krugovima, svi trenutni odjednom, poslednji preostali čvor (ili dva) je sredina najdužeg puta. Otuda se do svih ostalih stiže u najmanje koraka. Za to redosled jeste važan, pa je potreban red, ili niz listova sa granicom između krugova. Tako radi [izabrano rešenje](problem:0310#listovi) zadatka Minimum Height Trees, a zašto je to baš sredina piše na stranici [Tree center](pojam:centar-stabla).
- **Obrada od dece ka roditeljima.** Svaki čvor se skine tek pošto su skinuti svi iza njega. Zato se pri skidanju u suseda može preneti zbir ili najveća vrednost, bez rekurzije i bez biranja korena.

## Kad stablo ima koren

U stablu sa korenom se zna ko je kome roditelj, pa je list čvor **bez dece**, a ne čvor sa jednom vezom. Razlika se vidi kod korena koji ima jedno dete: u neusmerenom grafu bi i on bio list, a ovde čeka da sve ispod njega otpadne. Lanac se zato skida samo sa donjeg kraja, a ne sa oba.

Tada skidanje i ne mora da se radi. Čvor otpada prvi krug posle poslednjeg od svoje dece, pa je broj kruga njegova visina od dna, i računa se jednim obilaskom [od dece ka roditelju](pojam:od-dece-ka-roditelju). Sva tri načina, stvarno skidanje, brojači dece i visina, porede se u zadatku [Find Leaves of Binary Tree](problem:0366#visina).

## Kada ne pomaže

- **Treba reći koja veza je zatvorila krug.** Skidanje pokaže samo sve što je ostalo. [Union-Find](pojam:disjunktni-skupovi) javlja baš onu vezu koja je bila suvišna.
- **Treba proveriti povezanost.** Dva odvojena stabla se takođe skinu do kraja. Uz skidanje mora da ide i broj veza: graf bez kruga je povezan tačno kad ih ima n − 1.
- **Graf je usmeren.** Tu jedna veza ne znači isto; uzmi Kanov algoritam.

## Zamke

- **Poslednja veza ima list na oba kraja.** Kad se jedan skine, drugi padne na nulu, a ne na jedan. Broj skinutih čvorova je zato za jedan manji od veličine stabla. Broji veze, a ne čvorove.
- **Skinutom listu broj veza mora na nulu.** Inače se skine još jednom.
- **Ono što ostane nije samo krug.** Put koji spaja dva kruga takođe ostaje, jer mu krajevi nikad ne postanu listovi.

## Složenost

Vreme O(n + e): svaka veza se jednom upiše i najviše jednom skine. Memorija O(n) sa XOR-om, a O(n + e) kad se čuva spisak suseda.
