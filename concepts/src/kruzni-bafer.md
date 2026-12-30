---
title: Ring buffer
serbian: Kružni bafer
summary: Niz stalne dužine u kom iza poslednjeg mesta dolazi prvo, pa se nov podatak upisuje preko najstarijeg i ništa se ne pomera.
related: vecdeque, red, klizni-prozor, monotoni-red, modularna-aritmetika, kruzni-raspored, mem-replace, lru-kes, citanje-u-delovima
---
## Ideja

Često treba samo **poslednjih k** podataka: poslednjih 60 merenja, poslednjih 100 redova dnevnika, poslednja sekunda zvuka. Ono što je starije ne treba nikome, a tok se ne završava.

Kružni bafer za to zauzme k mesta, jednom. Podaci se upisuju redom, a kad se stigne do kraja, upis se nastavlja od početka, preko najstarijih:

```niz
stigli su A, B i C | [A] [B] [C] _:at
stiže D, bafer je pun | A:at B C [D]
stiže E, preko A | {E} B:at C D
stiže F, preko B | E {F} C:at D
```

Krug postoji samo u računu. U memoriji je to običan niz, a pravilo „iza poslednjeg dolazi nulto“ ga zatvara. Umesto da se podaci pomeraju ka izlazu, pomera se samo mesto upisa.

## Zašto je najstariji baš na mestu upisa

Mesto upisa obiđe svih k mesta pre nego što se vrati na isto. Ono što tu zatekne upisano je pre tačno k koraka, a sve ostalo posle toga. Zato najstariji podatak ne treba tražiti, ni pamtiti gde je: u punom baferu je uvek na mestu na koje ide sledeći.

Iz istog razloga su izlazak starog i ulazak novog **jedan upis**. [mem::replace](pojam:mem-replace) upiše novi i vrati stari:

```rust
/// Poslednjih k vrednosti; `push` vraća onu koja je ispala.
struct Last {
    slots: Vec<i32>,
    at: usize,
    count: usize,
}

impl Last {
    fn new(k: usize) -> Last {
        assert!(k > 0);
        Last { slots: vec![0; k], at: 0, count: 0 }
    }

    fn push(&mut self, value: i32) -> Option<i32> {
        let old = std::mem::replace(&mut self.slots[self.at], value);
        self.at = if self.at + 1 == self.slots.len() { 0 } else { self.at + 1 };
        if self.count < self.slots.len() {
            // Mesto je bilo prazno, pa `old` nije podatak nego popuna.
            self.count += 1;
            return None;
        }
        Some(old)
    }

    /// Od najstarijeg ka najnovijem.
    fn in_order(&self) -> Vec<i32> {
        if self.count < self.slots.len() {
            return self.slots[..self.count].to_vec();
        }
        [&self.slots[self.at..], &self.slots[..self.at]].concat()
    }
}

let mut last = Last::new(3);
assert_eq!([last.push(5), last.push(7)], [None, None]);
assert_eq!(last.in_order(), [5, 7]);

assert_eq!([last.push(8), last.push(1)], [None, Some(5)]);
assert_eq!(last.slots, [1, 7, 8]); // kako stoji u memoriji
assert_eq!(last.in_order(), [7, 8, 1]); // kako je stizalo
```

## Kada se koristi

- **Prozor nad tokom.** Prosek poslednjih k merenja: u zbir uđe nov broj, a izađe onaj koji je `push` vratio. Na delu, korak po korak: [Moving Average from Data Stream](problem:0346#kruzni_bafer). Opšta slika je na stranici [klizni prozor](pojam:klizni-prozor).
- **Prozor po vremenu.** Kad je po jedno mesto za svaku sekundu, mesto određuje samo vreme: `t % 300`. Neke sekunde tada nemaju nijedan podatak i niko ne piše preko starog, pa se uz broj čuva i sekunda. Vidi [Design Hit Counter](problem:0362#kruzni_bafer).
- **Poslednji događaji pred pad.** Program upisuje svaki korak u bafer, a ispiše ga tek kad nešto krene naopako. Upis je jeftin, i dnevnik ne raste.
- **Predaja između dva dela programa**, kad jedan puni a drugi prazni: zvučna kartica, mreža, ispis na ekran.
- **Red uopšte.** [VecDeque](pojam:vecdeque) je iznutra kružni bafer koji ume i da poraste, pa je svaki [red](pojam:red) u Rustu već ovo.

## Dve vrste, i šta kad je pun

Pod istim imenom se kriju dva ponašanja, i pre pisanja vredi odlučiti koje treba:

| Kad je bafer pun | Koristi se za | Šta se gubi |
|---|---|---|
| prepiši najstariji | poslednjih k merenja, dnevnik pred pad | staro, i to je namera |
| odbij novi, ili čekaj | red poslova, predaja između niti | ništa, ali pošiljalac mora da stane |
| povećaj bafer | `VecDeque` | ništa, ali memorija nije ograničena |

Prvi oblik ima samo mesto upisa. Druga dva čitaju sa jednog kraja, a pišu na drugi, pa pamte i gde je početak.

Kako se piše takav red, zašto se umesto ostatka pri deljenju koristi maska i šta se dešava kad prsten raste, pokazuje posebna stranica [Ring buffer](celina:data_structures/ring_buffer), sa merenjem. Ovde je za šta se koristi.

## Sa gotovim `VecDeque`

Kad brzina nije presudna, „poslednjih k“ su dva reda. Prvo se oslobodi mesto, pa se doda, da red ne bi porastao preko zauzete memorije:

```rust
use std::collections::VecDeque;

let k = 3;
let mut last = VecDeque::with_capacity(k);
for line in ["start", "učitano", "greška", "kraj"] {
    if last.len() == k {
        last.pop_front();
    }
    last.push_back(line);
}
assert_eq!(last, ["učitano", "greška", "kraj"]);
```

Ovaj oblik je i jedini zgodan kad prozor nije zadat brojem nego vremenom. Tada sa početka izlazi nijedan, jedan ili deset zapisa, a niz stalne dužine to ne podnosi.

## Prazna mesta i pun bafer

Kad je upis stigao opet na mesto 0, pokazivač je isti kao na samom početku. Iz njega se dakle **ne vidi** da li je bafer prazan ili pun. Zato gornji kod pamti i `count`.

Ista zamka postoji i u obliku sa dva pokazivača: početak i kraj su jednaki i kad nema ničega i kad je sve puno. Izlazi su broj elemenata uz početak, ili jedno mesto koje uvek ostaje prazno.

Vrednost kojom su prazna mesta popunjena takođe ne sme da se računa kao podatak. Prosek posle dva broja u baferu od tri mesta deli se sa dva.

## Zbir uz bafer

Kad se uz bafer vodi zbir, nov broj se doda, a stari oduzme. Za cele brojeve je to tačno zauvek. Za [f64](pojam:f64) nije, jer se svaka operacija zaokruži, a greška ostaje u zbiru i kad broj koji ju je izazvao davno izađe:

```rust
// Prozor širine 2 nad tokom 1e16, 1, 1.
let mut sum = 0.0_f64;
sum += 1e16;
sum += 1.0; // 1e16 + 1 ne staje u f64, ostaje 1e16
sum += 1.0 - 1e16; // uđe 1, izađe 1e16
assert_ne!(sum, 2.0);

let window = [1.0, 1.0];
assert_eq!(window.iter().sum::<f64>(), 2.0);
```

Lekovi: računaj u celim brojevima (stoti delovi stepena, pare), ili zbir povremeno saberi ispočetka, na primer svaki put kad se mesto upisa vrati na nulu.

## Složenost

Upis je O(1), i to uvek, a ne samo u proseku: nema seobe u veću memoriju. Čitanje j-tog najstarijeg je takođe O(1), na mestu `(at + j) % k` kad je bafer pun. Memorija je O(k), poznata unapred.

## Na šta paziti

- **Redosled u memoriji nije redosled dolaska.** Za zbir i najveći je svejedno. Za ispis i za razliku susednih nije: kreni od mesta upisa, pa ukrug.
- **Sadržaj je iz dva dela.** Funkcija koja traži jedan isečak ne može da ga dobije bez premeštanja ili kopije.
- **Pročitaj pre nego što prepišeš.** Ako ti stari podatak treba, uzmi ga istim potezom kojim upisuješ nov.
- **Bafer dužine nula** nema mesto za upis, i ostatak pri deljenju sa nulom prekida program. Odbij ga u konstruktoru.
- **Više niti.** Ovaj kod pretpostavlja jednu. Za predaju između niti postoje gotovi kanali, na primer `std::sync::mpsc::sync_channel`, koji kad je pun čeka.
