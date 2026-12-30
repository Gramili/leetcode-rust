---
title: Najbliži zapis iz drugog spiska, po vremenu ili mestu
when: Dva uređena spiska (dnevnik grešaka i izmene podešavanja, uplate i računi, merenja dva senzora) treba spojiti tako da svaki zapis iz prvog dobije najbliži ili poslednji raniji iz drugog, a vremena nisu ista.
signals: najbliži po vremenu, najbliže skladište, najudaljeniji kupac, poluprečnik pokrivanja, coverage radius, nearest facility, najbliži događaj, poslednji pre, šta se desilo pre greške, važeća vrednost u trenutku, kurs na dan, poslednje poznato stanje, uparivanje po vremenu, spajanje merenja dva senzora, vremena se ne poklapaju, dve reči blizu u tekstu, rastojanje reči, asof join, as-of, nearest timestamp, closest event, last known value, match by time, tolerance join, align time series, word distance, proximity, prvi sledeći veći, kada je sledeći put bilo više, kada je cena opet premašena, next greater element, next higher value
code: nearest_event
problems: 0243, 0244, 0245, 0475, 0496
---
**Prvo proveri**
- Jesu li podaci u bazi? Tamo je to upit po indeksu: za svaki događaj `ORDER BY vreme DESC LIMIT 1` uz `vreme <= događaj` (u PostgreSQL-u kroz `LATERAL`). Neke baze za to imaju poseban `ASOF JOIN`.
- Poklapaju li se vremena tačno? Tada je to obično uparivanje: kartica `uparivanje-po-kljucu`.
- Jesu li oba spiska uređena, i po istom satu? Dva računara imaju različit sat, pa razlika od nekoliko sekundi ume da obrne redosled uzroka i posledice.

**Uzmi**
- šta je važilo u tom trenutku (podešavanje, kurs, poslednja izmena pre greške): `last_before`. Zapis iz istog trenutka se računa.
- najbliže merenje, svejedno pre ili posle: `nearest`. Kod jednake udaljenosti uzima raniji.

Obe vraćaju mesto zapisa, a ne samo udaljenost, i traže najveću dozvoljenu udaljenost. Kroz drugi spisak se ide skokovima i nikad se ne vraća, pa isti kod radi i kad je on približno iste dužine i kad je hiljadama puta duži.

**Drugačije ako**
- spiskovi su uvek slične dužine: dva pokazivača, korak po korak (zadatak 244), su prostija i ne sporija.
- događaji stižu uživo, već po redu: ne čuvaj spisak, pamti samo poslednji viđen od svake vrste (zadatak 243). To daje poslednji raniji; za najbliži se čeka i prvi sledeći.
- traži se najbliži par iste vrste (dve iste greške najbliže jedna drugoj): dovoljno je poređenje suseda u jednom uređenom spisku (zadatak 245).
- zapisi pripadaju različitim kupcima ili uređajima: prvo podela po ključu (kartica `grupisanje`), pa ovo u svakoj grupi.
- jedan zapis sme da bude upotrebljen samo jednom (jedna uplata, jedan račun): ovo to ne obećava, dva događaja mogu da dobiju isti zapis. To je dodela jedan na jedan i traži drugi postupak.
- treba samo jedan broj za ceo spisak: koliko je **najdalji** zapis od svog najbližeg (najudaljeniji kupac od najbližeg skladišta, najduža rupa između događaja i merenja, najmanja dozvoljena udaljenost uz koju svaki zapis nešto dobije; zadatak 475): to je najveće od najmanjih rastojanja. Kad spiskovi nisu uređeni, uredi samo onaj **u kom se traži**, pa za svaki zapis iz drugog pogledaj oba suseda granice, rešenje `sorted_heaters`. Kad su oba već uređena, bolja su dva pokazivača, `two_pointers`. Uz desetak mesta u kojima se traži je dovoljan običan prolaz.
- spisak je **jedan**, a za svaki zapis se traži prvi kasniji sa **većom** vrednošću (kada je cena posle ovoga prvi put bila viša, koliko se čekalo na topliji dan; zadatak 496): to nije pitanje vremena nego vrednosti, i dva pokazivača ga ne rešavaju. Uzmi stek zapisa koji čekaju: nov zapis skida sve manje od sebe i njima je odgovor, pa i sam staje na stek, rešenje `stack_map`. Na steku drži mesta zapisa, a odgovor upiši u niz iste dužine; tada mapa ne treba, a ponovljene vrednosti ne smetaju. Ko ostane na steku, većeg nema. Radi u jednom prolazu, i dok zapisi stižu.
- jedno pitanje, a ne ceo spisak: kartica `opseg-u-uredjenom`, i pogledaj zapis sa obe strane granice.

**Zamka:** posle polovljenja najbliži nije uvek onaj na granici, nego i njegov levi sused; ko pogleda samo desnog, dobije odgovor koji izgleda ispravno i ponekad je pogrešan. Kad tražiš **uzrok**, bez najveće dozvoljene udaljenosti svaki događaj nešto dobije, pa se greška od danas veže za izmenu od prošle godine. Kad tražiš **stanje koje traje** do sledeće promene (doza, cena, podešavanje), granica bi obrisala tačan odgovor: zadaj najveću moguću, a prestanak mora da postoji kao poseban zapis (doza 0). Isti spisak na obe strane daje udaljenost nula, jer svaki zapis nađe samog sebe.
