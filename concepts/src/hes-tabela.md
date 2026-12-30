---
title: Hash table
serbian: Heš tabela
summary: Struktura koja na pitanje „gde je ovaj ključ?“ odgovara skoro odmah, bez obzira na broj elemenata.
related: hashmap, trazenje-dopune, niz, hashset, direktno-adresiranje, trie, kotrljajuci-hes, prebrojavanje
---
## Koji problem rešava

Niz odlično odgovara na pitanje „šta je na mestu 5?“, a loše na pitanje „na kom mestu je broj 5?“. Za drugo mora da se pregleda ceo. Heš tabela rešava baš to: čuva parove **ključ → vrednost** i vrednost nalazi po ključu, u proseku u O(1).

To je isto kao razlika između listanja cele knjige i gledanja u registar na kraju. Registar treba napraviti i zauzima nekoliko strana, ali posle toga je svako traženje brzo.

## Kako radi iznutra

Tabela čuva podatke u običnom nizu sa dosta praznih mesta. Kad stigne ključ, rade se dva koraka:

1. **Heš funkcija** od ključa napravi veliki broj. Isti ključ uvek daje isti broj.
2. Od tog broja se dobije mesto u nizu, na primer ostatkom pri deljenju sa dužinom niza.

```niz
ključ 11 → heš → mesto 3 | _:0 _:1 _:2 [11:3] _:4 3:5 _:6 8:7
```

Pri traženju se ponovi isti račun, pa se gleda pravo na mesto gde bi ključ morao da bude. Ostali elementi se ne diraju.

Ovo je pojednostavljena tabela, dovoljna da se vidi ideja:

```rust
/// Mapa sa odvojenim „korpama“: svako mesto čuva mali spisak parova.
struct TinyMap {
    buckets: Vec<Vec<(i32, usize)>>,
}

impl TinyMap {
    fn new() -> Self {
        TinyMap { buckets: vec![Vec::new(); 8] }
    }

    /// Od ključa do mesta u nizu. Prava heš funkcija bolje meša bitove.
    fn place(key: i32) -> usize {
        key.rem_euclid(8) as usize
    }

    fn insert(&mut self, key: i32, value: usize) {
        let bucket = &mut self.buckets[Self::place(key)];
        match bucket.iter_mut().find(|(k, _)| *k == key) {
            Some(pair) => pair.1 = value, // ključ postoji: zameni vrednost
            None => bucket.push((key, value)),
        }
    }

    fn get(&self, key: i32) -> Option<usize> {
        // Pregleda se samo jedna korpa, a ne cela tabela.
        let bucket = &self.buckets[Self::place(key)];
        bucket.iter().find(|(k, _)| *k == key).map(|&(_, v)| v)
    }
}

let mut map = TinyMap::new();
map.insert(11, 2);
map.insert(3, 0); // 11 i 3 dele korpu 3, ali se ne mešaju
assert_eq!(map.get(11), Some(2));
assert_eq!(map.get(3), Some(0));
assert_eq!(map.get(19), None);
```

## Kolizije i zašto piše „u proseku“

Dva različita ključa mogu da dobiju isto mesto, kao 11 i 3 u primeru. To je **kolizija**. Tabela tada mora da uporedi još nekoliko ključeva. Dok je kolizija malo, pretraga je praktično trenutna.

U najgorem slučaju bi svi ključevi završili na istom mestu i tabela bi postala običan spisak, pa bi pretraga bila O(n). Dobra heš funkcija i povećavanje tabele na vreme čine to izuzetno retkim. Zato se kaže da je cena O(1) **u proseku**.

Zauzeto mesto može da se reši i bez spiskova: ključ ode na prvo sledeće slobodno. To je **otvoreno adresiranje**. Cela tabela je tada jedan niz, a traženje ide od početnog mesta dok ne nađe ključ ili rupu. Takva tabela, napisana u petnaestak redova, izabrana je u zadatku [Maximum Size Subarray Sum Equals k](problem:0325#tabela), i tamo se vidi put kroz zauzeta mesta. Radi tako jednostavno samo zato što se broj ključeva zna unapred i ništa se ne briše.

## Kad se ista tabela puni iznova

Ponekad ista tabela služi za mnogo malih poslova zaredom, a pre svakog mora da bude prazna. Umesto brisanja, uz svaki upis može da stoji i broj posla kom pripada, **pečat**. Upis sa tuđim pečatom se računa kao prazno mesto, pa se svi stari ponište time što sledeći posao ima drugi broj. Vidi se u zadatku [Number of Boomerangs](problem:0447#pecat). Brojevi poslova ne smeju da se ponove dok u tabeli ima starih upisa.

## Kada je koristiti

- Kad u petlji stalno tražiš određenu vrednost: [traženje dopune](pojam:trazenje-dopune).
- Kad brojiš ponavljanja: ključ je element, a vrednost broj pojavljivanja.
- Kad grupišeš: ključ je zajednička osobina, a vrednost spisak elemenata.
- Kad proveravaš da li je nešto već viđeno. Tada vrednost nije potrebna, pa je dovoljan skup, [HashSet](pojam:hashset).

## Kada ima boljeg izbora

- **Ključevi su mali celi brojevi ili slova.** Običan niz od 26 ili 256 mesta je brži: indeks je sam ključ, pa heš nije ni potreban. To je [direktno adresiranje](pojam:direktno-adresiranje).
- **Treba redosled.** Heš tabela ne čuva ni redosled upisa ni sortiran redosled. Za to služi `BTreeMap`.
- **Podataka je sasvim malo.** Za desetak elemenata je običan prolaz kroz niz brži. To se vidi i u merenju uz [Two Sum](problem:0001#poredjenje).

Kako se koristi gotova tabela iz standardne biblioteke, opisano je na stranici [HashMap](pojam:hashmap).
