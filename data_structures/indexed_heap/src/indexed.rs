//! Gomila sa evidencijom mesta: uz gomilu stoji i niz koji za svaki ključ
//! kaže gde je u njoj, pa se rok menja na licu mesta.
//! set O(log n), remove O(log n), pop O(log n), pogled na vrh O(1).

pub struct IndexedHeap {
    /// Par (rok, ključ). Nijedno dete nije manje od svog roditelja.
    heap: Vec<(u64, usize)>,
    /// Za svaki ključ njegovo mesto u `heap`, ili `ABSENT`.
    place: Vec<usize>,
}

const ABSENT: usize = usize::MAX;

impl IndexedHeap {
    pub fn new(keys: usize) -> Self {
        Self {
            heap: Vec::new(),
            place: vec![ABSENT; keys],
        }
    }

    /// Najraniji, bez vađenja.
    pub fn peek(&self) -> Option<(u64, usize)> {
        self.heap.first().copied()
    }

    /// Trenutni rok ključa, ako čeka.
    pub fn get(&self, key: usize) -> Option<u64> {
        self.heap.get(self.place[key]).map(|item| item.0)
    }

    /// Ubaci ključ, ili mu promeni rok ako već čeka.
    pub fn set(&mut self, key: usize, due: u64) {
        let mut at = self.place[key];
        if at == ABSENT {
            // Nov ključ staje na kraj, kao u svakoj gomili.
            at = self.heap.len();
            self.heap.push((due, key));
        }
        self.repair(at, (due, key));
    }

    pub fn remove(&mut self, key: usize) -> Option<u64> {
        let at = self.place[key];
        let due = self.get(key)?;
        self.place[key] = ABSENT;
        let last = self.heap.pop()?;
        // Rupu popuni poslednji, osim ako je baš on izbačen.
        if at < self.heap.len() {
            self.repair(at, last);
        }
        Some(due)
    }

    pub fn pop(&mut self) -> Option<(u64, usize)> {
        let first = self.peek()?;
        self.remove(first.1);
        Some(first)
    }

    /// Jedini upis u gomilu: mesto se beleži u istom koraku.
    fn put(&mut self, at: usize, item: (u64, usize)) {
        self.heap[at] = item;
        self.place[item.1] = at;
    }

    /// Nađe mesto za `item`, počevši od rupe na mestu `at`.
    fn repair(&mut self, mut at: usize, item: (u64, usize)) {
        let start = at;
        while at > 0 {
            let up = (at - 1) / 2;
            if self.heap[up] <= item {
                break;
            }
            // Roditelj silazi, a rupa se penje.
            self.put(at, self.heap[up]);
            at = up;
        }
        // Ko se popeo, sigurno nema ispod sebe nikog manjeg.
        while at >= start {
            let mut child = 2 * at + 1;
            if child >= self.heap.len() {
                break;
            }
            let next = self.heap.get(child + 1);
            if next.is_some_and(|other| *other < self.heap[child]) {
                child += 1;
            }
            if item <= self.heap[child] {
                break;
            }
            // Manje dete se penje, a rupa silazi.
            self.put(at, self.heap[child]);
            at = child;
        }
        self.put(at, item);
    }
}
