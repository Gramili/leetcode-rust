---
title: LFU cache
serbian: LFU keš
summary: Ograničena ostava koja, kad se napuni, izbacuje ono što je najmanje puta korišćeno.
related: lru-kes, hashmap, dvostruko-povezana-lista, cuvar-na-pocetku-liste, direktno-adresiranje, prebrojavanje, zamena-sa-ivicom-bloka, btreeset
---
## Čemu služi

Keš čuva rezultate koje je skupo dobiti ponovo, a mesta ima ograničeno. Kad se napuni, neko mora da izađe. [LRU](pojam:lru-kes) izbacuje onoga ko **najduže** nije bio potreban, a LFU (engleski: *least frequently used*, najređe korišćen) onoga ko je bio potreban **najmanje puta**.

Uz svaki ključ zato stoji broj korišćenja. Nov ključ ulazi sa brojem 1, a svako čitanje koje pogodi i svaki ponovni upis ga povećavaju za jedan. Kad više ključeva ima isti najmanji broj, između njih se bira po LRU pravilu.

## Kako izgleda na delu

Kapacitet 3. U svakom polju je ključ, a ispod koliko puta je korišćen. Levo je onaj koji sledeći izlazi:

```niz
upis 1, 2, 3 | 1:1 2:1 [3:1]
čitaj 1 | 2:1 3:1 [1:2]
čitaj 2 | 3:1 1:2 [2:2]
upis 4 | ~3:izlazi [4:1] 1:2 2:2
upis 5 | ~4:izlazi [5:1] 1:2 2:2
```

Ključ 4 je izašao čim je stigao sledeći nov ključ, iako je bio najskoriji. U LFU kešu se mesto zaslužuje ponavljanjem.

## Zašto je moguće u O(1)

Redosled izbacivanja se sastoji od grupa po broju, a unutar grupe od redosleda po vremenu. Dakle, za svaki broj po jedna LRU lista. Dve činjenice čine da se ništa ne traži:

- **Korišćen ključ ide na kraj sledeće liste.** Broj mu poraste za jedan, a upravo je korišćen, pa je u novoj grupi najskoriji. Ne poredi se ni sa kim.
- **Najmanji broj se prati jednom promenljivom.** Kad uđe nov ključ, najmanji je 1, jer manji ne postoji. Kad se iskoristi ključ koji je jedini imao najmanji broj m, svi ostali imaju bar m + 1, a on sam sada ima tačno m + 1. Najmanji zato poraste baš za jedan.

U Rustu su to kratke strukture. Ovde su liste, radi preglednosti, `VecDeque` po broju, pa vađenje iz sredine nije O(1); pravo rešenje na tom mestu ima [dvostruko povezanu listu](pojam:dvostruko-povezana-lista).

```rust
use std::collections::{HashMap, VecDeque};

struct Lfu {
    count: HashMap<i32, usize>,
    // lists[c]: ključevi sa brojem c, od najdavnijeg ka najskorijem
    lists: Vec<VecDeque<i32>>,
    min: usize,
    capacity: usize,
}

impl Lfu {
    fn new(capacity: usize) -> Self {
        let lists = vec![VecDeque::new(); 2];
        Lfu { count: HashMap::new(), lists, min: 1, capacity }
    }

    /// Koristi ključ; vraća izbačeni, ako je neko morao da izađe.
    fn touch(&mut self, key: i32) -> Option<i32> {
        if let Some(count) = self.count.get_mut(&key) {
            let old = *count;
            *count += 1;
            self.lists[old].retain(|&other| other != key);
            if old == self.min && self.lists[old].is_empty() {
                self.min += 1;
            }
            if self.lists.len() == old + 1 {
                self.lists.push(VecDeque::new());
            }
            self.lists[old + 1].push_back(key);
            return None;
        }
        let mut evicted = None;
        if self.count.len() == self.capacity {
            evicted = self.lists[self.min].pop_front();
            if let Some(worst) = evicted {
                self.count.remove(&worst);
            }
        }
        self.count.insert(key, 1);
        self.lists[1].push_back(key);
        self.min = 1;
        evicted
    }
}

let mut cache = Lfu::new(3);
for key in [1, 2, 3, 1, 2] {
    assert_eq!(cache.touch(key), None);
}
assert_eq!(cache.touch(4), Some(3)); // 3 je jedini sa brojem 1
assert_eq!(cache.touch(5), Some(4)); // nov ključ je opet najređi
assert_eq!(cache.touch(5), None); // sada svi imaju broj 2
assert_eq!(cache.min, 2);
assert_eq!(cache.touch(6), Some(1)); // među jednakima najdavniji
```

## Zašto redosled među jednakima mora da se čuva

Kad je svejedno ko od jednakih izlazi, dovoljna je [zamena sa ivicom bloka](pojam:zamena-sa-ivicom-bloka) u jednom nizu, bez lista. Ali zamena dovede najskorije korišćen ključ na mesto starijeg, pa redosled po vremenu više ne važi. Zato LFU traži listu za svaki broj, a brojač iz zadatka [432](problem:0432#blokovi) ne.

## Drugi načini

- **Samo mapa, a najgori se traži prolazom.** Pogodak je najjeftiniji mogući, a izbacivanje O(n). Dobro kad je keš mali ili se retko puni.
- **[Uređen skup](pojam:btreeset) trojki (broj, vreme, ključ).** O(log n) po korišćenju, ali podnosi i pravila u kojima broj skače ili slabi.
- **Približan LFU.** Umesto tačnog redosleda pogleda se nekoliko nasumičnih ključeva i izbaci najgori od njih, a brojevi se vode samo okvirno. Tako rade keševi u kojima je važna memorija po ključu.

## Kada LFU, a kada LRU

- **LFU** kad postoji stalan krug popularnih podataka, a između njih prolazi mnogo onih koji se traže jednom: pregled celog kataloga, robot koji obilazi stranice, noćni izveštaj. Jednokratni podaci izbacuju samo jedni druge.
- **LRU** kad se interesovanje pomera: današnje vesti, dokument na kome se upravo radi. LFU bi čuvao jučerašnje, jer je njihov broj velik, a nove bi izbacivao čim uđu.

Čest kompromis je LFU kod kog brojevi stare: povremeno se svi prepolove, pa stara slava izbledi.

## Zamke

- Ponovni upis postojećeg ključa je korišćenje, i nikog ne izbacuje.
- Izbacuje se pre upisa novog ključa. Obrnuto bi novi, sa brojem 1, često izbacio sam sebe.
- `min` raste samo kad je lista najmanjeg broja ostala prazna. Ko ga poveća pri svakom korišćenju, izbacivaće pogrešan ključ ili tražiti u praznoj listi.
- Broj korišćenja u programu koji dugo radi raste bez granice, pa niz lista po broju raste sa njim. Tada treba mapa broj → lista, povezane grupe, ili gornja granica broja.
- Kapacitet 0 treba proveriti posebno, jer tada nema koga da se izbaci.

Na delu, sa sva tri načina i merenjem: [LFU Cache](problem:0460#liste).
