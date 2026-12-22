use std::slice::from_raw_parts_mut;

/// Niz i mesto podele. Uvek važi: `mid <= data.len()`.
pub struct Halves<'a> {
    data: &'a mut [u32],
    mid: usize,
}

impl<'a> Halves<'a> {
    /// Jedini ulaz. Vrednost koja krši uslov ne može da nastane.
    pub fn new(data: &'a mut [u32], mid: usize) -> Option<Self> {
        if mid > data.len() {
            return None;
        }
        Some(Halves { data, mid })
    }

    /// Pomera podelu za jedno mesto, ako ima kud.
    pub fn advance(&mut self) -> bool {
        let can = self.mid < self.data.len();
        if can {
            self.mid += 1;
        }
        can
    }

    /// Oba dela odjednom. Ovde provere više nema.
    pub fn parts(&mut self) -> (&mut [u32], &mut [u32]) {
        let (len, mid) = (self.data.len(), self.mid);
        let ptr = self.data.as_mut_ptr();
        // SAFETY: mid <= len čuvaju new i advance, a polja su
        // privatna, pa ih niko van ovog modula ne menja.
        unsafe {
            let left = from_raw_parts_mut(ptr, mid);
            let right = from_raw_parts_mut(ptr.add(mid), len - mid);
            (left, right)
        }
    }
}

/// Presipa desni deo u levi: levi raste, desni ostaje na nuli.
pub fn pour(left: &mut [u32], right: &mut [u32]) {
    for (a, b) in left.iter_mut().zip(right) {
        *a += *b;
        *b = 0;
    }
}

/// `false` znači da podela ne postoji; niz je tada netaknut.
pub fn pour_halves(data: &mut [u32], mid: usize) -> bool {
    let Some(mut halves) = Halves::new(data, mid) else {
        return false;
    };
    let (left, right) = halves.parts();
    pour(left, right);
    true
}
