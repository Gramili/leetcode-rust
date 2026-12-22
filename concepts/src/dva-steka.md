---
title: Two stacks
serbian: Dva steka
summary: Red od dva steka: jedan samo prima, drugi samo daje, a presipa se tek kad drugi ostane prazan. Isti raspored daje i red koji stalno zna svoj maksimum ili NZD.
related: stek, red, stek-preko-reda, vecdeque, monotoni-red, klizni-prozor, mem-take, najveci-zajednicki-delilac
---
## Problem

[Stek](pojam:stek) i dodaje i uzima na istom kraju. [Red](pojam:red) dodaje na jednom, a uzima sa drugog. Ako su na raspolaganju samo stekovi, element koji treba izdati stoji na dnu, ispod svih ostalih.

Presipanje iz jednog steka u drugi obrne redosled: prvi skinut prvi legne na dno. Stek je već jednom obrnuo redosled upisa, pa ga presipanje ispravi. To je cela ideja. Ostaje pitanje **kada** presipati.

## Slika: dva steka i zid

Zamisli oba steka položena, sa dnom uz isti zid. Levom je vrh levo, a desnom desno. Upisuje se u desni, čita se iz levog:

```niz
upisano 1, 2, 3 | _ _ _ 0:zid [1] [2] [3]
posle presipanja | {1}:čelo 2 3 0:zid _ _ _
upisano 4 | {1}:čelo 2 3 0:zid [4] _ _
```

Sleva nadesno je redosled u sva tri reda isti, i to je redosled reda. Presipanje nije ništa premestilo, samo je zid prešao na drugi kraj. Zato važi jedno pravilo, i dovoljno je da ga svaka radnja sačuva:

> Red je levi stek od vrha ka dnu, pa desni od dna ka vrhu.

```rust
struct Queue<T> {
    inbox: Vec<T>,  // samo prima; najnoviji je na vrhu
    outbox: Vec<T>, // samo daje; najstariji je na vrhu
}

impl<T> Queue<T> {
    fn push(&mut self, x: T) {
        self.inbox.push(x);
    }

    fn pop(&mut self) -> Option<T> {
        if self.outbox.is_empty() {
            while let Some(x) = self.inbox.pop() {
                self.outbox.push(x);
            }
        }
        self.outbox.pop()
    }
}

let mut queue = Queue { inbox: vec![], outbox: vec![] };
for x in [1, 2, 3] {
    queue.push(x);
}
assert_eq!(queue.pop(), Some(1));
queue.push(4); // 2 i 3 još čekaju u levom steku, i ne diraju se
assert_eq!((&queue.outbox[..], &queue.inbox[..]), (&[3, 2][..], &[4][..]));
assert_eq!([queue.pop(), queue.pop(), queue.pop()], [Some(2), Some(3), Some(4)]);
assert_eq!(queue.pop(), None);
```

Korak po korak, sa brojanjem prelazaka: [Implement Queue using Stacks](problem:0232#lenjo).

## Zašto samo kad je levi prazan

Presipanje stavlja elemente na **vrh** levog steka, dakle ispred svih koji su već tamo. Ako neko još čeka, noviji ga preskoče:

```niz
čekaju 2 i 3, upisano 4 | {2}:čelo 3 0:zid [4]
presuto prerano | [4]:čelo 2 3 0:zid _
```

Red bi sada izdao 4 pre 2. Greška se ne vidi ako se prvo sve upiše pa sve pročita. Test zato mora da meša upise i čitanja.

Iz istog razloga se presipa **sve**, a ne samo koliko treba. Što ostane u desnom steku, ostane sa dna, a to su najstariji.

## Zašto je to O(1) u proseku

Jedno čitanje može da presipe ceo red, pa izgleda kao da je cena O(n). Ali ne broji se po čitanjima, nego **po elementima**. Svaki element pređe zid jednom i nikad se ne vrati. Njegov ceo život su četiri radnje: ulaz desno, izlaz desno, ulaz levo, izlaz levo. Zato n elemenata košta najviše 4n radnji, kako god da su naredbe raspoređene.

```rust
/// Izvrši naredbe (true je upis, false čitanje) i vrati ukupan broj
/// prelazaka preko zida i najveći broj u jednoj naredbi.
fn crossings(ops: impl Iterator<Item = bool>) -> (usize, usize) {
    let (mut inbox, mut outbox, mut total, mut worst) = (0, 0, 0, 0);
    for push in ops {
        if push {
            inbox += 1;
        } else {
            if outbox == 0 {
                total += inbox;
                worst = worst.max(inbox);
                outbox = std::mem::take(&mut inbox);
            }
            outbox -= 1;
        }
    }
    (total, worst)
}

// 1.000 upisa pa 1.000 čitanja: jedan skup poziv, ostali besplatni.
assert_eq!(crossings((0..2_000).map(|i| i < 1_000)), (1_000, 1_000));
// Naizmenično: isto ukupno, a nijedan poziv nije skup.
assert_eq!(crossings((0..2_000).map(|i| i % 2 == 0)), (1_000, 1));
```

Oba broja su važna. Ukupno je uvek najviše koliko i upisa, a najskuplja pojedinačna naredba može da bude cela dužina reda. Takva cena se zove **amortizovana**: garantovana je za svaki niz naredbi, ali ne i za svaku naredbu posebno. Koliko to traje u stvarnosti, izmereno je u poređenju zadatka 232, u prikazu „najskuplja pojedinačna naredba“.

## Gde stvarno vredi: red koji zna svoj zbir, NZD, maksimum

U programu niko ne pravi običan red od dva steka. Ali raspored rešava jedan pravi problem: **[klizni prozor](pojam:klizni-prozor) nad kojim se traži nešto što ne može da se oduzme.** Prosek poslednjih 100 merenja je lak, jer se od zbira oduzme ono što izlazi. Za [najveći zajednički delilac](pojam:najveci-zajednicki-delilac), maksimum ili proizvod matrica takvo oduzimanje ne postoji.

Stek to rešava lako: uz svaki element se zapamti rezultat za sve od njega do dna, i skidanje samo vrati prethodni. Red od dva takva steka onda zna rezultat za oba dela, i treba ih samo spojiti.

```rust
/// Red koji u svakom trenutku zna spoj svih svojih elemenata, redom.
struct Window<T> {
    join: fn(&T, &T) -> T,
    inbox: Vec<T>,
    inbox_all: Option<T>,   // spoj celog desnog steka
    outbox: Vec<T>,         // spoj od ovog elementa do zida
}

impl<T: Clone> Window<T> {
    fn push(&mut self, x: T) {
        self.inbox_all = Some(match &self.inbox_all {
            Some(all) => (self.join)(all, &x),
            None => x.clone(),
        });
        self.inbox.push(x);
    }

    fn drop_oldest(&mut self) {
        if self.outbox.is_empty() {
            self.inbox_all = None;
            while let Some(x) = self.inbox.pop() {
                // Stariji se spaja sa leve strane: redosled ostaje.
                let all = self.outbox.last().map(|rest| (self.join)(&x, rest));
                self.outbox.push(all.unwrap_or(x));
            }
        }
        self.outbox.pop();
    }

    fn all(&self) -> Option<T> {
        match (self.outbox.last(), &self.inbox_all) {
            (Some(a), Some(b)) => Some((self.join)(a, b)),
            (a, b) => a.or(b.as_ref()).cloned(),
        }
    }
}

fn gcd(a: &u32, b: &u32) -> u32 {
    if *b == 0 { *a } else { gcd(b, &(a % b)) }
}

let mut window = Window { join: gcd, inbox: vec![], inbox_all: None, outbox: vec![] };
for x in [12, 18, 24] {
    window.push(x);
}
assert_eq!(window.all(), Some(6));
window.drop_oldest(); // izlazi 12
window.drop_oldest(); // izlazi 18
assert_eq!(window.all(), Some(24));
window.push(36);
assert_eq!(window.all(), Some(12));

// Spajanje teksta zavisi od redosleda, pa proverava da strane nisu zamenjene.
let text = |a: &String, b: &String| format!("{a}{b}");
let mut window = Window { join: text, inbox: vec![], inbox_all: None, outbox: vec![] };
for x in ["a", "b", "c"] {
    window.push(x.to_string());
}
window.drop_oldest();
window.push("d".to_string());
assert_eq!(window.all().as_deref(), Some("bcd"));
```

Jedini uslov je da spajanje sme da se grupiše kako bilo: (a ⊕ b) ⊕ c isto je što i a ⊕ (b ⊕ c). Ako se traži baš maksimum ili minimum, [monotoni red](pojam:monotoni-red) je kraći. Ako može da se oduzme, dovoljan je jedan broj.

## Ista misao između dve niti

Jedan prima, drugi daje, a prazni se **sve odjednom i samo kad zatreba**. Tako se smanjuje čekanje na bravu: nit koja obrađuje ne uzima poslove jedan po jedan, nego zameni ceo pun spisak praznim, i bravu odmah pusti.

```rust
use std::sync::Mutex;

let inbox = Mutex::new(vec![1, 2, 3]); // ovde druge niti dodaju
let batch = std::mem::take(&mut *inbox.lock().unwrap()); // brava je već puštena
inbox.lock().unwrap().push(4); // pisac ne čeka obradu
assert_eq!(batch, [1, 2, 3]);
assert_eq!(*inbox.lock().unwrap(), [4]);
```

Ovde okretanje ne treba, jer se `Vec` čita od početka. Pravilo je isto: sledeći spisak se uzima tek kad je prethodni potrošen, inače bi noviji poslovi prestigli starije. Vidi [mem::take](pojam:mem-take).

## Kada ne pomaže

- **Običan red.** [VecDeque](pojam:vecdeque) ima oba kraja, bez presipanja, i u merenju zadatka 232 je bio brži. U ograničenim okruženjima, gde postoji samo stek, ovo je zamena.
- **Svaka naredba ima rok.** Zvuk, igra ili upravljanje uređajem ne smeju da naiđu na naredbu koja presipa ceo red. Prosek tu nije uteha.
- **Stare verzije ostaju u upotrebi.** Račun počiva na tome da se presuti red koristi dalje. Ako program sačuva red od *pre* presipanja i čita iz njega više puta, svako čitanje presipa ponovo. To se dešava sa nepromenljivim strukturama u funkcionalnim jezicima.
- **Pristup sredini** ili brisanje odatle.

## Zamke

- **Gledanje čela takođe presipa.** Ako `peek` samo pogleda levi stek, na praznom vrati „nema ničega“ iako red ima elemente. U Rustu zato traži `&mut self`.
- **Red je prazan tek kad su prazna oba steka.** Isto važi i za dužinu: to je zbir.
- **Vraćanje nazad.** Presipanje tamo pa nazad pri [svakom čitanju](problem:0232#tamo-i-nazad) daje tačan odgovor, i zato se provuče, ali je svako čitanje O(n).
- **Posao pri upisu.** Može i [obrnuto](problem:0232#pri-upisu), da upis drži čelo na vrhu. Onda svaki upis dvaput presipa ceo red.

## Druga dva steka

Isti naziv se sreće i kod drugih poslova, gde se stekovi ne presipaju u celini. „Poništi“ i „ponovi“ u editoru su dva steka: poništena izmena prelazi iz jednog u drugi. Tekst oko kursora može da se drži kao stek levo i stek desno od njega, pa je pomeranje kursora prebacivanje jednog znaka. Račun izraza sa zagradama koristi stek brojeva i stek znakova.

Obrnut zadatak, stek od redova, znatno je nezgodniji. Razlog je na stranici [Stek preko reda](pojam:stek-preko-reda).
