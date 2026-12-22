---
title: Drop
summary: Kod koji se sam izvrši kad vrednost nestane. Služi da se vrati, zatvori ili očisti ono što je vrednost držala, i kad se izađe ranije.
related: rc-i-refcell, option-box, mem-take, impl-i-metode, impl-iterator, morisov-obilazak, weak
docs: Drop | https://doc.rust-lang.org/std/ops/trait.Drop.html
docs: std::mem::drop | https://doc.rust-lang.org/std/mem/fn.drop.html
docs: Destruktori, redosled | https://doc.rust-lang.org/reference/destructors.html
---
## Čemu služi

Svaka vrednost u Rustu ima jednog vlasnika, i prevodilac tačno zna gde ona nestaje: na kraju bloka, pri dodeli nove vrednosti ili kad nestane struktura u kojoj je. Na to mesto može da se prikači sopstveni kod. To je `Drop`.

Koristi se kad vrednost nešto **drži** ili je nešto **privremeno izmenila**: otvoren fajl, zaključanu bravu, vezu sa serverom, izmenjeno stablo. Standardna biblioteka je puna toga. `File` se sam zatvori, `MutexGuard` sam otključa, a `Rc` sam smanji brojač.

```rust
use std::cell::RefCell;

struct Guard<'a> {
    name: &'static str,
    log: &'a RefCell<Vec<String>>,
}

impl Drop for Guard<'_> {
    fn drop(&mut self) {
        self.log.borrow_mut().push(format!("kraj: {}", self.name));
    }
}

let log = RefCell::new(Vec::new());
{
    let _first = Guard { name: "prvi", log: &log };
    let _second = Guard { name: "drugi", log: &log };
    log.borrow_mut().push("radi se".to_string());
}
assert_eq!(*log.borrow(), ["radi se", "kraj: drugi", "kraj: prvi"]);
```

Promenljive nestaju obrnutim redom od onog kojim su napravljene. Razlog je što kasnija sme da koristi raniju, pa ranija mora da je nadživi.

## Zašto ne obična funkcija close

Funkciju neko mora da pozove. Između početka i kraja posla stoje `return`, operator `?`, `break` i panika, i svaki od njih je izlaz na kom se poziv lako zaboravi. `Drop` se izvrši na svakom od tih puteva:

```rust
use std::cell::Cell;

struct Busy<'a>(&'a Cell<bool>);

impl Drop for Busy<'_> {
    fn drop(&mut self) {
        self.0.set(false);
    }
}

fn work(busy: &Cell<bool>, text: &str) -> Option<i32> {
    busy.set(true);
    let _busy = Busy(busy);
    let number: i32 = text.parse().ok()?; // ovde se nekad izađe ranije
    Some(number * 2)
}

let busy = Cell::new(false);
assert_eq!(work(&busy, "21"), Some(42));
assert_eq!(work(&busy, "abc"), None);
assert!(!busy.get()); // vraćeno i u drugom slučaju
```

## Iterator koji mora da počisti za sobom

U zadatku [173](problem:0173#moris) iterator štedi memoriju tako što privremeno upisuje veze u samo stablo. Kad se uzmu sve vrednosti, svaka veza je i obrisana. Ali potrošač iteratora sme da stane kad hoće, i tada u stablu ostane krug. Zato taj iterator ima `Drop` koji obilazak dovrši:

```rust,ignore
impl Drop for BSTIterator {
    fn drop(&mut self) {
        while self.has_next() {
            self.next();
        }
    }
}
```

Isto radi i `Vec::drain` iz standardne biblioteke: ako se povuče samo nekoliko elemenata, ostatak opsega se ipak izbaci iz niza, i to u njegovom `drop`.

Cena se pri tom ne vidi na mestu poziva. Uzeta je jedna vrednost, a odbacivanje iteratora košta kao ceo obilazak. U merenju uz zadatak 173 se to jasno vidi u rasporedu „uzmi prvih pet“.

## Ranije nego na kraju bloka

Metoda `drop` ne može da se pozove rukom, jer bi je prevodilac na kraju pozvao još jednom:

```rust,compile_fail
struct Guard;
impl Drop for Guard {
    fn drop(&mut self) {}
}
let guard = Guard;
guard.drop(); // greška: explicit use of destructor method
```

Umesto toga služi funkcija `drop(guard)`. Ona samo preuzme vlasništvo, pa vrednost nestane na njenom kraju. Česta je kod pozajmica koje traju duže nego što treba:

```rust
use std::cell::RefCell;

let cell = RefCell::new(1);
let reading = cell.borrow();
assert!(cell.try_borrow_mut().is_err()); // čitanje još traje
drop(reading);
*cell.borrow_mut() += 1;
assert_eq!(*cell.borrow(), 2);
```

## Duboke strukture i stek

I kad `Drop` nije napisan, prevodilac pravi svoj: posle strukture redom nestaju i njena polja. Za listu ili stablo od `Box` ili `Rc` to je rekurzija, po jedan poziv za svaki nivo. Lanac od nekoliko stotina hiljada čvorova tako može da prepuni stack samim nestajanjem. Lek je sopstveni `drop` sa petljom:

```rust
struct List {
    next: Option<Box<List>>,
}

impl Drop for List {
    fn drop(&mut self) {
        // Svaki čvor se otkači pre nego što nestane, pa nema rekurzije.
        let mut next = self.next.take();
        while let Some(mut node) = next {
            next = node.next.take();
        }
    }
}

let mut list = List { next: None };
for _ in 0..1_000_000 {
    list = List { next: Some(Box::new(list)) };
}
drop(list); // bez sopstvenog drop bi ovde program pao
```

## Zamke

- **Donja crta.** `let _ = Guard;` odmah odbaci vrednost, a `let _guard = Guard;` je čuva do kraja bloka. Razlika je jedno ime, a čuvar u prvom slučaju ne čuva ništa.
- **Premeštanje polja.** Iz tipa koji ima `Drop` ne može da se iznese polje, jer bi `drop` dobio nepotpunu vrednost. Polje se uzima sa `take()` ili [mem::take](pojam:mem-take).
- **Drop i Copy.** Isti tip ne može da ima oba: kopija bi značila dva čišćenja za jednu stvar.
- **Nije zagarantovan.** `std::mem::forget`, krug od `Rc` veza ili prekid programa ga preskoče. Bezbednost podataka zato ne sme da počiva samo na njemu.
- **Bez greške nazad.** `drop` ne vraća ništa. Ako zatvaranje može da ne uspe, a to je važno, treba i obična funkcija koja vraća `Result`. `File`, na primer, grešku pri zatvaranju proguta.

## Kada nije potreban

Skoro uvek. Ako su polja `Vec`, `String`, `Box`, `Rc` ili `File`, ona se čiste sama. Sopstveni `Drop` ima smisla samo kad postoji obaveza za koju nijedno polje ne zna.
