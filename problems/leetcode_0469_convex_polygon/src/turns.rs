//! Obiđi poligon jednom i gledaj na koju se stranu skreće u svakom temenu;
//! i levo i desno skretanje zajedno znače udubljenje.
//! Vreme O(n), dodatna memorija O(1).

pub fn is_convex(points: Vec<Vec<i32>>) -> bool {
    // Pretposlednje i poslednje teme prethode prvom: krug je zatvoren od
    // početka, bez ostatka pri deljenju u petlji.
    let [.., a, b] = &points[..] else { return true };
    let (mut a, mut b) = (a, b);
    let (mut left, mut right) = (false, false);
    for c in &points {
        // Vektori dve uzastopne stranice, a → b i b → c.
        let (x1, y1) = (b[0] - a[0], b[1] - a[1]);
        let (x2, y2) = (c[0] - b[0], c[1] - b[1]);
        let turn = x1 * y2 - y1 * x2;
        // Nula znači pravo, i ne menja ništa.
        left |= turn > 0;
        right |= turn < 0;
        if left && right {
            return false;
        }
        (a, b) = (b, c);
    }
    true
}
