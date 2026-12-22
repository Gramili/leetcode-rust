use std::slice::from_raw_parts_mut;

/// Levi i desni deo istog niza.
pub type Pair<'a> = (&'a mut [u32], &'a mut [u32]);

/// Deli niz bez provere.
///
/// # Safety
///
/// `mid` ne sme da bude veće od `data.len()`.
pub unsafe fn split_unchecked(data: &mut [u32], mid: usize) -> Pair<'_> {
    let len = data.len();
    let ptr = data.as_mut_ptr();
    // SAFETY: po uslovu iznad, oba dela su unutar niza, a prvi se
    // završava tačno tamo gde drugi počinje, pa se ne preklapaju.
    unsafe {
        let left = from_raw_parts_mut(ptr, mid);
        let right = from_raw_parts_mut(ptr.add(mid), len - mid);
        (left, right)
    }
}

/// Deli niz na dva dela. Ako je `mid` preveliko, izaziva paniku.
pub fn split(data: &mut [u32], mid: usize) -> Pair<'_> {
    assert!(mid <= data.len(), "mid je preveliko");
    // SAFETY: uslov je proveren u redu iznad.
    unsafe { split_unchecked(data, mid) }
}

/// Presipa desni deo u levi: levi raste, desni ostaje na nuli.
pub fn pour(left: &mut [u32], right: &mut [u32]) {
    for (a, b) in left.iter_mut().zip(right) {
        *a += *b;
        *b = 0;
    }
}

pub fn pour_halves(data: &mut [u32], mid: usize) {
    let (left, right) = split(data, mid);
    pour(left, right);
}
