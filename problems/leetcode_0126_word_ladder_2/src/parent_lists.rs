//! Pretraga u širinu pamti sve roditelje, pa se nizovi čitaju od cilja.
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

    // Od reči v nazad ka početku, kroz sve roditelje; put je obrnut.
    fn collect(
        v: usize,
        start: usize,
        parents: &[Vec<usize>],
        words: &[&str],
        path: &mut Vec<usize>,
        out: &mut Vec<Vec<String>>,
    ) {
        path.push(v);
        if v == start {
            out.push(path.iter().rev().map(|&i| words[i].to_string()).collect());
        } else {
            for &p in &parents[v] {
                collect(p, start, parents, words, path, out);
            }
        }
        path.pop();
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

    const FAR: usize = usize::MAX; // reč do koje se još nije stiglo
    let mut depth = vec![FAR; words.len()];
    depth[start] = 0;
    // parents[v]: sve reči iz prethodnog sloja iz kojih se stiže u v.
    let mut parents: Vec<Vec<usize>> = vec![Vec::new(); words.len()];
    let mut layer = vec![start];
    let mut near = Vec::new();
    let mut d = 0;
    while !layer.is_empty() && depth[goal] == FAR {
        d += 1;
        let mut next = Vec::new();
        for &u in &layer {
            neighbors(words[u].as_bytes(), &index, &mut near);
            for &v in &near {
                if depth[v] == FAR {
                    depth[v] = d; // prvi dolazak: v je u sledećem sloju
                    next.push(v);
                }
                // Isti sloj, pa je i ovo najkraći dolazak u v.
                if depth[v] == d {
                    parents[v].push(u);
                }
            }
        }
        layer = next;
    }
    let mut out = Vec::new();
    if depth[goal] != FAR {
        collect(goal, start, &parents, &words, &mut Vec::new(), &mut out);
    }
    out
}
