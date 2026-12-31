//! Reuse the read buffer: brojanje redova koji počinju sa ERR. Nov `String`
//! po redu, jedan koji se prazni, jedan koji se zaboravi isprazniti, i ceo
//! ulaz odjednom.
//!
//! Red pozajmljen iz bafera ne sme da dočeka sledeće pražnjenje:
//!
//! ```compile_fail,E0502
//! use std::io::BufRead;
//! let mut log = &b"ERR disk\nOK\n"[..];
//! let mut line = String::new();
//! let mut first = "";
//! while log.read_line(&mut line).unwrap() > 0 {
//!     if first.is_empty() {
//!         first = line.trim_end();
//!     }
//!     line.clear();
//! }
//! println!("{first}");
//! ```

pub mod by_lines;
pub mod no_clear;
pub mod reused;
pub mod whole;

#[cfg(test)]
mod tests {
    use super::*;
    use std::alloc::{GlobalAlloc, Layout, System};
    use std::cell::Cell;
    use std::io::{self, BufRead, BufReader, Read};

    thread_local! { static ASKED: Cell<usize> = const { Cell::new(0) }; }

    /// Broji zahteve, za svaku nit posebno. `realloc` nije napisan, pa
    /// podrazumevani poziva `alloc`, i svako preseljenje se broji.
    struct Counting;

    // SAFETY: sve radi System; ovde se samo broji.
    unsafe impl GlobalAlloc for Counting {
        unsafe fn alloc(&self, layout: Layout) -> *mut u8 {
            let _ = ASKED.try_with(|a| a.set(a.get() + 1));
            // SAFETY: isti uslovi kao za ovu funkciju.
            unsafe { System.alloc(layout) }
        }
        unsafe fn dealloc(&self, ptr: *mut u8, layout: Layout) {
            // SAFETY: isti uslovi kao za ovu funkciju.
            unsafe { System.dealloc(ptr, layout) }
        }
    }

    #[global_allocator]
    static COUNTING: Counting = Counting;

    /// Rezultat, i koliko je puta tražena memorija dok je nastajao.
    fn asked<T>(work: impl FnOnce() -> T) -> (T, usize) {
        let before = ASKED.get();
        let made = work();
        (made, ASKED.get() - before)
    }

    /// Kapacitet sa slike posle dopisivanja, i da li se tražila memorija.
    fn grown(cap: usize, need: usize) -> (usize, usize) {
        if need > cap {
            (need.max(2 * cap).max(8), 1)
        } else {
            (cap, 0)
        }
    }

    const LOGS: [&str; 5] = [
        "ERR disk\nOK\nOK\nERR mreza\nOK\n",
        "OK\nERR disk\nOK\nERR vrata\n",
        "OK\nERR\nERR disk pun\n",
        "OK 1\nOK 2\nERR 3\n",
        "ERR",
    ];

    #[test]
    fn page_example() {
        let log = LOGS[0].as_bytes();
        assert_eq!(by_lines::errors(log).unwrap(), 2);
        assert_eq!(reused::errors(log).unwrap(), 2);
        assert_eq!(whole::errors(log).unwrap(), 2);
        // Bez pražnjenja početak ostaje ERR disk, pa se broji svaki red.
        assert_eq!(no_clear::errors(log).unwrap(), 5);
        // A kad je prvi red ispravan, ne vidi se nijedna greška.
        let log = LOGS[1].as_bytes();
        assert_eq!(reused::errors(log).unwrap(), 2);
        assert_eq!(no_clear::errors(log).unwrap(), 0);
    }

    /// Brojač sa slike, za sve četiri funkcije i sve primere.
    #[test]
    fn requests_on_the_picture() {
        for log in LOGS {
            let (mut cap, mut times) = (0, 0);
            let (mut all, mut all_times, mut len) = (0, 0, 0);
            for line in log.split_inclusive('\n') {
                let (next, more) = grown(cap, line.len());
                (cap, times) = (next, times + more);
                len += line.len();
                let (next, more) = grown(all, len);
                (all, all_times) = (next, all_times + more);
            }
            let (n, log) = (log.lines().count(), log.as_bytes());
            assert_eq!(asked(|| by_lines::errors(log)).1, n);
            assert_eq!(asked(|| reused::errors(log)).1, times);
            assert_eq!(asked(|| no_clear::errors(log)).1, all_times);
            assert_eq!(asked(|| whole::errors(log)).1, 1);
        }
    }

    /// Kapaciteti sa slike: nov String po redu, i jedan koji ostaje.
    #[test]
    fn capacities_on_the_picture() {
        for log in LOGS {
            for (line, text) in log.as_bytes().lines().zip(log.split_inclusive('\n')) {
                assert_eq!(line.unwrap().capacity(), text.len().max(8));
            }
            let (mut source, mut line, mut cap) = (log.as_bytes(), String::new(), 0);
            for text in log.split_inclusive('\n') {
                line.clear();
                assert_eq!(line.capacity(), cap);
                source.read_line(&mut line).unwrap();
                cap = grown(cap, text.len()).0;
                assert_eq!((line.as_str(), line.capacity()), (text, cap));
            }
            let mut text = String::new();
            log.as_bytes().read_to_string(&mut text).unwrap();
            assert_eq!(text.capacity(), log.len().max(8));
        }
    }

    /// Hiljadu redova kroz BufReader: jedan bafer prema hiljadu tekstova.
    #[test]
    fn thousand_lines() {
        let log = "OK sve je u redu\n".repeat(1000);
        let count = |work: &dyn Fn(BufReader<&[u8]>) -> io::Result<usize>| {
            let source = BufReader::new(log.as_bytes());
            asked(|| work(source).unwrap()).1
        };
        assert!(count(&|s| by_lines::errors(s)) >= 1000);
        assert!(count(&|s| reused::errors(s)) <= 3);
        assert!(count(&|s| whole::errors(s)) <= 20);
    }

    /// `lines` skida i `\r\n`, a `read_line` ostavlja kraj reda u tekstu.
    #[test]
    fn line_endings() {
        let mut log = &b"OK\r\nERR"[..];
        let lines: Vec<String> = log.lines().map(Result::unwrap).collect();
        assert_eq!(lines, ["OK", "ERR"]);
        let mut line = String::new();
        assert_eq!(log.read_line(&mut line).unwrap(), 4);
        assert_eq!(line, "OK\r\n");
        assert_eq!(line.trim_end(), "OK");
        // Prazan red ima jedan bajt, pa se ne meša sa krajem ulaza.
        let mut log = &b"\n"[..];
        line.clear();
        assert_eq!(log.read_line(&mut line).unwrap(), 1);
        assert_eq!(log.read_line(&mut line).unwrap(), 0);
    }

    /// Bajtovi koji nisu UTF-8: greška, a `read_until` ih prima.
    #[test]
    fn broken_utf8() {
        let log = &b"OK\nERR \xff\nERR\n"[..];
        for errors in [by_lines::errors, reused::errors, whole::errors] {
            let kind = errors(log).unwrap_err().kind();
            assert_eq!(kind, io::ErrorKind::InvalidData);
        }
        let (mut source, mut line, mut count) = (log, Vec::new(), 0);
        while source.read_until(b'\n', &mut line).unwrap() > 0 {
            count += usize::from(line.starts_with(b"ERR"));
            line.clear();
        }
        assert_eq!(count, 2);
    }

    /// Brojevi sa slike „Rešenje“: dugačak red ostavi veliki bafer.
    #[test]
    fn long_line_stays() {
        let mut line = String::new();
        let mut caps = Vec::new();
        for n in [40, 60, 5000, 50] {
            let text = "x".repeat(n) + "\n";
            line.clear();
            text.as_bytes().read_line(&mut line).unwrap();
            caps.push(line.capacity());
        }
        assert_eq!(caps, [41, 82, 5001, 5001]);
        line.clear();
        line.shrink_to(256);
        assert_eq!(line.capacity(), 256);
    }

    /// Slika „Struktura“: `continue` preskoči pražnjenje na kraju kruga.
    #[test]
    fn continue_skips_clear() {
        let (mut log, mut line, mut errors) = (&b"#\nERR\n"[..], String::new(), 0);
        while log.read_line(&mut line).unwrap() > 0 {
            if line.starts_with('#') {
                continue;
            }
            errors += usize::from(line.starts_with("ERR"));
            line.clear();
        }
        // Red ERR je dopisan iza #, pa ni on nije prošao dalje.
        assert_eq!((errors, line.as_str()), (0, "#\nERR\n"));
    }

    #[test]
    fn many_logs_agree() {
        for seed in 0..200_usize {
            let log: String = (0..seed % 23)
                .map(|i| ["OK\n", "ERR x\n", "\n", "ERROR\r\n"][(seed * 7 + i * i) % 4])
                .collect();
            let want = by_lines::errors(log.as_bytes()).unwrap();
            assert_eq!(reused::errors(log.as_bytes()).unwrap(), want);
            assert_eq!(whole::errors(log.as_bytes()).unwrap(), want);
        }
    }
}
