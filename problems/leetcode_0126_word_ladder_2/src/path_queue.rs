//! Pretraga u širinu nad celim nizovima: u redu čekaju putevi, a ne reči.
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

    // Reči dobijaju redne brojeve; početna se dodaje ako je nema.
    let mut words: Vec<&str> = word_list.iter().map(|w| w.as_str()).collect();
    let mut index: HashMap<&[u8], usize> = HashMap::new();
    for (i, w) in words.iter().enumerate() {
        index.insert(w.as_bytes(), i);
    }
    let Some(&goal) = index.get(end_word.as_bytes()) else {
        return Vec::new(); // cilj nije u rečniku
    };
    let start = *index.entry(begin_word.as_bytes()).or_insert_with(|| {
        words.push(&begin_word);
        words.len() - 1
    });

    // Reč je „iskorišćena“ kad se do nje stiglo u nekom ranijem sloju.
    let mut used = vec![false; words.len()];
    used[start] = true;
    // Jedan sloj: svi najkraći putevi iste dužine, svaki ceo.
    let mut level: Vec<Vec<usize>> = vec![vec![start]];
    let mut done: Vec<Vec<usize>> = Vec::new();
    let mut near = Vec::new();
    while !level.is_empty() && done.is_empty() {
        let mut next = Vec::new();
        let mut reached = Vec::new();
        for path in &level {
            let last = path[path.len() - 1];
            neighbors(words[last].as_bytes(), &index, &mut near);
            for &v in &near {
                if used[v] {
                    continue; // do v već vodi kraći put
                }
                // Svaki nastavak je nova kopija celog puta.
                let mut longer = path.clone();
                longer.push(v);
                if v == goal {
                    done.push(longer);
                } else {
                    reached.push(v);
                    next.push(longer);
                }
            }
        }
        // Tek posle celog sloja: više puteva sme da stigne do iste reči.
        for v in reached {
            used[v] = true;
        }
        level = next;
    }
    done.into_iter()
        .map(|p| p.into_iter().map(|i| words[i].to_string()).collect())
        .collect()
}
