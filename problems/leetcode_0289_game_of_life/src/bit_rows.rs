//! Ceo red u jednom broju: susedi svih kolona se broje istovremeno.

/// Radi za najviše 32 kolone; zadatak ih dozvoljava 25.
pub fn game_of_life(board: &mut Vec<Vec<i32>>) {
    // Kolona 0 je najviši od upisanih bitova, poslednja je bit 0.
    fn pack(row: &[i32]) -> u32 {
        row.iter().fold(0, |bits, &cell| bits << 1 | cell as u32)
    }

    let rows = board.len();
    // Iznad prvog reda nema ničega, kao da je sve mrtvo.
    let (mut above, mut here) = (0, pack(&board[0]));
    for r in 0..rows {
        // Red ispod još nije menjan. Stari oblik gornjeg čuva `above`.
        let below = board.get(r + 1).map_or(0, |row| pack(row));
        // Cifre broja živih suseda, posebno za svaku kolonu:
        // jedinice, dvojke, i da li je bar jednom stiglo do četiri.
        let (mut ones, mut twos, mut four) = (0_u32, 0_u32, 0_u32);
        let sides = [above, below].map(|row| [row << 1, row, row >> 1]);
        let middle = [here << 1, here >> 1];
        for plane in sides.into_iter().flatten().chain(middle) {
            // Sabiranje jednog bita, sa prenosom, u svim kolonama odjednom.
            let carry = ones & plane;
            ones ^= plane;
            four |= twos & carry;
            twos ^= carry;
        }
        // Tri suseda su 11, dva su 10. Kod dva odlučuje staro stanje.
        let mut next = twos & !four & (ones | here);
        for cell in board[r].iter_mut().rev() {
            *cell = (next & 1) as i32;
            next >>= 1;
        }
        (above, here) = (here, below);
    }
}
