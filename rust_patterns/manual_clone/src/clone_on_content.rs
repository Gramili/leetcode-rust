use std::sync::Arc;
use std::sync::atomic::{AtomicU32, Ordering};

/// Brojač računa.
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

// Dodato da bi se program preveo. AtomicU32 nema `Clone`, pa ne može
// ni da se izvede, nego se prepiše trenutna vrednost.
impl Clone for Numbers {
    fn clone(&self) -> Self {
        Numbers::new(self.next.load(Ordering::Relaxed))
    }
}

/// Ručka: ko je ima, dolazi do zajedničkog podatka.
#[derive(Clone)]
pub struct Shared<T> {
    inner: Arc<T>,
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

/// Kasa dodata naknadno, u kodu koji ima samo `&Numbers`.
fn extra_register(numbers: &Numbers) -> Shared<Numbers> {
    // Prevodi se, a pravi drugi brojač.
    Shared::new(numbers.clone())
}

/// Računi redom; `sales` kaže koja kasa kuca svaki od njih.
pub fn run(first: u32, registers: usize, sales: &[usize]) -> Vec<u32> {
    let shared = Shared::new(Numbers::new(first));
    // Sve kase osim poslednje dobijaju ručku na isti brojač.
    let open = |_| shared.clone();
    let mut all: Vec<_> = (1..registers).map(open).collect();
    all.push(extra_register(shared.get()));
    sales.iter().map(|&r| all[r].get().take()).collect()
}
