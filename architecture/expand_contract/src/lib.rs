//! Expand and contract: kolona menja ime dok program radi na dva servera.
//! Preimenovanje odjednom, gašenje pa preimenovanje, i dodavanje nove kolone
//! uz četiri izdanja programa.

pub mod expand;
pub mod rename;
pub mod stop;

#[cfg(test)]
mod tests {
    use super::{expand, rename, stop};
    use expand::Version::{self, V1, V2, V3, V4};
    use std::collections::BTreeMap;

    /// Upis novog broja, ili čitanje kad broja nema.
    type Request = (usize, Option<u32>);

    const ANA: usize = 0;
    const IVA: usize = 1;
    const START: [u32; 2] = [555, 777];
    /// Zahtevi iz početnog primera, dvaput u krug: osam ukupno.
    const PAGE: [Request; 4] = [(ANA, Some(61)), (ANA, Some(62)), (ANA, None), (IVA, None)];

    /// Šta su kupci dobili, i šta piše u tabeli.
    #[derive(Debug, Default, PartialEq)]
    struct Report {
        failed: Vec<usize>,
        stale: Vec<usize>,
        table: Vec<u32>,
    }

    /// Pamti poslednju prihvaćenu vrednost, pa prepoznaje zastarelo čitanje.
    struct Client {
        known: Vec<u32>,
        next: usize,
        report: Report,
    }

    impl Client {
        fn new() -> Self {
            Client {
                known: START.to_vec(),
                next: 0,
                report: Report::default(),
            }
        }

        /// Sledeći zahtev; parni idu na prvi server, a neparni na drugi.
        fn send<E>(
            &mut self,
            list: &[Request],
            serve: impl FnOnce(usize, Request) -> Result<u32, E>,
        ) {
            let at = self.next;
            let (who, value) = list[at % list.len()];
            self.next += 1;
            match (serve(at % 2, (who, value)), value) {
                (Err(_), _) => self.report.failed.push(at),
                (Ok(_), Some(v)) => self.known[who] = v,
                (Ok(got), None) if got != self.known[who] => self.report.stale.push(at),
                _ => {}
            }
        }
    }

    fn renamed(list: &[Request]) -> Report {
        use rename::Version::{New, Old};
        let columns = BTreeMap::from([("phone", START.to_vec())]);
        let (mut db, mut client) = (rename::Table { columns }, Client::new());
        for (step, servers) in [[Old, Old], [New, Old], [New, Old], [New, New]]
            .iter()
            .enumerate()
        {
            if step == 2 {
                db.rename("phone", "contact");
            }
            for _ in 0..2 {
                client.send(list, |s, (who, value)| match value {
                    Some(v) => servers[s].write(&mut db, who, v).map(|()| v),
                    None => servers[s].read(&mut db, who),
                });
            }
        }
        client.report.table = db.columns["contact"].clone();
        client.report
    }

    fn stopped(list: &[Request]) -> Report {
        let db = stop::Table {
            column: "phone",
            values: START.to_vec(),
        };
        let (mut shop, mut client) = (stop::Shop { db, open: true }, Client::new());
        for step in 0..4 {
            match step {
                1 => shop.stop(),
                2 => shop.rename("contact"),
                3 => shop.start(),
                _ => {}
            }
            for _ in 0..2 {
                client.send(list, |_, (who, value)| match value {
                    Some(v) => shop.write(who, v).map(|()| v),
                    None => shop.read(who),
                });
            }
        }
        assert_eq!(shop.db.column, "contact");
        client.report.table = shop.db.values;
        client.report
    }

    fn empty_table() -> expand::Table {
        let phones = START.iter().copied().map(Some).collect();
        expand::Table {
            columns: BTreeMap::from([("phone", phones)]),
            customers: START.len(),
        }
    }

    /// Dva zahteva dok rade zadata dva izdanja.
    fn serve(db: &mut expand::Table, client: &mut Client, list: &[Request], on: [Version; 2]) {
        for _ in 0..2 {
            client.send(list, |s, (who, value)| match value {
                Some(v) => on[s].write(db, who, v).map(|()| v),
                None => on[s].read(db, who),
            });
        }
    }

    fn expanded(list: &[Request]) -> Report {
        let (mut db, mut client) = (empty_table(), Client::new());
        db.expand();
        serve(&mut db, &mut client, list, [V2, V1]);
        assert_eq!(db.backfill(), Ok(()));
        serve(&mut db, &mut client, list, [V3, V2]);
        serve(&mut db, &mut client, list, [V4, V3]);
        db.contract();
        serve(&mut db, &mut client, list, [V4, V4]);
        client.report.table = db.columns["contact"]
            .iter()
            .map(|v| v.unwrap_or(0))
            .collect();
        client.report
    }

    fn report(failed: &[usize], table: [u32; 2]) -> Report {
        Report {
            failed: failed.to_vec(),
            stale: vec![],
            table: table.to_vec(),
        }
    }

    #[test]
    fn page_example() {
        assert_eq!(renamed(&PAGE), report(&[2, 5], [61, 777]));
        assert_eq!(stopped(&PAGE), report(&[2, 3, 4, 5], [62, 777]));
        assert_eq!(expanded(&PAGE), report(&[], [62, 777]));
    }

    /// Svi nizovi od četiri zahteva nad šest mogućih: širenje nikad ne
    /// odbije zahtev i nikad ne vrati staru vrednost.
    #[test]
    fn every_short_list_of_requests() {
        let kinds = [
            (ANA, None),
            (IVA, None),
            (ANA, Some(61)),
            (ANA, Some(62)),
            (IVA, Some(71)),
            (IVA, Some(72)),
        ];
        for code in 0..kinds.len().pow(4) {
            let list = [0, 1, 2, 3].map(|p| kinds[code / kinds.len().pow(p) % kinds.len()]);
            let good = expanded(&list);
            assert!(good.failed.is_empty() && good.stale.is_empty(), "{list:?}");
            assert_eq!(renamed(&list).failed, [2, 5]);
            assert_eq!(stopped(&list).failed, [2, 3, 4, 5]);
        }
    }

    /// Prepis samo praznih redova preskoči Anu: V2 je upisao oba broja, a
    /// V1 posle toga samo stari.
    #[test]
    fn backfill_of_empty_rows_is_not_enough() {
        let mut db = empty_table();
        db.expand();
        assert_eq!(V2.write(&mut db, ANA, 61), Ok(()));
        assert_eq!(V1.write(&mut db, ANA, 62), Ok(()));
        let phones = db.columns["phone"].clone();
        let mut only_empty = db.columns["contact"].clone();
        for (new, old) in only_empty.iter_mut().zip(&phones) {
            *new = new.or(*old);
        }
        assert_eq!(only_empty, [Some(61), Some(777)]);
        assert_eq!(db.backfill(), Ok(()));
        assert_eq!(db.columns["contact"], [Some(62), Some(777)]);
    }

    /// Koja dva izdanja smeju da rade zajedno, kad postoje obe kolone i
    /// prepisane su: ono što jedno upiše, drugo mora da pročita.
    #[test]
    fn only_neighbours_may_overlap() {
        let sees = |writer: Version, reader: Version| {
            let mut db = empty_table();
            db.expand();
            assert_eq!(db.backfill(), Ok(()));
            assert_eq!(writer.write(&mut db, ANA, 61), Ok(()));
            reader.read(&mut db, ANA) == Ok(61)
        };
        let all = [V1, V2, V3, V4];
        for (i, a) in all.into_iter().enumerate() {
            for (j, b) in all.into_iter().enumerate() {
                let together = sees(a, b) && sees(b, a);
                assert_eq!(together, i.abs_diff(j) <= 1, "{a:?} {b:?}");
            }
        }
    }

    /// Prerano sužavanje: V3 još piše u staru kolonu.
    #[test]
    fn contracting_too_early() {
        let mut db = empty_table();
        db.expand();
        assert_eq!(V3.read(&mut db, IVA), Err(expand::Fault::Empty));
        assert_eq!(db.backfill(), Ok(()));
        db.contract();
        assert_eq!(V3.read(&mut db, IVA), Ok(777));
        let missing = Err(expand::Fault::NoColumn("phone"));
        assert_eq!(V3.write(&mut db, IVA, 71), missing);
        assert_eq!(V4.write(&mut db, IVA, 71), Ok(()));
    }
}
