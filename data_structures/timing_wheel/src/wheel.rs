//! Jedan krug: tajmer ide u kantu `at % k`, a kazaljka svakog trenutka
//! pređe na sledeću kantu.
//! set O(1), cancel O(1), advance O(1) po trenutku, uz ceo sadržaj kante.

#[derive(Clone, Copy)]
struct Timer {
    at: u64,
    /// Koji je po redu u svojoj kanti.
    index: usize,
}

pub struct Wheel {
    now: u64,
    buckets: Vec<Vec<usize>>,
    timers: Vec<Option<Timer>>,
}

impl Wheel {
    pub fn new(count: usize, buckets: usize) -> Self {
        Self {
            now: 0,
            buckets: vec![Vec::new(); buckets],
            timers: vec![None; count],
        }
    }

    /// Kanta zavisi samo od ostatka, pa u istoj stoje i bliski i daleki.
    fn bucket(&self, at: u64) -> usize {
        (at % self.buckets.len() as u64) as usize
    }

    /// Postavi tajmer da istekne u trenutku `at`, ili ga pomeri.
    pub fn set(&mut self, id: usize, at: u64) {
        self.cancel(id);
        // Trenutak koji je prošao ističe na prvom sledećem koraku.
        let at = at.max(self.now + 1);
        let bucket = self.bucket(at);
        let index = self.buckets[bucket].len();
        self.buckets[bucket].push(id);
        self.timers[id] = Some(Timer { at, index });
    }

    pub fn cancel(&mut self, id: usize) {
        let Some(Timer { at, index }) = self.timers[id].take() else {
            return;
        };
        let bucket = self.bucket(at);
        // Rupu popuni poslednji iz kante; red u kanti nije važan.
        self.buckets[bucket].swap_remove(index);
        if let Some(&moved) = self.buckets[bucket].get(index) {
            if let Some(timer) = &mut self.timers[moved] {
                timer.index = index;
            }
        }
    }

    /// Pomeri sat na `to`, i u `out` upiši sve što je isteklo.
    pub fn advance(&mut self, to: u64, out: &mut Vec<usize>) {
        while self.now < to {
            self.now += 1;
            let bucket = self.bucket(self.now);
            // Unazad, da `swap_remove` ne bi preskočio nikoga.
            for index in (0..self.buckets[bucket].len()).rev() {
                let id = self.buckets[bucket][index];
                // Ostali su iz kasnijih krugova i čekaju dalje.
                if self.timers[id].is_some_and(|t| t.at == self.now) {
                    self.cancel(id);
                    out.push(id);
                }
            }
        }
    }
}
