//! Za svaku tačku kao sidro: smerovi ka kasnijim tačkama se sortiraju po
//! uglu, poređenjem vektorskim proizvodom. Ista prava je niz uzastopnih
//! smerova sa proizvodom nula; nema ni deljenja ni NZD.

pub fn max_points(points: Vec<Vec<i32>>) -> i32 {
    let n = points.len();
    let mut best = n.min(1);
    let mut dirs: Vec<(i32, i32)> = Vec::with_capacity(n);
    for i in 0..n {
        if best >= n - i {
            break;
        }
        dirs.clear();
        for p in &points[i + 1..] {
            let (dx, dy) = (p[0] - points[i][0], p[1] - points[i][1]);
            // Svi smerovi u istu poluravan: x > 0, ili x = 0 i y > 0.
            // Tada nijedna dva nisu suprotna, pa je ugao jednoznačan.
            if dx < 0 || (dx == 0 && dy < 0) {
                dirs.push((-dx, -dy));
            } else {
                dirs.push((dx, dy));
            }
        }
        // a × b > 0 znači da je ugao smera a manji od ugla smera b.
        let cross = |a: &(i32, i32), b: &(i32, i32)| a.0 * b.1 - a.1 * b.0;
        dirs.sort_unstable_by(|a, b| 0.cmp(&cross(a, b)));
        // Uzastopni smerovi sa proizvodom nula leže na istoj pravoj.
        let mut run = 0;
        for k in 0..dirs.len() {
            if k > 0 && cross(&dirs[k - 1], &dirs[k]) == 0 {
                run += 1;
            } else {
                run = 1;
            }
            best = best.max(run + 1);
        }
    }
    best as i32
}
