//! CQRS: isti oblik podataka za izmenu i za ekran, poseban upit za ekran nad istim
//! tabelama, i posebna tabela za ekran koja kasni za upisom.

pub mod one_model;
pub mod queries;
pub mod read_table;

#[cfg(test)]
mod tests {
    use super::{one_model, queries, read_table};

    /// Stavka: broj porudžbine, komada, cena.
    type Item = (usize, u32, u32);
    type Seen = Vec<(String, u32, u32)>;

    /// Početni primer: tri porudžbine, i izmena „2: 2x500“.
    const NAMES: [&str; 3] = ["Ana", "Mira", "Ana"];
    const ITEMS: [Item; 5] = [
        (0, 2, 300),
        (0, 1, 150),
        (1, 3, 200),
        (2, 1, 900),
        (2, 4, 50),
    ];
    const NEW: Item = (1, 2, 500);

    /// Spisak posle izmene, i koliko je upita i redova za njega trebalo.
    fn one(names: &[&str], items: &[Item], new: Item) -> (bool, Seen, usize, usize) {
        use one_model::*;
        let line = |&(id, qty, price): &Item| (id, Line { qty, price });
        let mut db = Db {
            customers: names.iter().map(|n| n.to_string()).collect(),
            orders: (0..names.len()).collect(),
            lines: items.iter().map(line).collect(),
            ..Db::default()
        };
        let ok = add_line(&mut db, new.0, line(&new).1).is_ok();
        (db.queries, db.rows) = (0, 0);
        let screen = list(&mut db);
        (ok, screen, db.queries, db.rows)
    }

    fn two(names: &[&str], items: &[Item], new: Item) -> (bool, Seen, usize, usize) {
        use queries::*;
        let line = |&(id, qty, price): &Item| (id, Line { qty, price });
        let mut db = Db {
            customers: names.iter().map(|n| n.to_string()).collect(),
            orders: (0..names.len()).collect(),
            lines: items.iter().map(line).collect(),
            ..Db::default()
        };
        let ok = add_line(&mut db, new.0, line(&new).1).is_ok();
        (db.queries, db.rows) = (0, 0);
        let screen = list(&mut db);
        let screen = screen.into_iter().map(|r| (r.name, r.pieces, r.total));
        (ok, screen.collect(), db.queries, db.rows)
    }

    fn shop(names: &[&str], items: &[Item]) -> read_table::Shop {
        let mut shop = read_table::Shop::new(names);
        for &(id, qty, price) in items {
            shop.add(id, read_table::Line { qty, price }).unwrap();
        }
        shop.refresh();
        shop
    }

    fn plain(rows: Vec<read_table::Row>) -> Seen {
        rows.into_iter()
            .map(|r| (r.name, r.pieces, r.total))
            .collect()
    }

    #[test]
    fn page_example() {
        let want: Seen = [("Ana", 3, 750), ("Mira", 5, 1600), ("Ana", 5, 1100)]
            .map(|(name, pieces, total)| (name.to_string(), pieces, total))
            .to_vec();
        // Jedan spisak porudžbina, pa po dva upita za svaku; redova 3 + 3 + 6.
        assert_eq!(one(&NAMES, &ITEMS, NEW), (true, want.clone(), 7, 12));
        assert_eq!(two(&NAMES, &ITEMS, NEW), (true, want.clone(), 1, 3));

        let mut shop = shop(&NAMES, &ITEMS);
        let line = read_table::Line { qty: 2, price: 500 };
        let version = shop.add(1, line).unwrap();
        // Drugi još vide staro, a onaj ko je menjao vidi svoju izmenu.
        assert_eq!(plain(shop.list(0))[1], ("Mira".to_string(), 3, 600));
        assert_eq!(plain(shop.list(version)), want);
        shop.refresh();
        assert_eq!(plain(shop.list(0)), want);
    }

    #[test]
    fn refused_change_leaves_everything() {
        let too_many = (1, 8, 100);
        let (ok, screen, ..) = one(&NAMES, &ITEMS, too_many);
        assert!(!ok && screen[1].1 == 3);
        let (ok, screen, ..) = two(&NAMES, &ITEMS, too_many);
        assert!(!ok && screen[1].1 == 3);
        let mut shop = shop(&NAMES, &ITEMS);
        let line = read_table::Line { qty: 8, price: 100 };
        assert_eq!(shop.add(1, line), Err(read_table::TooMany));
        assert_eq!(shop.lines.len(), shop.applied);
    }

    #[test]
    fn all_agree() {
        let mut seed = 11u64;
        let mut next = |n: u64| {
            seed = seed * 48271 % 2147483647;
            seed % n
        };
        for _ in 0..2000 {
            let n = 1 + next(6) as usize;
            let names = &["Ana", "Mira", "Vuk", "Iva", "Ana", "Ive"][..n];
            let items: Vec<Item> = (0..n)
                .flat_map(|id| (0..1 + id % 3).map(move |k| (id, k)))
                .map(|(id, _)| (id, 1 + next(3) as u32, 1 + next(900) as u32))
                .collect();
            let new = (
                next(n as u64) as usize,
                1 + next(9) as u32,
                1 + next(900) as u32,
            );
            let (a, b) = (one(names, &items, new), two(names, &items, new));
            assert_eq!((a.0, &a.1), (b.0, &b.1));
            let lines = items.len() + usize::from(a.0);
            assert_eq!((a.2, a.3), (1 + 2 * n, 2 * n + lines));
            assert_eq!((b.2, b.3), (1, n));
            let mut shop = shop(names, &items);
            let line = read_table::Line {
                qty: new.1,
                price: new.2,
            };
            let seen = shop.add(new.0, line).unwrap_or(0);
            assert_eq!(plain(shop.list(seen)), a.1);
            shop.refresh();
            assert_eq!(plain(shop.list(0)), a.1);
        }
    }

    /// Zamka: odluka po tabeli koja kasni propusti 12 komada, a izvor je odbije.
    #[test]
    fn deciding_from_the_late_table_breaks_the_rule() {
        let mut shop = shop(&["Ana"], &[(0, 6, 10)]);
        let line = read_table::Line { qty: 3, price: 10 };
        shop.add(0, line).unwrap();
        let by_table = shop.table[0].pieces + line.qty <= read_table::MAX_PIECES;
        assert!(by_table);
        assert_eq!(shop.add(0, line), Err(read_table::TooMany));
        // Ko bi verovao tabeli, upisao bi i ovo.
        shop.lines.push((0, line));
        shop.refresh();
        assert_eq!(shop.table[0].pieces, 12);
    }
}
