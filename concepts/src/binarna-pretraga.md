---
title: Binary search
serbian: Binarna pretraga
summary: Svako poređenje odbaci polovinu preostalih mogućnosti, pa je koraka samo log n.
related: sortiranje, dva-pokazivaca, ordering, niz, izbor-k-tog-elementa, partition-point, podeli-pa-vladaj, udvostrucavanje, binary-search, rotiran-niz, pretraga-bez-grananja, interpolaciona-pretraga, njutnova-metoda, stepenicasta-pretraga, eksponencijalna-pretraga, pretraga-po-odgovoru, donja-granica-po-ishodima
---
## Ideja

U rečniku se reč ne traži od prve strane. Otvori se sredina, i iz jednog pogleda se vidi u kojoj je polovini. Druga polovina se odbacuje cela. Isto to radi binarna pretraga nad **sortiranim** nizom.

```niz
traži se 11 | 2 3 (7) 8 11 15
7 je premalo | ~2 ~3 ~7 8 (11) 15
pogodak | ~2 ~3 ~7 8 {11} 15
```

Za milion elemenata je dovoljno oko 20 koraka, a za milijardu oko 30. Duplo duži niz znači samo jedan korak više. To je složenost **O(log n)**.

## Osnovni oblik

```rust
use std::cmp::Ordering;

fn find(numbers: &[i32], target: i32) -> Option<usize> {
    // Traži se u delu [low, high): high više nije kandidat.
    let (mut low, mut high) = (0, numbers.len());
    while low < high {
        let middle = low + (high - low) / 2;
        match numbers[middle].cmp(&target) {
            Ordering::Less => low = middle + 1,
            Ordering::Greater => high = middle,
            Ordering::Equal => return Some(middle),
        }
    }
    None
}

let numbers = [2, 3, 7, 8, 11, 15];
assert_eq!(find(&numbers, 11), Some(4));
assert_eq!(find(&numbers, 4), None);
assert_eq!(find(&[], 4), None);
```

Najbolja zaštita od grešaka je jedna rečenica koja važi u svakom krugu. Ovde glasi: „ako broj postoji, on je između `low` i `high`, gde `high` nije uključen“. Svaki red u petlji mora da je očuva.

## Traženje granice

Opštiji, i u zadacima češći oblik ne traži vrednost, nego **mesto na kom se odgovor menja**. Niz se deli na dva dela: u prvom uslov važi, u drugom ne važi.

```niz
x < 8 ? | {da} {da} {da} (ne) (ne) (ne)
```

```rust
let numbers = [2, 3, 7, 8, 11, 15];

// Koliko elemenata zadovoljava uslov, odnosno gde je granica?
assert_eq!(numbers.partition_point(|&x| x < 8), 3);
assert_eq!(numbers.partition_point(|&x| x < 100), 6);
```

Više o toj metodi je na stranici [partition_point](pojam:partition-point), a primena je u zadatku [3Sum Closest](problem:0016#binarna_pretraga).

## Pretraga po odgovoru

Niz uopšte ne mora da postoji. Dovoljno je da se za svaki mogući odgovor može reći „premalo“ ili „dovoljno“, i da se to menja samo jednom. Ceo deo kvadratnog korena:

```rust
fn integer_sqrt(n: u64) -> u64 {
    // Odgovor je u delu [low, high]; oba kraja su uključena.
    let (mut low, mut high) = (0, n.min(1 << 32));
    while low < high {
        let middle = low + (high - low).div_ceil(2);
        if middle <= n / middle {
            low = middle; // staje, možda može i veći
        } else {
            high = middle - 1;
        }
    }
    low
}

assert_eq!(integer_sqrt(0), 0);
assert_eq!(integer_sqrt(24), 4);
assert_eq!(integer_sqrt(25), 5);
```

Najčistiji primer je [First Bad Version](problem:0278#polovljenje): verzije su samo brojevi, a pitanje je „da li je ova neispravna“. Tu je važno i koliko je puta pitano, jer svaka provera može da traje minutima. Isto radi `git bisect`.

Kad pitanje ima tri odgovora („manji“, „veći“, „tačno“), sredina koja nije pogodak ispada iz opsega. Tako je u zadatku [Guess Number Higher or Lower](problem:0374#polovljenje). Tamo je izbrojano i zašto [deljenje na tri dela](problem:0374#tri_dela) nije bolje: krugova je manje, ali pitanja je više. Čim pitanja ne koštaju isto, ni sredina nije najbolja, i to je zadatak za [minimaks](pojam:minimaks).

Tako radi i [Median of Two Sorted Arrays](problem:0004#podela). Tamo se ne traži broj u nizu, nego koliko elemenata kraćeg niza pripada levoj polovini.

Neuređen niz tu nije prepreka. U zadatku [Find the Duplicate Number](problem:0287#polovljenje) se polovi opseg vrednosti, a za svaku sredinu se prebroji koliko brojeva nije veće od nje.

Traženi broj ne mora da bude ni sam odgovor. Kod [kazne umesto ograničenja](pojam:kazna-umesto-ogranicenja) se polovi cena po komadu, dok ih ne ostane dovoljno malo.

Uslov ponekad proizlazi iz oblika podataka. U zadatku [Smallest Rectangle Enclosing Black Pixels](problem:0302#polovljenje) su crna polja povezana, pa redovi u kojima ih ima idu jedan za drugim, bez rupe. Od poznatog crnog polja na svaku stranu zato postoji samo jedna promena, iz „ima“ u „nema“.

Ni uslov ne mora da se menja samo jednom. U [Find Peak Element](problem:0162#polovljenje) niz nije uređen i ima više vrhova, a polovljenje ipak radi: pravilo „u delu `[lo, hi]` sigurno postoji vrh“ ostaje tačno kad se zadrži polovina u koju vodi uzbrdo. Odbacuje se ono za šta se zna da nije potrebno, a ne ono što je „pogrešne strane“ uređenog niza.

Ceo postupak, sa pravilima za granice i dokazom da se kod prebrojavanja uvek stane na postojećem broju, ima svoju stranicu: [Binary search on the answer](pojam:pretraga-po-odgovoru).

## U standardnoj biblioteci

`binary_search` vraća `Result`. `Ok` je mesto nađenog elementa, a `Err` mesto na koje bi se on mogao umetnuti da niz ostane uređen:

```rust
let numbers = [2, 3, 7, 8, 11, 15];
assert_eq!(numbers.binary_search(&11), Ok(4));
assert_eq!(numbers.binary_search(&10), Err(4));
```

Ako ima više jednakih elemenata, dokumentacija ne obećava koji će biti vraćen. Za prvi ili poslednji se koristi `partition_point`.

Može da se polovi i **dužina** odgovora, kao u zadatku [Longest Common Prefix](problem:0014#binarna): ako reči dele prvih pet slova, dele i prva tri. Obrnuto je u zadatku [Minimum Window Substring](problem:0076#duzina): ako prolazi neka dužina, prolazi i svaka veća, pa se traži najmanja.

Više o gotovoj metodi je na stranici [binary_search](pojam:binary-search). Kad niz nije uređen po vrednosti, ponekad jeste po nekom ključu, kao u zadatku [Search in Rotated Sorted Array](problem:0033#redosled).

## Na šta paziti

- **Petlja bez kraja.** Svaki krug mora da smanji opseg. Kad se piše `low = middle`, sredina mora da se zaokruži naviše, kao u primeru sa korenom.
- **Nesortiran niz.** Greška se ne prijavljuje, nego se dobija besmislen odgovor.
- **Prekoračenje.** Izraz `(low + high) / 2` je za indekse nizova bezbedan, ali pri pretrazi po velikim brojevima zbir može da ne stane u tip. `low + (high - low) / 2` uvek radi.
- **Samo jedna pretraga.** Sortiranje košta O(n log n). Ako se traži jednom, običan prolaz je jeftiniji.
