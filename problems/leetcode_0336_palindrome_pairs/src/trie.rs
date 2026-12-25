//! Stablo slova obrnutih reči; u listu čeka cela ostala reč.

pub fn palindrome_pairs(words: Vec<String>) -> Vec<Vec<i32>> {
    /// Nema čvora, odnosno nema reči.
    const NONE: u32 = u32::MAX;

    struct Node {
        // po jedno mesto za svako slovo
        children: [u32; 26],
        // List: jedina reč koja je ovuda prošla. Ostala njena slova
        // nisu čvorovi, nego se čitaju iz same reči.
        waiting: u32,
        // Unutrašnji čvor: reč koja se, čitana unazad, završava ovde...
        word: u32,
        // ...i reči kojima je sve što odavde preostaje palindrom.
        rest: Vec<u32>,
    }

    fn new_node(waiting: u32) -> Node {
        Node {
            children: [NONE; 26],
            waiting,
            word: NONE,
            rest: Vec::new(),
        }
    }

    /// Isto što i palindromic_ends, ali u O(n) za svaku reč.
    fn manacher(word: &[u8]) -> Vec<(bool, bool)> {
        // Sredine redom: 0 je ispred prvog slova, 1 na njemu, 2 iza
        // njega. Sredina na slovu ima neparan palindrom, ona između
        // slova paran, a radius je njegova dužina.
        let last = 2 * word.len();
        let mut ends = vec![(false, false); word.len() + 1];
        let mut radius = vec![0; last + 1];
        // palindrom koji do sada seže najdalje udesno
        let (mut center, mut right) = (0, 0);
        for i in 0..=last {
            // ogledalo sa leve strane, ali samo do poznatog kraja
            let mut r = if i < right {
                radius[2 * center - i].min(right - i)
            } else {
                i % 2
            };
            // po jedno slovo sa obe strane, dok se slažu
            while r < i && i + r < last {
                if word[(i - r) / 2 - 1] != word[(i + r) / 2] {
                    break;
                }
                r += 2;
            }
            radius[i] = r;
            if i + r > right {
                (center, right) = (i, i + r);
            }
            if r == i {
                ends[r].0 = true;
            }
            if i + r == last {
                ends[r].1 = true;
            }
        }
        ends
    }

    /// Koliko parova slova se slaže, od krajeva ka sredini.
    fn matching(part: &[u8]) -> usize {
        let (left, right) = part.split_at(part.len() / 2);
        let pairs = left.iter().zip(right.iter().rev());
        pairs.take_while(|(a, b)| a == b).count()
    }

    /// Na mestu `len` piše da li je palindrom početak te dužine, i da li
    /// je palindrom kraj te dužine.
    fn palindromic_ends(word: &[u8]) -> Vec<(bool, bool)> {
        let n = word.len();
        let mut ends = vec![(false, false); n + 1];
        // prazan deo je palindrom
        ends[0] = (true, true);
        let mut steps = 0;
        for len in 1..=n {
            // Spoljna slova odbace skoro svaki deo obične reči.
            if word[0] == word[len - 1] {
                let same = matching(&word[..len]);
                ends[len].0 = same == len / 2;
                steps += same;
            }
            if word[n - 1] == word[n - len] {
                let same = matching(&word[n - len..]);
                ends[len].1 = same == len / 2;
                steps += same;
            }
            // Reč se previše ponavlja: Manacher ne čita ništa dvaput.
            if steps > 4 * n {
                return manacher(word);
            }
        }
        ends
    }

    let ends: Vec<_> = words
        .iter()
        .map(|word| palindromic_ends(word.as_bytes()))
        .collect();

    // Reč j stoji u unutrašnjem čvoru, a nepročitan joj je početak
    // dužine left. Vraća čvor u koji ide dalje, ako takav postoji.
    let advance = |nodes: &mut Vec<Node>, at: u32, j: usize, left: usize| {
        if ends[j][left].0 {
            nodes[at as usize].rest.push(j as u32);
        }
        if left == 0 {
            nodes[at as usize].word = j as u32;
            return NONE;
        }
        let letter = words[j].as_bytes()[left - 1];
        let slot = usize::from(letter - b'a');
        let next = nodes[at as usize].children[slot];
        if next == NONE {
            nodes[at as usize].children[slot] = nodes.len() as u32;
            nodes.push(new_node(j as u32));
        }
        next
    };

    // Ubacivanje: svaka reč od poslednjeg slova ka prvom.
    let mut nodes = vec![new_node(NONE)];
    for (j, word) in words.iter().enumerate() {
        let mut at = 0;
        for left in (0..=word.len()).rev() {
            // List postaje unutrašnji čvor, a reč koja je u njemu
            // čekala prva kreće dalje.
            let waiting = &mut nodes[at as usize].waiting;
            let other = std::mem::replace(waiting, NONE);
            if other != NONE {
                let depth = word.len() - left;
                let other = other as usize;
                advance(&mut nodes, at, other, words[other].len() - depth);
            }
            at = advance(&mut nodes, at, j, left);
            if at == NONE {
                break;
            }
        }
    }

    // Pitanje: svaka reč od prvog slova, kao levi deo spoja.
    let mut pairs = Vec::new();
    for (i, word) in words.iter().enumerate() {
        let word = word.as_bytes();
        let mut at = 0;
        for depth in 0..=word.len() {
            let node = &nodes[at as usize];
            let left = word.len() - depth;
            if node.waiting != NONE {
                // List: slova se porede pravo sa rečju koja u njemu čeka.
                let j = node.waiting as usize;
                let unread = &words[j].as_bytes()[..words[j].len() - depth];
                let common = left.min(unread.len());
                let mut facing = unread.iter().rev().zip(&word[depth..]);
                // jedna reč je potrošena, a ostatak druge je sredina
                if facing.all(|(a, b)| a == b)
                    && ends[i][left - common].1
                    && ends[j][unread.len() - common].0
                    && i != j
                {
                    pairs.push(vec![i as i32, j as i32]);
                }
                break;
            }
            if left == 0 {
                // Ova reč je potrošena: sredina je ostatak one druge.
                let others = node.rest.iter().filter(|&&j| j as usize != i);
                pairs.extend(others.map(|&j| vec![i as i32, j as i32]));
                break;
            }
            // Druga reč je potrošena: sredina je ostatak ove.
            if node.word != NONE && ends[i][left].1 {
                pairs.push(vec![i as i32, node.word as i32]);
            }
            at = node.children[usize::from(word[depth] - b'a')];
            if at == NONE {
                break;
            }
        }
    }
    pairs
}
