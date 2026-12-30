---
title: LRU cache
serbian: LRU keš
summary: Ograničena ostava koja, kad se napuni, izbacuje ono što najduže nije korišćeno.
related: hashmap, povezana-lista, cuvar-na-pocetku-liste, lenjo-brisanje, vecdeque, uravnotezeno-stablo, hes-tabela, impl-i-metode, lfu-kes
---
## Čemu služi

Keš čuva rezultate koje je skupo dobiti ponovo: odgovor sa servera, pročitan fajl, sličicu, rezultat dugog računa. Memorija nije beskonačna, pa keš ima **kapacitet**. Kad je pun, a stiže nov podatak, nešto mora da izađe.

LRU (engleski: *least recently used*, najdavnije korišćen) je pravilo po kome izlazi ono što je najduže stajalo neupotrebljeno. Pretpostavka je da će ono što se skoro koristilo verovatno uskoro opet zatrebati. Za većinu stvarnih programa to važi: korisnik se vraća na iste stranice, program čita iste fajlove.

Dve naredbe su dovoljne:

- `get(key)` vraća vrednost ili javlja da je nema. Pogodak se računa kao korišćenje.
- `put(key, value)` upisuje ili menja vrednost, i to je takođe korišćenje. Kad je keš pun, a ključ nov, prvo izbacuje najdavnije korišćen ključ.

## Kako izgleda na delu

Kapacitet 3, levo je najdavnije, desno najskorije korišćen ključ:

```niz
put 1, 2, 3 | 1 2 [3]
get 1 | 2 3 [1]
put 4 | ~2:izlazi 3 1 [4]
put 3 | 1 4 [3]
```

Posle `get 1` izlazi ključ 2, iako je upisan posle ključa 1: važi poslednje korišćenje, ne prvi upis. Posle `put 3` niko ne izlazi, jer ključ 3 već postoji.

## Dve stvari odjednom

Keš mora brzo da zna dve stvari: **gde je ključ** i **kojim redom su ključevi korišćeni**. [HashMap](pojam:hashmap) odgovara na prvo, a redosled ne zna. Niz zna redosled, ali je vađenje iz sredine O(n).

Klasičan spoj je mapa plus dvostruko [povezana lista](pojam:povezana-lista): mapa daje čvor ključa, a čvor se iz sredine liste vadi u O(1), jer zna oba suseda. Korišćen čvor ide na kraj liste, a izbacuje se prvi. U Rustu se lista najlakše pravi u jednom `Vec`, sa indeksima umesto pokazivača:

```rust
use std::collections::HashMap;

struct Node { key: i32, prev: usize, next: usize }

struct Lru { map: HashMap<i32, usize>, nodes: Vec<Node>, capacity: usize }

impl Lru {
    fn new(capacity: usize) -> Self {
        // nodes[0] je čuvar; lista je krug kroz njega.
        let guard = Node { key: 0, prev: 0, next: 0 };
        Lru { map: HashMap::new(), nodes: vec![guard], capacity }
    }
    fn unlink(&mut self, at: usize) {
        let (p, n) = (self.nodes[at].prev, self.nodes[at].next);
        self.nodes[p].next = n;
        self.nodes[n].prev = p;
    }
    fn push_back(&mut self, at: usize) {
        let last = self.nodes[0].prev;
        self.nodes[at].prev = last;
        self.nodes[at].next = 0;
        self.nodes[last].next = at;
        self.nodes[0].prev = at;
    }
    /// Korišćenje ključa; vraća izbačen ključ, ako ga ima.
    fn touch(&mut self, key: i32) -> Option<i32> {
        if let Some(&at) = self.map.get(&key) {
            self.unlink(at);
            self.push_back(at);
            return None;
        }
        let mut gone = None;
        let at = if self.nodes.len() <= self.capacity {
            self.nodes.push(Node { key, prev: 0, next: 0 });
            self.nodes.len() - 1
        } else {
            let oldest = self.nodes[0].next;
            self.unlink(oldest);
            let old = self.nodes[oldest].key;
            self.map.remove(&old);
            gone = Some(old);
            self.nodes[oldest].key = key;
            oldest
        };
        self.map.insert(key, at);
        self.push_back(at);
        gone
    }
}

let mut lru = Lru::new(3);
for k in [1, 2, 3] {
    assert_eq!(lru.touch(k), None);
}
assert_eq!(lru.touch(1), None); // korišćenje, niko ne izlazi
assert_eq!(lru.touch(4), Some(2)); // izlazi 2, a ne 1
assert_eq!(lru.touch(3), None); // postoji, niko ne izlazi
assert_eq!(lru.touch(5), Some(1));
```

[Čuvar](pojam:cuvar-na-pocetku-liste) na mestu 0 uklanja sve posebne slučajeve: prazna lista, jedini čvor, prvi i poslednji. Kad je keš pun, nov ključ preuzima mesto izbačenog, pa niz nikad ne raste preko `capacity + 1`.

## Zašto je tačno

Lista se menja samo na dva načina: korišćen čvor ide na kraj, a izbačen se skida sa početka. Zato je redosled u listi uvek redosled poslednjeg korišćenja, i prvi čvor je baš onaj koji LRU pravilo kaže da treba izbaciti. Mapa i lista se menjaju zajedno, pa je ključ u mapi tačno onda kad je njegov čvor u listi.

## Drugi načini

- **Jedan niz** po redu korišćenja: sve je O(n), ali za keš od desetak ključeva je najbrži, jer nema mape.
- **Oznake vremena u [uređenom stablu](pojam:uravnotezeno-stablo)**: `BTreeMap` oznaka → ključ, a najmanja oznaka je najdavniji ključ. O(log n), i lako se proširi na istek po vremenu.
- **Red sa [lenjim brisanjem](pojam:lenjo-brisanje)**: svako korišćenje se dopiše na kraj [VecDeque](pojam:vecdeque), a zastareli zapisi se preskoče kad dođu na red. O(1) u proseku.
- **Približni LRU** (CLOCK, nasumično izbacivanje između nekoliko kandidata): koriste ih operativni sistemi i baze, jer je pravi redosled skup kad mnogo niti radi odjednom.

## Kada ne pomaže

- Kad se podaci čitaju jednom, redom (pregled celog fajla, izveštaj preko cele tabele), LRU je najgori mogući izbor: svaki nov podatak izbaci onaj koji bi sledeći zatrebao, i keš ne pogodi nikad.
- Kad neki ključevi vrede više od drugih ili se koriste često, ali retko zaredom, bolje rade pravila koja broje korišćenja ([LFU](pojam:lfu-kes)) ili kombinacije poput ARC.
- Kad podatak zastareva, LRU to ne zna: treba dodati i rok važenja.

## Zamke

- `get` koji pogodi mora da osveži redosled. Bez toga keš izbacuje pogrešan ključ.
- `put` postojećeg ključa ne izbacuje nikoga, ni kad je keš pun. Provera „ključ je nov“ ide pre provere „keš je pun“.
- Pri izbacivanju ključ mora da izađe i iz mape i iz liste, inače mapa pokazuje na čvor koji sada drži drugi ključ.

Na delu, sa sva četiri načina i merenjem: [LRU Cache](problem:0146#lista).
