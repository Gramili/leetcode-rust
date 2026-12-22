---
title: Minimum remaining values
serbian: Najmanje mogućnosti prvo
summary: U pretrazi uvek odluči prvo ono za šta je ostalo najmanje izbora; stablo mogućnosti tada ostaje usko, a greške se vide rano.
related: vracanje-unazad, sirenje-ogranicenja, algoritam-x, trailing-zeros-i-count-ones, pohlepni-izbor
---
## Čemu služi

Kod [vraćanja unazad](pojam:vracanje-unazad) se za svaku nepoznatu probaju sve vrednosti. Nepoznate moraju da se odrede sve, ali **kojim redom** je slobodan izbor. Taj izbor ne menja rešenje, a može da promeni vreme hiljadama puta.

Pravilo glasi: uzmi onu nepoznatu za koju je ostalo najmanje vrednosti. Na engleskom se zove „minimum remaining values“, skraćeno MRV.

## Zašto pomaže

Zamisli pretragu kao stablo. Nepoznata sa tri mogućnosti pravi tri grane, a ona sa jednom ne grana uopšte. Razlika se množi na svakom nivou.

Redosled utiče i kad su iste nepoznate u pitanju. Neka jedna ima 2 mogućnosti, a druga 9. Broj listova je u oba slučaja 18, ali broj čvorova nije:

| Redosled | Prvi nivo | Drugi nivo | Ukupno |
|---|---|---|---|
| prvo 2, pa 9 | 2 | 18 | 20 |
| prvo 9, pa 2 | 9 | 18 | 27 |

Veća korist dolazi iz dva krajnja slučaja:

- **Jedna mogućnost.** Vrednost je iznuđena. Upisuje se bez pogađanja, a usput smanjuje izbor ostalima.
- **Nula mogućnosti.** Neka ranija odluka je pogrešna. Pošto je nula najmanja, takva nepoznata se bira odmah, pa se grana napušta na mestu gde je greška nastala, a ne mnogo kasnije.

Pretraga zadatim redom oba slučaja primeti tek kad slučajno stigne do te nepoznate.

## Zašto je tačno

Menja se samo redosled odluka. Za izabranu nepoznatu i dalje se probaju **sve** preostale vrednosti. Svako rešenje joj daje neku od njih, pa mora da bude u jednoj od grana. Zato se ništa ne gubi, bez obzira na to koja je nepoznata izabrana.

Po tome se razlikuje od [pohlepnog izbora](pojam:pohlepni-izbor). Pohlepni postupak odluku više ne menja, pa mora da se dokaže da je dobra. Ovde loš izbor košta samo vreme.

## Primer

Nekoliko poslova treba dodeliti ljudima, svakom po jedan. Za svaki posao se zna ko ume da ga uradi, i to je [bitmaska](pojam:bitmaska):

```rust
/// Dodeli svaki posao drugom čoveku. `can[i]` je maska ljudi za posao i.
/// Vraća dodelu (maska sa jednom jedinicom po poslu) i broj pokušaja.
fn assign(can: &[u16], fewest_first: bool) -> (Option<Vec<u16>>, u32) {
    fn go(
        can: &[u16],
        taken: u16,
        given: &mut Vec<u16>,
        fewest_first: bool,
        tries: &mut u32,
    ) -> bool {
        let mut open = (0..can.len()).filter(|&i| given[i] == 0);
        let job = if fewest_first {
            open.min_by_key(|&i| (can[i] & !taken).count_ones())
        } else {
            open.next()
        };
        let Some(job) = job else { return true };
        let mut free = can[job] & !taken;
        while free != 0 {
            let person = free & free.wrapping_neg();
            free ^= person;
            *tries += 1;
            given[job] = person;
            if go(can, taken | person, given, fewest_first, tries) {
                return true;
            }
            given[job] = 0;
        }
        false
    }
    let (mut given, mut tries) = (vec![0; can.len()], 0);
    let found = go(can, 0, &mut given, fewest_first, &mut tries);
    (found.then_some(given), tries)
}

// Prva tri posla ume svako, a poslednja dva samo po jedan čovek.
let can = [0b11111, 0b11111, 0b11111, 0b00001, 0b00010];
let (in_order, slow) = assign(&can, false);
let (smart, fast) = assign(&can, true);
assert!(in_order.is_some() && smart.is_some());
assert_eq!(fast, 5); // nijedan pogrešan pokušaj
assert!(slow > 5 * fast);
```

Redom se prvo dodele poslovi koje može svako, pa poslednjima ne ostane niko. Obrnutim redom nema nijednog povlačenja.

## Kada izabrati drugačije

- **Svi imaju podjednako mogućnosti.** Tada pravilo ne bira ništa. Dopunsko pravilo je uzeti nepoznatu koja ograničava najviše drugih.
- **Pronalaženje najmanje je skupo.** Prebrojavanje svih nepoznatih u svakom koraku mora da se isplati. Na lakim ulazima ume da bude sporije nego samo ići redom.
- **Traže se sva rešenja, a pravila skoro ništa ne odbacuju.** Stablo je tada široko kojim god redom se išlo.

Pravilo je **iskustveno**. Skoro uvek pomaže, ali ne postoji garancija, i lako je napraviti ulaz na kome drugi redosled prođe bolje. Najgori slučaj ostaje eksponencijalan.

## Zamke

**Brojanje po zastarelom stanju.** Broj mogućnosti se menja posle svake odluke. Redosled izračunat jednom na početku vredi mnogo manje.

**Gleda se samo jedna vrsta nepoznatih.** U sudokuu se može pitati koliko cifara sme na polje, ali i koliko mesta ima cifra u redu. Ako se gleda samo prvo, iznuđene cifre druge vrste ostanu neprimećene. To rešavaju [širenje ograničenja](pojam:sirenje-ogranicenja) i [Algoritam X](pojam:algoritam-x), koji isto pravilo primenjuje na sve uslove odjednom.

**Redosled nepoznatih i redosled vrednosti nisu isto.** Za nepoznatu se bira ona sa **najmanje** mogućnosti, da se greška vidi što pre. Za vrednost bi, obrnuto, bilo dobro prvo probati onu koja drugima ostavlja najviše, jer je verovatnije da je prava.

## Gde se vidi na delu

U zadatku [Sudoku Solver](problem:0037#najmanje_mogucnosti) se u svakom praznom polju vidi broj mogućnosti, i polje sa najmanjim ide prvo. U [prethodnoj sceni](problem:0037#redom) ista tabla se popunjava redom, pa se brojevi upisa mogu uporediti.
