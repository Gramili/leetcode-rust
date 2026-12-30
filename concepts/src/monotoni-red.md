---
title: Monotonic queue
serbian: Monotoni red
summary: Red u kom vrednosti stalno opadaju, pa je najveća uvek na čelu. Pre dodavanja novog skinu se sa kraja svi koji nisu veći od njega.
related: monotoni-stek, klizni-prozor, vecdeque, prefiksni-maksimumi, prefiksni-zbirovi, lenjo-brisanje, push-i-pop, binaryheap, minimaks
---
## Čemu služi

Nešto se stalno dodaje na jedan kraj i odlazi sa drugog, a u svakom trenutku treba najveće od onoga što je unutra. Najveće opterećenje u poslednjih pet minuta, najviša cena u poslednjih 30 dana.

Zbir bi bilo lako održavati: dodaj ko uđe, oduzmi ko izađe. Kod najvećeg to ne radi, jer kad izađe baš on, iz njega se ne vidi ko je bio drugi.

## Ideja

Uzmi dva broja iz prozora, stariji i noviji, i neka noviji nije manji. Stariji će izaći ranije. Dok ne izađe, tu je i noviji, koji je bar toliko veliki. Stariji dakle **više nikad ne može da bude potreban**, i može se zaboraviti čim noviji stigne.

Zato pre dodavanja novog broja skini sa kraja sve koji nisu veći od njega. Oni koji ostanu strogo opadaju od čela ka kraju. Najveći je uvek na čelu.

Prozor od četiri broja, kroz niz 6 3 5 2 1 4:

```niz
stiže 6                          | {6}
stiže 3, manji je, staje iza     | {6} 3
stiže 5, skida 3                 | {6} 5
stiže 2                          | {6} 5 2
6 izlazi iz prozora, stiže 1     | {5} 2 1
stiže 4, skida 1 pa 2            | {5} 4
```

Niko se ne skida iz sredine. Sa čela odlaze oni kojima je isteklo vreme, a sa kraja oni koje je noviji nadmašio. Zato treba struktura sa dva kraja, [VecDeque](pojam:vecdeque).

## Kod

U redu su **mesta**, a ne vrednosti. Vrednost se iz mesta pročita, a samo iz mesta se vidi da li je broj još u prozoru.

```rust
use std::collections::VecDeque;

fn window_max(nums: &[i32], k: usize) -> Vec<i32> {
    let mut queue: VecDeque<usize> = VecDeque::new();
    let mut result = Vec::new();
    for (i, &x) in nums.iter().enumerate() {
        // Kome je isteklo vreme, stoji na čelu.
        if queue.front().is_some_and(|&at| at + k == i) {
            queue.pop_front();
        }
        // Koga je novi nadmašio, stoji na kraju.
        while queue.back().is_some_and(|&at| nums[at] <= x) {
            queue.pop_back();
        }
        queue.push_back(i);
        if i + 1 >= k {
            result.push(nums[queue[0]]);
        }
    }
    result
}

assert_eq!(window_max(&[6, 3, 5, 2, 1, 4], 4), [6, 5, 5]);
assert_eq!(window_max(&[9, 8, 7], 1), [9, 8, 7]);
assert_eq!(window_max(&[9, 8, 7], 3), [9]);
```

Korak po korak, sa stubovima, isto se vidi u zadatku [Sliding Window Maximum](problem:0239#monotoni). Zašto stariji i manji ispada, tamo je nacrtano u sceni [Zadatak](problem:0239#zadatak).

Za **najmanji** se samo okrene poređenje: skidaju se oni koji nisu manji od novog, i vrednosti u redu rastu.

## Zašto je O(n)

Jedan broj može da skine mnogo njih odjednom, ali svaki uđe jednom i izađe najviše jednom. Za n brojeva to je najviše 2n promena reda, bez obzira na širinu prozora.

Memorija je najviše k, kad brojevi opadaju. Kod nasumičnih brojeva je mnogo manja. Broj je u redu samo ako je veći od svih koji su stigli posle njega, a to se za m-ti od kraja desi sa verovatnoćom oko 1/m. Zbir tih verovatnoća je oko ln k: za prozor od milion brojeva, oko 14 mesta.

## Prozor po vremenu

Red ne zahteva da prozor ima uvek isti broj elemenata. Dovoljno je da onaj ko je pre ušao pre i izađe. Zato isti postupak radi kad merenja stižu u nejednakim razmacima, a prozor je „poslednjih pet minuta“. Samo se umesto mesta čuva vreme, a sa čela se skida `while`, jer odjednom može da istekne više njih:

```rust
use std::collections::VecDeque;

/// Najveća vrednost posle svakog merenja, u prozoru od `span` sekundi.
fn recent_max(samples: &[(u64, i32)], span: u64) -> Vec<i32> {
    let mut queue: VecDeque<(u64, i32)> = VecDeque::new();
    let mut result = Vec::new();
    for &(now, x) in samples {
        while queue.back().is_some_and(|&(_, old)| old <= x) {
            queue.pop_back();
        }
        queue.push_back((now, x));
        while queue.front().is_some_and(|&(at, _)| at + span < now) {
            queue.pop_front();
        }
        result.push(queue[0].1);
    }
    result
}

// Posle 200 sekundi tišine istekla su oba ranija merenja.
let samples = [(0, 90), (10, 40), (210, 30), (220, 50)];
assert_eq!(recent_max(&samples, 100), [90, 90, 30, 50]);
```

## Kad prozor nije zadat

Red pomaže i kad se dužina tek traži. Primer: najkraći neprekidan deo čiji je zbir bar `target`, a u nizu ima i negativnih brojeva. Običan [klizni prozor](pojam:klizni-prozor) tada nije tačan, jer zbir skidanjem broja može da poraste.

Zbir dela je razlika dva [prefiksna zbira](pojam:prefiksni-zbirovi), kasnijeg i ranijeg. Za svaki kasniji traži se što bliži raniji koji je dovoljno mali. Zapažanje je isto kao gore: raniji zbir koji nije manji od nekog novijeg nikad nije bolji izbor, jer je dalje, a ne daje veću razliku. Zato u redu ostaju samo rastući zbirovi.

```rust
use std::collections::VecDeque;

fn shortest_at_least(nums: &[i64], target: i64) -> Option<usize> {
    let mut sums = vec![0];
    for x in nums {
        sums.push(sums[sums.len() - 1] + x);
    }
    let mut starts: VecDeque<usize> = VecDeque::new();
    let mut best: Option<usize> = None;
    for end in 0..sums.len() {
        // Sa čela: od ovog početka se stiglo do cilja, a kasniji krajevi
        // bi dali samo duži deo.
        while starts.front().is_some_and(|&s| sums[end] - sums[s] >= target) {
            let length = end - starts.pop_front().unwrap();
            best = Some(best.map_or(length, |b| b.min(length)));
        }
        // Sa kraja: raniji početak sa zbirom koji nije manji.
        while starts.back().is_some_and(|&s| sums[s] >= sums[end]) {
            starts.pop_back();
        }
        starts.push_back(end);
    }
    best
}

assert_eq!(shortest_at_least(&[3, -2, 5], 5), Some(1));
assert_eq!(shortest_at_least(&[2, -1, 2], 3), Some(3));
assert_eq!(shortest_at_least(&[1, 2], 4), None);
```

Kad su svi brojevi pozitivni, red nije potreban i dovoljan je prozor iz zadatka [Minimum Size Subarray Sum](problem:0209#prozor).

Prozor ne mora da bude ni deo ulaznog niza. U zadatku [Guess Number Higher or Lower II](problem:0375#monotoni_red) su u redu mogući prvi pokušaji za deo opsega. Kad se deo proširi ulevo, novi pokušaj stiže sleva, a oni preko granice ispadaju zdesna.

## Red ili stek

[Monotoni stek](pojam:monotoni-stek) radi isto na jednom kraju: novi skida one koje je nadmašio. Razlika je u pitanju koje se postavlja.

| | Monotoni stek | Monotoni red |
|---|---|---|
| Pitanje | ko je prvi veći od mene | ko je najveći u prozoru |
| Odgovor se čita | u trenutku skidanja sa kraja | sa čela, u svakom koraku |
| Stari elementi | ne odlaze sami | odlaze sa čela kad im istekne vreme |

## Kada ne pomaže

- **Ceo niz je poznat i prozor ima stalan broj elemenata.** Red je tačan i O(n), ali nije najbrži. Kod nasumičnih brojeva procesor ne može da pogodi koliko će ih biti skinuto. Kod podele na [blokove](problem:0239#blokovi) broj koraka ne zavisi od brojeva, i ona je u merenju višestruko brža.
- **Elementi ne odlaze redom kojim su došli.** Zgrade, sastanci i poslovi traju različito, pa noviji može da ode pre starijeg i zaključak iz ideje više ne važi. Tada služi [gomila sa lenjim brisanjem](problem:0218#gomila).
- **Opsezi su proizvoljni**, napred i nazad, a ne prozor koji ide samo napred. Za to treba tabela ili stablo nad opsezima.
- **Prozor je vrlo kratak.** Za nekoliko brojeva je dovoljno pregledati ih sve.

## Zamke

- **Čuvanje samih vrednosti.** Pri izlasku se tada proverava „da li je na čelu broj koji izlazi“. Uz skidanje jednakih to ne radi: od dve iste vrednosti je ostala novija, a izbaci se kad izađe starija.
- **`<=` ili `<` pri skidanju.** Uz mesta su oba tačna. Sa `<` jednaki ostaju, pa niz istih brojeva napuni red do k. Sa `<=` je na čelu uvek najnoviji od jednakih. To je važno ako se prijavljuje i **kada** je najveći izmeren.
- **Čitanje posle tišine.** Kad merenja stanu, niko ne skida zastarele sa čela. Pre čitanja najvećeg ih treba skinuti prema trenutnom vremenu, a ne prema poslednjem merenju.
- **Merenje koje zakasni.** Red se oslanja na to da vremena stižu po redu. Zakasnelo se ne sme samo dodati na kraj.
- **NaN.** Svako poređenje sa njim je netačno. Nikoga ne skida i njega niko ne skida, pa može da zakloni sve ispred sebe. Preskoči ga pre dodavanja.
