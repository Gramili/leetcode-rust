---
title: Interpolation search
serbian: Interpolaciona pretraga
summary: Umesto sredine se gleda mesto procenjeno iz vrednosti, kao kad se u imeniku V traži pri kraju.
related: binarna-pretraga, pretraga-bez-grananja, niz, sortiranje
---
## Ideja

[Binarna pretraga](pojam:binarna-pretraga) uvek gleda sredinu. Čovek sa imenikom u ruci to ne radi: prezime na slovo V traži pri kraju, a na slovo B pri početku. Koristi se ne samo **redosled**, nego i **koliko je** nešto veće ili manje.

```niz
traži se 80 | 10 20 30 40 50 60 70 (80) 90
binarna gleda | 10 20 30 40 (50) 60 70 80 90
```

Ako brojevi idu od 10 do 90, broj 80 je prešao 70 od 80 delova puta. Zato se gleda mesto na sedam osmina niza, i odmah se pogodi.

## Račun

Pretpostavi se da vrednosti rastu ravnomerno. Tada je pređeni deo vrednosti jednak pređenom delu mesta:

`mesto = low + (traženi - a[low]) * (high - low) / (a[high] - a[low])`

Prvo se množi, pa deli. Obrnutim redom bi celobrojno deljenje skoro uvek dalo nulu.

## Kod

Funkcija vraća mesto prvog broja koji nije manji od traženog:

```rust
fn lower_bound(nums: &[i32], target: i32) -> usize {
    let (Some(&first), Some(&last)) = (nums.first(), nums.last()) else {
        return 0;
    };
    if target <= first {
        return 0;
    }
    if target > last {
        return nums.len();
    }

    // Uvek važi: nums[low] < target <= nums[high].
    let (mut low, mut high) = (0, nums.len() - 1);
    while high - low > 1 {
        let (a, b) = (i64::from(nums[low]), i64::from(nums[high]));
        let part = (i64::from(target) - a) * (high - low) as i64 / (b - a);
        // Strogo između granica, da se opseg sigurno smanji.
        let guess = (low + part as usize).clamp(low + 1, high - 1);
        if nums[guess] < target {
            low = guess;
        } else {
            high = guess;
        }
    }
    high
}

let nums = [10, 20, 30, 40, 50, 60, 70, 80, 90];
assert_eq!(lower_bound(&nums, 80), 7);
assert_eq!(lower_bound(&nums, 81), 8);
assert_eq!(lower_bound(&nums, 5), 0);
assert_eq!(lower_bound(&nums, 95), 9);
assert_eq!(lower_bound(&[], 1), 0);
```

## Zašto je tačno

Ispravnost ne zavisi od procene. Kakvo god mesto da se pogleda, opseg se suzi po istom pravilu kao kod polovljenja, i rečenica u komentaru ostaje tačna. Loša procena znači samo više koraka.

Dve stvari ipak moraju da se obezbede:

- **Opseg se svaki put smanjuje.** Zato se procena ograničava na mesta strogo između granica.
- **Delilac nije nula.** Broj na `low` je manji od traženog, a na `high` nije, pa ne mogu da budu jednaki.

## Složenost

Za brojeve koji su **ravnomerno nasumični** očekivani broj koraka je O(log log n). To raste neverovatno sporo: za milijardu brojeva oko pet.

U **najgorem slučaju** je O(n). Dovoljan je jedan broj koji odskače:

```niz
traži se 5 | 1 2 3 4 5 6 1000000
procena | [1] (2) 3 4 5 6 [1000000]
sledeća | ~1 [2] (3) 4 5 6 [1000000]
```

Razlika krajeva je ogromna, pa je srazmera uvek skoro nula. Opseg se smanjuje za po jedno mesto. Binarna pretraga na to nije osetljiva, jer vrednosti ni ne gleda kao veličine.

## Kada se isplati

- Vrednosti su zaista ravnomerne: redni brojevi, vremenske oznake zapisa koji stižu u jednakim razmacima, rezultat dobre heš funkcije.
- Jedno čitanje je skupo, na primer sa diska ili preko mreže. Tada su množenje i deljenje besplatni u poređenju sa uštedom.

Za niz u memoriji dobitak je mali. Jedan korak ima deljenje, koje je samo po sebi sporije od celog kruga polovljenja nad podacima u kešu.

## Osiguranje od najgoreg slučaja

Može da se naizmenično pravi jedan korak procene i jedan korak polovljenja. Opseg se tada prepolovi bar svaki drugi put, pa je najgori slučaj O(log n), a na ravnomernim podacima se i dalje stiže brzo. Cena je složeniji kod.

## Na delu

Zadatak [Search Insert Position](problem:0035#procena) je pokazuje korak po korak. Početni primer ima jedan broj koji odskače, pa se vidi kako se pretraga pretvori u prolaz redom. Uz merenje su dva rasporeda, ravnomeran i neravnomeran, i na njima se isto rešenje ponaša potpuno različito.

## Na šta paziti

- **Prekoračenje.** Proizvod razlike i broja mesta ne staje uvek u `i32`, pa se računa u širem tipu.
- **Tekst.** Za reči ne postoji prirodna razlika, pa se mora smisliti kako se pretvaraju u brojeve.
- **Jedno merenje nije dokaz.** Na lepim podacima će ova pretraga izgledati odlično. Pitanje je kakve podatke ćeš zaista dobiti.
