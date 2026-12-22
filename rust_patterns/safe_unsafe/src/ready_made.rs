/// Presipa desni deo u levi: levi raste, desni ostaje na nuli.
pub fn pour(left: &mut [u32], right: &mut [u32]) {
    for (a, b) in left.iter_mut().zip(right) {
        *a += *b;
        *b = 0;
    }
}

/// `false` znači da podela ne postoji; niz je tada netaknut.
pub fn pour_halves(data: &mut [u32], mid: usize) -> bool {
    // Omotač iz standardne biblioteke, sa svojom proverom unutra.
    let Some((left, right)) = data.split_at_mut_checked(mid) else {
        return false;
    };
    pour(left, right);
    true
}
