//! Prebroj celu granu ispod broja, pa je preskoči ako tražena nije u njoj.

pub fn find_kth_number(n: i32, k: i32) -> i32 {
    /// Koliko brojeva do n počinje ciframa broja x, računajući i x.
    fn branch_size(x: i64, n: i64) -> i64 {
        // na svakom nivou su to svi od `from` do pred `to`
        let (mut from, mut to) = (x, x + 1);
        let mut size = 0;
        while from <= n {
            size += to.min(n + 1) - from;
            // i64: za n od milijardu ovde nastaje i deset milijardi
            from *= 10;
            to *= 10;
        }
        size
    }

    let n = i64::from(n);
    let mut x = 1;
    // koliko brojeva treba proći od x do traženog
    let mut left = i64::from(k) - 1;
    while left > 0 {
        let size = branch_size(x, n);
        if size <= left {
            // traženi je iza cele grane: pravo na brata
            left -= size;
            x += 1;
        } else {
            // traženi je u ovoj grani, ali nije sam x
            left -= 1;
            x *= 10;
        }
    }
    x as i32
}
