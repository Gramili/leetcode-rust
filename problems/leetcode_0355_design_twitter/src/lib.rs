//! LeetCode 355: Design Twitter.
//! https://leetcode.com/problems/design-twitter/
//!
//! Napravi `Twitter` sa `post_tweet`, `follow`, `unfollow` i
//! `get_news_feed`. Pregled su deset najnovijih objava korisnika i onih
//! koje prati, najnovija prva. Korisnici su od 1 do 500, brojevi objava
//! različiti, od 0 do 10^4, a poziva je najviše 3 * 10^4.
//!
//! Ovo je zadatak sa klasom: `SOLUTIONS` za svako rešenje daje funkciju
//! koja izvrši ceo spisak naredbi i vrati sve preglede.

// Kostur sa LeetCode-a ima samo `new()`, bez `Default`.
#![allow(clippy::new_without_default)]

pub mod collect_sort;
pub mod global_log;
pub mod heap_merge;
pub mod ready_feeds;

/// Jedna naredba posle konstruktora.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Op {
    Post(i32, i32),
    Feed(i32),
    Follow(i32, i32),
    Unfollow(i32, i32),
}

/// Izvrši sve naredbe i vrati rezultate svih pregleda, redom.
pub type Runner = fn(&[Op]) -> Vec<Vec<i32>>;

/// Isti kod za svako rešenje: strukture se zovu isto, a razlikuju se modulom.
macro_rules! runner {
    ($module:ident) => {
        |ops: &[Op]| -> Vec<Vec<i32>> {
            let mut twitter = $module::Twitter::new();
            let mut out = Vec::new();
            for &op in ops {
                match op {
                    Op::Post(user, tweet) => twitter.post_tweet(user, tweet),
                    Op::Feed(user) => out.push(twitter.get_news_feed(user)),
                    Op::Follow(a, b) => twitter.follow(a, b),
                    Op::Unfollow(a, b) => twitter.unfollow(a, b),
                }
            }
            out
        }
    };
}

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Runner); 4] = [
    ("collect_sort", runner!(collect_sort)),
    ("global_log", runner!(global_log)),
    ("heap_merge", runner!(heap_merge)),
    ("ready_feeds", runner!(ready_feeds)),
];

#[cfg(test)]
mod tests {
    use super::Op::*;
    use super::*;

    /// Prost oblik za poređenje: puna tabela ko koga prati i
    /// spisak svih objava, koji se čita od kraja.
    fn reference(ops: &[Op]) -> Vec<Vec<i32>> {
        let mut follows = vec![vec![false; 501]; 501];
        let mut log: Vec<(i32, i32)> = Vec::new();
        let mut out = Vec::new();
        for &op in ops {
            match op {
                Post(user, tweet) => log.push((user, tweet)),
                Follow(a, b) => follows[a as usize][b as usize] = true,
                Unfollow(a, b) => follows[a as usize][b as usize] = false,
                Feed(user) => {
                    let mut feed = Vec::new();
                    for &(author, tweet) in log.iter().rev() {
                        let seen = author == user || follows[user as usize][author as usize];
                        if seen {
                            feed.push(tweet);
                        }
                        if feed.len() == 10 {
                            break;
                        }
                    }
                    out.push(feed);
                }
            }
        }
        out
    }

    fn check(ops: &[Op]) -> Vec<Vec<i32>> {
        let expected = reference(ops);
        for (name, run) in SOLUTIONS {
            let got = run(ops);
            if ops.len() < 60 {
                assert_eq!(got, expected, "{name}: {ops:?}");
            } else {
                assert!(got == expected, "{name}");
            }
        }
        expected
    }

    #[test]
    fn leetcode_example() {
        let got = check(&[
            Post(1, 5),
            Feed(1),
            Follow(1, 2),
            Post(2, 6),
            Feed(1),
            Unfollow(1, 2),
            Feed(1),
        ]);
        assert_eq!(got, [vec![5], vec![6, 5], vec![5]]);
    }

    #[test]
    fn unknown_users_and_empty_feeds() {
        assert_eq!(check(&[Feed(1)]), [vec![]]);
        assert_eq!(check(&[Follow(1, 2), Feed(1), Feed(2)]), [vec![], vec![]]);
        // Otkazivanje nečega čega nema, sa i bez ijednog praćenog.
        let got = check(&[
            Unfollow(1, 2),
            Post(1, 7),
            Follow(1, 3),
            Unfollow(1, 2),
            Feed(1),
        ]);
        assert_eq!(got, [vec![7]]);
    }

    /// Praćenje sebe ne udvaja objave, a otkazivanje ih ne sakriva.
    #[test]
    fn following_yourself() {
        let got = check(&[
            Post(1, 7),
            Follow(1, 1),
            Post(1, 8),
            Feed(1),
            Unfollow(1, 1),
            Feed(1),
            Follow(2, 1),
            Follow(2, 1),
            Feed(2),
        ]);
        assert_eq!(got, [vec![8, 7], vec![8, 7], vec![8, 7]]);
    }

    /// Posle otkazivanja se vraćaju starije objave koje su bile istisnute.
    #[test]
    fn older_posts_come_back() {
        let mut ops = vec![Post(1, 100), Follow(1, 2)];
        ops.extend((0..12).map(|i| Post(2, i)));
        ops.extend([Feed(1), Unfollow(1, 2), Feed(1)]);
        let got = check(&ops);
        assert_eq!(got[0], [11, 10, 9, 8, 7, 6, 5, 4, 3, 2]);
        assert_eq!(got[1], [100]);
    }

    /// Pregled zavisi od toga koga korisnik prati sada, pa i objave
    /// nastale pre praćenja ulaze u njega.
    #[test]
    fn posts_from_before_following() {
        let got = check(&[Post(2, 1), Post(1, 2), Post(2, 3), Follow(1, 2), Feed(1)]);
        assert_eq!(got, [vec![3, 2, 1]]);
    }

    fn random_ops(state: &mut u64, users: usize, count: usize) -> Vec<Op> {
        let mut below = |limit: usize| {
            *state ^= *state << 13;
            *state ^= *state >> 7;
            *state ^= *state << 17;
            (*state >> 20) as usize % limit
        };
        let mut next = 0;
        (0..count)
            .map(|_| {
                let (a, b) = (1 + below(users) as i32, 1 + below(users) as i32);
                match below(8) {
                    0..=2 => {
                        next += 1;
                        Post(a, (next * 7_919) % 10_001)
                    }
                    3 | 4 => Feed(a),
                    5 | 6 => Follow(a, b),
                    _ => Unfollow(a, b),
                }
            })
            .collect()
    }

    #[test]
    fn random() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        for round in 0..1_000 {
            let users = 1 + round % 6;
            check(&random_ops(&mut state, users, 150));
        }
        for users in [20, 500] {
            check(&random_ops(&mut state, users, 5_000));
        }
    }

    /// Najviše što zadatak dozvoljava: 500 korisnika i 30.000 poziva.
    #[test]
    fn largest() {
        let mut ops: Vec<Op> = (2..=500).map(|b| Follow(1, b)).collect();
        ops.extend((0..10_001).map(|i| Post(1 + i % 500, i)));
        ops.extend((2..=500).map(|a| Follow(a, 1)));
        // Do 30.000: svaki treći je pregled, a ostali ponavljaju praćenje.
        while ops.len() < 30_000 {
            let user = 1 + ops.len() as i32 % 500;
            let feed = ops.len().is_multiple_of(3);
            ops.push(if feed { Feed(user) } else { Follow(user, 1) });
        }
        let got = check(&ops);
        assert!(got.iter().all(|feed| feed.len() == 10));
    }
}
