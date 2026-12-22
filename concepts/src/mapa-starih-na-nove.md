---
title: Old-to-new map
serbian: Mapa starih na nove
summary: Pri kopiranju povezane strukture pamti se koji original je dobio koju kopiju, pa svaki čvor nastaje jednom i krug ne vrti kopiranje.
related: graf, pretraga-u-dubinu, pretraga-u-sirinu, hashmap, direktno-adresiranje, preplitanje-kopija, rc-i-refcell, weak
---
## Čemu služi

Kopija niza ili stabla je laka: ide se redom i svaki deo se kopira kad se do njega stigne. Do svakog dela vodi tačno jedan put, pa se ništa ne kopira dvaput.

Kod grafa, ili liste u kojoj čvor ima i dodatnu vezu ka bilo kom drugom čvoru, to više ne važi. Do istog čvora vodi više puteva, a često postoji i krug. Naivno kopiranje tada ili ne staje (1 → 2 → 1 → 2 ...), ili napravi više kopija istog čvora, pa kopija ima drugačiji oblik od originala.

Rešenje je jedna tabela: **original → kopija**. Pre nego što se čvor kopira, pita se tabela. Ako kopija već postoji, uzima se ona.

## Kako radi

```rust
use std::collections::HashMap;

// Graf u nizu: čvor i ima susede graph[i]. Kopija se pravi „ručno“,
// da se vidi uloga mape: indeks originala -> indeks kopije.
fn copy(graph: &[Vec<usize>], at: usize, map: &mut HashMap<usize, usize>,
        out: &mut Vec<Vec<usize>>) -> usize {
    if let Some(&done) = map.get(&at) {
        return done; // već kopiran: krug se ovde prekida
    }
    let fresh = out.len();
    out.push(Vec::new());
    map.insert(at, fresh); // u mapu PRE suseda
    for &next in &graph[at] {
        let twin = copy(graph, next, map, out);
        out[fresh].push(twin);
    }
    fresh
}

let graph = vec![vec![1, 2], vec![0, 2], vec![0, 1]]; // trougao
let (mut map, mut out) = (HashMap::new(), Vec::new());
copy(&graph, 0, &mut map, &mut out);
assert_eq!(out, graph); // isti oblik, tri nova čvora, ne šest
assert_eq!(map.len(), 3);
```

Dva pravila nose celu tehniku:

1. **Kopija ulazi u mapu pre nego što se kopiraju susedi.** Sused koji vodi nazad tada nalazi kopiju koja još nije dovršena, ali postoji, i ne ide dalje.
2. **Veza u kopiji vodi na kopiju**, a ne na original. Zato se cilj svake veze prevede kroz mapu.

```niz
original | [1] 2 3 -> 1
mapa | {1}:1′ ~2 ~3
kopija | {1′} _ _
```

## Zašto je tačno

Kopija nastaje samo kad original nije u mapi, i odmah se upiše. Dakle svaki original ima najviše jednu kopiju. Obilazak (u dubinu ili u širinu) stigne do svakog dostižnog čvora, pa svaki ima tačno jednu. Svaka veza originala se prevede u vezu između dve kopije, pa kopija ima isti oblik.

## Šta je ključ

- **Adresa čvora** je opšti ključ: u Rustu `Rc::as_ptr(&node)`, ili `Weak::as_ptr` kad je veza slaba. Radi i kad se vrednosti ponavljaju, kao u [Copy List with Random Pointer](problem:0138#mapa).
- **Vrednost čvora** sme da bude ključ samo kad je jedinstvena. U [Clone Graph](problem:0133#dubina) zadatak to garantuje.
- **Indeks u nizu** je najbrži ključ: kad su ključevi mali različiti brojevi, mapa postaje običan niz. To je [direktno adresiranje](pojam:direktno-adresiranje), i u zadatku [133](problem:0133#dva_prolaza) je to izabrano rešenje.
- **Id iz baze** je isto što i adresa: kod kopiranja zapisa sa stranim ključevima pravi se tabela stari id → novi id, i njom se prevode ključevi.

## Jedan prolaz ili dva

Mapa može da se puni usput, dok se obilazi (rekurzija iz primera gore), ili u dva prolaza:

1. napravi kopiju svakog čvora, bez veza, i upiši je u mapu;
2. za svaku vezu originala upiši u kopiju vezu ka kopiji cilja.

Drugi oblik je često jednostavniji i brži: u drugom prolazu kopija cilja sigurno postoji, pa nema provere ni rekurzije. Uslov je da se svi čvorovi mogu nabrojati unapred, na primer jer su u listi ili jer ih nađe prvi obilazak. Uporedi [jedan](problem:0133#sirina) i [dva prolaza](problem:0133#dva_prolaza).

## Kada ne pomaže

- **Stablo bez deljenih delova.** Do svakog čvora vodi jedan put, pa mapa samo troši memoriju. Dovoljan je `clone()`.
- **Struktura je već u nizu sa indeksima.** Indeksi pokazuju mesto, a ne adresu, pa `clone()` celog niza daje ispravnu kopiju sa ispravnim vezama.
- **Lista sa dodatnom vezom i bez dodatne memorije.** Ulogu mape može da preuzme sama lista: kopija stoji odmah iza originala. To je [preplitanje kopija](pojam:preplitanje-kopija).

## Na šta paziti

- **Upis u mapu posle suseda** vraća beskonačnu petlju. Redosled je bitan.
- **Plitka kopija.** `Rc::clone` ne kopira čvor, nego dodaje vlasnika. Kopija koja deli čvorove sa originalom izgleda ispravno dok neko ne promeni original.
- **Rekurzija na dugom lancu.** Obilazak u dubinu otvori poziv po čvoru. Za milion čvorova u nizu treba obilazak u širinu ili dva prolaza.
- **Jake veze u krug** se u Rustu ne oslobađaju same: kopija grafa sa krugom preko `Rc` ostaje u memoriji i kad je niko ne koristi. Vidi [Weak](pojam:weak).
