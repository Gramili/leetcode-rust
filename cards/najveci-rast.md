---
title: Najveći rast ili pad kroz vreme
when: U vremenskoj seriji (cene, metrika, stanje računa) traži se najveći rast gde niža vrednost dolazi pre više, ili najveći pad od vrha (max drawdown).
signals: najveći dobitak, kupi pa prodaj, najbolji trenutak za kupovinu, najveći skok, najveći pad, pad od vrha, gubitak od vrhunca, najgori period, najveća razlika gde manji dolazi pre većeg, max profit, buy low sell high, max drawdown, peak to trough, biggest gain, biggest drop, largest increase over time, time series
code: biggest_rise
problems: 0121, 0188
---
**Prvo proveri**
- Da li red zaista važi (prvo kupovina, pa prodaja; prvo vrh, pa dno)? Ako ne važi, to je samo `max - min`, i ova kartica ne treba.
- Jesu li podaci u bazi? Najveći pad od vrha se u SQL-u radi prozorskom funkcijom `MAX(...) OVER (ORDER BY vreme)`, pa razlikom; ne vuci celu seriju samo zbog jednog broja.

**Uzmi**
- najveći rast sa trenucima kupovine i prodaje: `biggest_rise`. Jedan prolaz sa najnižom vrednošću do sada, O(n), bez memorije. Ako indeksi ne trebaju, `biggest_rise_amount` je kraći i brži.
- najveći pad od vrha: `max_drawdown`, isti prolaz sa najvišom vrednošću do sada.

**Drugačije ako**
- dozvoljeno je više kupovina i prodaja, bez ograničenja: zbir svih dnevnih porasta (zadatak 122). To ne treba pamtiti ništa.
- traži se k najboljih odvojenih rasta (najviše k trgovina jedna za drugom): za k do nekoliko par brojeva stanja po trgovini, O(n · k) (`states` u zadatku 188, a za k = 2 i zadatak 123); za veće k rastavljanje na doline i vrhove pa izbor k najvećih dobitaka, O(n) za svako k (`valley_peak` u zadatku 188). Ne uzimaj najbolji rast pa najbolji u ostatku: to ume da promaši, jer se jedan dug rast može bolje iskoristiti presečen na najdubljem padu.
- treba najveći rast u svakom kliznom prozoru (npr. u poslednjih 30 dana): najniža vrednost u prozoru preko reda sa monotonim minimumom, a ne prolaz od početka.
- vrednosti stižu uživo: čuvaj samo najnižu (najvišu) do sada i najbolji rezultat; prolaz je isti.

**Zamka:** `max - min` cele serije ne poštuje red, pa daje dobitak koji je nemoguć kad je najveća vrednost pre najmanje. Ne kreći ni od „najmanja vrednost, pa najveća posle nje“: najbolji par ne mora da sadrži najmanju vrednost serije. Kad vrednosti samo padaju, odgovor je „nema rasta“ (`None` ili 0), a ne negativan broj.
