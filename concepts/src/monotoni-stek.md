---
title: Monotonic stack
serbian: Monotoni stek
summary: Stek u kom su vrednosti uvek poređane. Za svaki element u jednom prolazu nalazi prvi veći, ili prvi manji, sa strane.
related: stek, push-i-pop, prefiksni-maksimumi, while-let, vec, dva-pokazivaca, najblizi-manji, histogram, chain
---
## Ideja

Pitanje glasi: za svaki broj u nizu, koji je **prvi veći desno** od njega? Doslovno rešenje za svaki broj čita udesno, i u najgorem slučaju je O(n²).

Zamisli red ljudi koji gledaju udesno i čekaju da ugledaju nekog višeg. Kad viši naiđe, on je odgovor za sve niže koji čekaju, i oni odlaze iz reda. Ostaju samo viši od njega, a oni i dalje čekaju.

Ko čeka, pamti se na [steku](pojam:stek). Pre nego što se novi stavi, skidaju se svi manji od njega. Zato su vrednosti na steku uvek poređane, od najveće na dnu ka najmanjoj na vrhu, i otuda reč „monotoni“.

```niz
stiže 5                 | [5]
stiže 3, 5 i dalje čeka | 5 [3]
stiže 1, svi čekaju     | 5 3 [1]
stiže 4, skida 1 pa 3   | 5 [4]
stiže 6, skida 4 pa 5   | [6]
```

```rust
/// Za svaki broj vraća prvi veći desno od njega, ako postoji.
fn next_greater(numbers: &[i32]) -> Vec<Option<i32>> {
    let mut result = vec![None; numbers.len()];
    let mut waiting: Vec<usize> = Vec::new(); // mesta onih koji čekaju

    for (i, &x) in numbers.iter().enumerate() {
        while let Some(&top) = waiting.last() {
            if numbers[top] >= x {
                break;
            }
            result[top] = Some(x);
            waiting.pop();
        }
        waiting.push(i);
    }
    result
}

assert_eq!(
    next_greater(&[5, 3, 1, 4, 6]),
    [Some(6), Some(4), Some(4), Some(6), None]
);
```

Isto pitanje, ali samo za izabrane brojeve, rešava zadatak [Next Greater Element I](problem:0496#stek), gde se vidi i svaki ulazak i izlazak sa steka.

Na steku su mesta, a ne vrednosti. Vrednost se iz mesta uvek može pročitati, a obrnuto ne može, i mesto je potrebno da bi se odgovor upisao ili da bi se izračunala širina.

## Zašto je dovoljno gledati vrh

Na vrhu je najmanji od svih koji čekaju. Ako ni on nije manji od novog broja, nije nijedan ispod njega, pa se može odmah stati. Ako jeste, skida se, i isto pitanje se postavi za sledećeg. Tako se nikad ne pregledaju oni kojima novi broj ništa ne znači.

## Zašto je O(n)

Petlja u petlji podseća na O(n²), ali broj skidanja ne može da bude veći od broja stavljanja. Svaki element se stavi jednom i skine najviše jednom, pa je ukupno najviše 2n koraka. Jedan element ume da skine mnogo njih, ali onda za sledeće ostaje malo.

## Dva odgovora odjednom

U trenutku skidanja se o skinutom elementu zna više od jedne stvari:

- element zbog kog se skida je **prvi veći desno**;
- element ispod njega na steku je **prvi levo koji nije manji**.

Na tome počivaju teži zadaci. U zadatku [Trapping Rain Water](problem:0042#stek) je skinuti stub dno udubine, a ta dva su njene ivice. Iz njih se odmah dobija sloj vode:

```rust
fn trapped(height: &[i32]) -> i32 {
    let (mut stack, mut water) = (Vec::new(), 0);
    for (i, &h) in height.iter().enumerate() {
        while let Some(bottom) = stack.pop_if(|top| height[*top] < h) {
            if let Some(&left) = stack.last() {
                let level = h.min(height[left]) - height[bottom];
                water += level * (i - left - 1) as i32;
            }
        }
        stack.push(i);
    }
    water
}

assert_eq!(trapped(&[3, 0, 1, 0, 2]), 5);
```

Zadatak [Largest Rectangle in Histogram](problem:0084#stek) je isti obrazac sa obrnutim poređenjem: traži se prvi **niži**, a u trenutku skidanja se znaju oba kraja najvećeg pravougaonika te visine. [Maximal Rectangle](problem:0085#histogrami) taj postupak ponavlja za svaki red tabele.

Na steku ne moraju da budu pojedinačni brojevi. U zadatku [Best Time to Buy and Sell Stock IV](problem:0188#doline) su parovi dolina i vrh: doline odozdo naviše rastu, vrhovi opadaju, pa je svaka trgovina unutar one ispod sebe.

Stek ne mora ni da bude poseban niz. Kad ulaz posle čitanja više ne treba, stek staje u njegov pročitani deo, jer na njemu nikad nema više elemenata nego što je pročitano. Tako [zadatak 255](problem:0255#u_nizu) proverava preorder stabla pretrage uz O(1) dodatne memorije.

Metoda `pop_if` skida vrh samo ako ispunjava uslov. Postoji od Rusta 1.86, pa se u starijem kodu viđa duži oblik, sa `last` i `pop`.

Skidanje može da ima i dodatni uslov. U zadatku [Remove Duplicate Letters](problem:0316#stek) veće slovo odlazi samo ako ga ima još kasnije u tekstu. Zato stek tamo nije uvek uređen, ali se svako mesto teksta i dalje stavi najviše jednom i skine najviše jednom. U zadatku [Create Maximum Number](problem:0321#podela) skidanje ima ograničen broj: manja cifra odlazi pred većom samo dok ima viška za odbacivanje. U zadatku [Remove K Digits](problem:0402#stek) je obrnuto, veća odlazi pred manjom, a neiskorišćena brisanja se na kraju potroše sa vrha.

Ponekad je dovoljno da se od svih skinutih pamti samo jedan. U zadatku [132 Pattern](problem:0456#stek) se ide zdesna, a skinut broj je onaj za koji je nađen veći levo od njega. Pošto se skida od najmanjeg, poslednji skinut je uvek i najveći do tada, pa je dovoljna jedna promenljiva, bez poređenja sa prethodnom.

## Četiri varijante

Koji se odgovor dobija zavisi samo od znaka u uslovu za skidanje:

| Traži se | Skida se dok je vrh | Na steku od dna ka vrhu |
|---|---|---|
| prvi veći desno | manji od novog | ne raste |
| prvi veći ili jednak desno | manji ili jednak novom | opada |
| prvi manji desno | veći od novog | ne opada |
| prvi manji ili jednak desno | veći ili jednak novom | raste |

Za stranu levo se niz prelazi od kraja, ili se odgovor pročita sa vrha steka neposredno pre stavljanja.

## Kada ne pomaže

Stek nalazi **prvi** veći, a ne najveći. Za najveći do određenog mesta dovoljni su [prefiksni maksimumi](pojam:prefiksni-maksimumi), jednostavniji i brži.

## Na šta paziti

- **Jednake vrednosti.** Da li se skidaju zavisi od toga traži li se strogo veći. Pogrešan znak menja odgovor samo kad u nizu ima istih, pa primer bez ponavljanja to ne otkrije.
- **Ostatak na steku.** Ko je na kraju i dalje na steku, nije dočekao odgovor. Potrebna je podrazumevana vrednost, kao `None` gore.
- **Prazan stek ispod skinutog.** Znači da leve ivice nema. Kod vode to znači da ističe, a kod površina da se širina meri od početka niza.
