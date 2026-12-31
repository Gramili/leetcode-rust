//! ControlFlow for early exit: kod kog foldera zbir veličina pređe granicu.
//! Zastavica koju petlje ne gledaju, `Err` koji nije greška, i `ControlFlow`.
//!
//! Upitnik nad `ControlFlow` ne radi u funkciji koja vraća `Result`:
//!
//! ```compile_fail,E0277
//! use std::ops::ControlFlow;
//! fn step(x: u32) -> ControlFlow<u32> {
//!     if x > 3 { ControlFlow::Break(x) } else { ControlFlow::Continue(()) }
//! }
//! fn run() -> Result<(), String> {
//!     step(5)?;
//!     Ok(())
//! }
//! ```
//!
//! Odbačen `ControlFlow` je upozorenje, ovde podignuto na grešku:
//!
//! ```compile_fail
//! #![deny(unused_must_use)]
//! use std::ops::ControlFlow;
//! fn step(x: u32) -> ControlFlow<u32> {
//!     if x > 3 { ControlFlow::Break(x) } else { ControlFlow::Continue(()) }
//! }
//! step(5);
//! ```

pub mod controlled;
pub mod with_error;
pub mod with_flag;

#[cfg(test)]
mod tests {
    use super::*;
    use controlled::Folder;
    use std::ops::ControlFlow::{self, Break, Continue};

    /// Folder iz spiska (dubina, ime, veličina), redom obilaska.
    type Row = (usize, String, u32);

    macro_rules! tree {
        ($module:ident, $rows:expr) => {{
            fn take(rows: &[Row], at: &mut usize) -> $module::Folder {
                let (depth, name, size) = rows[*at].clone();
                *at += 1;
                let mut children = Vec::new();
                while rows.get(*at).is_some_and(|row| row.0 > depth) {
                    children.push(take(rows, at));
                }
                $module::Folder {
                    name,
                    size,
                    children,
                }
            }
            take($rows, &mut 0)
        }};
    }

    fn rows(text: &str) -> Vec<Row> {
        text.split(", ")
            .map(|part| {
                let (name, size) = part.split_once(' ').unwrap();
                let depth = name.bytes().filter(|&b| b == b'-').count();
                let name = name.trim_start_matches('-').to_string();
                (depth, name, size.parse().unwrap())
            })
            .collect()
    }

    /// Odgovori tri rešenja, istim redom kao scene.
    fn answers(rows: &[Row], limit: u32) -> [Option<String>; 3] {
        let own = |name: Option<&str>| name.map(str::to_string);
        [
            own(with_flag::first_over(&tree!(with_flag, rows), limit)),
            own(with_error::first_over(&tree!(with_error, rows), limit)),
            own(controlled::first_over(&tree!(controlled, rows), limit)),
        ]
    }

    const HOME: &str = "home 5, -docs 10, --cv 20, -slike 30, --leto 25, -muzika 15";

    #[test]
    fn page_example() {
        let [flag, error, control] = answers(&rows(HOME), 60);
        assert_eq!(control.as_deref(), Some("slike"));
        assert_eq!(error, control);
        // Petlja u home je nastavila, pa je ime pregaženo.
        assert_eq!(flag.as_deref(), Some("muzika"));
    }

    #[test]
    fn edges() {
        // Tačno na granici još staje; jedan manje više ne.
        assert_eq!(answers(&rows(HOME), 105), [None, None, None]);
        assert!(
            answers(&rows(HOME), 104)
                .iter()
                .all(|a| a.as_deref() == Some("muzika"))
        );
        // Pređe se već u korenu.
        assert!(
            answers(&rows(HOME), 0)
                .iter()
                .all(|a| a.as_deref() == Some("home"))
        );
        assert_eq!(answers(&rows("home 0"), 0), [None, None, None]);
    }

    #[test]
    fn many_trees() {
        let mut seed = 1_u32;
        let mut next = |n: u32| {
            seed = seed.wrapping_mul(1_664_525).wrapping_add(1_013_904_223);
            (seed >> 16) % n
        };
        let mut wrong = 0;
        for _ in 0..2000 {
            let mut list: Vec<Row> = vec![(0, "f0".to_string(), next(40))];
            for i in 1..=next(9) {
                let depth = 1 + next(list.last().unwrap().0 as u32 + 1) as usize;
                list.push((depth, format!("f{i}"), next(40)));
            }
            let limit = next(150);
            let mut total = 0;
            let want = list.iter().find(|row| {
                total += row.2;
                total > limit
            });
            let want = want.map(|row| row.1.clone());
            let [flag, error, control] = answers(&list, limit);
            assert_eq!((&error, &control), (&want, &want));
            // Zastavica zna da li je pređeno, ali često ne zna gde.
            assert_eq!(flag.is_some(), want.is_some());
            wrong += u32::from(flag != want);
        }
        assert!(wrong > 300, "pogrešnih: {wrong}");
    }

    /// Obilazak koji ne zna zašto se staje: to odlučuje `visit`.
    fn visit_all<B>(
        folder: &Folder,
        visit: &mut impl FnMut(&Folder) -> ControlFlow<B>,
    ) -> ControlFlow<B> {
        visit(folder)?;
        folder
            .children
            .iter()
            .try_for_each(|child| visit_all(child, visit))
    }

    /// Slika „Struktura“: isti obilazak, tri različite odluke.
    #[test]
    fn one_walk_many_decisions() {
        let rows = rows(HOME);
        let root = tree!(controlled, &rows);
        let mut seen = Vec::new();
        let found = visit_all(&root, &mut |f| {
            seen.push(f.name.clone());
            if f.name == "cv" {
                Break(f.size)
            } else {
                Continue(())
            }
        });
        assert_eq!((found, seen.len()), (Break(20), 3));
        let mut total = 0;
        let over = visit_all(&root, &mut |f| {
            total += f.size;
            if total > 60 {
                Break(f.name.clone())
            } else {
                Continue(())
            }
        });
        assert_eq!(over, Break("slike".to_string()));
        // Ko nikad ne staje, za B uzima tip bez vrednosti.
        let mut count = 0;
        let all: ControlFlow<std::convert::Infallible> = visit_all(&root, &mut |_| {
            count += 1;
            Continue(())
        });
        assert_eq!((all, count), (Continue(()), 6));
    }

    /// Prekid i prava greška, svako u svom tipu.
    fn add_checked<'a>(
        folder: &'a Folder,
        before: u32,
        limit: u32,
        locked: &str,
    ) -> Result<ControlFlow<&'a str, u32>, String> {
        if folder.name == locked {
            return Err(format!("nema pristupa: {locked}"));
        }
        let mut total = before + folder.size;
        if total > limit {
            return Ok(Break(&folder.name));
        }
        for child in &folder.children {
            match add_checked(child, total, limit, locked)? {
                Continue(sum) => total = sum,
                stop => return Ok(stop),
            }
        }
        Ok(Continue(total))
    }

    /// Slika „Rešenje“: tri ishoda, i nijedan se ne meša sa drugim.
    #[test]
    fn errors_stay_errors() {
        let rows = rows(HOME);
        let root = tree!(controlled, &rows);
        assert_eq!(add_checked(&root, 0, 200, ""), Ok(Continue(105)));
        assert_eq!(add_checked(&root, 0, 60, "muzika"), Ok(Break("slike")));
        assert_eq!(
            add_checked(&root, 0, 60, "cv"),
            Err("nema pristupa: cv".to_string())
        );
    }

    /// Za običan niz ne treba ništa od ovoga: `find` već staje.
    #[test]
    fn flat_list() {
        let mut asked = 0;
        let found = [3, 8, 12, 9].iter().find(|&&x| {
            asked += 1;
            x > 5
        });
        assert_eq!((found, asked), (Some(&8), 2));
    }

    /// Isto kao za `find`: try_fold staje na prvom Break.
    #[test]
    fn try_fold_stops() {
        let mut asked = 0;
        let end = [3, 8, 12, 9].iter().try_fold(0, |sum, x| {
            asked += 1;
            if sum + x > 20 {
                Break(*x)
            } else {
                Continue(sum + x)
            }
        });
        assert_eq!((end, asked), (Break(12), 3));
        let none: [i32; 0] = [];
        let end = none.iter().try_fold(7, |_, x| Break::<i32, i32>(*x));
        assert_eq!(end, Continue(7));
    }
}
