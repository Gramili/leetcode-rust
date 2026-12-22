//! Lanac brojača: cifra prolazi kroz sve članove, a nijedan se ne čuva.
//! Vreme O(1,3ⁿ), dodatna memorija O(n).

pub fn count_and_say(n: i32) -> String {
    /// Jedan brojač: cifra čija grupa traje i koliko ih je do sada, oba kao
    /// znak.
    type Run = (u8, u8);

    /// Predaje cifru prvom brojaču. Kad se njegova grupa završi, on je
    /// izgovori sledećem, a posle poslednjeg cifra odlazi u rezultat.
    fn feed(chain: &mut [Run], digit: u8, out: &mut String) {
        let Some((run, rest)) = chain.split_first_mut() else {
            out.push(char::from(digit));
            return;
        };
        if run.0 == digit {
            run.1 += 1;
            return;
        }
        // Stigla je drugačija cifra, pa je dosadašnja grupa gotova.
        let (old, count) = std::mem::replace(run, (digit, b'1'));
        // Brojač koji još ništa nije primio nema šta da kaže.
        if count > b'0' {
            feed(rest, count, out);
            feed(rest, old, out);
        }
    }

    let mut out = String::with_capacity(32);
    // Svaki član posle prvog ima svoj brojač.
    let mut chain = vec![(b'-', b'0'); n as usize - 1];
    feed(&mut chain, b'1', &mut out);

    // Ulaza više nema. Poslednje grupe se zatvaraju redom, jer svaka može
    // da završi i grupu u sledećem brojaču.
    for i in 0..chain.len() {
        let (digit, count) = chain[i];
        feed(&mut chain[i + 1..], count, &mut out);
        feed(&mut chain[i + 1..], digit, &mut out);
    }

    out
}
