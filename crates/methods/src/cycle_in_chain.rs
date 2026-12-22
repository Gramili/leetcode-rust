//! Krug u lancu gde svaki zapis vodi na najviše jedan sledeći: lanac
//! preusmeravanja (URL, alijas, prosleđena pošta), `parent_id` jednog
//! zapisa, sledeće stanje automata, period generatora brojeva.
//!
//! `next(x)` daje sledeći zapis ili `None` na kraju lanca. Zapisi se porede
//! po identitetu (id, indeks), ne po sadržaju.

use std::collections::HashMap;
use std::hash::Hash;

/// Krug, sa svim zapisima u njemu redom, ili `None` ako lanac završava.
/// Pamti sve viđene zapise: O(n) memorije, ali daje ceo krug za poruku
/// korisniku („a → b → c → a“).
pub fn cycle_members<T: Hash + Eq + Clone>(
    start: T,
    mut next: impl FnMut(&T) -> Option<T>,
) -> Option<Vec<T>> {
    let mut seen: HashMap<T, usize> = HashMap::new();
    let mut path = Vec::new();
    let mut at = Some(start);
    while let Some(x) = at {
        if let Some(&first) = seen.get(&x) {
            // Sve od prvog pojavljivanja ovog zapisa do kraja puta je krug.
            return Some(path.split_off(first));
        }
        seen.insert(x.clone(), path.len());
        at = next(&x);
        path.push(x);
    }
    None
}

/// Flojd, O(1) memorije: početak kruga i njegova dužina, ili `None`. Spori
/// ide korak po korak, brzi po dva; ako se sretnu, krug postoji. Zatim
/// jedan kreće ispočetka, a drugi od susreta, oba po korak: sreću se na
/// početku kruga. `next` se zove oko 3 puta po zapisu.
pub fn cycle_floyd<T: Eq + Clone>(start: T, next: impl Fn(&T) -> Option<T>) -> Option<(T, usize)> {
    let (mut slow, mut fast) = (start.clone(), start.clone());
    loop {
        slow = next(&slow)?;
        fast = next(&next(&fast)?)?;
        if slow == fast {
            break;
        }
    }
    let mut from_start = start;
    while from_start != slow {
        from_start = next(&from_start)?;
        slow = next(&slow)?;
    }
    let mut length = 1;
    let mut around = next(&from_start)?;
    while around != from_start {
        around = next(&around)?;
        length += 1;
    }
    Some((from_start, length))
}

/// Brent, O(1) memorije: isti odgovor kao `cycle_floyd`, ali `next` se zove
/// ređe. Stoji u mestu, pa ide sve duže skokove (1, 2, 4...); kad naiđe na
/// mesto gde stoji, dužina kruga je broj koraka od poslednjeg stajanja.
pub fn cycle_brent<T: Eq + Clone>(start: T, next: impl Fn(&T) -> Option<T>) -> Option<(T, usize)> {
    let (mut power, mut length) = (1, 1);
    let mut standing = start.clone();
    let mut runner = next(&start)?;
    while standing != runner {
        if power == length {
            standing = runner.clone();
            power *= 2;
            length = 0;
        }
        runner = next(&runner)?;
        length += 1;
    }
    // Dva pokazivača na razmaku `length`; sreću se na početku kruga.
    let (mut first, mut second) = (start.clone(), start);
    for _ in 0..length {
        second = next(&second)?;
    }
    while first != second {
        first = next(&first)?;
        second = next(&second)?;
    }
    Some((first, length))
}

/// Granica koraka, kao kod preusmeravanja u pregledaču: kraj lanca, ili
/// `Err` posle `limit` koraka (krug ili samo predugačak lanac, ne zna se).
pub fn follow_limited<T>(
    start: T,
    mut next: impl FnMut(&T) -> Option<T>,
    limit: usize,
) -> Result<T, T> {
    let mut at = start;
    for _ in 0..limit {
        match next(&at) {
            Some(x) => at = x,
            None => return Ok(at),
        }
    }
    Err(at)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn finds_cycles() {
        // 0 → 1 → 2 → 3 → 1
        let chain = [Some(1), Some(2), Some(3), Some(1)];
        let next = |&i: &usize| chain[i];
        assert_eq!(cycle_members(0, next), Some(vec![1, 2, 3]));
        assert_eq!(cycle_floyd(0, next), Some((1, 3)));
        assert_eq!(cycle_brent(0, next), Some((1, 3)));
        // Posle 100 koraka je na 1 + 99 % 3 = 1.
        assert_eq!(follow_limited(0, next, 100), Err(1));
        let open = [Some(1), Some(2), None];
        let next = |&i: &usize| open[i];
        assert_eq!(cycle_members(0, next), None);
        assert_eq!(cycle_floyd(0, next), None);
        assert_eq!(cycle_brent(0, next), None);
        assert_eq!(follow_limited(0, next, 100), Ok(2));
        // Zapis koji vodi sam na sebe.
        assert_eq!(cycle_floyd(5_u8, |&x| Some(x)), Some((5, 1)));
        assert_eq!(cycle_brent(5_u8, |&x| Some(x)), Some((5, 1)));
    }

    #[test]
    fn methods_agree() {
        let mut seed = 0x9E37_79B9_7F4A_7C15_u64;
        for n in 1..80 {
            let chain: Vec<Option<usize>> = (0..n)
                .map(|_| {
                    seed ^= seed << 13;
                    seed ^= seed >> 7;
                    seed ^= seed << 17;
                    // Ponekad kraj lanca, inače bilo koji zapis.
                    (!seed.is_multiple_of(8)).then(|| (seed >> 8) as usize % n)
                })
                .collect();
            let next = |&i: &usize| chain[i];
            let members = cycle_members(0, next);
            let want = members.as_ref().map(|m| (m[0], m.len()));
            assert_eq!(cycle_floyd(0, next), want);
            assert_eq!(cycle_brent(0, next), want);
            assert_eq!(follow_limited(0, next, n).is_err(), want.is_some());
            // „Generator“: x → (x² + 1) mod n, kraja nema.
            let square = |&x: &usize| Some((x * x + 1) % n);
            let members = cycle_members(2 % n, square).unwrap();
            assert_eq!(
                cycle_floyd(2 % n, square),
                Some((members[0], members.len()))
            );
            assert_eq!(
                cycle_brent(2 % n, square),
                Some((members[0], members.len()))
            );
        }
    }
}
