//! Sve mogućnosti redom, bez čuvanja u memoriji.

/// Pozove `visit` za svaki izbor po `k` elemenata, po redu. U memoriji je
/// samo trenutni izbor: O(k). Broj izbora raste vrlo brzo, pa ga izračunaj
/// unapred. Ako `visit` vrati `false`, staje.
pub fn each_combination<'a, T>(items: &'a [T], k: usize, mut visit: impl FnMut(&[&'a T]) -> bool) {
    let n = items.len();
    if k > n {
        return;
    }
    let mut places: Vec<usize> = (0..k).collect();
    let mut chosen: Vec<&T> = items[..k].iter().collect();
    while visit(&chosen) {
        // Najdesnije mesto koje može napred; desno od njega sve uzastopno.
        let Some(i) = (0..k).rposition(|i| places[i] < n - k + i) else {
            return;
        };
        let next = places[i] + 1;
        for (j, place) in (i..k).zip(next..) {
            places[j] = place;
            chosen[j] = &items[place];
        }
    }
}

/// Po jedna vrednost iz svakog spiska (boja × veličina × materijal), kao
/// brojač kilometara: poslednji spisak se menja najbrže. Memorija O(k).
pub fn each_product<'a, T>(lists: &'a [Vec<T>], mut visit: impl FnMut(&[&'a T]) -> bool) {
    // Prazan spisak znači da nijedan izbor nije moguć.
    let Some(mut chosen) = lists.iter().map(|l| l.first()).collect::<Option<Vec<&T>>>() else {
        return;
    };
    let mut places = vec![0; lists.len()];
    while visit(&chosen) {
        let Some(i) = (0..lists.len()).rposition(|i| places[i] + 1 < lists[i].len()) else {
            return;
        };
        places[i] += 1;
        places[i + 1..].fill(0);
        for j in i..lists.len() {
            chosen[j] = &lists[j][places[j]];
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn visits_everything_once() {
        let mut seen = Vec::new();
        each_combination(&['a', 'b', 'c', 'd'], 2, |c| {
            seen.push(c.iter().copied().collect::<String>());
            true
        });
        assert_eq!(seen, ["ab", "ac", "ad", "bc", "bd", "cd"]);
        let count = |n: usize, k: usize| {
            let (items, mut count) = (vec![0; n], 0);
            each_combination(&items, k, |_| {
                count += 1;
                true
            });
            count
        };
        assert_eq!(
            (count(5, 5), count(5, 0), count(2, 3), count(10, 3)),
            (1, 1, 0, 120)
        );
    }

    #[test]
    fn products_and_early_stop() {
        let lists = [vec!["S", "M"], vec!["crna", "bela", "plava"]];
        let mut seen = Vec::new();
        each_product(&lists, |c| {
            seen.push(c.iter().copied().copied().collect::<Vec<_>>().join(" "));
            true
        });
        assert_eq!(
            seen,
            ["S crna", "S bela", "S plava", "M crna", "M bela", "M plava"]
        );
        let mut calls = 0;
        each_product(&lists, |_| {
            calls += 1;
            calls < 2
        });
        assert_eq!(calls, 2);
        each_product(&[vec![1], vec![]], |_| panic!("nema izbora"));
    }
}
