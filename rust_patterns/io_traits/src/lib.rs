//! Read and Write instead of File: izveštaj sa zbirom, red po red. Ista
//! obrada sa putanjama, sa celim tekstom u memoriji, i nad bilo čim što
//! ume da da redove i primi bajtove.
//!
//! `File` sam ne ume `BufRead`; treba mu `BufReader`:
//!
//! ```compile_fail,E0277
//! use pat_io_traits::by_traits::report;
//! let input = std::fs::File::open("stavke.txt").unwrap();
//! report(input, Vec::new()).unwrap();
//! ```
//!
//! Predat `Vec` je predat. Ko hoće da ga pročita, daje `&mut`:
//!
//! ```compile_fail,E0382
//! use pat_io_traits::by_traits::report;
//! let out = Vec::new();
//! report(&b"hleb 120"[..], out).unwrap();
//! assert_eq!(out.len(), 16);
//! ```
//!
//! ```
//! use pat_io_traits::by_traits::report;
//! let mut out = Vec::new();
//! report(&b"hleb 120"[..], &mut out).unwrap();
//! assert_eq!(out.len(), 16);
//! ```
//!
//! Standardni ulaz i izlaz, spisak u memoriji i veza preko mreže ulaze
//! u isti potpis, i trait objekat takođe:
//!
//! ```no_run
//! use pat_io_traits::by_traits::report;
//! use std::io::{BufRead, BufReader, Cursor, Write, stdin, stdout};
//! use std::net::TcpStream;
//! report(stdin().lock(), stdout()).unwrap();
//! report(Cursor::new("hleb 120"), std::io::sink()).unwrap();
//! let mut net = TcpStream::connect("127.0.0.1:9").unwrap();
//! report(BufReader::new(net.try_clone().unwrap()), &mut net).unwrap();
//! let input: Box<dyn BufRead> = Box::new(std::io::empty());
//! let output: &mut dyn Write = &mut net;
//! report(input, output).unwrap();
//! ```

pub mod by_path;
pub mod by_text;
pub mod by_traits;

#[cfg(test)]
mod tests {
    use super::{by_path, by_text, by_traits};
    use std::io::{self, BufReader, BufWriter, ErrorKind, Read, Write};

    const INPUT: &str = "hleb 120\nmleko 95\nsir 480\n";
    const OUTPUT: &str = "hleb 120 -> 120\nmleko 95 -> 215\nsir 480 -> 695\n";

    /// Disk sa ograničenim mestom: primi šta stane, pa javi grešku.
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

    /// Početni primer: 40 bajtova mesta za izveštaj od 47.
    #[test]
    fn page_example() {
        assert_eq!(OUTPUT.len(), 47);

        // Kao u by_path: BufWriter bez flush, pa nestane.
        let mut full = disk(40);
        let mut output = BufWriter::new(&mut full);
        assert!(output.write_all(OUTPUT.as_bytes()).is_ok());
        assert_eq!(output.buffer().len(), 47);
        drop(output);
        assert_eq!(full.data, &OUTPUT.as_bytes()[..40]);

        // Tekst u memoriji: greška je kod pozivaoca.
        let (total, text) = by_text::report(INPUT).unwrap();
        assert_eq!((total, text.as_str()), (695, OUTPUT));
        let mut full = disk(40);
        let error = full.write_all(text.as_bytes()).unwrap_err();
        assert_eq!(error.kind(), ErrorKind::StorageFull);
        assert_eq!(full.data.len(), 40);

        // Isti disk, ista obrada, ali greška stigne.
        let mut full = disk(40);
        let output = BufWriter::new(&mut full);
        let error = by_traits::report(INPUT.as_bytes(), output).unwrap_err();
        assert_eq!(error.kind(), ErrorKind::StorageFull);
        assert_eq!(full.data.len(), 40);
    }

    #[test]
    fn enough_room() {
        let mut out = Vec::new();
        assert_eq!(by_traits::report(INPUT.as_bytes(), &mut out).unwrap(), 695);
        assert_eq!(out, OUTPUT.as_bytes());
        let output = BufWriter::new(disk(47));
        assert!(by_traits::report(INPUT.as_bytes(), output).is_ok());
    }

    /// Svaka veličina diska: greška se javlja tačno kad ne stane sve.
    #[test]
    fn every_disk_size() {
        for room in 0..60 {
            let mut d = disk(room);
            let got = by_traits::report(INPUT.as_bytes(), BufWriter::new(&mut d));
            assert_eq!(got.is_ok(), room >= OUTPUT.len());
            assert_eq!(d.data, &OUTPUT.as_bytes()[..room.min(OUTPUT.len())]);
        }
    }

    /// Prave putanje: ispravan rad traži disk, imena i čišćenje.
    #[test]
    fn path_version_needs_real_files() {
        let dir = std::env::temp_dir();
        let name = |s| format!("{}/pat_io_{}_{s}", dir.display(), std::process::id());
        let (input, output) = (name("in"), name("out"));
        std::fs::write(&input, INPUT).unwrap();
        assert_eq!(by_path::report(&input, &output).unwrap(), 695);
        assert_eq!(std::fs::read_to_string(&output).unwrap(), OUTPUT);

        // /dev/full na Linuxu odbija svaki upis, kao pun disk.
        #[cfg(target_os = "linux")]
        {
            // Nijedan bajt nije upisan, a funkcija javlja uspeh.
            assert_eq!(by_path::report(&input, "/dev/full").unwrap(), 695);
            let full = std::fs::File::create("/dev/full").unwrap();
            let output = BufWriter::new(full);
            let error = by_traits::report(INPUT.as_bytes(), output).unwrap_err();
            assert_eq!(error.kind(), ErrorKind::StorageFull);
        }
        std::fs::remove_file(input).unwrap();
        std::fs::remove_file(output).unwrap();
    }

    #[test]
    fn bad_line_is_an_error() {
        let bad = "hleb 120\nmleko\n";
        let error = by_traits::report(bad.as_bytes(), io::sink()).unwrap_err();
        assert_eq!(error.kind(), ErrorKind::InvalidData);
        assert!(by_text::report(bad).is_err());
    }

    /// Izvor koji daje po tri bajta, kao spora mreža.
    #[test]
    fn slow_source_gives_the_same() {
        struct Three<'a>(&'a [u8]);
        impl Read for Three<'_> {
            fn read(&mut self, buf: &mut [u8]) -> io::Result<usize> {
                let n = buf.len().min(3);
                self.0.read(&mut buf[..n])
            }
        }
        let mut out = Vec::new();
        let input = BufReader::new(Three(INPUT.as_bytes()));
        assert_eq!(by_traits::report(input, &mut out).unwrap(), 695);
        assert_eq!(out, OUTPUT.as_bytes());
    }

    /// Izvor koji pukne usred čitanja: greška stigne, zbir ne.
    #[test]
    fn source_that_breaks() {
        struct Broken;
        impl Read for Broken {
            fn read(&mut self, _: &mut [u8]) -> io::Result<usize> {
                Err(ErrorKind::ConnectionReset.into())
            }
        }
        let input = BufReader::new(INPUT.as_bytes().chain(Broken));
        let error = by_traits::report(input, io::sink()).unwrap_err();
        assert_eq!(error.kind(), ErrorKind::ConnectionReset);
    }
}
