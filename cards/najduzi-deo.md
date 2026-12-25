---
title: Najduži ili najgušći neprekidan deo
when: Traži se uzastopan deo niza: najduži koji ispunjava uslov, prozor u kom je najviše događaja, ili najduži niz uzastopnih vrednosti (dani zaredom).
signals: najduži period sa zbirom nula, najduži deo sa tačnim zbirom, subarray sum equals k, neprekidno, uzastopno, najduži niz, dani zaredom, uzastopni brojevi bez rupe, najviše u periodu, u bilo kojih 5 minuta, prozor, iznad praga, najduže trajanje, nalet, ograničenje zahteva, sliding window, longest streak, consecutive, burst, rate limit, peak, within any window, contiguous, run, days in a row, consecutive values, sažmi u opsege, spisak strana, collapse into ranges, gaps and islands, najviše k različitih, najviše k vrsta zaredom, at most k distinct
code: longest_window
problems: 0003, 0076, 0053, 0128, 0159, 0180, 0209, 0228, 0325, 0340
bench: najduzi-deo, najduzi-niz-vrednosti
---
**Prvo proveri**
- Zavisi li uslov od *svakog elementa posebno* (temperatura iznad 8), ili od *dela kao celine* (zbir, broj različitih, trajanje)?

**Uzmi**
- uslov za svaki element posebno: `longest_streak`, jedan brojač koji se vrati na nulu čim element ne ispuni uslov; prozor nije potreban.
- najviše događaja u vremenskom prozoru: `busiest_window`.
- uslov za deo kao celinu: `longest_segment`, klizni prozor. Sve O(n).

**Drugačije ako**
- brojevi mogu da budu negativni, a uslov je zbir: prozor ne važi. Za najveći zbir vidi zadatak 53. Za **najduži deo čiji je zbir tačno k** (najduži period u kom se ulaz i izlaz poklapaju: ulaz je +, izlaz −, a k je 0) pamti u mapi prvo mesto svakog prefiksnog zbira i traži `zbir - k`; nule pre prvog elementa ne zaboravi. Prvo mesto se nikad ne prepisuje. Vidi zadatak 325.
- uslov je „najviše dve različite vrednosti“ (sesija sa najviše dva proizvoda, deo puta kroz najviše dve zone): ne treba ni mapa ni levi kraj. Dovoljno je pamtiti dve poslednje različite vrednosti i dužinu poslednjeg niza istih; treća vrednost ostavlja samo taj niz. Vidi zadatak 159.
- uslov je „najviše k različitih vrednosti“ za bilo koje k (sesija sa najviše pet proizvoda): prozor sa brojačem po vrednosti i brojem brojača koji nisu nula. Ako treba **samo dužina**, piši `if` umesto `while`: levi kraj izbaci najviše jednu vrednost po koraku, prozor se nikad ne skuplja, i na kraju je odgovor `n - left`. To je na nepravilnim podacima nekoliko puta brže. Kad treba i koji je to deo, upamti `left` u koraku u kom prozor poraste, jer prozor na kraju ne mora da bude ispravan. Kad podaci stižu uživo i ne čuvaju se, dovoljan je spisak od k vrednosti po poslednjem viđenju (kao LRU): nova vrednost izbaci prvu, a deo počinje odmah iza njenog poslednjeg mesta. Vrednosti koje nisu mali brojevi broj u `HashMap`. Vidi zadatak 340.
- traži se najkraći deo sa zbirom najmanje zadatog cilja, a brojevi su pozitivni: nije `longest_segment`, nego obrnut prozor: dok je zbir dovoljan, zapiši dužinu, pa skini levi broj. Još je brže ako prozor odmah skratiš čim dostigne najbolju dužinu. Nule ne smetaju. Kad ima negativnih brojeva, prozor ume da pogreši, a isto tako i binarna pretraga po prefiksnim zbirovima, jer zbirovi tada nisu uređeni; tada prefiksni zbirovi i monotoni red. Ako cilj ne može da se dostigne, vrati „nema“, a ne dužinu. Vidi zadatak 209.
- podaci stižu uživo: isti postupak, uz red (`VecDeque`) poslednjih događaja.
- traži se najduži niz uzastopnih **vrednosti** (dani zaredom, brojevi bez rupe), a podaci nisu uređeni: to nije prozor nad nizom. `longest_run_of_values`: uredi ih (`sort_unstable` i `dedup`), pa jedan prolaz broji dok je sledeći za jedan veći. To je brže od `HashSet` sa brojanjem od početka niza, iako je ono O(n). Za veliki niz celih brojeva je radiks sortiranje brže i od toga i od `HashSet`; ako vrednosti stižu jedna po jedna, mapa sa dužinom na krajevima niza. Vidi zadatak 128.
- podaci su u bazi (tri neuspele prijave zaredom, koliko je trajao prekid): ne izvlači ceo dnevnik. Za mali, stalan broj redova zaredom dovoljan je `LEAD(x, 1)` i `LEAD(x, 2)`; za bilo koju dužinu, trajanje ili početak niza uzmi razliku `ROW_NUMBER() OVER (ORDER BY id) - ROW_NUMBER() OVER (PARTITION BY x ORDER BY id)` i grupiši po `x` i toj razlici. Ne spajaj po `id + 1`: jedan obrisan red prekine niz. Vidi zadatak 180.
- trebaju **svi** opsezi uzastopnih vrednosti, a ne samo najduži (brojevi računa kao „1–5, 7, 9–12“, dani odsustva kao periodi od–do, strane u indeksu): uredi i izbaci ponovljene (`sort_unstable`, `dedup`), pa `chunk_by(|a, b| a + 1 == *b)` i od svakog dela uzmi prvi i poslednji. Datum prvo pretvori u redni broj dana. Ručna petlja lako izgubi poslednji opseg, jer iza njega nema rupe koja ga zatvara. U bazi grupiši po `x - ROW_NUMBER() OVER (ORDER BY x)`, opet bez ponovljenih. Ako je opsega malo, a svaki ima hiljade brojeva, kraj traži skokovima 1, 2, 4, 8: rupe nema dok vrednost raste koliko i mesto. Vidi zadatak 228. Kad su na ulazu već parovi od–do, to je kartica `spajanje-opsega`; tamo su i rupe između vrednosti.

**Zamka:** prozor je ispravan samo ako svaki deo dobrog dela i sam jeste dobar. Kod merenja po vremenu proveri i rupe: dva susedna zapisa ne znače da između njih ništa ne nedostaje.
