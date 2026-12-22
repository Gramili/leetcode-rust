//! Disjunktni skupovi: susedna O se spajaju, a O na ivici se spajaju i sa
//! zamišljenim čvorom „ivica“. Opkoljeno je O koje nije u njegovom skupu.
//! Vreme O(m · n · α(m · n)), dodatna memorija O(m · n).

pub fn solve(board: &mut Vec<Vec<char>>) {
    // Koren skupa, uz skraćivanje puta: svaki čvor se usput preveže na
    // dedu.
    fn root(parent: &mut [usize], mut node: usize) -> usize {
        while parent[node] != node {
            parent[node] = parent[parent[node]];
            node = parent[node];
        }
        node
    }
    // Dva skupa postaju jedan; manji se kači ispod većeg.
    fn join(parent: &mut [usize], size: &mut [usize], a: usize, b: usize) {
        let (a, b) = (root(parent, a), root(parent, b));
        if a == b {
            return;
        }
        let (big, small) = if size[a] >= size[b] { (a, b) } else { (b, a) };
        parent[small] = big;
        size[big] += size[small];
    }

    let (rows, cols) = (board.len(), board[0].len());
    // Polje (r, c) je čvor r · cols + c; poslednji čvor je ivica.
    let edge = rows * cols;
    let mut parent: Vec<usize> = (0..=edge).collect();
    let mut size = vec![1; edge + 1];
    for r in 0..rows {
        for c in 0..cols {
            if board[r][c] != 'O' {
                continue;
            }
            let node = r * cols + c;
            if r == 0 || c == 0 || r == rows - 1 || c == cols - 1 {
                join(&mut parent, &mut size, node, edge);
            }
            // Dovoljno je gledati desno i dole: gornjeg i levog suseda
            // je spojio njihov sopstveni red petlje.
            if c + 1 < cols && board[r][c + 1] == 'O' {
                join(&mut parent, &mut size, node, node + 1);
            }
            if r + 1 < rows && board[r + 1][c] == 'O' {
                join(&mut parent, &mut size, node, node + cols);
            }
        }
    }
    let safe = root(&mut parent, edge);
    for (r, row) in board.iter_mut().enumerate() {
        for (c, cell) in row.iter_mut().enumerate() {
            if *cell == 'O' && root(&mut parent, r * cols + c) != safe {
                *cell = 'X';
            }
        }
    }
}
