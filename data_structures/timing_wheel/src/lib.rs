//! Mnogo tajmera od kojih se većina otkaže, na četiri načina: gomila sa
//! označavanjem, uređen skup, jedan krug kanti i krugovi po ciframa.
//! Vreme je svuda ulaz: sat pomera onaj ko poziva `advance`.

// `if let` u `if let`: fajlovi se prevode i kao izdanje 2021, bez lanaca.
#![allow(clippy::collapsible_if)]

pub mod heap;
pub mod levels;
pub mod ordered;
pub mod wheel;

/// Zajednički oblik, za testove i merenje.
pub trait Timers {
    fn make(count: usize) -> Self;
    fn start(&mut self, id: usize, at: u64);
    fn stop(&mut self, id: usize);
    fn run_to(&mut self, to: u64, out: &mut Vec<usize>);
}

/// Koliko kanti ima jedan krug u merenju.
pub const BUCKETS: usize = 4_096;

macro_rules! timers {
    ($($name:ty: $make:expr),* $(,)?) => {$(
        impl Timers for $name {
            fn make(count: usize) -> Self {
                $make(count)
            }
            fn start(&mut self, id: usize, at: u64) {
                self.set(id, at);
            }
            fn stop(&mut self, id: usize) {
                self.cancel(id);
            }
            fn run_to(&mut self, to: u64, out: &mut Vec<usize>) {
                self.advance(to, out);
            }
        }
    )*};
}
timers!(
    heap::Heap: Self::new,
    ordered::Ordered: Self::new,
    wheel::Wheel: |count| Self::new(count, BUCKETS),
    levels::Levels<64>: Self::new,
    levels::Levels<10>: Self::new,
    levels::Levels<2>: Self::new,
);

#[cfg(test)]
mod tests {
    use super::Timers;
    use super::{heap::Heap, levels::Levels, ordered::Ordered, wheel::Wheel};

    struct Random(u64);

    impl Random {
        fn below(&mut self, n: u64) -> u64 {
            self.0 ^= self.0 << 13;
            self.0 ^= self.0 >> 7;
            self.0 ^= self.0 << 17;
            (self.0 >> 20) % n
        }
    }

    /// Merilo je prolaz kroz sve tajmere: ističe svaki čiji je trenutak
    /// prošao. Redosled mora da bude po vremenu, a među jednakima je slobodan.
    fn against_scan<T: Timers>(seed: u64, count: usize, far: u64, jump: u64) {
        let mut random = Random(seed);
        let (mut mine, mut plain) = (T::make(count), vec![None::<u64>; count]);
        let mut now = 0;
        for _ in 0..2_000 {
            let id = random.below(count as u64) as usize;
            match random.below(5) {
                0..3 => {
                    let at = now + 1 + random.below(far);
                    mine.start(id, at);
                    plain[id] = Some(at);
                }
                3 => {
                    mine.stop(id);
                    plain[id] = None;
                }
                _ => {
                    now += random.below(jump);
                    let mut out = Vec::new();
                    mine.run_to(now, &mut out);
                    let times: Vec<_> = out.iter().map(|&id| plain[id].unwrap()).collect();
                    assert!(times.is_sorted());
                    assert!(times.iter().all(|&at| at <= now));
                    // Niko nije izostavljen, i niko nije istekao dvaput.
                    for id in out {
                        assert!(plain[id].take().is_some());
                    }
                    assert!(plain.iter().flatten().all(|&at| at > now));
                }
            }
        }
    }

    #[test]
    fn same_as_scan() {
        for seed in 1..=15 {
            for count in [1, 3, 40, 300] {
                for (far, jump) in [(1, 3), (12, 5), (1_000, 40), (20_000, 9_000)] {
                    against_scan::<Heap>(seed, count, far, jump);
                    against_scan::<Ordered>(seed, count, far, jump);
                    against_scan::<Wheel>(seed, count, far, jump);
                    against_scan::<Levels<64>>(seed, count, far, jump);
                    against_scan::<Levels<10>>(seed, count, far, jump);
                    against_scan::<Levels<2>>(seed, count, far, jump);
                }
            }
        }
    }

    /// Nivoi nemaju granicu: i poslednji trenutak koji postoji ima kantu.
    #[test]
    fn any_distance() {
        fn run<const BASE: u64>() {
            let mut timers = Levels::<BASE>::new(3);
            let mut out = Vec::new();
            timers.set(0, u64::MAX);
            timers.set(1, 1 << 40);
            timers.advance((1 << 40) - 1, &mut out);
            timers.set(2, 1 << 40);
            assert_eq!(out, []);
            timers.advance(u64::MAX - 1, &mut out);
            out.sort_unstable();
            assert_eq!(out, [1, 2]);
            timers.advance(u64::MAX, &mut out);
            assert_eq!(out, [1, 2, 0]);
        }
        run::<64>();
        run::<10>();
        run::<2>();
    }

    /// Otkazani zapisi ostaju u gomili dok im ne prođe vreme.
    #[test]
    fn cancelled_stay_in_the_heap() {
        let (mut heap, mut out) = (Heap::new(1), Vec::new());
        // Jedna veza, novi zahtev svakog trenutka, istek posle 100.
        for now in 0..1_000 {
            heap.advance(now, &mut out);
            heap.set(0, now + 100);
        }
        assert_eq!(heap.records(), 100);
        heap.cancel(0);
        assert_eq!(heap.records(), 100);
        heap.advance(2_000, &mut out);
        assert_eq!((heap.records(), out.len()), (0, 0));
    }

    /// Trenutak koji je već prošao ističe na prvom sledećem koraku.
    #[test]
    fn already_late() {
        fn run<T: Timers>() {
            let (mut timers, mut out) = (T::make(1), Vec::new());
            timers.run_to(50, &mut out);
            timers.start(0, 20);
            timers.run_to(51, &mut out);
            assert_eq!(out, [0]);
        }
        run::<Heap>();
        run::<Ordered>();
        run::<Wheel>();
        run::<Levels<64>>();
    }

    /// Početni primer sa stranice: a..f su tajmeri 0..5.
    #[test]
    fn page_example() {
        fn run<T: Timers>(mut timers: T) -> Vec<(u64, Vec<usize>)> {
            let mut log = Vec::new();
            let step = |timers: &mut T, to, log: &mut Vec<_>| {
                let mut out = Vec::new();
                timers.run_to(to, &mut out);
                log.push((to, out));
            };
            timers.start(0, 4);
            timers.start(1, 37);
            timers.start(2, 34);
            timers.start(3, 124);
            timers.stop(0);
            step(&mut timers, 30, &mut log);
            timers.stop(1);
            timers.start(4, 38);
            step(&mut timers, 35, &mut log);
            timers.start(5, 120);
            timers.stop(4);
            step(&mut timers, 124, &mut log);
            log
        }
        let expected = [(30, vec![]), (35, vec![2]), (124, vec![5, 3])];
        assert_eq!(run(Heap::new(6)), expected);
        assert_eq!(run(Ordered::new(6)), expected);
        assert_eq!(run(Wheel::new(6, 10)), expected);
        assert_eq!(run(Levels::<10>::new(6)), expected);
    }
}
