use std::sync::Arc;
use std::sync::atomic::{AtomicU32, Ordering};

/// Brojač računa. Namerno bez `Clone`: kopija bi izdala iste brojeve.
pub struct Numbers {
    next: AtomicU32,
}

impl Numbers {
    pub fn new(first: u32) -> Numbers {
        let next = AtomicU32::new(first);
        Numbers { next }
    }

    /// Izda broj i odmah pripremi sledeći.
    pub fn take(&self) -> u32 {
        self.next.fetch_add(1, Ordering::Relaxed)
    }
}

/// Ručka: ko je ima, dolazi do zajedničkog podatka.
pub struct Shared<T> {
    inner: Arc<T>,
}

// Bez uslova `T: Clone`: sadržaj se ne kopira, pa se i ne pita.
impl<T> Clone for Shared<T> {
    fn clone(&self) -> Self {
        // Nova ručka na isti podatak; raste samo brojač vlasnika.
        let inner = Arc::clone(&self.inner);
        Shared { inner }
    }
}

impl<T> Shared<T> {
    pub fn new(value: T) -> Shared<T> {
        let inner = Arc::new(value);
        Shared { inner }
    }

    pub fn get(&self) -> &T {
        &self.inner
    }
}

/// Kasa dodata naknadno. Bez ručke do brojača ne može da dođe.
fn extra_register(shared: &Shared<Numbers>) -> Shared<Numbers> {
    shared.clone()
}

/// Računi redom; `sales` kaže koja kasa kuca svaki od njih.
pub fn run(first: u32, registers: usize, sales: &[usize]) -> Vec<u32> {
    let shared = Shared::new(Numbers::new(first));
    let open = |_| shared.clone();
    let mut all: Vec<_> = (1..registers).map(open).collect();
    all.push(extra_register(&shared));
    sales.iter().map(|&r| all[r].get().take()).collect()
}
