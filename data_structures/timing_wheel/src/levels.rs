//! Krugovi po ciframa: tajmer stoji na nivou najviše cifre po kojoj se
//! njegov trenutak razlikuje od sadašnjeg, u kanti te cifre.
//! set O(1), cancel O(1), a tajmer se do isteka premesti najviše jednom po
//! nivou.

/// Nema kante, odnosno nema sledećeg ni prethodnog.
const NONE: u32 = u32::MAX;

#[derive(Clone, Copy)]
struct Timer {
    at: u64,
    bucket: u32,
    /// Susedi u istoj kanti, da se iz nje izađe bez traženja.
    next: u32,
    prev: u32,
}

/// `BASE` je broj kanti na nivou, najviše 64.
pub struct Levels<const BASE: u64> {
    now: u64,
    /// Pre ovog trenutka nijedna kanta ne dolazi na red.
    wake: u64,
    /// Prvi tajmer u svakoj kanti: `BASE` za jedinice, pa `BASE` za
    /// sledeću cifru, i tako dalje.
    heads: Vec<u32>,
    /// Po jedan broj za nivo: bit kaže da kanta nije prazna.
    busy: Vec<u64>,
    timers: Vec<Timer>,
}

impl<const BASE: u64> Levels<BASE> {
    pub fn new(count: usize) -> Self {
        // Toliko cifara ima najveći trenutak, pa nema granice unapred.
        let levels = u64::MAX.ilog(BASE) as usize + 1;
        let idle = Timer {
            at: 0,
            bucket: NONE,
            next: NONE,
            prev: NONE,
        };
        Self {
            now: 0,
            wake: u64::MAX,
            heads: vec![NONE; levels * BASE as usize],
            busy: vec![0; levels],
            timers: vec![idle; count],
        }
    }

    /// Postavi tajmer da istekne u trenutku `at`, ili ga pomeri.
    pub fn set(&mut self, id: usize, at: u64) {
        self.cancel(id);
        // Trenutak koji je prošao ističe na prvom sledećem koraku.
        self.place(id as u32, at.max(self.now + 1));
    }

    fn place(&mut self, id: u32, at: u64) {
        // Cifre se skidaju zdesna, dok ono što ostane ne bude isto.
        let (mut level, mut width) = (0, 1);
        let (mut mine, mut clock) = (at, self.now);
        while mine / BASE != clock / BASE {
            level += 1;
            width *= BASE;
            mine /= BASE;
            clock /= BASE;
        }
        let digit = mine % BASE;
        let bucket = (level as u64 * BASE + digit) as u32;
        self.busy[level] |= 1 << digit;
        // Nov tajmer staje na početak spiska te kante.
        let next = std::mem::replace(&mut self.heads[bucket as usize], id);
        if next != NONE {
            self.timers[next as usize].prev = id;
        }
        let prev = NONE;
        self.timers[id as usize] = Timer {
            at,
            bucket,
            next,
            prev,
        };
        // Kanta se otvara čim sat dobije tu cifru, sa nulama iza nje.
        self.wake = self.wake.min(mine * width);
    }

    pub fn cancel(&mut self, id: usize) {
        let Timer {
            bucket, next, prev, ..
        } = self.timers[id];
        if bucket == NONE {
            return;
        }
        self.timers[id].bucket = NONE;
        // Susedi se povežu preko njega; ostale niko ne dira.
        if next != NONE {
            self.timers[next as usize].prev = prev;
        }
        if prev != NONE {
            self.timers[prev as usize].next = next;
            return;
        }
        self.heads[bucket as usize] = next;
        if next == NONE {
            let bucket = u64::from(bucket);
            self.busy[(bucket / BASE) as usize] &= !(1 << (bucket % BASE));
        }
    }

    /// Pomeri sat na `to`, i u `out` upiši sve što je isteklo.
    pub fn advance(&mut self, to: u64, out: &mut Vec<usize>) {
        while self.wake <= to {
            // Najniži nivo koji nije prazan uvek dolazi prvi na red.
            let Some(level) = self.busy.iter().position(|b| *b != 0) else {
                self.wake = u64::MAX;
                break;
            };
            let digit = self.busy[level].trailing_zeros() as u64;
            let width = BASE.pow(level as u32);
            // Sadašnji trenutak, sa tom cifrom i nulama iza nje.
            let clock = self.now / width;
            self.wake = (clock - clock % BASE + digit) * width;
            if self.wake <= to {
                self.now = self.wake;
                self.open(level, digit, out);
            }
        }
        self.now = self.now.max(to);
    }

    /// Isprazni kantu na koju je sat stigao.
    fn open(&mut self, level: usize, digit: u64, out: &mut Vec<usize>) {
        let bucket = level * BASE as usize + digit as usize;
        let mut id = std::mem::replace(&mut self.heads[bucket], NONE);
        self.busy[level] &= !(1 << digit);
        while id != NONE {
            let Timer { at, next, .. } = self.timers[id as usize];
            self.timers[id as usize].bucket = NONE;
            if at > self.now {
                // Još nije vreme: ide bar jedan nivo niže.
                self.place(id, at);
            } else {
                out.push(id as usize);
            }
            id = next;
        }
    }
}
