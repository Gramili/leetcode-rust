use std::slice::from_raw_parts_mut;

/// Deli niz na dva dela. Izgleda kao svaka druga funkcija.
pub fn split(data: &mut [u32], mid: usize) -> (&mut [u32], &mut [u32]) {
    let len = data.len();
    let ptr = data.as_mut_ptr();
    unsafe {
        let left = from_raw_parts_mut(ptr, mid);
        let right = from_raw_parts_mut(ptr.add(mid), len - mid);
        (left, right)
    }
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
