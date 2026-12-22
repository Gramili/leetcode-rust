//! Chain of Responsibility (GoF, Behavioral): zahtev prolazi kroz ključ,
//! kvotu i keš dok neko ne odgovori. Bez obrasca, sa karikama koje drže
//! sledeću, i kao niz funkcija.

pub mod branches;
pub mod handlers;
pub mod links;

#[cfg(test)]
mod tests {
    use super::{branches, handlers, links};
    use handlers::Handler;
    use std::{cell::Cell, rc::Rc};

    type Case = (&'static str, &'static str, u32);

    fn by_branches((path, key, used): Case) -> (u16, &'static str) {
        branches::handle(&branches::Request { path, key, used })
    }
    fn by_handlers((path, key, used): Case) -> (u16, &'static str) {
        handlers::chain().handle(&handlers::Request { path, key, used })
    }
    fn by_links((path, key, used): Case) -> (u16, &'static str) {
        links::handle(&links::links(), &links::Request { path, key, used })
    }

    /// Primer sa stranice: /izvoz bez kvote propusti drugi zahtev.
    #[test]
    fn page_example() {
        let cases = [
            ("/cene", "-", 0),
            ("/izvoz", "marko", 100),
            ("/cene", "ana", 7),
            ("/izvoz", "ana", 7),
        ];
        let good = [
            (401, "ključ"),
            (429, "kvota"),
            (200, "keš"),
            (200, "podaci"),
        ];
        assert_eq!(cases.map(by_handlers), good);
        assert_eq!(cases.map(by_links), good);
        assert_eq!(by_branches(cases[1]), (200, "podaci"));
    }

    /// Grane nepoznatu putanju odaju i onome ko nema ključ.
    #[test]
    fn unknown_path_without_key() {
        assert_eq!(by_branches(("/tajna", "-", 0)), (404, "putanja"));
        assert_eq!(by_links(("/tajna", "-", 0)), (401, "ključ"));
        assert_eq!(by_links(("/tajna", "ana", 0)), (404, "putanja"));
    }

    #[test]
    fn handlers_agree_with_links() {
        for path in ["/cene", "/izvoz", "/drugo"] {
            for key in ["ana", "marko", "-", ""] {
                for used in [0, 99, 100, 101, u32::MAX] {
                    let case = (path, key, used);
                    assert_eq!(by_handlers(case), by_links(case), "{case:?}");
                }
            }
        }
    }

    /// Zamka sa stranice: keš ispred ključa odgovara i bez ključa.
    #[test]
    fn cache_before_auth_leaks() {
        let wrong = vec![
            links::cache(vec!["/cene"]),
            links::auth(vec!["ana"]),
            links::routes(),
        ];
        let r = links::Request {
            path: "/cene",
            key: "-",
            used: 0,
        };
        assert_eq!(links::handle(&wrong, &r), (200, "keš"));
        let turned = handlers::Cache {
            paths: vec!["/cene"],
            next: handlers::chain(),
        };
        let r = handlers::Request {
            path: "/cene",
            key: "-",
            used: 0,
        };
        assert_eq!(turned.handle(&r), (200, "keš"));
    }

    /// Nova karika sa strane, i brojanje: posle odgovora se niko ne pita.
    #[test]
    fn foreign_link_and_short_circuit() {
        let asked = Rc::new(Cell::new(0));
        let seen = Rc::clone(&asked);
        let mut all = links::links();
        all.insert(
            1,
            Box::new(move |r| {
                seen.set(seen.get() + 1);
                (r.key == "marko").then_some((503, "održavanje"))
            }),
        );
        let ask = |key| {
            links::handle(
                &all,
                &links::Request {
                    path: "/izvoz",
                    key,
                    used: 0,
                },
            )
        };
        assert_eq!(ask("-"), (401, "ključ"));
        assert_eq!(asked.get(), 0);
        assert_eq!(ask("marko"), (503, "održavanje"));
        assert_eq!(ask("ana"), (200, "podaci"));
        assert_eq!(asked.get(), 2);
    }

    #[test]
    fn empty_list_still_answers() {
        let r = links::Request {
            path: "/cene",
            key: "ana",
            used: 0,
        };
        assert_eq!(links::handle(&[], &r), (404, "putanja"));
    }
}
