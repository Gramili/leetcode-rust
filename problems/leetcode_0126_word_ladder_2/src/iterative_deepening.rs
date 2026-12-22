//! Pretraga u dubinu sa granicom koja raste: 1 korak, pa 2, pa 3...
use std::collections::HashMap;

pub fn find_ladders(
    begin_word: String,
    end_word: String,
    word_list: Vec<String>,
) -> Vec<Vec<String>> {
    // Indeksi reči koje se od `word` razlikuju u tačno jednom slovu.
    fn neighbors(word: &[u8], index: &HashMap<&[u8], usize>, out: &mut Vec<usize>) {
        out.clear();
        let mut buf = word.to_vec();
        for i in 0..buf.len() {
            let old = buf[i];
            for c in b'a'..=b'z' {
                if c == old {
                    continue;
                }
                buf[i] = c;
                if let Some(&j) = index.get(&buf[..]) {
                    out.push(j);
                }
            }
            buf[i] = old;
        }
    }

    struct Search<'a> {
        words: Vec<&'a str>,
        index: HashMap<&'a [u8], usize>,
        goal: usize,
        on_path: Vec<bool>,
        path: Vec<usize>,
        found: Vec<Vec<usize>>,
        // Da li je granica bar jednom presekla put koji je mogao dalje.
        cut: bool,
    }

    // Svi putevi od `u` do cilja sa tačno `left` preostalih koraka.
    fn dfs(s: &mut Search, u: usize, left: usize) {
        if u == s.goal {
            // Kraći put bi bio nađen sa manjom granicom, pa je left 0.
            s.found.push(s.path.clone());
            return;
        }
        if left == 0 {
            s.cut = true; // možda bi uspelo sa većom granicom
            return;
        }
        let mut near = Vec::new();
        neighbors(s.words[u].as_bytes(), &s.index, &mut near);
        for v in near {
            if s.on_path[v] {
                continue; // reč je već na ovom putu
            }
            s.on_path[v] = true;
            s.path.push(v);
            dfs(s, v, left - 1);
            s.path.pop();
            s.on_path[v] = false;
        }
    }

    let mut words: Vec<&str> = word_list.iter().map(|w| w.as_str()).collect();
    let mut index: HashMap<&[u8], usize> = HashMap::new();
    for (i, w) in words.iter().enumerate() {
        index.insert(w.as_bytes(), i);
    }
    let Some(&goal) = index.get(end_word.as_bytes()) else {
        return Vec::new();
    };
    let start = *index.entry(begin_word.as_bytes()).or_insert_with(|| {
        words.push(&begin_word);
        words.len() - 1
    });
    let n = words.len();
    let mut s = Search {
        words,
        index,
        goal,
        on_path: vec![false; n],
        path: vec![start],
        found: Vec::new(),
        cut: false,
    };
    s.on_path[start] = true;
    for limit in 1..n {
        s.cut = false;
        dfs(&mut s, start, limit);
        // Stani kod prve granice sa rešenjem, ili kad granica nije
        // presekla nijedan put: tada su svi putevi već isprobani.
        if !s.found.is_empty() || !s.cut {
            break;
        }
    }
    let words = &s.words;
    s.found
        .iter()
        .map(|p| p.iter().map(|&i| words[i].to_string()).collect())
        .collect()
}
