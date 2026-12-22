//! Četiri granice oko neobiđenog dela. Svaka stranica pomeri svoju.
//! Vreme O(m · n), dodatna memorija O(1). Ovo je izabrano rešenje.

pub fn spiral_order(matrix: Vec<Vec<i32>>) -> Vec<i32> {
    // Neobiđeni su redovi top..bottom i kolone left..right.
    let (mut top, mut bottom) = (0, matrix.len());
    let (mut left, mut right) = (0, matrix[0].len());
    let mut order = Vec::with_capacity(bottom * right);

    while top < bottom && left < right {
        // Gornji red, sleva nadesno, odjednom.
        order.extend_from_slice(&matrix[top][left..right]);
        top += 1;

        // Desna kolona, odozgo nadole. Ugao je već uzet.
        right -= 1;
        order.extend(matrix[top..bottom].iter().map(|row| row[right]));

        // Donji red, zdesna nalevo, ali samo ako nije isti kao gornji.
        if top < bottom {
            bottom -= 1;
            order.extend(matrix[bottom][left..right].iter().rev());
        }

        // Leva kolona, odozdo naviše, ako nije ista kao desna.
        if left < right {
            let side = matrix[top..bottom].iter().rev();
            order.extend(side.map(|row| row[left]));
            left += 1;
        }
    }

    order
}
