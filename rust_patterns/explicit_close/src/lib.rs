//! Explicit close instead of Drop: arhiva kojoj se spisak fajlova
//! dopisuje na kraju. Upis u `drop`, metoda `close(&mut self)` sa
//! oznakom, i `finish(self)` koji troši arhivu i vraća `Result`.
//!
//! Posle `finish` arhive nema, pa se u nju ne može ni dodati:
//!
//! ```compile_fail,E0382
//! use pat_explicit_close::finish::Archive;
//! let mut archive = Archive::new(Vec::new());
//! archive.finish().unwrap();
//! archive.add("kasno", b"abc").unwrap();
//! ```
//!
//! Tip koji ima `Drop` ne može da izda svoje polje:
//!
//! ```compile_fail,E0509
//! struct Archive<W> { out: W }
//! impl<W> Drop for Archive<W> {
//!     fn drop(&mut self) {}
//! }
//! impl<W> Archive<W> {
//!     fn finish(self) -> W { self.out }
//! }
//! ```
//!
//! `must_use` hvata samo arhivu koja nije ni sačuvana:
//!
//! ```compile_fail
//! #![deny(unused_must_use)]
//! pat_explicit_close::finish::Archive::new(Vec::new());
//! ```
//!
//! Zaboravljen `finish` prolazi bez upozorenja:
//!
//! ```
//! #![deny(warnings)]
//! use pat_explicit_close::finish::Archive;
//! let mut archive = Archive::new(Vec::new());
//! archive.add("slika", b"abc").unwrap();
//! ```

pub mod by_ref;
pub mod finish;
pub mod in_drop;

#[cfg(test)]
mod tests {
    use super::{by_ref, finish, in_drop};
    use std::io::{self, BufWriter, ErrorKind, Write};
    use std::panic::{AssertUnwindSafe, catch_unwind};

    /// Primi šta stane, pa javi grešku.
    #[derive(Debug)]
    struct Disk {
        room: usize,
        data: Vec<u8>,
    }

    impl Write for Disk {
        fn write(&mut self, buf: &[u8]) -> io::Result<usize> {
            let n = buf.len().min(self.room - self.data.len());
            if n == 0 && !buf.is_empty() {
                return Err(ErrorKind::StorageFull.into());
            }
            self.data.extend_from_slice(&buf[..n]);
            Ok(n)
        }
        fn flush(&mut self) -> io::Result<()> {
            Ok(())
        }
    }

    fn disk(room: usize) -> Disk {
        let data = Vec::new();
        Disk { room, data }
    }

    const FILES: [(&str, &[u8]); 3] = [
        ("slika", &[1; 30]),
        ("pismo", &[2; 10]),
        ("tabela", &[3; 20]),
    ];

    /// Čitač: imena fajlova, ili ništa ako arhiva nije dovršena.
    fn read(bytes: &[u8]) -> Option<Vec<String>> {
        let body = bytes.strip_suffix(b"\n")?;
        let last = body.iter().rposition(|&b| b == b'\n').map_or(0, |i| i + 1);
        let count = std::str::from_utf8(&body[last..]).ok()?;
        let count: usize = count.strip_prefix("KRAJ ")?.parse().ok()?;
        let lines = body[..last].split(|&b| b == b'\n').rev().skip(1);
        let mut names: Vec<String> = lines
            .take(count)
            .map(|line| {
                // Pre prvog imena stoje podaci, koji ovde nisu slova.
                let text: Vec<u8> = line.iter().copied().filter(|b| *b >= b' ').collect();
                let text = String::from_utf8(text).unwrap();
                text.split(' ').next().unwrap().to_string()
            })
            .collect();
        names.reverse();
        Some(names)
    }

    #[test]
    fn page_example() {
        let mut d = disk(80);
        assert!(in_drop::backup(&FILES, &mut d).is_ok());
        assert_eq!((d.data.len(), read(&d.data)), (80, None));

        let mut d = disk(80);
        let error = by_ref::backup(&FILES, &mut d).unwrap_err();
        assert_eq!(error.kind(), ErrorKind::StorageFull);
        assert_eq!((d.data.len(), read(&d.data)), (80, None));

        let mut d = disk(80);
        let error = finish::backup(&FILES, &mut d).unwrap_err();
        assert_eq!(error.kind(), ErrorKind::StorageFull);
        assert_eq!((d.data.len(), read(&d.data)), (80, None));
    }

    /// Svaka veličina diska: ko sme da kaže `Ok`, i da li je to istina.
    #[test]
    fn every_disk_size() {
        for room in 0..120 {
            let (mut a, mut b, mut c) = (disk(room), disk(room), disk(room));
            let first = in_drop::backup(&FILES, &mut a).is_ok();
            // Drop prećuti baš grešku pri upisu spiska: od 60 do 94.
            assert_eq!(first, room >= 60);
            assert_eq!(by_ref::backup(&FILES, &mut b).is_ok(), room >= 95);
            assert_eq!(finish::backup(&FILES, &mut c).is_ok(), room >= 95);
            assert!(a.data == b.data && b.data == c.data);
            let names = read(&c.data);
            assert_eq!(names.is_some(), room >= 95);
            if let Some(names) = names {
                assert_eq!(names, ["slika", "pismo", "tabela"]);
            }
        }
    }

    /// Ispod je bafer: bez `flush` bi i `finish` rekao `Ok` prerano.
    #[test]
    fn buffer_below() {
        let error = finish::backup(&FILES, BufWriter::new(disk(80))).unwrap_err();
        assert_eq!(error.kind(), ErrorKind::StorageFull);
        assert!(in_drop::backup(&FILES, BufWriter::new(disk(0))).is_ok());
    }

    #[test]
    fn closed_archive_must_be_asked() {
        let mut out = Vec::new();
        let mut archive = by_ref::Archive::new(&mut out);
        archive.add("slika", &[1]).unwrap();
        archive.close().unwrap();
        // Prevodi se, i tek dok radi kaže da ne može.
        let error = archive.add("kasno", &[2]).unwrap_err();
        assert_eq!(error.to_string(), "arhiva je zatvorena");
        assert!(archive.close().is_ok());
        drop(archive);
        assert_eq!(out, b"\x01slika 1\nKRAJ 1\n");
    }

    /// Jedan upis ne uspe, a posle disk opet radi.
    struct Hiccup<'a> {
        calls: usize,
        out: &'a mut Vec<u8>,
    }

    impl Write for Hiccup<'_> {
        fn write(&mut self, buf: &[u8]) -> io::Result<usize> {
            self.calls += 1;
            if self.calls == 2 {
                return Err(ErrorKind::TimedOut.into());
            }
            self.out.write(buf)
        }
        fn flush(&mut self) -> io::Result<()> {
            Ok(())
        }
    }

    /// Posle greške `drop` ipak dopiše spisak, i nepotpuna arhiva liči
    /// na ispravnu. Bez `Drop` ostaje očigledno nedovršena.
    #[test]
    fn drop_seals_an_incomplete_archive() {
        let mut out = Vec::new();
        let error = by_ref::backup(
            &FILES,
            Hiccup {
                calls: 0,
                out: &mut out,
            },
        );
        assert!(error.is_err());
        assert_eq!(read(&out).unwrap(), ["slika"]);

        let mut out = Vec::new();
        let error = finish::backup(
            &FILES,
            Hiccup {
                calls: 0,
                out: &mut out,
            },
        );
        assert!(error.is_err());
        assert_eq!(read(&out), None);
    }

    /// Isto i kad posao padne usred rada.
    #[test]
    fn panic_in_the_middle() {
        let mut out = Vec::new();
        let result = catch_unwind(AssertUnwindSafe(|| {
            let mut archive = by_ref::Archive::new(&mut out);
            archive.add("slika", &[1; 30]).unwrap();
            panic!("usred posla");
        }));
        assert!(result.is_err());
        assert_eq!(read(&out).unwrap(), ["slika"]);

        let mut out = Vec::new();
        let result = catch_unwind(AssertUnwindSafe(|| {
            let mut archive = finish::Archive::new(&mut out);
            archive.add("slika", &[1; 30]).unwrap();
            panic!("usred posla");
        }));
        assert!(result.is_err());
        assert_eq!(read(&out), None);
    }

    /// `finish` vraća ono u šta se pisalo, pa posao može da se nastavi.
    #[test]
    fn finish_gives_the_writer_back() {
        let mut archive = finish::Archive::new(Vec::new());
        archive.add("a", b"xy").unwrap();
        assert_eq!(archive.finish().unwrap(), b"xya 2\nKRAJ 1\n");
    }

    /// Tip koji mora da ima i `Drop` i `finish`: polje ide kroz `Option`.
    #[test]
    fn drop_and_finish_together() {
        struct Both<'a> {
            out: Option<Vec<u8>>,
            log: &'a std::cell::Cell<&'static str>,
        }
        impl Both<'_> {
            fn finish(mut self) -> Vec<u8> {
                self.out.take().unwrap_or_default()
            }
        }
        impl Drop for Both<'_> {
            fn drop(&mut self) {
                let done = self.out.is_none();
                self.log.set(if done { "gotovo" } else { "ponisti" });
            }
        }
        let log = std::cell::Cell::new("");
        let out = Some(vec![1]);
        assert_eq!(Both { out, log: &log }.finish(), [1]);
        assert_eq!(log.get(), "gotovo");
        drop(Both {
            out: Some(vec![]),
            log: &log,
        });
        assert_eq!(log.get(), "ponisti");
    }

    /// `BufWriter::into_inner` je isti oblik: troši se i vraća `Result`.
    #[test]
    fn std_into_inner() {
        assert_eq!(BufWriter::new(vec![7]).into_inner().unwrap(), [7]);
        let mut full = BufWriter::new(disk(0));
        full.write_all(b"abc").unwrap();
        let error = full.into_inner().unwrap_err();
        assert_eq!(error.error().kind(), ErrorKind::StorageFull);
        // Greška vraća i sam bafer, zajedno sa neupisanim bajtovima.
        assert_eq!(error.into_inner().buffer(), b"abc");
    }
}
