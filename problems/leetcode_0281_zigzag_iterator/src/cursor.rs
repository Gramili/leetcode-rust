//! Dva broja, krug i niz koji je na redu; potrošeni nizovi se preskaču.
//! Jedan next O(k) u najgorem slučaju, ukupno O(k · n); memorija O(1).

pub struct ZigzagIterator {
    lists: Vec<Vec<i32>>,
    // Sledeći broj je lists[turn][round], dok god left nije nula.
    turn: usize,
    round: usize,
    // Koliko brojeva još nije vraćeno.
    left: usize,
}

impl ZigzagIterator {
    pub fn new(v1: Vec<i32>, v2: Vec<i32>) -> Self {
        Self::from_lists(vec![v1, v2])
    }

    /// Dodatno pitanje: bilo koliko nizova.
    pub fn from_lists(lists: Vec<Vec<i32>>) -> Self {
        let left = lists.iter().map(Vec::len).sum();
        let mut iterator = ZigzagIterator {
            lists,
            turn: 0,
            round: 0,
            left,
        };
        // I prvi niz sme da bude prazan.
        iterator.skip_finished();
        iterator
    }

    /// Red prelazi na sledeći niz, a posle poslednjeg počinje nov krug.
    fn pass_turn(&mut self) {
        self.turn += 1;
        if self.turn == self.lists.len() {
            self.turn = 0;
            self.round += 1;
        }
    }

    /// Dok niz na redu nema broj za ovaj krug, red ide dalje.
    fn skip_finished(&mut self) {
        // Bez brojača left bi se posle poslednjeg broja vrtelo zauvek.
        while self.left > 0 && self.round >= self.lists[self.turn].len() {
            self.pass_turn();
        }
    }

    // Clippy bi hteo trait Iterator; potpis je ovde zadao LeetCode.
    #[allow(clippy::should_implement_trait)]
    pub fn next(&mut self) -> i32 {
        let value = self.lists[self.turn][self.round];
        self.left -= 1;
        self.pass_turn();
        self.skip_finished();
        value
    }

    pub fn has_next(&self) -> bool {
        self.left > 0
    }
}
