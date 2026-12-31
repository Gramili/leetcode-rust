//! Thread stacks: ista rekurzija u glavnoj niti i u niti čiji je stack
//! četiri puta manji.

pub mod bigger_stack;
pub mod main_thread;
pub mod spawned;
pub mod split_work;

#[cfg(test)]
mod tests {
    use super::*;
    use std::process::{Command, Output};
    use std::thread;

    const MIB: usize = 1024 * 1024;

    /// Pušta jedan posao u posebnom procesu, jer pad ruši ceo program.
    /// `min` je `RUST_MIN_STACK`, ako je zadat.
    #[cfg(debug_assertions)]
    fn child(job: &str, min: Option<usize>) -> Output {
        let mut command = Command::new(std::env::current_exe().unwrap());
        command
            .args(["--exact", "tests::child_job", "--nocapture"])
            .env("THREAD_STACKS_JOB", job)
            .env_remove("RUST_MIN_STACK");
        if let Some(bytes) = min {
            command.env("RUST_MIN_STACK", bytes.to_string());
        }
        command.output().unwrap()
    }

    /// Bez promenljive okruženja ne radi ništa.
    #[test]
    fn child_job() {
        match std::env::var("THREAD_STACKS_JOB").as_deref() {
            Ok("spawned") => assert_eq!(spawned::run(3), 3072),
            Ok("named") => {
                let builder = thread::Builder::new().name("radnik".into());
                let other = builder.spawn(|| main_thread::run(3)).unwrap();
                println!("join: {:?}", other.join());
            }
            _ => {}
        }
    }

    /// Glavna nit ima 8 MiB (Linux, `ulimit -s`). Test radi u niti sa
    /// manje, pa se ovde ta veličina zadaje.
    #[test]
    fn page_example() {
        for mib in 3..=5 {
            let like_main = thread::Builder::new().stack_size(8 * MIB);
            let other = like_main.spawn(move || main_thread::run(mib));
            assert_eq!(other.unwrap().join().unwrap(), mib * 1024);
            assert_eq!(bigger_stack::run(mib), mib * 1024);
            assert_eq!(split_work::run(mib), mib * 1024);
        }
    }

    #[cfg(debug_assertions)]
    #[test]
    fn two_mib_are_not_enough() {
        for (job, name) in [("spawned", "thread '"), ("named", "'radnik'")] {
            let out = child(job, None);
            let text = String::from_utf8_lossy(&out.stderr).into_owned();
            assert!(!out.status.success(), "{job}");
            assert!(text.contains("has overflowed its stack"), "{text}");
            assert!(text.contains(name), "{text}");
            // join nikad ne dobije Err: prekinut je ceo proces.
            let printed = String::from_utf8_lossy(&out.stdout).into_owned();
            assert!(!printed.contains("join:"), "{printed}");
        }
    }

    /// Ista funkcija prođe kad se podrazumevana veličina poveća spolja.
    #[cfg(debug_assertions)]
    #[test]
    fn the_environment_changes_the_default() {
        let out = child("spawned", Some(8 * MIB));
        assert!(out.status.success(), "{out:?}");
        // Builder::stack_size ima prednost; bez njega važi spoljna.
        assert!(!child("spawned", Some(MIB)).status.success());
    }

    /// Jedan nivo u neoptimizovanom programu: 1024 bajta bafera i još
    /// nešto preko. Zato n MiB sa slike znači „bar n“.
    #[cfg(debug_assertions)]
    #[test]
    fn one_level_is_a_bit_over_a_kib() {
        fn depth(level: usize, top: usize) -> usize {
            let buf = [1u8; 1024];
            let here = std::ptr::from_ref(&buf) as usize;
            if level == 0 {
                return top - here;
            }
            let below = depth(level - 1, top.max(here));
            below + usize::from(buf[level % 1024]) - 1
        }
        let per_level = depth(100, 0) / 100;
        assert!((1024..1280).contains(&per_level), "{per_level}");
        // Najveći ulaz na stranici i tada staje u 8 MiB.
        assert!(5 * 1024 * per_level < 8 * MIB);
    }

    /// Nemoguć zahtev je običan Err, a ne pad.
    #[test]
    fn too_big_is_an_error() {
        let builder = thread::Builder::new().stack_size(1 << 46);
        assert!(builder.spawn(|| 1).is_err());
        // Premali se poveća na najmanje dozvoljeno.
        let builder = thread::Builder::new().stack_size(0);
        assert_eq!(builder.spawn(|| 1).unwrap().join().unwrap(), 1);
    }

    /// Vec ručki na slici ima tačno onoliko mesta koliko i niti.
    #[test]
    fn handles_fill_the_vec() {
        for n in 3..=5 {
            let v: Vec<_> = (0..n).map(|_| thread::spawn(|| 1)).collect();
            assert_eq!((v.len(), v.capacity()), (n, n));
            assert_eq!(v.into_iter().map(|w| w.join().unwrap()).sum::<usize>(), n);
        }
    }

    /// Stack od 256 MiB zauzme adrese, a ne i toliko RAM-a.
    #[cfg(target_os = "linux")]
    #[test]
    fn a_big_stack_is_only_reserved() {
        fn kib(field: &str) -> usize {
            let status = std::fs::read_to_string("/proc/self/status").unwrap();
            let line = status.lines().find(|l| l.starts_with(field)).unwrap();
            line.split_whitespace().nth(1).unwrap().parse().unwrap()
        }
        let before = kib("VmRSS:");
        let builder = thread::Builder::new().stack_size(256 * MIB);
        let other = builder.spawn(|| (kib("VmSize:"), kib("VmRSS:")));
        let (reserved, used) = other.unwrap().join().unwrap();
        assert!(reserved > 256 * 1024, "{reserved}");
        // Ostali testovi u isto vreme troše najviše nekoliko desetina MiB.
        assert!(used.saturating_sub(before) < 128 * 1024, "{used}");
    }
}
