//! Shell sort: umetanje na razmaku koji se smanjuje do 1.
//! Sa razmacima 1, 4, 13, 40... najgore je O(n^1,5); nije stabilno.

pub fn sort<T: Ord + Copy>(v: &mut [T]) {
    let n = v.len();
    // Najveći razmak je oko trećine niza.
    let mut gap = 1;
    while gap < n / 3 {
        gap = 3 * gap + 1;
    }
    loop {
        // Isto umetanje, samo je levi sused udaljen gap mesta.
        for i in gap..n {
            let x = v[i];
            let mut hole = i;
            while hole >= gap && v[hole - gap] > x {
                v[hole] = v[hole - gap];
                hole -= gap;
            }
            v[hole] = x;
        }
        if gap == 1 {
            return;
        }
        // 40 / 3 = 13, 13 / 3 = 4, 4 / 3 = 1: isti niz unazad.
        gap /= 3;
    }
}
